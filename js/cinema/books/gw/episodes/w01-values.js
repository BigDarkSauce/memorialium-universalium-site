/**
 * Film w01 (book gw): the numbers it shows, all computed by js/core/gw/laws.js; nothing here is typed in by hand but the
 * settings. A floor is the trace a lesson left, drawn as CORDS cords; what a law keeps is the share of them still lying there.
 */
import * as L from '../../../../core/gw/laws.js';
import { fmt } from '../../../../core/cmrb/round.js';

/** A whole floor: what eight lessons left (our choice of picture). */
export const CORDS = 20;
export const U = L.BASE.u; export const T = L.SILENCE;
/** The four bridges, in the order they stand: the law that wears each, its weights and the work that shows it. */
export const FOUR = Object.freeze([
  Object.freeze({ id: 'first', law: '64own', weights: Object.freeze([0, 0, 1]), year: '1964' }),
  Object.freeze({ id: 'free', law: '68plain', weights: Object.freeze([1, 1, 1]), year: '1967' }),
  Object.freeze({ id: 'gated', law: '70gated', weights: Object.freeze([0, 1, 0]), year: '1970' }),
  Object.freeze({ id: 'never', law: '69ratio0', weights: Object.freeze([0, 0, 0]), year: '1969' }),
]);
/** How much of a trace is left after t units with the ends held at (s, x), growth off: three weights, or a law of its own paper. */
export const keptBy = (weights, s, x, t) => Math.exp(-U * t * L.fadeOf(weights, s, x));
export const keptIn = (id, s, x, t) => L.held(L.lawById(id), L.BASE, 1, s, x, t);

/** A round of the three erasing moments, a third of the time each, at full strength: how much each bridge keeps after t units. */
export const keptRound = (weights, t) => Math.exp((-U * t * (weights[0] + weights[1] + weights[2])) / 3);

/** The experiment of the study: after eight lessons, forty units of silence, or of the left hand alone at half strength. */
export const EXP = Object.freeze(Object.fromEntries(FOUR.map((f) => [f.id, L.experiment(L.lawById(f.law))])));
const three = (v) => fmt(v, 3);
export const SHOWN = Object.freeze({
  silence: Object.freeze(Object.fromEntries(FOUR.map((f) => [f.id, three(EXP[f.id].silence.kept)]))),
  left: Object.freeze(Object.fromEntries(FOUR.map((f) => [f.id, three(EXP[f.id].sender.kept)]))),
});

/** "The same law?": the first law and the gated one, no threshold, from 0.6, the left hand alone at half and at full strength. */
export const START = 0.6;
export const heldFrom = (weights, s, t = T) => L.held({ dz: L.family(weights) }, L.BASE, START, s, 0, t);
export const HALF = Object.freeze({ first: three(heldFrom([0, 0, 1], 0.5)), gated: three(heldFrom([0, 1, 0], 0.5)) });
export const FULL = Object.freeze({ first: three(heldFrom([0, 0, 1], 1)), gated: three(heldFrom([0, 1, 0], 1)) });

/** Two links of one sender: a taught one and a weak one, worn by the same silence under free fading. */
export const PAIR = Object.freeze({ taught: 0.6, other: 0.2 });
export const pairAt = (t) => { const k = keptBy([1, 1, 1], 0, 0, t); return [PAIR.taught * k, PAIR.other * k]; };
export const SHARE = Object.freeze({ before: fmt(L.share(pairAt(0)), 2), after: fmt(L.share(pairAt(T)), 2), z: Object.freeze(pairAt(T).map(three)) });

/** The hold: each of the three erasing moments lasts forty units on its own bridge, at full strength. */
export const MOMENTS = Object.freeze([
  Object.freeze({ id: 'left', name: 'left alone', s: 1, x: 0, k: 1 }),
  Object.freeze({ id: 'right', name: 'right alone', s: 0, x: 1, k: 0 }),
  Object.freeze({ id: 'none', name: 'nobody', s: 0, x: 0, k: 2 }),
]);
export const weightsOf = (st) => [st.right, st.left, st.none];
export const holdKept = (st) => MOMENTS.map((m) => keptBy(weightsOf(st), m.s, m.x, T));
export const workOf = (st) => L.yearOf(weightsOf(st));
export const three3 = three;
