/**
 * A stand-in for a lesson pattern, used when js/arche cannot be loaded. Pure.
 *
 * It derives everything from the lesson and the core's stateAt: a stage spec in which each body that
 * lies in the membrane is seated in a slot of it, tokens that run only along bodies that are present,
 * and a model run by the lesson's own mechanism with every process the node does not fire blocked.
 * It draws no figures. The room says on the page when this stand-in is in use.
 */

import { createKernel } from '../core/mech/kernel.js';
import { withFault } from '../core/mech/fault.js';
import { contractOf, checkAct as coreCheckAct, actData } from '../core/lesson2/index.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const SLOT_GAP = 19;          // nanometres between seats, as in the stage's own demonstration
const DT = 0.1;
const MAX_STEPS_PER_TICK = 50;
const POOL_MAX = 90;

/** Which named path of a compiled part a token of a kind runs along. */
const ROUTES = Object.freeze({
  psii: { photon: 'light', electron: 'electron', proton: 'release' },
  cytb6f: { proton: 'pump', electron: 'electron-high' },
  'atp-synthase': { proton: 'through', atp: 'atp-out' },
});

function stageSpec(lesson) {
  const bodies = list(lesson.bodies).filter((b) => b.kind === 'body');
  const strip = bodies.find((b) => b.part === 'bilayer');
  const seated = strip ? bodies.filter((b) => b.in === strip.id) : [];
  const half = Math.max(8, (seated.length * SLOT_GAP) / 2 + 4);
  const slots = Object.fromEntries(seated.map((b, i) => [b.id, [(i - (seated.length - 1) / 2) * SLOT_GAP, 0]]));
  const parts = bodies.map((b) => (b === strip ? { id: b.id, part: b.part, params: { x0: -half, x1: half, z0: -3.6, z1: 0.4, slots } } : { id: b.id, part: b.part }));
  const joins = seated.map((b) => ({ a: `${strip.id}.${b.id}`, b: `${b.id}.mid` }));
  const tokens = [];
  const subs = {};
  for (const token of list(lesson.bodies).filter((b) => b.kind === 'token')) {
    subs[token.id] = [];
    for (const body of bodies) {
      const path = ROUTES[body.part]?.[token.part];
      if (!path) continue;
      const id = `${token.id}-${body.id}`;
      tokens.push({ id, kind: token.part, along: [`${body.id}.${path}`] });
      subs[token.id].push({ id, body: body.id });
    }
    if (token.part === 'proton' && strip) {
      tokens.push({ id: `${token.id}-inside`, kind: 'proton', along: [], in: `${strip.id}.lumen`, max: POOL_MAX });
      subs[token.id].push({ id: `${token.id}-inside`, body: strip.id, pool: 'interior' });
    }
  }
  const lifts = [];
  for (const kind of list(lesson.pattern?.lifts)) {
    if (kind === 'close' && strip) lifts.push({ id: 'close', kind: 'close', strip: strip.id });
    const node = list(lesson.reason?.nodes).find((n) => n.lift?.kind === kind);
    const target = bodies.find((b) => b.id === list(node?.focus)[0] && b !== strip);
    if (kind === 'slice' && target) lifts.push({ id: 'slice', kind: 'slice', body: target.id, normal: [0, 0, -1] });
  }
  return { spec: { parts, joins, tokens, lifts }, subs };
}

/** @returns {{ id: string, compile: Function, frame: Function, tick: Function }} */
export function stubPattern() {
  return Object.freeze({ id: 'stub', compile, frame, begin, tick, checkAct });
}

/** The learner's own work is judged by the core's check, as in a real pattern: the stand-in holds no key either. */
function checkAct(lesson, _compiled, nodeId, answer, opts = {}) {
  return coreCheckAct(lesson, nodeId, answer, opts);
}

/**
 * The run for a state, as the real patterns give it: the same run while the node and what it fires are
 * unchanged, a fresh one otherwise, none when the node fires nothing.
 */
function begin(lesson, compiled, s, prev = null) {
  const node = s.card?.node ?? null;
  if (!node || s.fires.length === 0) return null;
  if (prev && prev.node === node) return prev;
  return tick(lesson, compiled, { node, fires: [...s.fires], params: {}, t: 0 }, 0);
}

