// Replay of a scene: the state of its rule and of every value at any step and any moment inside
// that step, as a pure function of (scene, stepIndex, t). Plate, 3D scene, formula and prose all
// read the one `values` object this returns, so they cannot disagree (design note 18, B.0, B.8).
//
// Time inside a step (wall seconds from the step's start):
//   0 .. SET_TWEEN   every `set` of the step eases its variable to the new value (if there is one)
//   then             the rule runs: simulated time = wall time * run.rate, until run.until fires,
//                    run.ticks are done or run.for simulated seconds have passed
// A step that names `run` with none of those runs DEFAULT_RUN simulated seconds.

import { compile, ExprError } from '../util/expr.js';
import { hash } from '../util/rng.js';
import { EVENT_LIMIT, advanceTicks, createRun, invariantsOf, kernelOf, poke, ticksIn } from '../sim/index.js';

export const SET_TWEEN = 0.45;
export const DEFAULT_RUN = 4;
export const MAX_RUN = 120;

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
const smooth = (u) => u * u * (3 - 2 * u);

/** A number, or an expression over `env`. @returns {number | string | boolean | null} null when it cannot be evaluated */
export function valueOf(given, env) {
  if (isNum(given)) return given;
  if (typeof given !== 'string') return null;
  try { return compile(given).eval(env); } catch (err) { if (!(err instanceof ExprError)) throw err; return null; }
}

const numbers = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => isNum(v)));

const compiled = new WeakMap();

/**
 * Compile a scene once: kernel, wiring, starting variables, parameter expressions.
 * @returns {{ kernel: object | null, wiring: object, vars0: Record<string, number | string>, params: [string, number | string][], seed: number }}
 */
export function compileScene(scene) {
  if (compiled.has(scene)) return compiled.get(scene);
  const rule = isObj(scene?.rule) ? scene.rule : null;
  const kernel = rule ? kernelOf(rule.kernel) : null;
  const slots = {};
  for (const [slot, who] of Object.entries(isObj(rule?.wire) ? rule.wire : {})) slots[slot] = list(who);
  const vars0 = {};
  for (const [name, def] of Object.entries(isObj(rule?.vars) ? rule.vars : {})) if (isObj(def)) vars0[name] = def.init;
  const c = {
    kernel, wiring: { slots, net: rule?.net ?? null }, vars0,
    params: Object.entries(isObj(rule?.params) ? rule.params : {}),
    seed: hash(`scene/${typeof scene?.id === 'string' ? scene.id : ''}`),
    starts: [], last: null,
  };
  compiled.set(scene, c);
  return c;
}

/** Evaluate rule.params over the variables. A parameter that cannot be evaluated is left to its default. */
export function paramsOf(scene, vars) {
  const out = {};
  for (const [name, given] of compileScene(scene).params) {
    const v = valueOf(given, vars);
    if (isNum(v)) out[name] = v;
  }
  return out;
}

function startOf(scene, c, k) {
  if (c.starts[k]) return c.starts[k];
  let start;
  if (k === 0) {
    let run = null;
    if (c.kernel) { try { run = createRun(c.kernel, paramsOf(scene, c.vars0), c.wiring, c.seed); } catch { run = null; } }
    start = { vars: c.vars0, run, lifted: [] };
  } else {
    const end = play(scene, c, k - 1, startOf(scene, c, k - 1), Infinity, null, false);
    start = { vars: end.vars, run: end.run, lifted: end.lifted };
  }
  c.starts[k] = start;
  return start;
}

function liftedAfter(step, before) {
  const set = new Set(before);
  for (const act of list(step?.do)) {
    const who = list(act?.who).filter((x) => typeof x === 'string');
    if (act?.verb === 'add' || act?.verb === 'from') who.forEach((id) => set.add(id));
    if (act?.verb === 'remove') who.forEach((id) => set.delete(id));
    if (act?.verb === 'become' && typeof act.to === 'string') { who.forEach((id) => set.delete(id)); set.add(act.to); }
  }
  return [...set];
}

/** The run spec of a step, or null when the step does not run the rule. */
export function runSpec(step) {
  const asked = isObj(step?.run) || list(step?.do).some((a) => a?.verb === 'run');
  if (!asked) return null;
  const r = isObj(step.run) ? step.run : {};
  const rate = isNum(r.rate) ? Math.min(8, Math.max(0.1, r.rate)) : 1;
  const until = typeof r.until === 'string' ? r.until : undefined;
  return { rate, until, ticks: Number.isInteger(r.ticks) && r.ticks > 0 ? r.ticks : null, seconds: isNum(r.for) && r.for > 0 ? Math.min(r.for, MAX_RUN) : until ? EVENT_LIMIT : DEFAULT_RUN };
}

