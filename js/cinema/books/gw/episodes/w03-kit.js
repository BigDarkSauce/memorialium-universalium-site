/**
 * Film w03 (book gw): the things it draws, on w01's kit (read only). Built as the real thing is (sources in the film's credit):
 * - thrown bowls: a turned foot, a thick floor, a wall that opens in one curve, a rounded lip; they stand on a bed of sand;
 * - small earthen channels: a flat bed, sloping sides, and banks heaped from what was dug out; two between every two bowls, one each way.
 *   The six cross-sections have one height, and the water's width at the top is the channel's share of what its bowl sends out;
 * - a loop: the same channel led round and back to its own bowl;
 * - a jug on a post, tipped over a bowl;
 * - a brass balance (props.balance): on the left twice the leak, on the right twice the gain and the wind.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, slab, bar, proof } from './w01-kit.js';
import { balance } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, slab, bar, proof };
export const HUE = Object.freeze([Object.freeze({ clay: '#b5532f', water: '#ff8a5c' }), Object.freeze({ clay: '#c79a34', water: '#ffd34d' }), Object.freeze({ clay: '#2f8f86', water: '#4fe0d0' })]);
/** The dull colour of dried silt, by the colour of the water that left it. */
const DRY = Object.freeze({ '#ff8a5c': '#ff9d78', '#ffd34d': '#f3cf62', '#4fe0d0': '#6fd6c8' });
const SAND = [236, 194, 128]; const BAKED = [196, 112, 72]; const WOOD = '#7a5530';
const hex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
export const bankTint = (bake = 0) => hex(SAND.map((v, i) => lerp(v, BAKED[i], Math.round(bake * 20) / 20)));
const bedTint = (bake = 0) => hex(SAND.map((v, i) => lerp(v * 0.9, BAKED[i] * 0.8, Math.round(bake * 20) / 20)));

/** Measures at size 1: side of the triangle, lip and height of a bowl, height and whole width of the channels, way of a channel from the axis. */
export const M = Object.freeze({ side: 3.4, lip: 0.56, tall: 0.4, h: 0.17, whole: 0.42, off: 0.2, bank: 0.055, start: 0.62, bed: 0.1, full: 0.62 });
export const BED = TOP + M.bed;
const snap = (v, q = 0.004) => Math.round(v / q) * q;
export const widthOf = (share) => snap(M.whole * share);

/** Places of the three bowls: one at the back, two in front. */
export function places([cx, cz], k = 1) { const R = (M.side * k) / Math.sqrt(3); return [[cx, cz - R], [cx - (M.side * k) / 2, cz + R / 2], [cx + (M.side * k) / 2, cz + R / 2]]; }

const INSIDE = [[0, 0.085], [0.15, 0.1], [0.32, 0.17], [0.45, 0.29], [0.515, 0.385]];
/** The inner radius of a bowl at a height. */
export function innerAt(y) { for (let i = 1; i < INSIDE.length; i += 1) { const [r0, y0] = INSIDE[i - 1]; const [r1, y1] = INSIDE[i]; if (y <= y1) return lerp(r0, r1, clamp01((y - y0) / (y1 - y0))); } return INSIDE.at(-1)[0]; }
/** How high the water stands for an amount (all the water at the start is one). */
export const levelOf = (amount) => 0.1 + 0.265 * clamp01(amount / M.full);

export function bowl(id, [x, z], amount, hue, k = 1, o = {}) {
  const y = BED + 0.004; const s = (p) => p.map(([r, h]) => [r * k, h * k]); const lv = levelOf(amount);
  return [
    { id: `${id}-bowl`, kind: 'lathe', material: 'earth', channel: 1, tint: HUE[hue].clay, pos: [x, y, z], g: 150, ...o,
      profile: s([[0, 0], [0.23, 0], [0.235, 0.035], [0.215, 0.055], [0.37, 0.14], [0.5, 0.27], [0.555, 0.385], [0.545, 0.4], [0.525, 0.398], ...[...INSIDE].reverse()]) },
    ...(amount > 0.012 ? [
      { id: `${id}-depth`, kind: 'lathe', material: 'wax', channel: 2, tint: HUE[hue].water, pos: [x, y, z], g: 40, ...o, profile: s([[innerAt(lv) - 0.012, snap(lv) - 0.006], [innerAt(lv) - 0.012, snap(lv)], [0, snap(lv)]]) },
      { id: `${id}-water`, kind: 'water', material: 'water', channel: 2, tint: HUE[hue].water, pos: [x, y + (lv + 0.004) * k, z], radius: snap(innerAt(lv) * 1.12) * k, g: 60, ...o }] : []),
  ];
}

