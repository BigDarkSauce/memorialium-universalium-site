/**
 * Running a lesson's mechanism under its reasoning graph (plan law 3: computed beats asserted). Pure.
 *
 * A run is the kernel's state for one question. Which processes fire is set by the node shown now: a
 * process on a drawn machine is blocked unless the node fires it. A node may warm the mechanism for a
 * declared number of seconds the first time it is shown, so that what its card says is already true when
 * it appears. A question may start from a declared initial condition. Counts are never typed in.
 *
 * Both the lesson validator (expect.js) and a pattern (js/arche) use these functions, so the picture, the
 * graph and the check read one and the same run.
 */
import { createKernel, MechError } from '../mech/kernel.js';
import { withFault } from '../mech/fault.js';
import { compile as compileExpr } from '../util/expr.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** Node kinds that are about what is already running: the mechanism keeps going under them. */
export const RUNS_ON = Object.freeze(['predict', 'break', 'recap', 'derive', 'reveal']);
const STEP_S = 0.1;
const MAX_STEP_S = 0.25;
const MAX_WARM_S = 600;
const TRACE_EVERY_S = 0.25;
const TRACE_POINTS = 240;

const kernels = new WeakMap();

/**
 * What a run needs to know of a lesson.
 * @param {object} lesson a mu-lesson/2 lesson
 * @param {{ traceKey?: string, runsOn?: string[] }} [opts] `traceKey` is the amount ("token.place") the trace follows
 * @returns {{ mech: object, gated: string[], nodes: object, questionOf: object, initial: object, runsOn: string[], traceKey: string|null }}
 */
export function runConfig(lesson, opts = {}) {
  // A box is drawn (it may stand as a structure) but its work is not played out node by node: what happens
  // at it goes on in the background, as it did when it had no body at all.
  const boxes = new Set(list(lesson.mech?.entities).filter((e) => e.type === 'box').map((e) => e.id));
  const drawn = new Set(list(lesson.bodies).filter((b) => b.kind === 'body' && !boxes.has(b.mech)).map((b) => b.mech));
  const nodes = {};
  const questionOf = {};
  for (const n of list(lesson.reason?.nodes)) {
    nodes[n.id] = { kind: n.kind, fires: list(n.fires), warm: isNum(n.warm) ? Math.min(MAX_WARM_S, Math.max(0, n.warm)) : 0 };
    questionOf[n.id] = n.question;
  }
  const initial = {};
  for (const q of list(lesson.reason?.questions)) if (isObj(q.initial)) initial[q.id] = q.initial;
  return Object.freeze({
    mech: lesson.mech,
    gated: list(lesson.mech?.processes).filter((p) => drawn.has(p.at)).map((p) => p.id),
    nodes, questionOf, initial,
    runsOn: opts.runsOn ?? RUNS_ON,
    traceKey: opts.traceKey ?? null,
  });
}

/** The mechanism with every gated process blocked unless it fires now, and the fault applied. */
function variantOf(cfg, fires, fault) {
  const key = JSON.stringify([[...fires].sort(), fault ?? null]);
  let cache = kernels.get(cfg);
  if (!cache) { cache = new Map(); kernels.set(cfg, cache); }
  if (!cache.has(key)) {
    let mech = cfg.mech;
    for (const id of cfg.gated) if (!fires.includes(id)) mech = withFault(mech, { kind: 'block', process: id });
    if (fault) mech = withFault(mech, fault);
    cache.set(key, createKernel(mech));
  }
  return cache.get(key);
}

export const kernelOfRun = (cfg, run) => variantOf(cfg, run.fires, run.fault);

const sampleOf = (cfg, state) => ({ t: state.t, v: cfg.traceKey ? state.amounts[cfg.traceKey] ?? 0 : 0 });

function pushSample(cfg, trace, state) {
  const last = trace[trace.length - 1];
  const point = sampleOf(cfg, state);
  if (last && point.t - last.t < TRACE_EVERY_S && point.v === last.v) return trace;
  return [...trace, point].slice(-TRACE_POINTS);
}

