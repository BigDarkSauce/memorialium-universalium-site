/**
 * Dive w06d3: water. A glass wave tank with two plungers and a staff; a floating bridge of nine boats between two shores, on which a deck is laid for every link
 * that has reached the level; two canals with three boats each, chained or not.
 */
import { set, room, note, slab, bar, rails, text, slate, clamp01, range, TOP, T4, T5, PALE } from './w03-dkit.js';
import { go, soft } from './w06-dives-kit.js';
import * as V from './w06-dives-values.js';

const { exp, max, floor, sin } = Math; const SEA = '#2f7fb8'; const OAK = '#8a6238';
export const TANK = Object.freeze({ x1: -2.05, x2: 1.35, base: 0.86, A: 0.33, wide: 0.27, end: 2.55, lag: 1.1 });
/** One showing for every caption: [when word one is shown, how many lags later word two is]. */
export const SHOW = Object.freeze([[1.0, null], [4.2, 1], [7.7, 0], [10.8, 2], [14.4, 1]].map(([one, later], k) => Object.freeze({ k, one, two: later === null ? null : one + later * TANK.lag })));
export const showing = (l) => { let s = SHOW[0]; T5.forEach((t, k) => { if (l >= t) s = SHOW[k]; }); return s; };
const bump = (d, w) => exp(-((d / w) ** 2));
/** Height of the water over its rest at x: the wave of word one on its way, and the swell of word two where it is made. */
export function swell(x, l) {
  const s = showing(l); const t = l - s.one; const c = TANK.x1 + ((TANK.x2 - TANK.x1) * t) / TANK.lag; const grown = clamp01((t + 0.22) / 0.3); const gone = 1 - clamp01((c - 1.75) / 0.6);
  return TANK.A * ((t > -0.22 ? grown * gone * bump(x - c, TANK.wide) : 0) + (s.two === null ? 0 : bump(l - s.two, 0.24) * bump(x - TANK.x2, TANK.wide)));
}
/** The highest water at the staff so far in this showing. */
export const highest = (l) => { const s = showing(l); let h = 0; for (let t = T5[s.k]; t <= l; t += 0.05) h = max(h, swell(TANK.x2, t)); return max(h, swell(TANK.x2, l)); };
const dip = (l, at) => (at === null ? 0 : bump(l - at, 0.24));
function plunger(id, x, name, d) { const y = TOP + 1.72 - 0.6 * d; return [bar(`${id}-rod`, [x, y, -0.16], [x, TOP + 2.045, -0.16], 0.026, 'iron', '#a9b0b6'), slab(`${id}-wedge`, 'wood', '#c98f45', [x, y - 0.13, -0.16], [0.36, 0.3, 0.3], { g: 14 }), slab(`${id}-plate`, 'wood', '#22180f', [x, TOP + 2.0, -0.05], [0.95, 0.27, 0.04], { g: 10 }), text(`${id}-name`, name, [x, TOP + 2.0, 0.04], 0.23, PALE)]; }
const waveSet = set('sw', (l) => { const q = 'sw'; const s = showing(l); const T = TANK; const top = range(57).map((i) => { const x = -T.end + (i * 2 * T.end) / 56; return [x, T.base - 0.36 + swell(x, l)]; }); const mark = TOP + T.base + highest(l); const g = (w) => V.r3(V.GAIN(w));
  return [...room(q, { wall: '#5f6a6e', joint: '#424b4f', bed: '#2f3538' }), slab(`${q}-tank-stand`, 'wood', '#5a3f28', [0, TOP + 0.16, 0], [5.6, 0.32, 0.74], { g: 60 }), ...[-1, 1].map((k) => slab(`${q}-tank-end${k + 1}`, 'wood', OAK, [k * 2.66, TOP + 1.22, 0], [0.12, 1.8, 0.62], { g: 24 })), slab(`${q}-tank-beam`, 'wood', OAK, [0, TOP + 2.09, -0.16], [5.44, 0.1, 0.16], { g: 30 }),
    { id: `${q}-tank-water`, kind: 'extrude', material: 'wax', channel: 3, tint: SEA, pos: [0, TOP + 0.34, 0], outline: [[-T.end, 0], [T.end, 0], ...[...top].reverse()].map(([x, y]) => [x, y]), depth: 0.5, bevel: 0, g: 90 }, rails(`${q}-tank-rim`, [[[-2.6, TOP + 0.34, 0.31], [2.6, TOP + 0.34, 0.31]]], 0.02, 'brass', '#caa74e'),
    ...plunger(`${q}-one`, T.x1, 'one', dip(l, s.one)), ...plunger(`${q}-two`, T.x2, 'two', dip(l, s.two)),
    slab(`${q}-staff-board`, 'wood', '#f3efe2', [T.x2 + 0.36, TOP + 1.05, 0.33], [0.13, 1.42, 0.03], { g: 12 }), ...(highest(l) > 0.03 ? [rails(`${q}-staff-mark`, [[[T.x2 + 0.2, mark, 0.37], [T.x2 + 0.52, mark, 0.37]]], 0.026, 'brass', '#ff3b2f', { channel: 3, float: 'a mark on the staff at the highest water' })] : []),
    ...slate(q, l, [['gain of a right link, by pace', 0, 'ice'], [`one lag apart     ${g(1)}`, T5[1], 'gold'], [`at the same time  ${g(0)}`, T5[2], 'rose'], [`two lags apart    ${g(2)}`, T5[3], 'rose'], [`0.5: ${g(0.5)}   4: ${g(4)}   8: ${g(8)}`, T5[4], 'chalk']])]; },
  (l) => [note(l < T5[1] ? 'a likeness of ours; red mark: the highest water at place two' : l < T5[4] ? 'our runs: five letters, shown once; waves add, the law multiplies' : `at a quarter of a lag the links even lost a little: ${V.r3(V.GAIN(0.25))}`, l)]);

