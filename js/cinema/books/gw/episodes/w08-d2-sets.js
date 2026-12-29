/**
 * Dive w08d2: a chain of beacons at night. Eleven earth mounds, each with an iron fire basket on a pole; they stand for hills 0, 10, 20 ... 100 (in one scene for
 * hills 0 to 10). A flame is as high as its fire is strong, HIGH for a fire of 1. In front of a hill a small board can show the light that arrived.
 */
import { set, note, slab, bar, lathe, rails, slate, clamp01, range, TOP, T4, T5, room } from './w03-dkit.js';
import { plate, soft, go } from './w07-dives-kit.js';
import * as V from './w08-dives-values.js';

const { max, min, round, sin, floor } = Math; const NIGHT = { wall: '#2c3445', joint: '#222938', bed: '#20261f' };
export const HIGH = 0.5; const FOOT = 0.72; export const xOf = (i) => -2.7 + 0.54 * i; const zOf = (i) => (i % 2 ? 0.28 : -0.12);
const leaf = (h, w) => range(11).map((i) => { const u = i / 10; return [w * sin(Math.PI * u ** 0.6) * (1 - 0.35 * u), h * u]; });
/** Hill i with its basket and a fire of strength f (it flickers a little; its mean height is true). */
function hill(q, i, f, l) {
  const [x, z] = [xOf(i), zOf(i)]; const flick = [0, 0.012, 0.02, 0.008, -0.012, -0.02][floor(l * 7 + i * 2) % 6]; const h = HIGH * f; const w = 0.05 + 0.05 * min(1.6, f); const b = [x, TOP + FOOT, z];
  return [lathe(`${q}-hill${i}-mound`, [x, TOP, z], [[0, 0], [0.31, 0], [0.27, 0.12], [0.17, 0.25], [0.07, 0.31], [0, 0.32]], 'earth', i % 2 ? '#4f5b38' : '#445031', { channel: 1, g: 30 }), bar(`${q}-hill${i}-pole`, [x, TOP + 0.28, z], [x, TOP + 0.58, z], 0.02, 'iron', '#596069', { g: 6 }),
    lathe(`${q}-hill${i}-basket`, [x, TOP + 0.56, z], [[0, 0], [0.05, 0], [0.105, 0.15], [0.09, 0.15], [0.045, 0.02], [0, 0.02]], 'iron', '#6d747d', { g: 14 }), lathe(`${q}-hill${i}-logs`, [x, TOP + 0.6, z], [[0, 0], [0.05, 0], [0.078, 0.1], [0, 0.12]], 'wood', f > 0.02 ? '#a4532a' : '#3a2a1e', { g: 10 }),
    ...(f > 0.02 ? [lathe(`${q}-hill${i}-fire`, b, leaf(h, w * (1 + 2 * flick)), 'wax', '#ff9a2e', { channel: 3, g: 24 }), lathe(`${q}-hill${i}-core`, [x, b[1], z + w * 0.75], leaf(h * 0.55, w * 0.5), 'wax', '#ffe9a6', { channel: 3, g: 8 })] : [])];
}
const night = (q, fires, l, far = '100', [y, z] = [0.17, 0.95]) => [...room(q, NIGHT), ...plate(`${q}-first`, '0', [xOf(0), TOP + y, z], 0.26, 0.3), ...plate(`${q}-last`, far, [xOf(10) - 0.03, TOP + y, z], 0.54, 0.3), ...range(11).flatMap((i) => hill(q, i, fires[i], l))];
/** The message runs from hill 0 to hill 100 in `dur` seconds from `at` on: the drawn fires it has reached. */
const ran = (l, at, dur) => floor(go(l, at, at + dur) * 10 + 1e-9); const lit = (values, n) => values.map((v, i) => (i <= n ? v : 0));
const ten = (run) => V.TEN.map((m) => run.sent[m]); const pow = (v) => V.TEN.map((m) => v ** m);

