/** Dive w02d1: every number it shows, from js/core/gw/meeting.js. Runs are made once, at first use. */
import { walk, lightTotal } from '../../../../core/gw/meeting.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const POST = 0.8; const HALF = () => 0.5; const until = (U) => (t) => (t < U ? 0.5 : 0); const HUGE = 1e7;
/** Where the walkers stand while they are introduced, and the starts of the two cases. */
export const START = Object.freeze({ who: [0.3, 0.65], dark: [0.3, 0.8], between: [0.45, 0.2], outside: [0.1, 0.35] });
const from = ([X0, y0], o) => ({ X0, y0, theta: POST, ...o });
export const RUN = Object.freeze({
  who: () => once('who', () => walk(from(START.who, { cue: HALF, light: HALF, T: 30 }))),
  // one term at a time: a total too large to be moved makes its rate vanish
  fade: () => once('fade', () => walk(from([0.5, 0.75], { s0: 0, T: 4 }))),
  faster: () => once('faster', () => walk(from([0.5, 0.75], { s0: 0, extra: 0.7, T: 4 }))),
  signal: () => once('signal', () => walk(from([0.25, 0.65], { z0: HUGE, T: 6 }))),
  light: () => once('light', () => walk(from([0.25, 0.65], { s0: 0, light: HALF, T: 6 }))),
  learn: () => once('learn', () => walk(from([0.65, 0.25], { x0: 40, s0: 0.08, cue: () => 0.08, T: 4, u: 1 }))),
  dark: () => once('dark', () => walk(from(START.dark, { T: 60 }))),
  never: () => once('never', () => walk(from(START.dark, { s0: 0, T: 60 }))),
  speck: () => once('speck', () => walk(from(START.dark, { s0: 0.001, T: 600, h: 0.02 }))),
  between: () => once('between', () => walk(from(START.between, { cue: HALF, light: HALF, T: 30 }))),
  outside: () => once('outside', () => walk(from(START.outside, { cue: HALF, light: HALF, T: 200, h: 0.02 }))),
});
export const practised = (U) => once(`stop${U}`, () => walk(from(START.outside, { cue: until(U), light: until(U), T: U + 150, h: 0.02 })));
export const meets = (U) => practised(U).at(U + 150).y;
export const [SHORT, LONG] = [8, 32]; export const N = Object.freeze({ short: fmt(meets(SHORT), 2), long: fmt(meets(LONG), 2), post: fmt(POST, 2), speck: fmt(RUN.speck().at(600).y - RUN.speck().at(600).X, 2), gap: fmt(START.dark[1] - START.dark[0], 2) });
/** The light's total in our run over 200 units, as a part of a t (the growth the printed step claims, up to a constant). */
export const growth = () => once('growth', () => lightTotal(RUN.outside()) / 200); export const GROWTH = fmt(growth(), 2);