/** Run a kernel on for `seconds`, keeping the trace. */
function advance(cfg, kernel, state, trace, seconds) {
  let s = state;
  let tr = trace;
  const steps = Math.round(Math.min(MAX_WARM_S, Math.max(0, seconds)) / STEP_S);
  for (let i = 0; i < steps; i += 1) { s = kernel.step(s, STEP_S); tr = pushSample(cfg, tr, s); }
  return { state: s, trace: tr };
}

/** The state a question starts from: fresh, or after its declared initial condition has run unseen. */
function startState(cfg, question, seed) {
  const initial = cfg.initial[question];
  const fires = list(initial?.fires).filter((id) => cfg.gated.includes(id));
  const kernel = variantOf(cfg, fires, null);
  const fresh = kernel.init({ seed });
  if (!initial) return fresh;
  const set = isObj(initial.sets) ? kernel.withParams(fresh, initial.sets) : fresh;
  return { ...advance(cfg, kernel, set, [], isNum(initial.seconds) ? initial.seconds : 0).state, t: 0 };
}

function scenarioOf(cfg, s) {
  const act = s.card?.act;
  if (!act?.committed) return {};
  const prediction = list(cfg.mech.predictions).find((p) => p.id === act.prediction);
  return isObj(prediction?.scenario) ? prediction.scenario : {};
}

/**
 * What fires at a state: the current node's own processes; or, for a node that is about what is already
 * running, those of the nearest earlier shown node that fired something.
 */
function firesAt(cfg, s) {
  if (list(s.fires).length) return [...s.fires];
  const shown = list(s.graphNodesVisible);
  const current = cfg.nodes[shown[shown.length - 1]];
  if (!current || !cfg.runsOn.includes(current.kind)) return [];
  for (let i = shown.length - 2; i >= 0; i -= 1) {
    const fires = list(cfg.nodes[shown[i]]?.fires);
    if (fires.length) return [...fires];
  }
  return [];
}

/** Learner values, each a declared parameter and inside its declared range. */
function checkedParams(cfg, params) {
  const out = {};
  for (const [name, value] of Object.entries(isObj(params) ? params : {})) {
    const spec = isObj(cfg.mech.params) && Object.hasOwn(cfg.mech.params, name) ? cfg.mech.params[name] : null;
    if (!spec || !isNum(value)) throw new MechError('mech-param', `"${name}" is not a parameter of this mechanism, or its value is not a number`);
    const [lo, hi] = Array.isArray(spec.range) ? spec.range : [-Infinity, Infinity];
    if (value < lo || value > hi) throw new MechError('mech-param-range', `"${name}" = ${value} is outside its declared range ${lo} to ${hi}`);
    out[name] = value;
  }
  return out;
}

/**
 * Start, or carry on, the run for a state. Call it on every state change, handing in the previous run.
 * @param {object} cfg from runConfig()
 * @param {object} s the core's stateAt result
 * @param {object|null} [prev] the run before this state change
 * @param {{ seed?: number, params?: Record<string, number> }} [opts] `params`: the learner's values, kept for the rest of the question
 * @returns {{ question: string|null, node: string|null, fires: string[], fault: object|null, faulted: boolean, faultAt: number|null,
 *   params: object, warmed: string[], kernelState: object, trace: { t: number, v: number }[] }}
 * @throws {MechError} "mech-param" or "mech-param-range" for a learner value the mechanism does not allow
 */
