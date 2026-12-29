/**
 * Dive w03d4: two brick hearths with chimneys, exactly alike. The fire's height is the cell's activity, to scale; the air that streams in at the foot is
 * the draught the fire itself draws (its trace): thicker, and faster, the hotter the fire. An iron post carries two brass rings, at the two resting heights.
 * Then eight bricks stand before them in a row, one for each equation of the proof; the third falls.
 */
import { flame } from '../../../episodes/ep01-parts.js';
import { set, room, note, slab, bar, rails, text, slate, clamp01, ease, range, TOP, lerp, T4, T5, PALE } from './w03-dkit.js';
import * as V from './w03-d4-values.js';

const { min } = Math;
export const G = Object.freeze({ x: { left: -1.42, right: 1.42 }, bed: 0.3, unit: 13, open: 1.16, wide: 1.12, z: 0 }); const WALL = { wall: '#5d5a58', joint: '#44413f', bed: '#34312f' }; const BRICK = '#9a4b35'; const DARKER = '#7d3a29';
/** One hearth with its fire at activity x and draught z (share of the upper rest's trace); phase moves the air. */
function hearth(q, side, { x, z, phase }) {
  const id = `${q}-${side}`; const cx = G.x[side]; const h = min(1.0, x * G.unit); const wall = 0.24; const W = G.wide; const air = 0.012 + 0.03 * min(1.6, z); const y = (v) => TOP + G.bed + v * G.unit; const post = cx + W / 2 - 0.13; const wild = x > 0.2;
  const joints = range(6).map((i) => TOP + 0.2 + i * 0.2); const s = cx + W / 2 + wall / 2; const o = cx - W / 2 - wall / 2;
  return [slab(`${id}-hearth-base`, 'stone', '#77706a', [cx, TOP + 0.09, 0], [W + 2 * wall + 0.12, 0.16, 0.74], { g: 60 }), ...[o, s].map((px, i) => slab(`${id}-hearth-side${i}`, 'wax', BRICK, [px, TOP + 0.17 + G.open / 2, -0.12], [wall, G.open, 0.62], { g: 60 })), slab(`${id}-hearth-back`, 'wax', '#33241f', [cx, TOP + 0.17 + G.open / 2, -0.42], [W, G.open, 0.06], { g: 60 }),
    slab(`${id}-hearth-lintel`, 'wax', DARKER, [cx, TOP + 0.17 + G.open + 0.09, -0.12], [W + 2 * wall + 0.1, 0.18, 0.7], { g: 50 }), slab(`${id}-hearth-stack`, 'wax', BRICK, [cx, TOP + G.open + 0.35 + 0.2, -0.16], [0.6, 0.42, 0.46], { g: 50 }), slab(`${id}-hearth-crown`, 'stone', '#77706a', [cx, TOP + G.open + 0.8, -0.16], [0.7, 0.07, 0.54], { g: 20 }),
    rails(`${id}-hearth-joints`, [...joints.flatMap((v) => [[[o - wall / 2, v, 0.196], [o + wall / 2, v, 0.196]], [[s - wall / 2, v, 0.196], [s + wall / 2, v, 0.196]]])], 0.008, 'chalk', '#c9b7a6', { g: 20 }),
    // the grate with three logs, the fire, its two marks
    ...range(3).map((i) => bar(`${id}-hearth-log${i}`, [cx - 0.34, TOP + 0.22, -0.18 + i * 0.13], [cx + 0.28, TOP + 0.22, -0.2 + i * 0.13], 0.055, 'wood', '#4a3020')), ...(x < 0.002 ? [] : [{ id: `${id}-fire`, ...flame([cx - 0.05, TOP + G.bed - 0.03, -0.05], { g: Math.round(900 + 900 * h), h: h + 0.03, w: 0.2 + 0.2 * h }) },
    { id: `${id}-hearth-core`, kind: 'lathe', material: 'glass', channel: 3, tint: '#ff9a2e', pos: [cx - 0.05, TOP + G.bed - 0.03, -0.05], profile: [[0, 0], [0.12 + 0.16 * h, 0.01], [0.15 + 0.16 * h, 0.12 * h + 0.02], [0.08 + 0.06 * h, 0.6 * h + 0.02], [0, h + 0.03]], g: 40 }]), ...(wild ? [{ id: `${id}-out`, ...flame([cx, TOP + G.open + 0.84, -0.16], { g: 700, h: 0.3, w: 0.22 }) }] : []),
    bar(`${id}-hearth-post`, [post, TOP + 0.17, 0.12], [post, TOP + G.bed + 0.92, 0.12], 0.02, 'iron', '#c3ccd2'), rails(`${id}-hearth-marks`, [V.LOW, V.HIGH].map((v) => [[post - 0.2, y(v), 0.13], [post + 0.1, y(v), 0.13]]), 0.02, 'brass', '#ffd76a', { channel: 2 }),
    // the air it draws in, on both sides of the grate
    ...(x < 0.002 ? [] : [rails(`${id}-air`, [-1, 1].flatMap((k) => range(3).map((i) => { const u = (i / 3 + phase) % 1; const at = (v) => [cx + k * lerp(0.52, 0.2, v), TOP + 0.24, lerp(0.36, 0.2, v)]; return [at(u * 0.8), at(u * 0.8 + 0.2)]; })), air, 'chalk', '#a9d8ff', { channel: 3, g: 10 })]),
    slab(`${id}-hearth-card`, 'wood', '#22180f', [cx, TOP + 0.17 + G.open + 0.09, 0.26], [0.92, 0.28, 0.04], { channel: 2, g: 14 }), text(`${id}-hearth-num`, x > 1 ? 'over 1' : V.four(x), [cx, TOP + 0.17 + G.open + 0.09, 0.36], 0.24, PALE)];
}
const pass = (r, t, l) => { const { x, z } = r.at(t); return { x, z: V.draught(z), phase: (l * 0.55 * (0.5 + 0.5 * min(1.5, V.draught(z)))) % 1 }; };
/** Film seconds to the time of each run. */
export const coldTime = (l) => (l < T5[1] ? lerp(0, 1.2, clamp01(l / T5[1])) : l < T5[2] ? lerp(1.2, 3, (l - T5[1]) / (T5[2] - T5[1])) : lerp(3, 30, ease(clamp01((l - T5[2]) / 1.0))));
const ownSet = set('ho', (l) => { const q = 'ho';
  return [...room(q, WALL), ...hearth(q, 'left', pass(V.RUN.cold(), coldTime(l), l)), ...hearth(q, 'right', pass(V.RUN.upper(), l, l)),
    ...slate(q, l, [['height of a fire = activity x', 0, 'ice'], ['x drives its trace z, z drives x', T5[1], 'chalk'], [`left:  x rests at ${V.N.low}`, T5[2], 'gold'], [`right: x rests at ${V.N.high}`, T5[3], 'gold'], ['printed: all bounded runs come together', T5[4], 'rose']])]; },
  (l) => [note(l < T5[2] ? 'a likeness of ours; heights to scale, two brass marks at the two rests' : l < T5[4] ? 'our count for one cell with its own loop under a steady light' : 'both printed conditions hold here', l)]);
