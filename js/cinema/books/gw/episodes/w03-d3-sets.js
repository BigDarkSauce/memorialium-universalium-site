/**
 * Dive w03d3: a block of ploughland, cut open in front so that its furrows are seen in section. A furrow is a line from one point to another, its depth the
 * line's strength, to scale; the earth thrown out lies beside it as a bank. Behind each furrow stands its plough: share, mouldboard, beam, two handles, a
 * wheel in front; it goes forward only while its line is being strengthened, and as far as it is. The red line is the depth at the start.
 * On the slate six dots in a ring: the points; a lit one is active. Then two blocks side by side: a field and its opposite.
 */
import { set, room, note, slab, bar, ring, rails, text, slate, clamp01, ease, range, TOP, lerp, T4, T5, PALE, OAK } from './w03-dkit.js';
import * as V from './w03-d3-values.js';

const { PI, cos, sin } = Math;
export const G = Object.freeze({ top: 1.06, deep: 0.78, half: 0.27, floor: 0.09, z: [-0.62, 0.42] });
const WALL = { wall: '#75705f', joint: '#544f40', bed: '#413d31' }; const SOIL = '#7a5638'; const IRON = '#a9b2b9';
/** The cut face: from x0 to x1, a furrow at each xs with depth ds (0..1), and its bank thrown to the right (bank: how high, 0..1 of the depth). */
export function face(x0, x1, xs, ds, bank = 1) {
  const y = G.top; const out = [[x0, 0], [x1, 0], [x1, y]];
  for (let i = xs.length - 1; i >= 0; i -= 1) { const [x, d] = [xs[i], ds[i] * G.deep]; const b = 0.28 * d * bank; const w = G.half * (0.55 + 0.45 * Math.min(1, ds[i] * 1.6)); out.push([x + w + 0.2, y], [x + w + 0.1, y + b], [x + w, y + 0.0005], [x + G.floor, y - d - 0.0005], [x - G.floor, y - d - 0.0005], [x - w, y]); }
  return [...out, [x0, y]];
}
function land(q, x0, x1, xs, ds, { names = [], was = null, bank = 1, tint = SOIL, tags = 0.23 } = {}) {
  const [z0, z1] = G.z; const mid = (z0 + z1) / 2;
  return [{ id: `${q}-land-soil`, kind: 'extrude', material: 'chalk', channel: 1, tint, pos: [0, TOP + 0.01, mid], outline: face(x0, x1, xs, ds, bank), depth: z1 - z0, bevel: 0.004, g: 260 },
    ...xs.map((x, i) => slab(`${q}-land-sole${i}`, 'earth', '#4a3220', [x, TOP + 0.01 + G.top - ds[i] * G.deep, mid], [2 * G.floor + 0.02, 0.02, z1 - z0 - 0.01], { bevel: 0.002, g: 20 })),
    ...xs.flatMap((x, i) => (names[i] ? [slab(`${q}-land-tag${i}`, 'wood', '#22180f', [x, TOP + 0.21, z1 + 0.03], [Math.max(0.3, names[i].length * 0.15 + 0.06), 0.25, 0.03], { channel: 2, g: 12 }), text(`${q}-land-name${i}`, names[i], [x, TOP + 0.21, z1 + 0.12], tags, PALE)] : [])),
    ...(was ? [rails(`${q}-land-was`, xs.map((x, i) => [[x - 0.2, TOP + 0.01 + G.top - was[i] * G.deep, z1 + 0.012], [x + 0.2, TOP + 0.01 + G.top - was[i] * G.deep, z1 + 0.012]]), 0.014, 'chalk', '#ff5a46', { channel: 3 })] : [])];
}
/** A plough in the furrow at x, seen from behind; go 0..1: how far it has come. */
function plough(id, x, depth, go, tint = OAK) {
  const y = TOP + 0.02 + G.top - depth * G.deep; const z = lerp(0.16, -0.26, go); const wood = (n, a, b, t = 0.026) => bar(`${id}-${n}`, a, b, t, 'wood', tint, { channel: 2 }); const f = TOP + 0.02 + G.top;
  return [{ id: `${id}-share`, kind: 'extrude', material: 'iron', channel: 2, tint: IRON, pos: [x - 0.01, y + 0.005, z], outline: [[-0.075, 0], [0.075, 0], [0.03, 0.12], [-0.05, 0.12]], depth: 0.2, bevel: 0.004, g: 20 },
    { id: `${id}-mould`, kind: 'extrude', material: 'iron', channel: 2, tint: '#cfd6db', pos: [x + 0.03, y + 0.1, z + 0.02], outline: [[-0.05, 0], [0.05, 0], [0.13, 0.1], [0.2, 0.25], [0.12, 0.27], [0, 0.16]], depth: 0.05, bevel: 0.004, g: 24 },
    wood('stem', [x, y + 0.1, z], [x, f + 0.3, z + 0.02], 0.03), wood('beam', [x, f + 0.3, z + 0.02], [x, f + 0.24, z - 0.3], 0.032), wood('handle1', [x, f + 0.2, z + 0.02], [x - 0.17, f + 0.62, z + 0.34]), wood('handle2', [x, f + 0.2, z + 0.02], [x + 0.17, f + 0.62, z + 0.34]), wood('rung', [x - 0.09, f + 0.42, z + 0.19], [x + 0.09, f + 0.42, z + 0.19], 0.018)];
}
/** The same plough standing on the turf, seen from the side: wheel in front, coulter, share and mouldboard, two handles behind. */
function parked(id, x, y, z) {
  const wood = (n, a, b, t = 0.032) => bar(`${id}-${n}`, a, b, t, 'wood', OAK, { channel: 2 });
  return [ring(`${id}-wheel`, [x - 0.62, y + 0.17, z], 0.15, 0.02, 'iron', IRON, { rot: [0, 0, 0] }), rails(`${id}-spokes`, range(3).map((i) => { const a = (i * PI) / 3; return [[x - 0.62 - 0.14 * cos(a), y + 0.17 - 0.14 * sin(a), z], [x - 0.62 + 0.14 * cos(a), y + 0.17 + 0.14 * sin(a), z]]; }), 0.012, 'iron', IRON, { channel: 2 }), wood('fork', [x - 0.62, y + 0.17, z + 0.03], [x - 0.6, y + 0.42, z + 0.03]), wood('beam', [x - 0.64, y + 0.4, z], [x + 0.28, y + 0.36, z], 0.036),
    { id: `${id}-coulter`, kind: 'extrude', material: 'iron', channel: 2, tint: '#cfd6db', pos: [x - 0.26, y + 0.04, z + 0.05], outline: [[0, 0], [0.05, 0.02], [0.07, 0.4], [0.02, 0.4]], depth: 0.03, bevel: 0.003, g: 14 }, { id: `${id}-share`, kind: 'extrude', material: 'iron', channel: 2, tint: '#8b959c', pos: [x, y + 0.005, z + 0.03], outline: [[-0.24, 0], [0.2, 0], [0.18, 0.08], [-0.1, 0.09]], depth: 0.08, bevel: 0.003, g: 18 },
    { id: `${id}-mould`, kind: 'extrude', material: 'iron', channel: 2, tint: '#cfd6db', pos: [x, y + 0.08, z + 0.06], outline: [[-0.1, 0], [0.18, 0], [0.34, 0.2], [0.3, 0.27], [0.1, 0.24], [-0.04, 0.12]], depth: 0.05, bevel: 0.004, g: 26 }, wood('stem', [x + 0.05, y + 0.06, z], [x + 0.07, y + 0.38, z]), wood('handle1', [x + 0.16, y + 0.14, z + 0.08], [x + 0.68, y + 0.66, z + 0.12], 0.028), wood('handle2', [x + 0.16, y + 0.14, z - 0.08], [x + 0.68, y + 0.66, z - 0.14], 0.028)];
}
// ---- silence -------------------------------------------------------------------------------------------------------------------------------------------
const X3 = [-2.1, -0.95, 0.2];
export const wearAt = (l) => ease(clamp01((l - T5[2]) / 1.0));
const silenceSet = set('ls', (l) => { const q = 'ls'; const w = wearAt(l); const c = V.worn(w); const p = V.shares(c);
  return [...room(q, WALL), ...land(q, -2.75, 2.75, X3, c, { names: p.map(V.two), was: V.THREE, bank: 1 - 0.4 * w }), slab(`${q}-land-turf`, 'earth', '#6f9150', [1.75, TOP + 0.02 + G.top, (G.z[0] + G.z[1]) / 2], [1.85, 0.03, G.z[1] - G.z[0]], { bevel: 0.004 }), ...parked(`${q}-plough`, 1.75, TOP + 0.04 + G.top, -0.05),
    ...slate(q, l, [['depth = strength of a line', 0, 'ice'], ['on the boards: shares of the sum', T5[1], 'chalk'], ['unused: each c falls by one factor', T5[2], 'rose'], ['c1 : c2 : c3 does not change', T5[3], 'gold'], ['what keeps the sum is not yet said', T5[4], 'chalk']])]; },
  (l) => [note(l < T5[2] ? 'a likeness of ours; the red line marks the first depth' : l < T5[4] ? 'by the law of 1964, while every point is silent' : 'he names a second field for this and leaves its equations for later', l)]);