export function beginRun(cfg, s, prev = null, opts = {}) {
  const node = s.card?.node ?? null;
  const question = s.card?.question ?? cfg.questionOf[node] ?? null;
  const same = Boolean(prev) && prev.question === question;
  const scenario = scenarioOf(cfg, s);
  const fires = firesAt(cfg, s);
  const fault = scenario.fault ?? null;
  const kernel = variantOf(cfg, fires, fault);
  const params = { ...(same ? prev.params : {}), ...checkedParams(cfg, opts.params) };
  const base = same ? kernel.adopt(prev.kernelState) : startState(cfg, question, opts.seed ?? 1);
  // Every state change sets the parameters afresh: declared values, then the learner's, then the committed
  // scenario of the node shown now. A scenario therefore ends when its node is left.
  const declared = Object.fromEntries(Object.entries(isObj(cfg.mech.params) ? cfg.mech.params : {}).map(([name, spec]) => [name, spec.value]));
  const set = kernel.withParams(base, { ...declared, ...params, ...(isObj(scenario.sets) ? scenario.sets : {}) });
  const changed = Boolean(fault) || isObj(scenario.sets);
  const before = same && prev.trace.length ? prev.trace : [sampleOf(cfg, set)];
  const warmedBefore = same ? prev.warmed : [];
  const fresh = node !== null && !warmedBefore.includes(node);
  const warmed = fresh ? advance(cfg, kernel, set, before, cfg.nodes[node]?.warm ?? 0) : { state: set, trace: before };
  return {
    question, node, fires, fault, params,
    faulted: changed,
    faultAt: changed ? (same && prev.faulted ? prev.faultAt : set.t) : null,
    warmed: fresh ? [...warmedBefore, node] : warmedBefore,
    kernelState: warmed.state,
    trace: warmed.trace,
  };
}

/**
 * Advance a run. Returns a new run; a step that is not positive returns the run unchanged in value.
 * @param {number} dt seconds, clamped to 0..0.25
 */
export function tickRun(cfg, run, dt) {
  const step = isNum(dt) ? Math.min(MAX_STEP_S, Math.max(0, dt)) : 0;
  if (!run || step === 0) return run ? { ...run } : run;
  const kernelState = kernelOfRun(cfg, run).step(run.kernelState, step);
  return { ...run, kernelState, trace: pushSample(cfg, run.trace, kernelState) };
}

/** Run on for `seconds` without a display loop (the validator's clock). */
export function runOn(cfg, run, seconds) {
  const out = advance(cfg, kernelOfRun(cfg, run), run.kernelState, run.trace, seconds);
  return { ...run, kernelState: out.state, trace: out.trace };
}

/** The present rate of every process of the run's variant, by id; a blocked process has rate 0. */
export function ratesOf(cfg, run) {
  const mech = kernelOfRun(cfg, run).mech;
  const env = { t: run.kernelState.t };
  for (const token of list(mech.tokens)) for (const place of [...list(mech.compartments), ...list(mech.entities)]) env[`${token.id}.${place.id}`] = 0;
  for (const process of list(mech.processes)) env[`fired.${process.id}`] = run.kernelState.fired[process.id] ?? 0;
  Object.assign(env, run.kernelState.params, run.kernelState.amounts);
  const out = {};
  for (const process of list(mech.processes)) {
    const rate = process.blocked ? 0 : compileExpr(process.rate.expr).eval(env);
    out[process.id] = typeof rate === 'number' && rate > 0 ? rate : 0;
  }
  return out;
}

/** Which of the firing processes can fire at all at these counts and settings (a dark photosystem cannot). */
export function flowingOf(cfg, run) {
  const rates = ratesOf(cfg, run);
  return run.fires.filter((id) => (rates[id] ?? 0) > 0);
}

export const observeRun = (cfg, run) => kernelOfRun(cfg, run).observe(run.kernelState);

/**
 * Every name an expectation may use: observables by id, counts ("proton.interior"), "fired.<process>",
 * "rate.<process>" and parameters.
 * @returns {Record<string, number>}
 */
export function envOfRun(cfg, run) {
  const env = { ...run.kernelState.params };
  for (const token of list(cfg.mech.tokens)) for (const place of [...list(cfg.mech.compartments), ...list(cfg.mech.entities)]) env[`${token.id}.${place.id}`] = 0;
  Object.assign(env, run.kernelState.amounts);
  for (const process of list(cfg.mech.processes)) env[`fired.${process.id}`] = run.kernelState.fired[process.id] ?? 0;
  for (const [id, rate] of Object.entries(ratesOf(cfg, run))) env[`rate.${id}`] = rate;
  for (const process of list(cfg.mech.processes)) if (!Object.hasOwn(env, `rate.${process.id}`)) env[`rate.${process.id}`] = 0;
  return { ...env, ...observeRun(cfg, run) };
}