/* 1. In proportion. */
export const driftAt = (l) => 1 + 0.01 * sin((l - T5[4]) * 2.1);
export function fadeFires(l) {
  if (l < T5[1]) return lit(ten(V.share(1)), ran(l, 1.0, 1.4)); if (l < T5[2]) { const s = l < T5[1] + 1.6 ? 0.5 : 1.5; return lit(ten(V.share(1)).map((v) => v * s), ran(l, s < 1 ? T5[1] + 0.1 : T5[1] + 1.6, 0.8)); }
  if (l < T5[3]) return lit(ten(V.share(0.99)), ran(l, T5[2] + 0.1, 0.9)); if (l < T5[4]) return lit(ten(V.share(1.01)), ran(l, T5[3] + 0.1, 0.9)); return pow(driftAt(l));
}
const end = (v) => V.r2(V.share(v).sent[100]);
const fadeSet = set('fb', (l) => [...night('fb', fadeFires(l), l), ...slate('fb', l, [['hills 0, 10, 20 ... 100', 0, 'grey'], [`factor 0.99       hill 100: ${end(0.99)}`, T5[2] + 0.8, 'ice'], [`factor 1.01       hill 100: ${end(1.01)}`, T5[3] + 0.8, 'rose'], [l > T5[4] ? `factor ${(round(driftAt(l) * 1000) / 1000).toFixed(3)}      hill 100: ${V.r2(driftAt(l) ** 100)}` : '', T5[4], 'gold']])],
  (l) => [note(l < T5[1] ? 'a fire is a node of the nerve, a stretch of dark the way between' : l < T5[2] ? 'first a small fire, then a large one; here nothing is lost on the way' : l < T5[4] ? 'the numbers are ours: what one stretch does, a hundred times over' : 'his words are cautious: this form of the idea must be modified', l)]);

/* 2. A full pile above a mark. */
const GAUGE = 0.42; const board = (q, i, z) => { const x = xOf(i); const zz = zOf(i) + 0.42; return [slab(`${q}-gauge${i}-board`, 'wood', '#1d1711', [x, TOP + 0.28, zz], [0.2, 0.56, 0.03], { g: 8 }), ...(z > 0.004 ? [slab(`${q}-gauge${i}-light`, 'wax', z > V.SEEN ? '#ffe9b0' : '#8a8f98', [x, TOP + 0.02 + (GAUGE * z) / 2, zz + 0.04], [0.09, GAUGE * z, 0.01], { channel: 3, g: 6 })] : []), bar(`${q}-gauge${i}-mark`, [x - 0.1, TOP + 0.02 + GAUGE * V.SEEN, zz + 0.13], [x + 0.1, TOP + 0.02 + GAUGE * V.SEEN, zz + 0.13], 0.012, 'wax', '#ff4d3d', { channel: 3, g: 6 })]; };
export const TRIES = Object.freeze([0.31, 0.99, 1.2]);
/** What burns and what arrived at the moment l (hills 0, 10 ... 100; from the fourth caption on hills 0 to 10): { v, rule, fires, came } */
export function fullAt(l) {
  const of = (v, at, dur, rule = 'full') => { const run = V[rule](v); const n = ran(l, at, dur); const step = l < T5[3] ? 10 : 1; return { v, rule, fires: range(11).map((i) => (i <= n ? run.sent[step * i] : 0)), came: range(11).map((i) => (i && i <= n ? run.came[step * i] : 0)) }; };
  if (l < T5[2]) return of(0.6, 1.0, 1.5); if (l < T5[3]) { const k = min(2, floor((l - T5[2]) / 0.8)); return of(TRIES[k], T5[2] + 0.8 * k, 0.5); } if (l < T5[4]) return of(0.25, T5[3] + 0.1, 0.6);
  return l < T5[4] + 1.5 ? of(0.6, T5[4] + 0.1, 0.6, 'share') : of(0.6, T5[4] + 1.5, 0.6);
}
const fullSet = set('fp', (l) => { const s = fullAt(l); const q = 'fp'; return [...night(q, s.fires, l, l < T5[3] ? '100' : '10', [1.72, -0.68]), ...range(10).flatMap((i) => board(q, i + 1, min(1.2, s.came[i + 1]))), ...slate(q, l, [['red mark: 0.3          fire at hill 100', 0, 'grey'], [`factor 0.6                       ${V.r2(V.full(0.6).sent[100])}`, 2.6, 'ice'], [l < T5[2] ? '' : `factor ${TRIES.slice(0, l < T5[3] ? min(3, floor((l - T5[2]) / 0.8) + 1) : 3).map((v) => V.r2(v)).join(', ').padEnd(26)}${V.r2(V.full(1.2).sent[100])}`, T5[2] + 0.1, 'gold'], [`factor 0.25                      ${V.r2(V.full(0.25).sent[100])}`, T5[3] + 0.6, 'rose'], [l < T5[4] ? '' : `now 0.6, ${s.rule === 'share' ? 'in proportion' : 'full pile'}`, T5[4], 'chalk']])]; },
  (l) => [note(l < T5[1] ? 'this rule is ours to add; at the start of a fibre he uses such spikes himself' : l < T5[2] ? 'pale bar on a board: the light that arrived from the hill before' : l < T5[3] ? 'our runs, a hundred hills each; errors do not add up' : l < T5[4] ? 'now hills 0 to 10, one by one: the light dies at hill 1' : 'first in proportion, then with full piles: the same loss each time', l)]);