// ---- six points in a ring --------------------------------------------------------------------------------------------------------------------------------
export const X5 = [-2.2, -1.12, -0.04, 1.04, 2.12]; const HUB = [2.05, 1.12, 0]; const ROUND = 0.5; const spotOf = (i) => { const a = PI / 2 - (i * PI) / 3; return [HUB[0] + ROUND * 1.15 * cos(a), HUB[1] + ROUND * sin(a), -0.63]; };
/** The six points on the slate; the lit ones are active. */
function dots(q, lit) { const ball = (id, on, tint, r) => { const at = range(6).filter((i) => lit[i] === on); return at.length ? [{ id: `${q}-w-${id}`, kind: 'spheres', material: 'brass', channel: 3, tint, points: at.map(spotOf), radius: r, g: 14 }] : []; };
  return [...ball('rest', false, '#6f7f86', 0.075), ...ball('lit', true, '#ffd23f', 0.1), ...range(6).map((i) => { const a = PI / 2 - (i * PI) / 3; return text(`${q}-w-p${i}`, String(i + 1), [HUB[0] + 0.3 * 1.15 * cos(a), HUB[1] + 0.3 * sin(a), -0.59], 0.212, PALE); })]; }
const NAMES = range(5).map((i) => `to ${i + 2}`); const field = (q, k, t) => { const c = V.RING[k]().at(t); const go = V.ploughed(k, t); return [...land(q, -2.75, 2.75, X5, c, { names: NAMES, was: V.RING[k]().at(0) }), ...X5.flatMap((x, i) => plough(`${q}-plough${i + 2}`, x, c[i], go[i]))]; };
export const allTime = (l) => V.STEPS * clamp01((l - T5[2] - 0.2) / 3.6);
const togetherSet = set('lt', (l) => { const q = 'lt'; const t = allTime(l);
  return [...room(q, WALL), ...field(q, 'all', t), ...(l > 3.4 ? dots(q, V.active('all', t)) : []),
    ...slate(q, l, [['c grows: signal x target', 0, 'ice'], [`share 1 to 2:  ${V.N.first()}`, T5[1], 'gold'], ['all at once, 18 steps', T5[2], 'chalk'], [`share 1 to 2:  ${V.N.all()}`, T5[3], 'rose'], ['all alike would be 0.20', T5[3] + 0.4, 'chalk']])]; },
  (l) => [note(l < T5[2] ? 'a board names where the furrow leads; a lit dot is an active point' : l < T5[4] ? 'our run of the law of 1964: gain 0.5, wear 0.02' : 'argued by the author in words; the numbers are ours', l)]);
