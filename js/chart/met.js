/**
 * Which states of a chart the learner has met in its lesson (S4 fix rounds). A state stands only for the
 * claims that license it: its own `meta.claim`, its region's (an ancestor's), and the claims on the moves
 * into it (`meta.claim` and `meta.claims` of a transition whose target it is). A lesson step that merely
 * shows the entity (a readout) is not about the state, so it inks nothing (fix round 2). A state is met when
 * one of its claims, lesson-qualified, is at least "met" in the learning record (js/core/learn stateOf).
 * Pure: the record, the clock and `stateOf` are passed in.
 *
 *   targetsOfState(chart, lesson, id) -> [{ kind, id, lesson }]
 *   metStates(chart, lesson, events, now, stateOf) -> Set of state ids
 */
import { statesOf } from '../figure/chart/words.js';

const MET = new Set(['met', 'shown', 'secure']);

/** Every transition of the machine with its target, from `on` and `always`. */
function movesOf(chart) {
  const out = [];
  for (const [, s] of statesOf(chart)) {
    for (const ts of Object.values(s.node.on ?? {})) out.push(...[].concat(ts));
    out.push(...[].concat(s.node.always ?? []));
  }
  return out;
}

export function targetsOfState(chart, lesson, id) {
  const T = statesOf(chart); const out = []; const seen = new Set();
  const add = (claim) => { if (claim && !seen.has(claim)) { seen.add(claim); out.push({ kind: 'claim', id: claim, lesson: lesson.id }); } };
  for (let at = id; at; at = T.get(at)?.parent) add(T.get(at)?.node?.meta?.claim);
  for (const t of movesOf(chart)) {
    if (t.target !== id) continue;
    add(t.meta?.claim);
    for (const c of t.meta?.claims ?? []) add(c);
  }
  return out;
}

export function metStates(chart, lesson, events, now, stateOf) {
  const met = new Set();
  if (!events?.length) return met;
  for (const [id, s] of statesOf(chart)) {
    if (s.kids.length) continue;
    if (targetsOfState(chart, lesson, id).some((t) => MET.has(stateOf(events, t, now).state))) met.add(id);
  }
  return met;
}