const section = (w, k) => { const b = M.bank; const f = w * 0.55; return [[-w / 2 - 2 * b, 0], [-w / 2 - b, M.h], [-w / 2, M.h], [-f / 2, 0.045], [f / 2, 0.045], [w / 2, M.h], [w / 2 + b, M.h], [w / 2 + 2 * b, 0]].map(([x, y]) => [x * k, y * k]); };
/** One straight length of channel from a to b (in the plane), water w wide at the brink. */
function reach(id, a, b, w, tint, { k = 1, wet = 1, bake = 0, over = 0, ...o } = {}) {
  const d = [b[0] - a[0], b[1] - a[1]]; const L = Math.hypot(...d); const rot = [0, Math.atan2(d[0], d[1]), 0]; const pos = [(a[0] + b[0]) / 2, BED, (a[1] + b[1]) / 2]; const f = w * 0.55; const up = 0.8; const t = f + (w - f) * up;
  return [
    { id: `${id}-bank`, kind: 'extrude', material: 'stone', channel: 1, tint: bankTint(bake), pos, rot, outline: section(w, k), depth: L + over, bevel: 0.004, g: 60, ...o },
    ...(wet > 0.03 ? [{ id: `${id}-flow`, kind: 'extrude', material: 'wax', channel: 2, tint, pos, rot, outline: [[-f / 2, 0.05], [f / 2, 0.05], [t / 2, 0.045 + (M.h - 0.045) * up], [-t / 2, 0.045 + (M.h - 0.045) * up]].map(([x, y]) => [x * k, y * k]), depth: L + over, bevel: 0.002, g: 50, ...o, alpha: (o.alpha ?? 1) * clamp01(wet) }] : []),
    // what the water leaves: dried silt in the colour of the bowl it came from, so a frozen width can still be read
    ...(bake > 0.05 ? [{ id: `${id}-silt`, kind: 'extrude', material: 'chalk', channel: 2, tint: DRY[tint], pos, rot, outline: [[-f / 2, 0.05], [f / 2, 0.05], [t / 2, 0.045 + (M.h - 0.045) * up - 0.004], [-t / 2, 0.045 + (M.h - 0.045) * up - 0.004]].map(([x, y]) => [x * k, y * k]), depth: L + over, bevel: 0.002, g: 40, ...o, alpha: (o.alpha ?? 1) * clamp01(bake) }] : []),
  ];
}
/** The line of the channel from bowl i to bowl j: it keeps to its own side of the axis. */
export function lineOf(p, q, k = 1) { const d = [q[0] - p[0], q[1] - p[1]]; const L = Math.hypot(...d); const u = d.map((v) => v / L); const n = [-u[1] * M.off * k, u[0] * M.off * k]; const s = M.start * k; return [[p[0] + u[0] * s + n[0], p[1] + u[1] * s + n[1]], [q[0] - u[0] * s + n[0], q[1] - u[1] * s + n[1]]]; }
/** Drops on their way from bowl p over the brink, along the channel, over the brink of q. */
function drops(id, p, q, line, hue, t, k, o) {
  const y = BED; const path = [[p[0], y + 0.4 * k, p[1]], [line[0][0], y + 0.21 * k, line[0][1]], [line[1][0], y + 0.21 * k, line[1][1]], [q[0], y + 0.4 * k, q[1]]].map((v, i) => (i === 0 || i === 3 ? v.map((w, d) => (d === 1 ? w : lerp(w, line[i ? 1 : 0][d ? 1 : 0], 0.45))) : v));
  const legs = [0.16, 0.68, 0.16]; const at = (u) => { let s = u; for (let i = 0; i < 3; i += 1) { if (s <= legs[i] || i === 2) { const f = clamp01(s / legs[i]); return path[i].map((v, d) => lerp(v, path[i + 1][d], f) + (d === 1 && i !== 1 ? 0.12 * k * f * (1 - f) * 4 : 0)); } s -= legs[i]; } return path[3]; };
  return { id: `${id}-drops`, kind: 'spheres', material: 'water', channel: 3, tint: HUE[hue].water, points: range(4).map((i) => at((t * 0.32 + i / 4) % 1)), radius: 0.036 * k, g: 16, float: 'drops of the running water', ...o };
}
/** A channel led round and back to its own bowl, on the side `dir` (a unit direction in the plane). */
function loop(id, p, dir, w, hue, { k = 1, ...o }) {
  const c = [p[0] + dir[0] * 0.82 * k, p[1] + dir[1] * 0.82 * k]; const r = 0.45 * k; const back = Math.atan2(-dir[1], -dir[0]); const N = 11; const a0 = 0.86; const step = (2 * Math.PI - 2 * a0) / N;
  const at = (i) => { const a = back + a0 + step * i; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; };
  return range(N).flatMap((i) => reach(`${id}-r${i}`, at(i), at(i + 1), w, HUE[hue].water, { k, over: 2 * (w / 2 + 0.09) * k * Math.tan(step / 2), ...o, g: 24 }));
}