export const waveTime = (l) => V.STEPS * clamp01((l - 0.6) / (T5[2] - 0.2));
const roundSet = set('lr', (l) => { const q = 'lr'; const t = waveTime(l);
  return [...room(q, WALL), ...field(q, 'wave', t), ...(l > 3.4 ? dots(q, V.active('wave', t)) : []),
    ...slate(q, l, [['one pulse, 1 2 3 4 5 6 1', 0, 'ice'], ['2 follows 1 after one lag', T5[1], 'chalk'], [`share 1 to 2:  ${V.N.wave()}`, T5[2], 'gold'], [`depth: ${V.N.depth} to ${V.N.left()}`, T5[3], 'rose'], ['one pulse is enough', T5[4], 'chalk']])]; },
  (l) => [note(l < T5[2] ? 'our run: three rounds of six steps' : l < T5[4] ? 'the shares are kept, the sizes are not' : 'proposed in 1964 for a field that stays active while all else is silent', l)]);
// ---- banks ---------------------------------------------------------------------------------------------------------------------------------------------
export const banksAt = (l) => { const u = ease(clamp01((l - 0.8) / 2.4)); const f = ease(clamp01((l - T4[1]) / 1.0)); return { c: [lerp(0.3, 0.9, u), lerp(0.42, 0.06, f), lerp(0.36, 0.05, f), lerp(0.3, 0.04, f), lerp(0.24, 0.03, f)], go: u }; };
const banksSet = set('lb', (l) => { const q = 'lb'; const { c, go } = banksAt(l); const first = [0.3, 0.42, 0.36, 0.3, 0.24];
  return [...room(q, WALL), ...land(q, -2.75, 2.75, X5, c, { names: NAMES, was: first, bank: 1.7 }), ...plough(`${q}-plough2`, X5[0], c[0], go),
    ...slate(q, l, [['near: excite', 0, 'gold'], ['far:  inhibit', T4[1], 'rose'], ['1 to 2 stays; 1 to 3, 4, 5, 6 fill up', T4[2], 'chalk'], ['equal in every direction would blur it', T4[3], 'chalk']])]; },
  (l) => [note(l < T4[2] ? 'a drawing of the argument, not a run: these depths are ours' : 'his wider rule: excitation reaches near, inhibition reaches far', l)]);
