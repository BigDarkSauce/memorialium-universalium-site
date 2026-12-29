/**
 * The proofs of the dives w06d1 to w06d3 (pure). A finite run is a test, not a proof: each says over how many settings it was run. Every check takes its
 * premise as an argument, so the tests can remove it and see the check fail. The settings stood before the runs.
 */
import { P } from '../../../dive-kit.js';
import { S70, links, overlaps, weakest, peakOf } from '../../../../core/gw/list.js';
import { burning, fits, ends, turnings, helper, futureField, sineTrace } from '../../../../core/gw/overlap.js';
import { rehearse, passes, gain } from '../../../../core/gw/rehearse.js';
import { availability } from '../../../../core/gw/answers.js';
import { every } from './w01-dkit.js';

const range = (n) => Array.from({ length: n }, (_, i) => i); const grid = (...lists) => lists.reduce((a, l) => a.flatMap((x) => l.map((y) => [...x, y])), [[]]); const { abs, exp, max, min } = Math;
const SETTINGS = [[0.3, 'flat'], [0.5, 'ramp'], [1, 'flat'], [1.5, 'ramp']].map(([a, pulse]) => ({ a, pulse, lam: 0.5, tau: 1 }));

/** Words struck at an even beat with one burning time: the lit ones are neighbours, and in mid-list there are [span / pace] of them or one more. */
export const matchCheck = (alike = true) => every(grid([0.7, 1.3, 2.2, 3.4, 4.6], [0.5, 0.8, 1.7, 2.9], [0.15, 0.55, 0.85]), ([k, pace, u]) => {
  const n = 14; const span = k * pace; const t = (8 + u) * pace; const now = alike ? burning({ span, pace, n }, t) : range(n).filter((i) => t >= i * pace && t < i * pace + span * (i % 2 ? 1.9 : 0.6)); const G = fits(span, pace);
  return (now.every((v, i) => !i || v === now[i - 1] + 1) && now.length >= G && now.length <= G + 1) || `${now} for ${G}`; });
/** From two steps on, one factor for every step further, and one step back is worth three steps on. */
export const meetCheck = (open = true) => every(grid(SETTINGS, [2, 3, 4, 5, -1, -2, -3]), ([o, d]) => { const F = overlaps({ ...o, L: 8, G: open ? 0 : 0.3 * peakOf(o) }); const want = d > 0 ? F[d] * exp(-o.a * o.tau) : F[2 - d]; const got = d > 0 ? F[d + 1] : F[d]; return abs(got - want) < 1e-6 || `${got} for ${want}`; });
/** From five words on: the links fall, then rise, and the weakest stands at (L - 1) / 2, or on both sides of it. */
export const rampCheck = (rest = Infinity) => every(grid(SETTINGS, [5, 6, 7, 8, 9, 10]), ([o, L]) => { const y = links({ ...o, L, rest }); const w = weakest(y).ties; const want = L % 2 ? [(L - 1) / 2] : [L / 2 - 1, L / 2]; return (JSON.stringify(w) === JSON.stringify(want) && turnings(y, 1e-6) === 1) || `weakest at ${w}, not ${want}`; });
/** Leave out the last link, and the others mirror each other (i and L - 1 - i are equal, no threshold); the last stands above all others. */
export const mirrorCheck = (open = true) => every(grid(SETTINGS, [5, 6, 7, 8, 9, 10]), ([o, L]) => { const y = links({ ...o, L, G: open ? 0 : 0.3 * peakOf(o) }); return (range(L - 2).every((i) => abs(y[i] - y[L - 3 - i]) < 1e-6) && y.at(-1) > max(...y.slice(0, -1)) + 1e-9) || y.map((v) => v.toFixed(4)).join(' '); });
/** The whole sum against a direct integration of the traces, word three to word L; the printed sum misses it. */
export const slipCheck = (whole = true) => every(grid([0.5, 1, 2], [5, 6], [1, 2], [2, 3]), ([a, L, j, more]) => { const o = { a, lam: 0.5, tau: 1, L }; const m = j + more; const h = 0.0025; const at = (k, t) => sineTrace(o, t - (k - 1)); let s = 0; for (let i = 0; i < m / h; i += 1) { const t = (i + 0.5) * h; let x = 0; for (let k = j + 2; k <= L; k += 1) x += at(k, t); s += h * at(j, t - 1) * x; } const f = futureField(o, j, m); return abs((whole ? f.whole : f.printed) - s) < 1e-5 || `${whole ? f.whole : f.printed} against ${s}`; });
export const D1 = Object.freeze({
  'w06d1.matches': P('in 60 settings the burning ones are neighbours, as many as fit or one more', () => matchCheck()),
  'w06d1.meeting': P('in 28 cases one factor for each step on, and one step back worth three on', () => meetCheck()),
  'w06d1.ramps': P('in 24 lists the links fall, then rise, with the weakest in the middle', () => rampCheck()),
  'w06d1.mirror': P('in 24 lists all links but the last mirror each other, and the last is the strongest', () => mirrorCheck()),
  'w06d1.slip': P('in 24 cases the whole sum meets the integral', () => slipCheck()),
});

