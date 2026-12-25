/**
 * What the model says will happen: prediction keys and the story replay. Pure.
 *
 * A prediction's answer is never typed in. It is the one choice whose condition comes out true when the
 * mechanism is run before and after the scenario. The story replay fires each step's processes by hand,
 * so the checker can tell whether a step can happen at all from what came before.
 */

import { compile } from '../util/expr.js';
import { createKernel } from './engine.js';
import { withFault } from './fault.js';
import { list, isObj } from './schema.js';

const DEFAULT_DT = 0.1;
const MAX_STEPS = 20000;

function advance(kernel, state, seconds, dt) {
  const n = Math.min(MAX_STEPS, Math.max(0, Math.round(seconds / dt)));
  let s = state;
  for (let i = 0; i < n; i += 1) s = kernel.step(s, dt);
  return s;
}

/**
 * Run the mechanism, apply the prediction's scenario, run again, and see which choice holds.
 * @param {object} mech
 * @param {{ scenario?: { sets?: object, fault?: object }, observe: string, measure?: 'change'|'level',
 *           warm?: number, window?: number, choices: { id: string, when: string }[] }} prediction
 * @param {{ seed?: number, dt?: number }} [opts]
 * @returns {{ before: number, after: number, holds: string[], correct: string|null }}
 */
export function predictOutcome(mech, prediction, opts = {}) {
  const dt = opts.dt ?? DEFAULT_DT;
  const warm = prediction.warm ?? 20;
  const window = prediction.window ?? 20;
  const read = (kernel, state) => {
    const all = kernel.observe(state);
    if (!Object.hasOwn(all, prediction.observe)) throw new RangeError(`prediction reads "${prediction.observe}", which is not an observable`);
    return all[prediction.observe];
  };
  // `blocks`: processes not yet part of the picture where the prediction is asked, so the key is computed
  // on the same mechanism the learner is looking at.
  const base = list(prediction.blocks).reduce((m, id) => withFault(m, { kind: 'block', process: id }), mech);
  return outcomeOn(base, prediction, opts, dt, warm, window, read);
}

function outcomeOn(mech, prediction, opts, dt, warm, window, read) {
  const k0 = createKernel(mech);
  const early = advance(k0, k0.init({ seed: opts.seed ?? 1 }), Math.max(0, warm - window), dt);
  const ready = advance(k0, early, Math.min(warm, window), dt);
  const scenario = isObj(prediction.scenario) ? prediction.scenario : {};
  const k1 = scenario.fault ? createKernel(withFault(mech, scenario.fault)) : k0;
  const changed = k1.withParams(k1.adopt(ready), scenario.sets ?? {});
  const late = advance(k1, changed, window, dt);
  const level = prediction.measure === 'level';
  const before = level ? read(k0, ready) : read(k0, ready) - read(k0, early);
  const after = level ? read(k1, late) : read(k1, late) - read(k1, changed);
  const holds = list(prediction.choices).filter((c) => compile(c.when).eval({ before, after }) === true).map((c) => c.id);
  return { before, after, holds, correct: holds.length === 1 ? holds[0] : null };
}

const key = (token, place) => `${token}.${place}`;

function canFire(proc, amounts, boundary) {
  const short = (arc, place) => !boundary.has(place) && (amounts[key(arc.token, place)] ?? 0) < arc.n;
  return !list(proc.consumes).some((arc) => short(arc, arc.from)) && !list(proc.requires).some((arc) => short(arc, arc.at));
}

function fireOnce(proc, amounts) {
  const next = { ...amounts };
  for (const arc of list(proc.consumes)) next[key(arc.token, arc.from)] = (next[key(arc.token, arc.from)] ?? 0) - arc.n;
  for (const arc of list(proc.produces)) next[key(arc.token, arc.to)] = (next[key(arc.token, arc.to)] ?? 0) + arc.n;
  return next;
}

/**
 * Replay the story: each step fires its processes `times` times (default once), in the order written.
 * @returns {{ id: string, observables: Record<string, number>, blocked: string[], amounts: Record<string, number> }[]}
 */
export function storyValues(mech) {
  const kernel = createKernel(mech);
  const boundary = new Set(list(mech.compartments).filter((c) => c.boundary).map((c) => c.id));
  const procs = new Map(mech.processes.map((p) => [p.id, p]));
  let state = kernel.init({});
  return list(mech.story).map((step) => {
    const blocked = [];
    let fired = { ...state.fired };
    let amounts = state.amounts;
    for (let round = 0; round < Math.max(1, Math.min(1000, step.times ?? 1)); round += 1) {
      for (const id of list(step.fires)) {
        const proc = procs.get(id);
        if (!proc || !canFire(proc, amounts, boundary)) { if (!blocked.includes(id)) blocked.push(id); continue; }
        amounts = fireOnce(proc, amounts);
        fired = { ...fired, [id]: (fired[id] ?? 0) + 1 };
      }
    }
    state = { ...state, amounts, fired };
    return { id: step.id, observables: kernel.observe(state), blocked, amounts };
  });
}