// ---- the opposite field ----------------------------------------------------------------------------------------------------------------------------------
export function mirrorAt(l) { const odd = l > T5[3] - 0.25; const m = V.MIRROR[odd ? 'uneven' : 'even'](); const t = odd ? V.GAP().at * ease(clamp01((l - T5[3]) / 1.1)) : 8 * clamp01((l - T5[2]) / 3.0) * (l >= T5[2] ? 1 : 0); return { odd, c: m.at(t)[2], d: m.mirrorAt(t)[2] }; }
const mirrorSet = set('lm', (l) => { const q = 'lm'; const { c, d } = mirrorAt(l); const want = V.opposite(c); const z = G.z[1] + 0.06; const y = (v) => TOP + 0.01 + G.top - v * G.deep;
  const block = (n, x, v, tint) => { const id = `${q}${n}`; return [...land(id, x - 1.25, x + 1.25, [x - 0.1], [v], { names: [V.two(v)], tint, bank: 0.6 }), slab(`${id}-staff-wood`, 'wood', '#e6d3a4', [x + 0.95, TOP + 0.02 + G.top - G.deep / 2, z], [0.16, G.deep, 0.04], { channel: 2 }), rails(`${id}-staff-tenths`, range(11).map((i) => [[x + 0.88, y(i / 10), z + 0.085], [x + (i % 5 ? 0.96 : 1.02), y(i / 10), z + 0.085]]), 0.009, 'iron', '#20160e', { g: 14 }), rails(`${id}-staff-hand`, [[[x + 0.02, y(v), z + 0.085], [x + 0.86, y(v), z + 0.085]]], 0.016, 'brass', '#ffcf5a', { channel: 3 })]; };
  return [...room(q, WALL), ...block('a', -1.42, c, SOIL), ...block('b', 1.42, d, '#5d6a72'), ...(l > T5[3] ? [rails(`${q}-want-line`, [[[1.42 - 0.38, y(want), z + 0.085], [1.42 + 0.86, y(want), z + 0.085]]], 0.018, 'chalk', '#ff5a46', { channel: 3 })] : []),
    ...slate(q, l, [['left: c     right: 1 - c', 0, 'ice'], ['ends: s and 1 - s', T5[1], 'chalk'], ['push and pull change places', T5[2], 'chalk'], [`wear 2 x build: off by ${V.N.miss()}`, T5[3], 'rose'], ['a sign turned, not the clock', T5[4], 'chalk']])]; },
  (l) => [note(l < T5[2] ? 'full depth is 1; the staffs have ten marks' : l < T5[3] ? 'our run: both fields started as opposites' : l < T5[4] ? 'the red line is where the opposite should be' : 'equal shares on one side are not equal shares on the other', l)]);

export const SETS = Object.freeze({ silence: silenceSet, together: togetherSet, round: roundSet, banks: banksSet, mirror: mirrorSet });