const SIZES = [4, 6, 10, 15]; const FADE = [0.2, S70.a, 1.5]; const flat = (a) => ({ ...S70, a });
/** Without a threshold the last link has the smaller rivals, layer by layer, and wins. */
export const layerCheck = (open = true) => every(grid([0.2, S70.a, 1.5], ['flat', 'ramp'], SIZES), ([a, pulse, L]) => { const o = { ...S70, a, pulse, L }; const e = ends({ ...o, G: open ? 0 : 0.6 * peakOf(o) }); return (e.first.every((v, i) => v > e.last[i]) && e.ratio < 1) || `first over last ${e.ratio}`; });
/** The balance of the two sums changes sign once as the threshold rises; if the threshold spared the first link, never. */
export const crossCheck = (both = true) => every(grid(FADE, [4, 5, 6, 7, 8, 9, 10, 15]), ([a, L]) => { const o = { ...flat(a), L }; const P0 = peakOf(o); const free = ends(o).h; const u = range(24).map((i) => { const e = ends({ ...o, G: (P0 * (i + 0.5)) / 25 }); return (both ? e.h : free) - e.g; }); const n = u.filter((v, i) => i && v * u[i - 1] < 0).length; return n === 1 || `${n} crossings`; });
/** One peak of the ratio in 36 settings, 40 thresholds each. The helper curve of the proof, beyond the peak, is not so tame. */
export const peakCheck = (ratio = true) => every(grid(FADE, SIZES), ([a, L]) => { const o = { ...flat(a), L }; const P0 = peakOf(o); const Gs = range(40).map((i) => (P0 * (i + 0.5)) / 41); const all = Gs.map((G) => { const e = ends({ ...o, G }); return { ...e, right: overlaps({ ...o, G })[1] }; }); const eq = 1 / (L - 1);
  const runs = [0.3, 1, 5].map((rho) => all.map((e) => ((eq + rho * e.right) / (1 + rho * (e.right + e.h))) / ((eq + rho * e.right) / (1 + rho * (e.right + e.g))))); if (ratio) { const t = runs.map((r) => turnings(r, 1e-8)); return t.every((n) => n === 1) || `turns ${t}`; }
  const top = Gs[runs[1].indexOf(max(...runs[1]))]; const W = range(399).map((i) => (P0 * (i + 1)) / 400).filter((G) => G > top).map((G) => helper({ ...o, G })); const n = turnings(W, 1e-9); return n <= 1 || `the helper turns ${n} times`; });
const tripled = (r) => ({ ...r, cases: r.cases * 3 });
export const D2 = Object.freeze({
  'w06d2.layers': P('in 24 settings every layer of the last link is the thinner one', () => layerCheck()),
  'w06d2.cross': P('in 24 settings the two sums are equal at one threshold', () => crossCheck()),
  'w06d2.open': P('in 36 settings the lead has one peak over 40 thresholds', () => tripled(peakCheck())),
});

/** Of seven paces from 0 to 8 lags the best is one lag. Without the lag of the signal it is not. */
export const paceCheck = (lagged = true) => every(grid([1.5, 2, 3], [0.5, 1], [4, 5, 6, 7]), ([a, b, L]) => { const paces = [0, 0.25, 0.5, 1, 2, 4, 8]; const g = paces.map((w) => gain(w, { a, b, L, tau: lagged ? 1 : 0.05 })); const at = paces[g.indexOf(max(...g))]; return at === 1 || `best at ${at}`; });
/** With a long rest the links pass a level from both ends inward; without a rest they do not. */
export const endCheck = (rest = 12) => every(grid([0.8, 1, 1.2], [0.25, 0.3], [6, 7, 8, 9]), ([a, b, L]) => { const y = rehearse({ L, a, b, trials: 6, rest }).at(-1); const w = y.indexOf(min(...y)); return (w > 0 && w < L - 2 && turnings(y, 1e-6) === 1) || `lowest at ${w + 1} of ${L - 1}`; });
/** A known run in the middle: on each side of it one low place, at most two links away, when the traces fade by 1/e in one lag (a = 1). */
export const runCheck = (a = 1) => every(grid([10, 11, 12, 13], [2, 3], [0.5, 1, 2]), ([L, k, zk]) => { const known = range(k).map((i) => 5 + i); const y = rehearse({ L, a, trials: 5, known, zk })[4]; const before = y.slice(0, 4); const after = y.slice(4 + k); return (before.indexOf(min(...before)) >= 2 && after.indexOf(min(...after)) <= 1 && turnings(before, 1e-6) <= 1 && turnings(after, 1e-6) <= 1 && min(...known.map((j) => y[j - 1])) > max(...before, ...after)) || y.map((v) => v.toFixed(3)).join(' '); });
/** Beside a few weak others, three strong things leave each less available than one alone. */
export const towCheck = (joined = true) => every(grid([0.3, 0.6, 0.9], [0.01, 0.03, 0.05], [2, 4, 6]), ([v, weak, n]) => { const of = (k) => availability([...new Array(k).fill(v), ...new Array(n).fill(weak)], 0); return of(joined ? 1 : 3) > of(3) + 1e-6 || 'three things compete'; });
export const D3 = Object.freeze({
  'w06d3.meet': P('in 24 settings the best of seven paces is one lag', () => paceCheck()),
  'w06d3.ends': P('in 24 settings the links fall to one place inside and rise again', () => endCheck()),
  'w06d3.known': P('in 24 settings the known run has one low place on each side, at most two links away', () => runCheck()),
  'w06d3.tow': P('in 27 settings with a few weak others, one thing is more available than one of three', () => towCheck()),
});
export { passes };