/**
 * A group of bowls. o: { at: [x, z], k, X (amounts), Y (shares, row = sender), t (the film's time, for the drops), flow (0..1), bake (0..1),
 * loops, pts, out (directions of the loops), alpha/from/to }.
 */
export function group(id, { at = [0, 0], k = 1, X, Y, t = 0, flow = 1, bake = 0, loops = false, pts, out, ...o }) {
  const P = pts ?? places(at, k); const n = P.length;
  return [
    ...P.flatMap((p, i) => bowl(`${id}-${i}`, p, X[i], i, k, o)),
    ...P.flatMap((p, i) => P.flatMap((q, j) => { if (i === j) return loops ? loop(`${id}-l${i}`, p, out[i], widthOf(Y[i][i]), i, { k, wet: flow, bake, ...o }) : [];
      const line = lineOf(p, q, k); return [...reach(`${id}-c${i}${j}`, ...line, widthOf(Y[i][j]), HUE[i].water, { k, wet: flow, bake, ...o }), ...(flow > 0.25 ? [drops(`${id}-c${i}${j}`, p, q, line, i, t + 0.37 * (i * n + j), k, o)] : [])]; })),
  ];
}
/** The bed of sand in its wooden tray. */
export function bed(id, [x, z], [w, d], bake = 0, o = {}) {
  const e = 0.07; const y = TOP + M.bed / 2;
  return [
    { id: `${id}-sand`, kind: 'slab', material: 'earth', channel: 1, tint: bedTint(bake), pos: [x, y - 0.05, z], size: [w, M.bed, d], g: 200, ...o },
    ...[-1, 1].flatMap((s) => [slab(`${id}-side${s}`, 'wood', [x + s * (w / 2 + e + 0.06), y, z], [e, M.bed + 0.02, d + 2 * e + 0.2], { tint: WOOD, g: 30, ...o }), slab(`${id}-end${s}`, 'wood', [x, y, z + s * (d / 2 + e + 0.06)], [w, M.bed + 0.02, e], { tint: WOOD, g: 30, ...o })]),
  ];
}
/** Cracks in the dry bed: lines that wander outward from a few points between the channels. */
export function cracks(id, [x, z], [w, d], show) {
  if (show < 0.05) return [];
  const paths = range(14).map((i) => { const a = i * 2.4; const r = 0.2 + 0.8 * ((i * 0.618) % 1); const px = x + (w / 2 - 0.35) * r * Math.cos(a); const pz = z + (d / 2 - 0.35) * r * Math.sin(a); return range(6).map((j) => [px + 0.11 * j * Math.cos(a * 1.7), BED + 0.006, pz + 0.11 * j * Math.sin(a * 1.7) + 0.05 * (j % 2 ? 1 : -1)]); });
  return [{ id: `${id}-cracks`, kind: 'tubes', material: 'iron', channel: 1, tint: '#2a1710', straight: true, paths, thick: 0.009, g: 50, alpha: clamp01(show) }];
}
/** Sand carried by the wind over the bed (grains). */
export const wind = (id, [x, z], [w, d], t, alpha) => ({ id: `${id}-wind`, kind: 'cloud', material: 'sand', channel: 3, g: 260, alpha, body: false, float: 'sand in the wind', points: (j) => { const a = (j * 0.618034) % 1; const b = (j * 0.754878) % 1; const c = (j * 0.569840) % 1; return [x - w / 2 + w * ((a + t * (0.1 + 0.08 * c)) % 1), BED + 0.12 + 0.5 * c * c + 0.05 * Math.sin(3 * t + 9 * b), z - d / 2 + d * b]; } });