/** Still water in a bed: a block of it, seen from the side. */
const pool = (id, x, y0, y1, z, w, d) => ({ id, kind: 'extrude', material: 'wax', channel: 1, tint: SEA, pos: [x, TOP + y0, z], outline: [[-w / 2, 0], [w / 2, 0], [w / 2, y1 - y0], [-w / 2, y1 - y0]], depth: d, bevel: 0, g: 90 });
/** The floating bridge. laid: for every boat the trial at which its deck came; clock: the trial now (with a fraction). */
export const BOAT = Object.freeze({ n: 9, step: 0.52, x: (i) => -2.08 + 0.52 * i });
const HULL = [[-0.13, 0], [0.13, 0], [0.2, 0.12], [0.215, 0.36], [-0.215, 0.36], [-0.2, 0.12]];
function bridge(q, clock, laid, l) {
  const bob = (i) => 0.012 * sin(l * 1.7 + i * 0.9); const deck = 0.6;
  return [pool(`${q}-river-water`, 0, 0, 0.36, 0.05, 4.72, 1.1), ...[-1, 1].map((k) => slab(`${q}-shore${k + 1}-stone`, 'stone', '#9b9282', [k * 2.66, TOP + 0.335, 0.05], [0.6, 0.67, 1.2], { g: 50 })),
    ...range(BOAT.n).flatMap((i) => { const known = laid[i] === 1 && V.KNOWN.includes(i + 1); const u = known ? 1 : clamp01((clock - laid[i]) / 0.5); const x = BOAT.x(i); const y = TOP + 0.24 + bob(i); const up = 0.45 * (1 - u) ** 2;
      return [{ id: `${q}-boat${i + 1}-hull`, kind: 'extrude', material: 'wood', channel: 1, tint: '#7b4a2c', pos: [x, y, 0.05], outline: HULL, depth: 1.1, bevel: 0.01, g: 24, float: 'a boat afloat' }, text(`${q}-boat${i + 1}-name`, String(i + 1), [x, y + 0.19, 0.68], 0.22, PALE),
        ...(u > 0 ? [slab(`${q}-boat${i + 1}-deck`, 'wood', known ? '#f0c040' : '#e4c79a', [x, TOP + deck + 0.03 + bob(i) + up, 0.05], [0.49, 0.08, 0.8], { g: 14, float: 'a piece of deck on boats afloat' }), slab(`${q}-boat${i + 1}-sign`, 'wood', '#22180f', [x, TOP + deck + 0.24 + bob(i) + up, 0.05], [0.42, 0.34, 0.05], { g: 10, float: 'a sign on the deck' }), text(`${q}-boat${i + 1}-trial`, known ? '0' : String(laid[i]), [x, TOP + deck + 0.24 + bob(i) + up, 0.14], 0.24, known ? '#ffd95e' : PALE)] : [])]; })];
}
const step = (l, a, b, n0, n1) => n0 + (n1 - n0) * go(l, a, b);
export const clockNew = (l) => (l < T4[1] ? 0 : l < T4[2] ? step(l, T4[1], T4[1] + 0.9, 0, 7.6) : l < T4[3] ? step(l, T4[2], T4[2] + 1.0, 7.6, 12.6) : step(l, T4[3], T4[3] + 0.5, 12.6, 13.6));
export const clockRun = (l) => (l < T5[1] ? 0 : l < T5[2] ? step(l, T5[1], T5[1] + 1.0, 0, 11.6) : step(l, T5[2], T5[2] + 0.5, 11.6, 12.6)); export const trial = (c) => floor(c);
const LAND = { wall: '#6d7168', joint: '#4b4f47', bed: '#38402f' };
const endSet = set('se', (l) => { const q = 'se'; const c = clockNew(l);
  return [...room(q, LAND), ...bridge(q, c, V.NEW(), l), ...slate(q, l, [[`trial ${trial(c)}`, 0, 'gold'], ['a deck is laid when a link reaches 0.3', T4[1], 'ice'], ['on each deck: the trial of its laying', T4[1], 'chalk'], [`from the left   ${V.NEW().slice(0, 3).join('  ')}`, T4[2], 'rose'], [`from the right  ${[...V.NEW()].reverse().slice(0, 3).join('  ')}`, T4[2], 'rose']])]; },
  (l) => [note(l < T4[1] ? 'a likeness of ours: boat one is the link from word one to two' : l < T4[3] ? 'our run of the machine of 1969, with a long rest between trials' : 'the paper argues it without a run: a list grows together from its ends', l)]);
