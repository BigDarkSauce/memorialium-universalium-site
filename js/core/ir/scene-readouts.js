// What a settled scene frame reads, and one thing it must not say (critic round 5, change 5): a rate
// shown as 0 beside a nonzero total of the same rule. "Synthase turning 0" beside "ATP made at the
// synthase, about 60" tells a reader, in one frame, that the thing has stopped and that it made sixty;
// the frame should show what was made, not that the making is over. Pure.
//
//   readoutsOf(scene, stepSpec, state) -> [quantityId]      the readouts the room shows at that moment
//   rateBesideTotal(lesson) -> [{ step, for, rate, rateLabel, total, totalLabel, value }]
//
// readoutsOf mirrors the room's choice (js/scene/runtime/labelplan.js planLabels, with nothing selected):
// the step's subjects (its `on`, then the actor of its callout) in turn, one readout each before any shows
// two, at most READOUTS of them, of quantities with a finite value on actors that stand; a step whose
// subjects carry none shows what its verbs act on. tests/author-round6.test.mjs holds the two in step.
//
// A rate is a quantity drawn on the `speed` channel (the registry: speed is a rate, integrated into an
// angle or into markers along a path) or one that reads only rate outputs of the rule (`rate`, `x.rate`,
// `flux`, a flow link's `x.q`). A total is a quantity that reads the rule's outputs and is not a rate.

import { sceneStateAt } from '../scene/replay.js';
import { parse, vars } from '../util/expr.js';

/** As many readouts as one frame carries (js/scene/runtime/labelplan.js READOUTS_PER_STEP). */
export const READOUTS = 2;
/** Rule outputs that are rates: events per second, a flow's rate, a flux, a link's flow (`x.q`; a bare `q` is a machine's heat, not a rate). */
const RATE_OUTPUT = /^(rate|flux)$|\.(rate|q)$/;
/** Below this a value reads as 0 on a readout. */
const ZERO = 1e-9;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** The names a quantity reads: its own id when it has no expression (a rule output of that name), else its expression's. */
function namesOf(q) {
  if (typeof q.expr !== 'string') return [q.id];
  try { return vars(parse(q.expr)); } catch { return []; }
}

/** The rule outputs a quantity reads, given the outputs of the rule at that moment. */
const ruleNamesOf = (q, outputs) => namesOf(q).filter((n) => outputs.has(n));

/** Is the quantity a rate of the rule? @param {object} q @param {Set<string>} outputs */
export function isRate(q, outputs) {
  const read = ruleNamesOf(q, outputs);
  if (read.length === 0) return false;
  return q.show?.as === 'speed' || read.every((n) => RATE_OUTPUT.test(n));
}

/**
 * The readouts the room shows for a scene step at a moment (state from sceneStateAt), as quantity ids.
 * @param {object} scene @param {object} stepSpec one of scene.steps @param {{ values: object, lifted: string[] }} state
 * @returns {string[]}
 */
export function readoutsOf(scene, stepSpec, state) {
  const actors = new Set(list(scene?.actors).filter(isObj).map((a) => a.id));
  const standing = new Set(list(state?.lifted));
  const quantities = list(scene?.quantities).filter((q) => isObj(q) && typeof q.id === 'string' && isObj(q.show));
  const valued = (id) => (standing.has(id) ? quantities.filter((q) => q.show.on === id && isNum(state?.values?.[q.id])) : []);
  const subjects = [];
  for (const id of [...list(stepSpec?.on), stepSpec?.callout?.on]) if (typeof id === 'string' && actors.has(id) && !subjects.includes(id)) subjects.push(id);
  const out = [];
  const fill = (lists) => {
    for (let round = 0; out.length < READOUTS && lists.some((qs) => qs.length > round); round += 1) {
      for (const qs of lists) if (qs.length > round && out.length < READOUTS && !out.includes(qs[round].id)) out.push(qs[round].id);
    }
  };
  fill(subjects.map(valued));
  if (out.length === 0) {
    const who = [];
    for (const a of list(stepSpec?.do)) for (const id of list(a?.who)) if (typeof id === 'string' && actors.has(id) && !subjects.includes(id) && !who.includes(id)) who.push(id);
    fill(who.map(valued));
  }
  return out;
}

/**
 * Every settled scene frame that shows a rate of the rule as 0 beside a nonzero total of the same rule.
 * @param {object} lesson a lesson with a scene
 * @returns {{ step: number, for: string, rate: string, rateLabel: string, total: string, totalLabel: string, value: number }[]}
 */
export function rateBesideTotal(lesson) {
  const scene = lesson?.scene;
  if (!isObj(scene) || !Array.isArray(scene.steps) || !isObj(scene.rule)) return [];
  const byId = new Map(list(scene.quantities).filter((q) => isObj(q) && typeof q.id === 'string').map((q) => [q.id, q]));
  const out = [];
  scene.steps.forEach((s, i) => {
    let state;
    try { state = sceneStateAt(scene, i, Infinity); } catch { return; } // a scene that cannot be replayed is reported by the scene validator
    const outputs = new Set(Object.keys(state?.sim?.out ?? {}));
    if (outputs.size === 0) return;
    const shown = readoutsOf(scene, s, state).map((id) => byId.get(id)).filter(Boolean);
    for (const rate of shown) {
      if (!isRate(rate, outputs) || Math.abs(state.values[rate.id]) > ZERO) continue;
      for (const total of shown) {
        if (total === rate || isRate(total, outputs) || ruleNamesOf(total, outputs).length === 0) continue;
        const value = state.values[total.id];
        if (Math.abs(value) > ZERO) out.push({ step: i, for: s.for, rate: rate.id, rateLabel: rate.label ?? rate.id, total: total.id, totalLabel: total.label ?? total.id, value });
      }
    }
  });
  return out;
}
