/**
 * The proofs of the dives w09d3 and w09d4 (pure). A finite run is a test, not a proof; each says over how many settings it was run. Every check takes its premise
 * as an argument, so the tests can remove it and see the check fail.
 */
import { P } from '../../../dive-kit.js';
import { passes, answer, beats, replies, nets, gesture } from '../../../../core/gw/races.js';
import { eighty, settled, back, inside, loop, chain, sixty } from '../../../../core/gw/opposites.js';
import { every } from './w01-dkit.js';

const range = (n) => Array.from({ length: n }, (_, i) => i); const grid = (...lists) => lists.reduce((a, l) => a.flatMap((x) => l.map((y) => [...x, y])), [[]]); const { abs, max, sign } = Math;

/** More flame shortens the first and the last wait and not the pipe, a wider valve only the last; under a d the line is never reached. Without the leak, as with sand, any trickle reaches it. */
export const waitCheck = (leak = true) => every(grid([0.5, 1, 1.5], [0.6, 1], [0.2, 0.6], [1.4, 2.5]), ([a, d, lag, k]) => { const p = { a, d, lag, g: 3, out: 0.3, I: k * a * d }; const [w, more, wide] = [answer(p), answer({ ...p, I: 1.5 * p.I }), answer({ ...p, g: 6 })]; const small = passes(0.9 * a * d, d, leak ? a : 1e-9);
  return (more.kettle < w.kettle && more.bath < w.bath && more.way === w.way && wide.kettle === w.kettle && wide.bath < w.bath && small === Infinity) || `${small}`; });
/** Over a line the larger is first; a later one is first exactly by the rule, and never if it starts after the first has passed. On a line at rest nobody is first. */
export const lineCheck = (line = true) => every(grid([1.2, 1.6, 2.5], [1.3, 2, 8], [0.5, 1], [0.1, 0.5, 1.5]), ([k, m, d, late]) => { const D = line ? d : 0; const [I1, I2] = [k * d, k * m * d]; const [t1, t2] = [passes(I1, D), passes(I2, D)]; return (t2 < t1 && (late + t2 < t1) === beats(I1, I2, late, D) && (late < t1 || late + t2 > t1)) || `${t1} ${t2}`; });
/** The reply behind the narrow valve would reach its line alone, and does not beside the wide one; without the cold water it does. */
export const maskCheck = (cold = true) => every(grid([1.8, 2, 2.4], [2.2, 2.6], [1.15, 1.25], [0.6, 0.8]), ([I, gA, gB, c]) => { const p = { I, d: 1, gA: gA / (I - 1), gB: gB / (I - 1), low: 0.5, c: cold ? c : 0 }; const top = (q) => q.B.reduce((a, v) => max(a, v), 0); const [both, one] = [top(replies(p, 9)), top(replies({ ...p, gA: 0 }, 9))]; return (one > 1 && both < 1) || `${one} ${both}`; });
/** Ten pebbles among three: at most one answers, and only with more than half. If only half of the others count against a claim, several do. */
export const mostCheck = (all = true) => every(grid(range(11), range(11)).filter(([a, b]) => a + b <= 10).map(([a, b]) => [a, b, 10 - a - b]), (I) => { const n = all ? nets(I) : I.map((v) => 1.5 * v - 5); const up = range(3).filter((i) => n[i] > 0); return (up.length <= 1 && up.every((i) => I[i] > 5) && I.every((v, i) => v <= 5 || up.includes(i))) || `${up}`; });
/** The strings' speeds keep the proportions of the drums at every moment, whatever the command; if one string lags behind another, they do not. */
export const gestureCheck = (same = true) => every(grid([1.5, 2, 5, 9], [1, 2, 3], [[0.2, 0.5, 0.3], [0.6, 0.1, 0.3]]), ([I, b, p]) => { const q = gesture({ I, p, b, T: 4 }); const o = same ? q : gesture({ I, p, b: 2 * b, T: 4 }); const bad = range(400).find((m) => abs(q.V[0][m] * p[1] - o.V[1][m] * p[0]) > 1e-9); return bad === undefined || `at step ${bad}`; });
export const D3 = Object.freeze({
  'w09d3.kettle': P('in 24 settings each wait shortens as said, and a small flame never arrives', () => waitCheck()),
  'w09d3.line': P('in 54 races the later one is first exactly by the rule', () => lineCheck()),
  'w09d3.mask': P('in 24 settings the narrow reply shows alone and not beside the wide one', () => maskCheck()),
  'w09d3.most': P('of all 66 ways to share ten pebbles none has two winners', () => mostCheck()),
  'w09d3.gesture': P('in 24 runs the proportions hold at every step', () => gestureCheck()),
});

const S = eighty();
/** The side with the stronger pump comes out ahead; with a very strong squeeze that stops the pump and a lead for the weaker it does not. */
export const pairCheck = (mild = true) => every(range(80), (i) => { const [a, d] = S.needs[i]; const p = mild ? S.sets[i] : { mode: 'subtract', g: 30, b: 0.5 }; const [x, y] = settled(p, a, d, mild ? [0, 0] : a < d ? [0.7, 0] : [0, 0.7], 30); return sign(x - y) === sign(a - d) || `${x} ${y}`; });
/** After the pain x rises again and not over its rest; with a resting beat on the other side that stops as well, it goes over. */
export const reliefCheck = (two = true) => every(range(80), (i) => { const p = S.sets[i]; const [t, pain] = S.pains[i]; const r = back(p, t, pain, two ? 0 : 0.5, 0); return (r.low < r.rest - 1e-4 && r.high > r.low + 1e-4 && r.high <= r.rest + 1e-3 && inside(p, t, 0)) || `${r.high} over ${r.rest}`; });
/** From 24 starts the need settles near a third; without the act it does not. */
export const loopCheck = (act = true) => every(grid(range(8).map((i) => 0.05 + 0.12 * i), [0, 0.3, 0.6]), ([n, x]) => { const v = loop(act, 60, 0.02, [x, n, 0]).N.at(-1); return (v > 0.3 && v < 0.36) || `${v}`; });
/** With the rail the pull arrives stronger at the sixth pole, and the rail alone stays under the slack. */
export const poleCheck = (rail = true) => every(sixty(), (g) => { const C = rail ? 0.12 : 0; const [a, b, c] = [chain({ g }), chain({ g, rail: C }), chain({ g, rail: C, I: 0 })].map((s) => s.at(-1)); return (b > a && c < 0.15) || `${a} ${b}`; });
export const D4 = Object.freeze({
  'w09d4.pair': P('in 80 settings the side with the stronger pump is ahead', () => pairCheck()),
  'w09d4.relief': P('in 80 settings it comes back and not over its rest', () => reliefCheck()),
  'w09d4.loop': P('from 24 starts the need settles near a third', () => loopCheck()),
  'w09d4.poles': P('in 60 settings the rail helps and stays silent alone', () => poleCheck()),
});
