/**
 * The proofs of the dives w09d1 and w09d2 (pure). A finite run is a test, not a proof: each says over how many settings it was run. Every check takes its
 * premise as an argument, so the tests can remove it and see the check fail.
 */
import { P } from '../../../dive-kit.js';
import { run, onset } from '../../../../core/gw/brake.js';
import { lastOver, limitTime, netIn, turns, channel, roof, gate, even } from '../../../../core/gw/twotanks.js';
import { GATE, spill, rimsOf, band, streams, blend, seen } from '../../../../core/gw/weirs.js';
import { every } from './w01-dkit.js';

const range = (n) => Array.from({ length: n }, (_, i) => i); const grid = (...lists) => lists.reduce((a, l) => a.flatMap((x) => l.map((y) => [...x, y])), [[]]); const { abs, max, exp } = Math;
const JAR = { a: 1, b: 1, d: 1.5, G: 0.4, Om: 0.3 };

/** A pour that grows ever more slowly gives one rise and one fall; one that comes and goes does not. */
export const riseCheck = (bends = true) => every(grid([0.8, 1.25, 2], [0.3, 0.8], [0.5, 1, 2], [0.4, 1.5]), ([g, s, A, c]) => { const p = { ...JAR, g, s, d: 1.5 * g }; const I = bends ? (t) => 0.6 + A * (1 - exp(-c * t)) : (t) => 0.6 + A * (1 + Math.sin(3 * t)); const q = run({ ...p, I, T: 14 }); return (turns(q.X, 1e-6) === 1 && turns(netIn(p, I, q), 1e-6) <= 1) || `${turns(q.X, 1e-6)} turns`; });
/** A stronger pour lifts the cork sooner, never sooner than the lag; the spell's end tends to the limit. */
export const pourCheck = (lag = true) => every(grid([0.8, 1.25, 2], [0.3, 0.8], [0.6, 0.9, 1.5, 4]), ([g, s, I]) => { const p = { ...JAR, g, s, d: 1.5 * g }; const [S, S2] = [onset(p, I), onset(p, 1.3 * I)]; const end = lag ? limitTime(p) : limitTime(p, true); return (S2 < S && S2 > s && end !== null && abs(lastOver(p, 1e9) - end) < 1e-4) || `${S} ${S2} ${end}`; });
/** Whatever the brook does, the spout never gives more than its roof; steep: the flap takes at least as much as the board lets over. */
export const flapCheck = (steep = true) => every(grid([0.3, 0.5, 0.8, 1], [0.2, 0.5], [1, 1.5], [1, 2]), ([share, theta, eta, G]) => { const c = { share, theta, eps: 0.05, eta, kappa: steep ? eta : 0.2 * eta, G }; const top = max(...range(401).map((k) => channel((k / 50) * G, c))); return top <= roof(c) + 1e-12 || `${top} over ${roof(c)}`; });
/** Over the even pour nothing gets out, under it something does. */
export const raceCheck = (head = true) => every(grid([1, 1.2], [0.2, 0.4, 0.8], [1.3, 1.6], [1.02, 2, 20]), ([la, tau, high, k]) => { const c = { la, nu: 1, tau, eta: 1, kappa: exp(tau), Om: 0.4, G: 0.4 * high * la }; const I0 = even(c); const used = head ? c : { ...c, tau: 0 }; const most = (I) => max(...range(600).map((j) => gate(used, I, 10 * (j / 599) ** 2).out)); return (most(k * I0) === 0 && most(0.95 * I0) > 0) || `${most(k * I0)}`; });
export const D1 = Object.freeze({
  'w09d1.rise': P('in 36 runs the level rises once and falls once', () => riseCheck()),
  'w09d1.pours': P('in 24 cases a stronger pour lifts the cork sooner', () => pourCheck()),
  'w09d1.flap': P('in 32 channels the spout stays under its roof', () => flapCheck()),
  'w09d1.race': P('in 36 races no water gets out above the even pour', () => raceCheck()),
});