export const underTime = (l) => 45 * clamp01((l - 0.8) / (T4[1] - 0.8 + 0.9)) ** 1.3; export const overTime = (l) => (l < T4[2] ? 0 : (V.AWAY() + 0.2) * clamp01((l - T4[2]) / 1.0));
const upperSet = set('hu', (l) => { const q = 'hu';
  return [...room(q, WALL), ...hearth(q, 'left', pass(V.RUN.under(), underTime(l), l)), ...hearth(q, 'right', pass(l < T4[2] ? V.RUN.upper() : V.RUN.over(), overTime(l), l)),
    ...slate(q, l, [[`left:  start 3 % below ${V.N.high}`, 0, 'ice'], [`it comes to ${V.N.low}`, T4[1], 'gold'], [`right: start 3 % above ${V.N.high}`, T4[2], 'rose'], ['from 24 starts below: all meet', T4[3], 'chalk']])]; },
  (l) => [note(l < T4[2] ? 'our runs of one cell; activity and trace both start 3 % off' : l < T4[3] ? 'a real fire runs out of wood; this law has no such limit' : 'tested by runs, not proved', l)]);
/** Eight bricks for eight equations; the third falls. */
const BX = range(V.EQUATIONS).map((i) => -2.24 + i * 0.64);
export const fallAt = (l) => ease(clamp01((l - T5[1]) / 0.8));
const howSet = set('hw', (l) => { const q = 'hw'; const f = fallAt(l) * (Math.PI / 2); const seek = clamp01((l - T5[3]) / 1.0);
  return [...room(q, WALL), ...hearth(q, 'left', pass(V.RUN.cold(), l < T5[3] ? 0 : 30 * seek, l)), ...hearth(q, 'right', l < T5[3] ? pass(V.RUN.cold(), 0, l) : pass(V.RUN.upper(), 0, l)), slab(`${q}-bench-plank`, 'wood', '#6d4a2c', [0, TOP + 0.05, 0.69], [5.4, 0.08, 0.36], { g: 80 }),
    ...BX.flatMap((x, i) => { const id = `${q}-brick${i + 1}`; const a = i + 1 === V.LOST ? -f : 0; const H = 0.34; const D = 0.11; const zb = 0.56; const cz = zb + (H / 2) * Math.sin(-a) + (D / 2) * (1 - Math.cos(a)); const cy = TOP + 0.09 + (H / 2) * Math.cos(a) + (D / 2) * Math.sin(-a); return [slab(id, 'wax', i + 1 === V.LOST && l > T5[1] ? '#d9543a' : BRICK, [x, cy, cz], [0.42, H, D], { rot: [-a, 0, 0], channel: 2, bevel: 0.006, g: 26 }), ...(a > -0.05 ? [text(`${id}-num`, String(i + 1), [x, TOP + 0.09 + H / 2, zb + D / 2 + 0.05], 0.26, PALE)] : [])]; }),
    ...slate(q, l, [['8 equations x 200 random points', 0, 'ice'], ['the 3rd: a factor (C - 1) is missing', T5[1], 'rose'], ['a wrong step is not yet a wrong end', T5[2], 'chalk'], [`x = ${V.N.low}  and  x = ${V.N.high}`, T5[3], 'gold'], [`one bright: ${V.N.best}    all even: ${V.N.even}`, T5[4], 'ice']])]; },
  (l) => [note(l < T5[2] ? 'a brick stands for an equation of the printed proof' : l < T5[4] ? 'then one cell was enough to answer the question' : 'totals of six patterns, for one set of constants, without thresholds', l)]);

export const SETS = Object.freeze({ own: ownSet, upper: upperSet, how: howSet });