function compile(lesson) {
  const { spec, subs } = stageSpec(lesson);
  const kernels = new Map();
  const kernelFor = (fires) => {
    const key = [...fires].sort().join(',');
    if (!kernels.has(key)) {
      let mech = lesson.mech;
      for (const p of list(mech.processes)) if (!fires.includes(p.id)) mech = withFault(mech, { kind: 'block', process: p.id });
      kernels.set(key, createKernel(mech));
    }
    return kernels.get(key);
  };
  return { stageSpec: spec, subs, kernelFor, bodies: new Set(spec.parts.map((p) => p.id)), liftIds: new Set(spec.lifts.map((l) => l.id)) };
}

function readouts(lesson, wanted, run, lang) {
  if (!run?.observed) return [];
  const own = isObj(lesson.strings?.[lang]) ? lesson.strings[lang] : {};
  return list(lesson.mech?.observables).filter((o) => wanted.includes(o.id) && Object.hasOwn(run.observed, o.id))
    .map((o) => ({ id: o.id, label: Object.hasOwn(own, `obs.${o.id}`) ? own[`obs.${o.id}`] : o.label, value: Math.round(run.observed[o.id] * 10) / 10, unit: o.unit }));
}

/**
 * @param {object} lesson
 * @param {object} compiled what compile returned
 * @param {object} s the core's stateAt
 * @param {{ lang?: string, run?: object }} [opts]
 */
function frame(lesson, compiled, s, opts = {}) {
  const present = new Set(s.ids);
  const ids = s.ids.filter((id) => compiled.bodies.has(id));
  const sets = {};
  const tokens = {};
  for (const id of ids) if (isObj(s.sets[id])) sets[id] = { ...s.sets[id] };
  const inside = opts.run?.amounts ? Math.max(0, Math.round(opts.run.amounts['proton.interior'] ?? 0)) : null;
  for (const [token, parts] of Object.entries(compiled.subs)) {
    if (!present.has(token)) continue;
    for (const sub of parts) {
      if (!present.has(sub.body)) continue;
      ids.push(sub.id);
      tokens[sub.id] = sub.pool ? { count: Math.min(POOL_MAX, inside ?? 0) } : { running: s.tokens[token]?.running === true };
    }
  }
  const liftId = s.lift.kind && compiled.liftIds.has(s.lift.kind) ? s.lift.kind : null;
  return {
    ids, sets, tokens, pose: s.pose,
    lift: liftId ? { id: liftId, u: s.lift.u } : null,
    focus: s.focus, readouts: readouts(lesson, s.readouts, opts.run, opts.lang ?? 'en'), figure: null,
    act: ownWork(lesson, s, opts.lang ?? 'en'),
    contract: contractOf(lesson, opts.lang ?? 'en'),
  };
}

const OWN_WORK = ['rebuild', 'transfer', 'derive'];
/** The learner's own work at this node, as plain data with no key in it (the core's actData). */
function ownWork(lesson, s, lang) {
  const node = list(lesson.reason?.nodes).find((n) => n.id === s.card?.node);
  if (!node || !OWN_WORK.includes(node.act?.type)) return null;
  const done = s.card.act?.committed === true;
  return { node: node.id, ...actData(lesson, node, lang, { answered: done }), picked: s.card.act?.picked ?? null, committed: done, attempts: s.card.act?.attempts ?? 0 };
}

/**
 * Advance the model. `run` is plain data owned by the room: { fires, params, t, k?, observed?, amounts? }.
 * A run with no kernel state yet is started here. Returns a new run; the input is not changed.
 */
function tick(lesson, compiled, run, dt) {
  const kernel = compiled.kernelFor(list(run.fires));
  let k = run.k ?? kernel.init({ seed: 1 });
  const wanted = Object.fromEntries(Object.entries(isObj(run.params) ? run.params : {}).filter(([name]) => Object.hasOwn(k.params, name)));
  k = kernel.withParams(kernel.adopt(k), wanted);
  const steps = Math.min(MAX_STEPS_PER_TICK, Math.max(0, Math.round((Number.isFinite(dt) ? Math.max(0, dt) : 0) / DT)));
  for (let i = 0; i < steps; i += 1) k = kernel.step(k, DT);
  return { ...run, k, t: k.t, observed: kernel.observe(k), amounts: { ...k.amounts } };
}