/* 3. A graded fire with a ceiling. In the first two captions and the last the hills are 0 to 10, one by one. */
const CEIL = 1.3; const SEEDS = 6; export const GENTLE = Object.freeze([0.5, 0.8, 1.2]); const first = (run) => range(11).map((m) => run.sent[m]);
export const nearAt = (l) => l < T5[2] || l >= T5[4];
export function gradedFires(l) {
  const two = (at) => { const strong = l >= at + 1.6; return lit(first(V.steep(0.8, { start: strong ? 2.5 : 0.4 })), ran(l, strong ? at + 1.6 : at, 1.0)); };
  if (l < T5[1]) return lit(first(V.steep(0.8, { start: 0.4 })), ran(l, 1.0, 1.4)); if (l < T5[2]) return two(T5[1] + 0.1); if (l < T5[3]) return ten(waver(floor((l - T5[2]) / 0.45) % SEEDS)); if (l < T5[4]) return ten(V.gentle(GENTLE[min(2, floor((l - T5[3]) / 0.8))])); return two(T5[4] + 0.1);
}
export const waver = (k) => V.steep(0.8, { wobble: 0.1, seed: 8 + k });
const gradedSet = set('gc', (l) => { const q = 'gc'; const y = TOP + FOOT + HIGH * CEIL; const k = min(3, floor((l - T5[3]) / 0.8) + 1); const s = V.steep(0.8, { start: 0.4 }).sent[10]; return [...night(q, gradedFires(l), l, nearAt(l) ? '10' : '100'), rails(`${q}-ceiling-line`, [[[-2.95, y, -0.3], [2.95, y, -0.3]], [[-2.95, TOP, -0.3], [-2.95, y, -0.3]], [[2.95, TOP, -0.3], [2.95, y, -0.3]]], 0.012, 'iron', '#d9e2ea', { g: 16 }),
  ...slate(q, l, [[nearAt(l) ? 'hills 0 to 10, one by one' : 'hills 0, 10, 20 ... 100', 0, 'grey'], [`start 0.4 or 2.5       hill 10: ${V.r2(s)}`, T5[1] + 2.4, 'ice'], ['ten percent either way: it holds', T5[2] + 1.2, 'gold'], [l < T5[3] ? '' : `gentle, factor ${GENTLE.slice(0, k).map((v) => v.toFixed(1)).join('   ')}`, T5[3], 'rose'], [l < T5[3] ? '' : `        level  ${GENTLE.slice(0, k).map((v) => V.r2(V.level(v))).join('  ')}`, T5[3], 'rose']])]; },
  (l) => [note(l < T5[1] ? 'the iron line is the ceiling, 1.3; the curve is ours, each stretch keeps 0.8' : l < T5[2] ? 'a start of 0.1 would die: below some point the light is not built up' : l < T5[3] ? 'six runs of ours, one after another; no two waver alike' : l < T5[4] ? 'gentle: no sharp rise at small light; the level is 1.3 less 0.3 over the factor' : 'the author\'s premise has neither; so the rejection was too wide', l)]);