function play(scene, c, k, start, t, overrides, useCache) {
  const step = scene.steps[k];
  const env0 = { ...numbers(start.vars), ...(start.run ? numbers(c.kernel.out(start.run.state)) : {}) };
  const targets = {};
  for (const act of list(step?.do)) {
    if (act?.verb !== 'set' || !isObj(act.set)) continue;
    for (const [name, given] of Object.entries(act.set)) {
      if (!Object.hasOwn(c.vars0, name)) continue;
      const v = valueOf(given, env0);
      if (v !== null) targets[name] = v;
    }
  }
  const hasSet = Object.keys(targets).length > 0;
  const u = !hasSet || t >= SET_TWEEN ? 1 : smooth(Math.max(0, t) / SET_TWEEN);
  const vars = { ...start.vars };
  for (const [name, to] of Object.entries(targets)) vars[name] = isNum(to) && isNum(vars[name]) ? vars[name] + (to - vars[name]) * u : u === 1 ? to : vars[name];
  for (const [name, v] of Object.entries(overrides ?? {})) if (Object.hasOwn(c.vars0, name)) vars[name] = v;
  const lifted = liftedAfter(step, start.lifted);
  if (!start.run) return { vars, run: null, fired: [], reached: false, done: u === 1, lifted, params: {} };

  const spec = runSpec(step);
  const key = `${k}|${JSON.stringify(overrides ?? null)}`;
  const limit = spec ? (spec.ticks ?? ticksIn(c.kernel, spec.seconds)) : 0;
  const wall = Math.max(0, t - (hasSet ? SET_TWEEN : 0));
  const want = !spec || u < 1 ? 0 : Math.min(limit, t === Infinity ? limit : Math.floor(wall * spec.rate / c.kernel.dt + 1e-9));
  const params = paramsOf(scene, vars);
  let { run } = start;
  let fired = [];
  let done = 0;
  const hit = (list_) => spec?.until !== undefined && list_.some((e) => e.name === spec.until);
  let reached = false;
  if (useCache && u === 1 && c.last && c.last.key === key && c.last.done <= want) {
    ({ run, fired, done, reached } = c.last);
  } else if (hasSet || overrides) {
    run = poke(run, { params });
    fired = run.fired;
    reached = hit(fired);
  }
  if (!reached && want > done) {
    run = advanceTicks(run, want - done, undefined, spec.until);
    fired = [...fired, ...run.fired];
    reached = hit(run.fired);
    done = reached ? run.n - (start.run.n) : want;
  }
  if (useCache && u === 1) c.last = { key, run, fired, done, reached };
  return { vars, run, fired, reached, done: u === 1 && (!spec || reached || done >= limit), lifted, params };
}

/**
 * State of a scene at step `stepIndex`, `t` wall seconds into it (Infinity = the step has finished).
 * @param {object} scene a mu-scene/1 scene (treated as immutable; results are cached per scene object)
 * @param {number} stepIndex
 * @param {number} [t]
 * @param {{ vars?: Record<string, number | string> }} [opts] vars = the learner's slider positions, laid over the step's own
 * @returns {{
 *   step: number, t: number, done: boolean, reached: boolean,
 *   vars: Record<string, number | string>, params: Record<string, number>,
 *   kernel: string | null,
 *   sim: { t: number, state: object, out: Record<string, unknown>, fired: { name: string, t: number, who?: string }[], invariants: { id: string, ok: boolean, detail: string }[] } | null,
 *   values: Record<string, unknown>,
 *   quantities: { id: string, label: string, unit: string, value: number | null, on: string | null, as: string | null, source: string | null }[],
 *   lifted: string[] }}
 *   `values` holds every variable, every rule output and every quantity by name: the one object all views read.
 */
export function sceneStateAt(scene, stepIndex, t = Infinity, opts = {}) {
  const c = compileScene(scene);
  const steps = Array.isArray(scene?.steps) ? scene.steps : [];
  const k = Math.min(Math.max(0, Math.trunc(stepIndex) || 0), Math.max(0, steps.length - 1));
  const overrides = isObj(opts.vars) && Object.keys(opts.vars).length > 0 ? opts.vars : null;
  const start = startOf(scene, c, k);
  const r = steps.length > 0 ? play(scene, c, k, start, t, overrides, true) : { vars: start.vars, run: start.run, fired: [], reached: false, done: true, lifted: [], params: {} };
  const out = r.run ? c.kernel.out(r.run.state) : {};
  const values = { ...r.vars, ...out };
  const env = { ...numbers(r.vars), ...numbers(out), t: r.run ? r.run.t : 0 };
  const quantities = list(scene?.quantities).filter(isObj).map((q) => {
    const raw = q.expr !== undefined ? valueOf(q.expr, env) : out[q.id];
    const value = isNum(raw) ? raw : null;
    if (typeof q.id === 'string' && value !== null) { values[q.id] = value; env[q.id] = value; }
    return { id: q.id, label: q.label ?? q.id, unit: q.unit ?? '', value, on: q.show?.on ?? null, as: q.show?.as ?? null, source: q.source ?? null };
  });
  return {
    step: k, t, done: r.done, reached: r.reached, vars: r.vars, params: r.params,
    kernel: c.kernel ? c.kernel.name : null,
    sim: r.run ? { t: r.run.t, state: r.run.state, out, fired: r.fired, invariants: invariantsOf(r.run) } : null,
    values, quantities, lifted: r.lifted,
  };
}

/** Wall and simulated seconds a step takes to play through. */
export function stepSpan(scene, stepIndex) {
  const c = compileScene(scene);
  const start = startOf(scene, c, stepIndex);
  const end = play(scene, c, stepIndex, start, Infinity, null, false);
  const step = scene.steps[stepIndex];
  const spec = runSpec(step);
  const sim = start.run && end.run ? end.run.t - start.run.t : 0;
  const hasSet = list(step?.do).some((a) => a?.verb === 'set');
  return { wall: (hasSet ? SET_TWEEN : 0) + (spec ? sim / spec.rate : 0), sim };
}