const runSet = set('sk', (l) => { const q = 'sk'; const c = clockRun(l); const b = (a) => V.BEHIND(a).map(V.r3);
  return [...room(q, LAND), ...bridge(q, c, V.RUN(), l), ...slate(q, l, [[`trial ${trial(c)}     gold: known before`, 0, 'gold'], [`left gap    ${V.RUN().slice(0, 4).join('  ')}`, T5[1], 'ice'], [`right gap   ${V.RUN().slice(6).reverse().join('  ')}`, T5[1], 'ice'], [`our fading     7: ${b(1)[0]}   8: ${b(1)[1]}`, T5[4], 'chalk'], [`twice as fast  7: ${b(2)[0]}   8: ${b(2)[1]}`, T5[4], 'gold']])]; },
  (l) => [note(l < T5[1] ? 'links five and six start at 0.5, the others at 0.02 for each word' : l < T5[3] ? 'two weak places instead of one: the bow is split in two' : l < T5[4] ? 'a heuristic of the paper: the run works like a long pause' : 'links seven and eight after five trials', l)]);

/** Two canals: above, three boats without chains; below, three on a tow. A windlass at the right end pulls the first of each. */
const SIDE = [[-0.31, 0.36], [-0.27, 0.05], [-0.2, 0], [0.18, 0], [0.27, 0.08], [0.37, 0.4]]; export const HAUL = 1.0;
export const towAt = (l) => ({ upper: HAUL * soft(l, 0.9, 2.6), lower: range(3).map((i) => HAUL * soft(l, T4[1] + 0.2 + 0.18 * i, T4[1] + 2.0)), apart: soft(l, T4[3] + 0.6, T4[3] + 1.6) });
export const berth = (i) => -0.12 - 1.06 * i;
const boat = (id, x, y, z, t, tint) => [{ id: `${id}-hull`, kind: 'extrude', material: 'wood', channel: 1, tint, pos: [x, y, z], outline: SIDE, depth: 0.34, bevel: 0.01, g: 24, float: 'a boat afloat' }, text(`${id}-name`, t, [x, y + 0.2, z + 0.24], 0.27, PALE)];
const link = (id, a, b, y, z) => (b - a > 0.05 ? [{ id, kind: 'chain', material: 'iron', channel: 2, tint: '#cfd4d8', a: [a, y, z], b: [b, y, z], float: 'a chain held at both ends', links: max(3, Math.round((b - a) / 0.07)), thick: 0.016, g: 14 }] : []);
const canal = (q, id, y, z) => [slab(`${q}-${id}-stone`, 'stone', '#8f8878', [0, TOP + y / 2, z], [5.7, y, 0.62], { g: 60 }), pool(`${q}-${id}-water`, 0, y, y + 0.09, z, 5.6, 0.54), slab(`${q}-${id}-bollard`, 'iron', '#30343a', [2.62, TOP + y + 0.29, z], [0.14, 0.42, 0.14], { g: 14 })];
const towSet = set('st', (l) => { const q = 'st'; const w = towAt(l); const [yu, zu, yl, zl] = [1.12, -0.3, 0.22, 0.42]; const upper = range(3).map((i) => berth(i) + (i ? 0 : w.upper)); const lower = range(3).map((i) => berth(i) + w.lower[i] - w.apart * [0, 0.28, 0.56][i]);
  return [...room(q, { wall: '#6a6d72', joint: '#484b50', bed: '#33363a' }), ...canal(q, 'loose', yu, zu), ...canal(q, 'word', yl, zl), ...['K', 'B', 'M'].flatMap((t, i) => boat(`${q}-loose${i}`, upper[i], TOP + yu + 0.02, zu, t, '#56616b')), ...['A', 'N', 'T'].flatMap((t, i) => boat(`${q}-word${i}`, lower[i], TOP + yl + 0.02, zl, t, '#a3482c')),
    ...link(`${q}-loose-tow`, upper[0] + 0.35, 2.55, TOP + yu + 0.36, zu), ...link(`${q}-word-tow`, lower[0] + 0.35, 2.55, TOP + yl + 0.36, zl), ...(w.apart > 0 ? [] : [0, 1].flatMap((i) => link(`${q}-word-link${i}`, lower[i + 1] + 0.35, lower[i] - 0.3, TOP + yl + 0.33, zl))),
    ...slate(q, l, [['above: three letters, no links', 0, 'chalk'], ['below: a word, each link very strong', T4[1], 'gold'], ['three things compete      one thing', T4[2], 'ice'], ['heard: A-N-T     seen: A  N  T  ANT', T4[3], 'rose']])]; },
  (l) => [note(l < T4[1] ? 'a likeness of ours: the tow stands for the first signal' : l < T4[2] ? 'on real water a tow pulls back too; a link feeds forward' : l < T4[3] ? 'argued in 1964; the page gives no number for the gain' : 'a choice takes time: the field shifts until one answer stands out', l)]);

export const SETS = Object.freeze({ meet: waveSet, ends: endSet, known: runSet, tow: towSet });