const ALL = range(21).flatMap((i) => range(21 - i).map((j) => [i / 20, j / 20, (20 - i - j) / 20]));
/** For every picture in steps of a twentieth: no pour of one litre spills less than the right picture; without the fixed litre a weaker pour does. */
export const rimCheck = (litre = true) => every(ALL, (s) => { const rims = rimsOf(GATE.theta, 0.05); return spill(litre ? s : s.map((v) => 0.8 * v), rims) >= spill(GATE.theta, rims) - 1e-12 || `${s} spills less`; });
/** In the tuned light and in one half as strong again, all three streams run for no picture far from the learned one; without the upper marks, in the brighter light, they do. */
export const markCheck = (upper = true) => every(grid(ALL.filter((s) => s.some((v, i) => abs(v - GATE.theta[i]) > 0.07)), [1, 1.5]), ([s, light]) => !streams(s, light, 1, upper ? GATE : { ...GATE, eps: 9 }).every((v) => v === 1) || `${s} passes`);
/** The window's lower edge is the same part of every learned share. */
export const boardCheck = (learned = true) => every(grid([0, 1, 2], [0.9, 1, 1.25, 1.5], [0.8, 1, 1.2]), ([i, light, step]) => { const [a] = band(i, light, step, learned ? GATE : { ...GATE, theta: [0.5, 0.3, 0.2], K: 1 + i }); return abs(a / GATE.theta[i] - (0.9 * step) / light) < 1e-9 || `${a}`; });
/** The window slides down as the light grows, and stands still if boards and marks grow with it. */
export const bandCheck = (step = true) => every(grid([0, 1, 2], range(8)), ([i, k]) => { const f = 1.1 + 0.2 * k; const [a, b] = band(i, 1); const [c, d] = band(i, f); const [e, h] = band(i, f, step ? f : 1); return (abs(c * f - a) < 1e-9 && d < b && abs(e - a) < 1e-9 && abs(h - b) < 1e-9) || `${e} ${h}`; });
/** Two memories: the mean picture tops every board when the light is over the sum of the pulls; each pure one sticks at a board. */
export const blendCheck = (over = true) => every(grid([0.4, 0.6, 0.8], [0.3, 0.45, 0.6], [1.05, 1.1, 1.2]), ([p, q, k]) => { const pics = [[0.6, 0.3, 0.1], [0.1, 0.3, 0.6]]; const m = blend(pics, [p, q], (over ? k : 1 / k) * (p + q)); const top = (s) => s.every((v, i) => v > m.edges[i]); return (top(m.mean) && !top(pics[0]) && !top(pics[1])) || 'wrong'; });
/** The dividing circuit keeps shares at every light when all inputs brake with one strength. */
export const divideCheck = (equal = true) => every(grid([0.2, 0.5, 0.8], [0.1, 0.4], [0.1, 1, 10, 100]), ([u, v, C]) => { const s = [u, (1 - u) * v, (1 - u) * (1 - v)]; const x = seen(s, C, [1, 1, 1], equal ? null : [[1, 0.2, 1], [1, 1, 2], [0.5, 1, 1]]); const all = x.reduce((a, b) => a + b, 0); return x.every((w, i) => abs(w / all - s[i]) < 1e-9) || `${x}`; });
export const D2 = Object.freeze({
  'w09d2.rims': P('none of 231 pictures spills less than the right one', () => rimCheck()),
  'w09d2.marks': P('in 448 cases, two lights, no picture off by over 0.07 passes', () => markCheck()),
  'w09d2.boards': P('in 36 cases the lower edge is one part of the learned share', () => boardCheck()),
  'w09d2.band': P('in 24 cases the window slides, or stands if boards follow', () => bandCheck()),
  'w09d2.blend': P('in 27 cases the mean passes and each pure picture sticks', () => blendCheck()),
  'w09d2.divide': P('in 24 cases division keeps the shares at any light', () => divideCheck()),
});