/** A jug on a post, tipped over the bowl at p from the side `from` (a direction in the plane), pouring a stream of the given part onto the water there (amount). */
export function jug(id, p, from, part, amount, k, tip) {
  const n = Math.hypot(...from); const f = from.map((v) => v / n); const foot = [p[0] + f[0] * 0.62 * k, BED + 0.8 * k, p[1] + f[1] * 0.62 * k]; const yaw = Math.atan2(-f[1], f[0]); const tilt = 1.25 * tip; const up = 0.5 * k;
  const mouth = [foot[0] - f[0] * up * Math.sin(tilt), foot[1] + up * Math.cos(tilt), foot[2] - f[1] * up * Math.sin(tilt)]; const post = [p[0] + f[0] * 1.02 * k, p[1] + f[1] * 1.02 * k]; const grip = [foot[0] - f[0] * 0.2 * k * Math.sin(tilt), foot[1] + 0.2 * k * Math.cos(tilt), foot[2] - f[1] * 0.2 * k * Math.sin(tilt)];
  const thick = 0.012 + 0.13 * part;
  return [
    { id: `${id}-jug`, kind: 'lathe', material: 'earth', channel: 1, tint: '#e0a883', pos: foot, rot: [0, yaw, tilt], g: 70, profile: [[0, 0], [0.12, 0], [0.13, 0.03], [0.19, 0.16], [0.18, 0.26], [0.1, 0.38], [0.1, 0.43], [0.15, 0.5], [0.135, 0.5], [0.085, 0.42], [0.085, 0.38], [0.16, 0.25], [0, 0.05]].map(([r, y]) => [r * k, y * k]) },
    bar(`${id}-post`, [post[0], BED, post[1]], [post[0], grip[1], post[1]], 'wood', 0.04 * k, { tint: WOOD, g: 24 }), bar(`${id}-arm`, [post[0], grip[1], post[1]], grip, 'wood', 0.03 * k, { tint: WOOD, g: 14 }),
    ...(tip > 0.9 ? [bar(`${id}-stream`, mouth, [mouth[0], BED + 0.02 + levelOf(amount) * k, mouth[2]], 'glass', thick * k, { tint: '#9fd4ff', channel: 2, g: 40, float: 'water poured from the jug' })] : []),
  ];
}

/** Sigma on a balance: twice the leak against twice the gain and the wind. Its words stand at its foot. */
export const SCALE = Object.freeze({ arm: 1.1, pivot: -0.32, unit: 0.075, lean: 0.075, most: 0.2 });
export const tiltFor = (s) => Math.max(-SCALE.most, Math.min(SCALE.most, -SCALE.lean * s)) + 0;
export function scale(id, [x, z], { a, b, u }, o = {}) {
  const B = balance(id, { pivot: [x, SCALE.pivot, z], arm: SCALE.arm, tilt: tiltFor(u + 2 * (b - a)), floorY: TOP, drop: 0.62, pan: 0.36, ...o }); const [L, R] = [B.at.left, B.at.right];
  const weight = (n, p, y, v, r, tint) => (v > 0 ? [{ id: `${id}-w${n}`, kind: 'lathe', material: 'stone', channel: 2, tint, pos: [p[0], p[1] + y, p[2]], g: 30, ...o, profile: [[0, 0], [r, 0], [r, SCALE.unit * v - 0.012], [r - 0.012, SCALE.unit * v], [0, SCALE.unit * v]] }] : []);
  return [...B.pieces, ...weight('leak', L, 0.012, 2 * a, 0.15, '#5a86b8'), ...weight('gain', R, 0.012, 2 * b, 0.15, '#d9b23f'), ...weight('wind', R, 0.014 + SCALE.unit * 2 * b, u, 0.12, '#d8b98a')];
}