/* 4. What the chain carries. */
const SLEEVE = '#e9e2cf'; const sleeves = (q, o) => (o > 0.02 ? range(10).map((i) => { const [a, b] = [0.13, 0.87].map((u) => [xOf(i) + 0.54 * u, TOP + 0.46, zOf(i) + (zOf(i + 1) - zOf(i)) * u]); return bar(`${q}-line-sleeve${i}`, a, b, 0.062, 'wax', SLEEVE, { alpha: o, g: 14, float: 'a sleeve round the line' }); }) : []);
const line = (q) => rails(`${q}-line-cord`, [range(11).map((i) => [xOf(i), TOP + 0.46, zOf(i)])], 0.017, 'iron', '#c9a25a', { g: 20 });
const VOICES = [2, 5, 8]; export const sheathAt = (l) => (l < T4[1] ? 1 : l < T4[1] + 1.5 ? 0 : soft(l, T4[1] + 1.5, T4[1] + 1.9));
/** Side torches whose light runs to the line; a sleeve stops it. */
const voices = (q, o, on) => VOICES.flatMap((i) => { const x = xOf(i) + 0.27; const from = [x, TOP + 0.46, 1.0]; const to = [x, TOP + 0.46, o > 0.5 ? 0.24 : 0.1]; return [bar(`${q}-voice${i}-stick`, [x, TOP, 1.05], [x, TOP + 0.4, 1.05], 0.022, 'wood', '#6b4a2c'), lathe(`${q}-voice${i}-flame`, [x, TOP + 0.39, 1.05], leaf(0.22, 0.05), 'wax', '#ff7a4a', { channel: 3 }), ...(on ? [bar(`${q}-voice${i}-ray`, from, to, 0.012, 'wax', '#ff7a4a', { channel: 3, g: 8, float: 'light of a side torch' })] : [])]; });
export const PACE = 0.32; export const LIGHTS = Object.freeze({ left: 2, right: 1 });
export function carryFires(l) {
  if (l < T4[1]) { const s = (l * 7) % 13; return range(11).map((i) => max(0, 1 - Math.abs(s - i) / 1.3)); }
  if (l < T4[2]) { const loose = sheathAt(l) < 0.5; return range(11).map((i) => (loose && VOICES.some((v) => i === v || i === v + 1) ? 0.6 : 0)); }
  if (l < T4[3]) { const big = l >= T4[2] + 1.6; const n = ran(l, T4[2] + (big ? 1.6 : 0.1), 0.9); const run = first(V.full(0.6)); return lit(run.map((v, i) => (i ? v : big ? 2 : 0.6)), n); }
  const t = (l - T4[3] - 0.3) / PACE; return range(11).map((i) => { const d = Math.abs(i - 5); return t < 0 ? 0 : t >= d * V.wait(i < 5 ? LIGHTS.left : LIGHTS.right) ? 1 : 0; });
}
const carrySet = set('cw', (l) => { const q = 'cw'; const o = sheathAt(l); const side = l > T4[1] - 0.2 && l < T4[2]; return [...night(q, carryFires(l), l, '10'), line(q), ...sleeves(q, o), ...(side ? voices(q, o, l > T4[1] + 0.2) : []),
  ...slate(q, l, [['gap, sleeve, gap: a new fire at each', 0, 'grey'], [l > T4[1] ? (o > 0.5 ? 'with sleeves: side lights are stopped' : 'bare line: side lights break in') : '', T4[1] + 0.2, 'rose'], [`first fire 0.60 or 2.00    last: ${V.r2(V.full(0.6).sent[10])}`, T4[2] + 1.0, 'ice'], [`left, light 2:  ${V.r2(V.wait(2))} from hill to hill`, T4[3] + 1.4, 'gold'], [`right, light 1: ${V.r2(V.wait(1))} from hill to hill`, T4[3] + 1.4, 'gold']])]; },
  (l) => [note(l < T4[1] ? 'proposed 1925, tested 1939 and 1949; far faster than a bare fibre' : l < T4[2] ? 'price of the sleeve, he adds: a covered line cannot take new inputs' : l < T4[3] ? 'a real nerve tells strength by how often it fires; one fire cannot' : 'our cell: it fills until a threshold; units of its own', l)]);
export const SETS = Object.freeze({ fade: fadeSet, full: fullSet, graded: gradedSet, carry: carrySet });
