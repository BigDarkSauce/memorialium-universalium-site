/**
 * Pieces station c18's films (book cmrb) draw again and again, for the shared dive kit (js/cinema/dive-kit.js): the stone
 * hearth house (window, hearth over its cistern, table, door), a brass bell, a brass balance, a lantern, twin cisterns with
 * their wheels (station c04's cistern and wheel), a brass dial, a camera, stamp presses on a fuse, a two-key lock, a wax seal
 * and candle, a seedling in a pot, a stone gate, ropes, and clay tablets. Pure: every position is a closed form of its
 * arguments.
 */
import { cistern, wheel, floor, FLOOR_Y, slate, strike, trace, curve, integral, at } from './c04-parts.js';
import { txt } from './c03-kit.js';
import { win, lab, set, clamp01, ease, cloud, trail, flame } from '../../../episodes/ep01-parts.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_SHACKLE = 'a padlock shackle is a rounded hoop';
const SMOOTH_STEM = 'a stem grows in a curve';
const SMOOTH_PIPE = 'a bent pipe curves round';

export { cistern, wheel, floor, FLOOR_Y, slate, strike, trace, curve, integral, at, txt, win, lab, set, clamp01, ease, cloud, trail, flame };

export const sh = (from, to, alpha) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) });
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const ids = (prefix, pieces) => pieces.map((p, i) => ({ ...p, id: `${prefix}${i}` }));
const rotY = (v, a) => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
const SHOTS = [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }, { at: 30.0, dur: 1.0, stagger: 0.2 }];
/** The first n of the station's standard shots (one every ~4.2 s). */
export const shots = (n) => SHOTS.slice(0, n);

/** Brass letters on a stone plaque (text 0.13 in front of its face). */
export function plaque(id, pos, text, { h = 0.2, ink = 'gold', from, to, alpha, w } = {}) {
  const width = w ?? text.length * h * 0.6 + 0.35;
  return [
    { id: `${id}-pq`, kind: 'slab', material: 'stone', channel: 1, tint: '#2b2a30', pos, size: [width, h + 0.22, 0.1], g: 40, k: 0.45, ...sh(from, to, alpha) },
    { id: `${id}-tx`, ...txt(text, [pos[0], pos[1] - h * 0.36, pos[2] + 0.18], { h, ink, from, to, alpha }) },
  ];
}

// ---- the hearth house ----------------------------------------------------------------------------------------------------
export const HX = Object.freeze({ window: -3.3, hearth: -1.0, table: 1.3, door: 3.5 });
/**
 * The cutaway stone house: back wall, roof, window (glass and iron, a gold loaf in it when `loaf` > 0), the hearth (stone
 * mantel over the cistern of the hypothalamus, its fire of size `glow`), the table (stone top on iron legs, plates when `set`),
 * the door (iron, opened by `door` 0..1 about its hinge). `level` is the cistern's level (hunger).
 */
export function house(p, { loaf = 1, glow = 0, level = 0.6, set: laid = 0, door = 0, from, to, alpha, plates = true, walls = true } = {}) {
  const s = sh(from, to, alpha); const out = [];
  if (walls) {
    out.push({ id: `${p}-wall`, kind: 'slab', material: 'stone', channel: 1, tint: '#3e3a36', pos: [0, 0.45, -0.9], size: [9.6, 4.7, 0.14], g: 220, k: 0.35, ...s });
    out.push({ id: `${p}-roof`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[-5.0, 2.75, -0.7], [0, 3.95, -0.7], [5.0, 2.75, -0.7]]], thick: 0.08, g: 80, straight: true, ...s });
  }
  // window
  const wx = HX.window; const wy = 0.5;
  out.push({ id: `${p}-wgl`, kind: 'slab', material: 'glass', channel: 3, pos: [wx, wy, -0.7], size: [1.5, 1.4, 0.04], g: 60, k: 0.4, ...s });
  [[[-0.78, -0.73], [0.78, -0.73]], [[-0.78, 0.73], [0.78, 0.73]], [[-0.78, -0.73], [-0.78, 0.73]], [[0.78, -0.73], [0.78, 0.73]], [[0, -0.68], [0, 0.68]]].forEach(([a, b], i) => out.push({ id: `${p}-wf${i}`, kind: 'bar', material: 'iron', channel: 1, a: [wx + a[0], wy + a[1], -0.62], b: [wx + b[0], wy + b[1], -0.62], thick: 0.045, g: 24, ...s }));
  if (loaf > 0.02) out.push({ id: `${p}-loaf`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.13 + 0.09 * clamp01(loaf), points: [[wx - 0.18, wy - 0.25, -0.45], [wx + 0.05, wy - 0.22, -0.45], [wx + 0.27, wy - 0.26, -0.45]], g: 40, ...s });
  // hearth over its cistern
  const hx = HX.hearth;
  out.push(...cistern(`${p}-cs`, [hx, FLOOR_Y + 0.02, -0.2], level, { w: 1.4, h: 1.15, d: 0.9, from, to, alpha }));
  out.push({ id: `${p}-hb`, kind: 'slab', material: 'stone', channel: 1, tint: '#6a625a', pos: [hx, -0.7, -0.2], size: [1.6, 0.12, 1.0], g: 50, ...s });
  out.push({ id: `${p}-hl`, kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [hx - 0.72, 0.065, -0.3], size: [0.18, 1.41, 0.8], g: 50, ...s });
  out.push({ id: `${p}-hr`, kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [hx + 0.72, 0.065, -0.3], size: [0.18, 1.41, 0.8], g: 50, ...s });
  out.push({ id: `${p}-hm`, kind: 'slab', material: 'stone', channel: 1, tint: '#857d74', pos: [hx, 0.85, -0.25], size: [1.85, 0.16, 0.95], g: 50, ...s });
  if (glow > 0.02) out.push({ id: `${p}-fire`, ...flame([hx, -0.62, -0.2], { g: Math.round(140 + 360 * glow), h: 0.25 + 0.8 * glow, w: 0.16 + 0.24 * glow, from, to }) });
  // table
  const tx = HX.table;
  out.push({ id: `${p}-tt`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a7a64', pos: [tx, -0.85, 0], size: [1.7, 0.12, 0.9], g: 60, ...s });
  [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]].forEach(([dx, dz], i) => out.push({ id: `${p}-tl${i}`, kind: 'bar', material: 'iron', channel: 1, a: [tx + dx, -0.9, dz], b: [tx + dx, FLOOR_Y + 0.04, dz], thick: 0.04, g: 14, ...s }));
  if (plates && laid > 0.02) out.push({ id: `${p}-pl`, kind: 'spheres', material: 'glass', channel: 3, radius: 0.12, points: [[tx - 0.45, -0.7, 0.1], [tx + 0.45, -0.7, 0.1], [tx, -0.7, -0.15]], g: 30, alpha: (alpha ?? 1) * clamp01(laid), ...sh(from, to) });
  // door: an iron slab turning about its left hinge
  const dx = HX.door; const ang = -1.25 * clamp01(door); const hinge = [dx - 0.5, -0.65, 0.1];
  out.push({ id: `${p}-df`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[dx - 0.58, FLOOR_Y + 0.04, 0.1], [dx - 0.58, 0.7, 0.1], [dx + 0.58, 0.7, 0.1], [dx + 0.58, FLOOR_Y + 0.04, 0.1]]], thick: 0.06, g: 50, straight: true, ...s });
  const c = rotY([0.5, 0, 0], ang);
  out.push({ id: `${p}-door`, kind: 'slab', material: 'iron', channel: 2, pos: [hinge[0] + c[0], hinge[1] + c[1], hinge[2] + c[2]], rot: [0, ang, 0], size: [1.0, 2.5, 0.08], g: 90, ...s });
  return out;
}

// ---- small brass and iron things -----------------------------------------------------------------------------------------
/** A brass bell hung at pos (its top), swung by `swing` radians, with its iron yoke. */
export function bell(p, pos, { r = 0.38, swing = 0, from, to, alpha, yoke = true } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = pos;
  const mouth = [x + Math.sin(swing) * r * 1.1, y - Math.cos(swing) * r * 1.1, z];
  return [
    ...(yoke ? [{ id: `${p}-yk`, kind: 'bar', material: 'iron', channel: 1, a: [x - r * 1.1, y + 0.08, z], b: [x + r * 1.1, y + 0.08, z], thick: 0.05, g: 20, ...s }] : []),
    { id: `${p}-b`, kind: 'bowl', material: 'brass', channel: 1, pos: mouth, rot: [Math.PI, 0, -swing], radius: r, depth: r * 1.1, g: 90, ...s },
    { id: `${p}-cl`, kind: 'spheres', material: 'brass', channel: 3, radius: 0.07, points: [[mouth[0] - Math.sin(swing * 0.4) * 0.05, mouth[1] - 0.05, z]], g: 14, ...s },
  ];
}

/** A brass balance: post at x (base on the floor), beam tilted by `tilt` (positive: the right pan down), two pans. */
export function balance(p, x, tilt, { L = 1.5, top = 0.55, from, to, alpha, weight = 0, wRight = true } = {}) {
  const s = sh(from, to, alpha); const t = clamp(tilt, -0.5, 0.5);
  const l = [x - L * Math.cos(t), top + L * Math.sin(t), 0]; const r = [x + L * Math.cos(t), top - L * Math.sin(t), 0];
  const pan = (e, k) => [
    { id: `${p}-c${k}`, kind: 'bar', material: 'brass', channel: 1, a: e, b: [e[0], e[1] - 0.75, 0], thick: 0.015, g: 14, ...s },
    { id: `${p}-p${k}`, kind: 'bowl', material: 'brass', channel: 1, pos: [e[0], e[1] - 0.75, 0], radius: 0.55, depth: 0.16, g: 60, ...s },
  ];
  const out = [
    { id: `${p}-base`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, FLOOR_Y + 0.08, 0], size: [1.2, 0.16, 0.7], g: 40, ...s },
    { id: `${p}-post`, kind: 'bar', material: 'brass', channel: 1, a: [x, FLOOR_Y + 0.15, 0], b: [x, top + 0.05, 0], thick: 0.07, g: 30, ...s },
    { id: `${p}-beam`, kind: 'bar', material: 'brass', channel: 1, a: l, b: r, thick: 0.06, g: 40, ...s },
    ...pan(l, 0), ...pan(r, 1),
  ];
  if (weight > 0.02) { const e = wRight ? r : l; out.push({ id: `${p}-w`, kind: 'slab', material: 'iron', channel: 2, pos: [e[0], e[1] - 0.6, 0], size: [0.42, 0.32, 0.42], g: 90, alpha: (alpha ?? 1) * clamp01(weight), ...sh(from, to) }); }
  return out;
}

/** A brass lantern standing at pos (its base), its glass pane and a flame of size `fl`. */
export function lantern(p, pos, { fl = 1, from, to, alpha, s: k = 1 } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = pos; const h = 0.7 * k; const w = 0.24 * k;
  return [
    { id: `${p}-bt`, kind: 'slab', material: 'brass', channel: 1, pos: [x, y + 0.03, z], size: [w * 2.2, 0.06, w * 2.2], g: 20, ...s },
    { id: `${p}-tp`, kind: 'slab', material: 'brass', channel: 1, pos: [x, y + h, z], size: [w * 2.4, 0.08, w * 2.4], g: 20, ...s },
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => ({ id: `${p}-r${i}`, kind: 'bar', material: 'brass', channel: 1, a: [x + a * w, y, z + b * w], b: [x + a * w, y + h, z + b * w], thick: 0.022, g: 8, ...s })),
    { id: `${p}-gl`, kind: 'slab', material: 'glass', channel: 3, pos: [x, y + h / 2, z], size: [w * 1.9, h * 0.9, w * 1.9], g: 30, alpha: 0.5 * (alpha ?? 1), ...sh(from, to) },
    ...(fl > 0.02 ? [{ id: `${p}-f`, ...flame([x, y + 0.1, z], { g: Math.round(60 + 160 * fl), h: 0.18 + 0.32 * fl * k, w: 0.05 + 0.06 * fl, from, to }) }] : []),
  ];
}

/** A brass dial face (disc) with an iron needle at angle from -1 (left) to 1 (right) of its sweep. */
export function dial(p, pos, u, { r = 0.55, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const a = Math.PI / 2 - 1.2 * clamp(u, -1, 1);
  return [
    { id: `${p}-face`, kind: 'disc', material: 'brass', channel: 1, pos, radius: r, thick: 0.08, g: 80, ...s },
    { id: `${p}-ndl`, kind: 'bar', material: 'iron', channel: 2, a: [pos[0], pos[1], pos[2] + 0.08], b: [pos[0] + 0.85 * r * Math.cos(a), pos[1] + 0.85 * r * Math.sin(a), pos[2] + 0.08], thick: 0.03, g: 20, ...s },
  ];
}

// ---- twin cisterns ---------------------------------------------------------------------------------------------------------
/**
 * Twin cisterns at x0 ± gap: gate levels y1, y2 (0..1), wheel angles, a brass beam pushed by the net output, the shared tonic
 * pipe, the phasic pipe (alpha `jOn`) into the ON cistern, and an optional flood pipe (alpha `flood`).
 */
export function twin(p, { y1, y2, net, a1 = 0, a2 = 0, jOn = 1, flood = 0, x0 = 0, gap = 2.4, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const dx = clamp(1.4 * net, -0.8, 0.8); const yb = FLOOR_Y + 0.02;
  return [
    ...cistern(`${p}-on`, [x0 - gap, yb, 0], y1, { w: 1.2, h: 1.5, d: 0.9, from, to, alpha }),
    ...cistern(`${p}-off`, [x0 + gap, yb, 0], y2, { w: 1.2, h: 1.5, d: 0.9, from, to, alpha }),
    wheel(`${p}-w1`, [x0 - gap + 1.15, -1.05, 0.1], a1, { radius: 0.42, from, to, alpha }),
    wheel(`${p}-w2`, [x0 + gap - 1.15, -1.05, 0.1], a2, { radius: 0.42, from, to, alpha }),
    { id: `${p}-beam`, kind: 'bar', material: 'brass', channel: 1, a: [x0 - 0.75 + dx, -1.05, 0.15], b: [x0 + 0.75 + dx, -1.05, 0.15], thick: 0.06, g: 40, ...s },
    { id: `${p}-ndl`, kind: 'bar', material: 'brass', channel: 1, a: [x0 + dx, -1.05, 0.15], b: [x0 + dx, -0.45, 0.15], thick: 0.022, g: 16, ...s },
    { id: `${p}-pipe`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[x0 - gap, -0.32, 0], [x0 - gap, 0.2, 0], [x0 + gap, 0.2, 0], [x0 + gap, -0.32, 0]]], thick: 0.05, g: 80, straight: true, ...s },
    { id: `${p}-jp`, kind: 'tubes', material: 'brass', channel: 1, paths: [[[x0 - gap - 1.5, 0.55, 0.2], [x0 - gap - 0.6, 0.55, 0.2], [x0 - gap - 0.4, -0.3, 0.2]]], thick: 0.05, g: 50, alpha: (alpha ?? 1) * clamp01(jOn), ...sh(from, to) },
    ...(flood > 0.02 ? [{ id: `${p}-fl`, kind: 'tubes', material: 'brass', channel: 1, paths: [[[x0, 0.9, -0.2], [x0, 0.24, -0.2]]], thick: 0.11, g: 30, alpha: (alpha ?? 1) * clamp01(flood), ...sh(from, to) }] : []),
  ];
}

// ---- dive pieces -----------------------------------------------------------------------------------------------------------
/** A brass camera (box, glass lens) whose iron shutter opens by `open` 0..1, facing +x. */
export function camera(p, pos, open, { from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = pos;
  return [
    { id: `${p}-box`, kind: 'slab', material: 'brass', channel: 1, pos: [x, y, z], size: [0.8, 0.6, 0.6], g: 70, ...s },
    { id: `${p}-lens`, kind: 'lens', material: 'glass', channel: 3, pos: [x + 0.45, y, z], rot: [0, Math.PI / 2, 0], radius: 0.2, thick: 0.08, g: 40, ...s },
    { id: `${p}-sh`, kind: 'slab', material: 'iron', channel: 2, pos: [x + 0.52, y + 0.2 + 0.36 * clamp01(open), z], size: [0.04, 0.42, 0.46], g: 30, ...s },
  ];
}

/** A stamp press over a stone plate at x: its iron head down by `press` 0..1. */
export function press(p, x, pressK, { y0 = -1.2, from, to, alpha, done = false, stand = false } = {}) {
  // stand: the plate on a stone block from the floor and an iron upright behind it from the floor (the c18 standing repair)
  const s = sh(from, to, alpha); const hy = y0 + 1.25 - 0.85 * clamp01(pressK);
  return [
    ...(stand ? [{ id: `${p}-pl`, kind: 'slab', material: 'stone', channel: 1, tint: done ? '#b89a5a' : '#5a524a', pos: [x, (y0 + 0.06 + FT) / 2, 0], size: [0.6, y0 + 0.06 - FT, 0.6], g: 30, ...s },
      { id: `${p}-cl`, kind: 'bar', material: 'iron', channel: 1, a: [x, FT, -0.35], b: [x, y0 + 2.0, -0.35], thick: 0.04, g: 16, ...s }] : [
      { id: `${p}-pl`, kind: 'slab', material: 'stone', channel: 1, tint: done ? '#b89a5a' : '#5a524a', pos: [x, y0, 0], size: [0.6, 0.12, 0.6], g: 30, ...s },
      { id: `${p}-cl`, kind: 'bar', material: 'iron', channel: 1, a: [x, y0 + 2.0, -0.25], b: [x, hy + 0.15, -0.25], thick: 0.04, g: 16, ...s }]),
    { id: `${p}-hd`, kind: 'slab', material: 'iron', channel: 2, pos: [x, hy, 0], size: [0.5, 0.3, 0.5], g: 40, ...s },
  ];
}

/** An iron two-key lock at pos: two brass keys turned by k1, k2 (0..1); the shackle rises when both are turned. */
export function lock(p, pos, k1, k2, { from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = pos; const up = 0.35 * clamp01(Math.min(k1, k2) * 1.2 - 0.2);
  const key = (i, k) => { const kx = x + (i ? 0.32 : -0.32); const a = (Math.PI / 2) * clamp01(k); return { id: `${p}-k${i}`, kind: 'bar', material: 'brass', channel: 3, a: [kx, y - 0.2, z + 0.25], b: [kx + 0.32 * Math.sin(a) * (i ? 1 : -1), y - 0.2 + 0.32 * Math.cos(a), z + 0.4], thick: 0.045, g: 24, ...s }; };
  return [
    { id: `${p}-body`, kind: 'slab', material: 'iron', channel: 1, pos: [x, y, z], size: [1.3, 1.0, 0.45], g: 90, ...s },
    { id: `${p}-shk`, kind: 'tubes', smooth: SMOOTH_SHACKLE, material: 'iron', channel: 2, paths: [[[x - 0.38, y + 0.45, z], [x - 0.38, y + 1.0 + up, z], [x - 0.2, y + 1.25 + up, z], [x + 0.2, y + 1.25 + up, z], [x + 0.38, y + 1.0 + up, z], [x + 0.38, y + 0.5 + (up > 0.2 ? up : 0), z]]], thick: 0.08, g: 70, ...s },
    key(0, k1), key(1, k2),
  ];
}

/** A wax seal (red disc) on a chalk-white letter at pos, softened by `soft` (it swells and dims), with an optional candle. */
export function seal(p, pos, { soft = 0, mark = 0, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = pos;
  return [
    { id: `${p}-letter`, kind: 'slab', material: 'chalk', channel: 1, pos: [x, y, z - 0.08], size: [2.0, 1.3, 0.05], g: 90, ...s },
    { id: `${p}-wax`, kind: 'disc', material: 'wax', channel: 2, tint: soft > 0.5 ? '#d9875f' : '#b0302a', pos: [x, y - 0.1, z], radius: 0.34 + 0.08 * clamp01(soft), thick: 0.08 + 0.04 * clamp01(soft), g: 80, ...s },
    { id: `${p}-mk`, kind: 'disc', material: 'brass', channel: 3, pos: [x, y - 0.1, z + 0.07], radius: 0.16, thick: 0.03, g: 20, alpha: (alpha ?? 1) * clamp01(1 - soft) * clamp01(1 - mark), ...sh(from, to) },
  ];
}
/** A wax candle at pos (base) with a flame of size fl. */
export function candle(p, pos, { fl = 1, h = 0.7, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = pos;
  return [
    { id: `${p}-c`, kind: 'bar', material: 'wax', channel: 1, a: [x, y, z], b: [x, y + h, z], thick: 0.1, g: 40, ...s },
    ...(fl > 0.02 ? [{ id: `${p}-f`, ...flame([x, y + h + 0.05, z], { g: Math.round(80 + 200 * fl), h: 0.2 + 0.4 * fl, w: 0.06 + 0.07 * fl, from, to }) }] : []),
  ];
}

/** A seedling in an iron pot: stem height `h` (0..1.6), leaves scaled by `leaf`. */
export function seedling(p, x, h, { leaf = 1, pot = true, from, to, alpha, y0 = -1.3 } = {}) {
  const s = sh(from, to, alpha); const top = y0 + 0.1 + Math.max(0.05, h);
  const L = 0.18 + 0.32 * clamp01(leaf);
  return [
    ...(pot ? [{ id: `${p}-pot`, kind: 'bowl', material: 'iron', channel: 1, pos: [x, y0 + 0.02, 0], radius: 0.45, depth: 0.55, g: 60, ...s }] : []),
    { id: `${p}-st`, kind: 'tubes', smooth: SMOOTH_STEM, material: 'leaf', channel: 2, paths: [[[x, y0 - 0.1, 0], [x + 0.03, (y0 + top) / 2, 0], [x, top, 0]]], thick: 0.035, g: 40, ...s },
    { id: `${p}-lf`, kind: 'band', material: 'leaf', channel: 2, path: [[x - L, top - 0.05, 0.02], [x, top + 0.04, 0.02], [x + L, top - 0.05, 0.02]], width: 0.14 + 0.1 * clamp01(leaf), g: 40, ...s },
  ];
}

/** Clay tablet: a stone slab at pos with lines of text (gold letters 0.12 in front of its face). */
export function tablet(p, pos, lines, o = {}) { return slate(p, pos, lines.map((t) => (typeof t === 'string' ? { text: t } : t)), { h: 0.2, ...o }); }

// ---- standing pieces (added for the standing repair of c18, 2026-12-27) ---------------------------------------------------
import { ownSet, slateUp, rod, FT, plinth, phonedAt } from './c12-kit.js';
import { hanger } from './c16-kit.js';
import { phoned, phonedPlay } from './c17-kit.js';
import { easel } from './c09-kit.js';
/** ownSet (c12-kit): every two-part id becomes its own object, so scene-check sees each thing. slateUp: a slate on an easel. */
export { ownSet, slateUp, rod, FT, plinth, phonedAt, hanger, phoned, phonedPlay, easel };

/** A plaque on an iron rod from the floor: the rod's top meets the plaque's lower edge (stand: false for the plaque alone). */
export function plaqueOn(id, pos, text, o = {}) {
  const parts = plaque(id, pos, text, o); const [w, hgt] = parts[0].size; const s = { from: o.from, to: o.to, alpha: o.alpha };
  // ends: two rods under the plaque's ends (when something stands under its middle)
  if (o.rods === 'ends') return [...parts, ...[-1, 1].flatMap((k, i) => rod(`${id}-${'lr'[i]}`, [pos[0] + k * (w / 2 - 0.1), pos[1] - hgt / 2, pos[2] - 0.02], s))];
  return [...parts, ...rod(id, [pos[0], pos[1] - hgt / 2, pos[2] - 0.02], s)];
}
/** The camera on an iron rod from the floor (or from floorY: the top of what it stands on) to the middle of its box's underside. */
export const cameraOn = (p, pos, open, o = {}) => [...camera(p, pos, open, o), ...rod(p, [pos[0], pos[1] - 0.3, pos[2]], { floorY: o.floorY ?? FT, from: o.from, to: o.to, alpha: o.alpha }),
  // the shutter slides up an iron guide beside it
  { id: `${p}-gd`, kind: 'bar', material: 'iron', channel: 1, a: [pos[0] + 0.52, pos[1] - 0.3, pos[2] - 0.255], b: [pos[0] + 0.52, pos[1] + 0.8, pos[2] - 0.255], thick: 0.02, g: 12, ...sh(o.from, o.to, o.alpha) }];

/** The bell (as bell) with its clapper inside the mouth, where it can strike. */
export const bellIn = (p, pos, o = {}) => bell(p, pos, o).flatMap((q) => {
  if (q.id !== `${p}-cl`) return [q];
  const c = q.points[0]; const k = [c[0], c[1] + 0.15, c[2]];
  return [{ ...q, points: [k] }, { id: `${p}-cr`, kind: 'bar', material: 'iron', channel: 1, a: [pos[0], pos[1] + 0.08, pos[2]], b: [k[0], k[1] + 0.06, k[2]], thick: 0.014, g: 10, ...sh(o.from, o.to, o.alpha) }];
});
/** The bell (bellIn) hung from an iron hanger (c16): a post from the floor beside it and an arm resting on its yoke. */
export function bellHung(p, pos, o = {}) {
  const { side = -0.8, ...rest } = o;
  return [...bellIn(p, pos, rest), ...hanger(`${p}-hg`, [pos[0], pos[1] + 0.12, pos[2]], { side, from: o.from, to: o.to })];
}
/** The balance (as balance) at depth z, each pan hung by three cords to its rim, the weight lying on its pan's floor. */
export function balanceHung(p, x, tilt, { L = 1.5, top = 0.55, z = 0, from, to, alpha, weight = 0, wRight = true } = {}) {
  const s = sh(from, to, alpha); const t = clamp(tilt, -0.5, 0.5);
  const l = [x - L * Math.cos(t), top + L * Math.sin(t), z]; const r = [x + L * Math.cos(t), top - L * Math.sin(t), z];
  const pan = (e, k) => [
    { id: `${p}-c${k}`, kind: 'tubes', material: 'brass', channel: 1, paths: [0.5, 2.6, 4.7].map((a) => [e, [e[0] + 0.52 * Math.cos(a), e[1] - 0.75, z + 0.52 * Math.sin(a)]]), thick: 0.012, straight: true, g: 30, ...s },
    { id: `${p}-p${k}`, kind: 'bowl', material: 'brass', channel: 1, pos: [e[0], e[1] - 0.75, z], radius: 0.55, depth: 0.16, g: 60, ...s },
  ];
  const out = [
    { id: `${p}-base`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, FLOOR_Y + 0.08, z], size: [1.2, 0.16, 0.7], g: 40, ...s },
    { id: `${p}-post`, kind: 'bar', material: 'brass', channel: 1, a: [x, FLOOR_Y + 0.16, z], b: [x, top - 0.065, z], thick: 0.07, g: 30, ...s },
    { id: `${p}-beam`, kind: 'bar', material: 'brass', channel: 1, a: l, b: r, thick: 0.06, g: 40, ...s },
    ...pan(l, 0), ...pan(r, 1),
  ];
  if (weight > 0.02) { const e = wRight ? r : l; out.push({ id: `${p}-w`, kind: 'slab', material: 'iron', channel: 2, pos: [e[0], e[1] - 0.75 - 0.16 + 0.17, z], size: [0.42, 0.32, 0.42], g: 90, alpha: (alpha ?? 1) * clamp01(weight), ...sh(from, to) }); }
  return out;
}
/** A dark board on a wooden easel behind a drawing (axes, curves): x, y its extent, z its centre. The slab is `${id}-slate`. */
export function boardBehind(id, { x, y, z, d = 0.06, tint = '#232229', from, to, alpha }) {
  return [
    { id: `${id}-slate`, kind: 'slab', material: 'stone', channel: 1, tint, pos: [(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, z], size: [x[1] - x[0], y[1] - y[0], d], g: 120, k: 0.4, ...sh(from, to, alpha) },
    ...easel(`${id}-ez`, { x, y, z, d, floorY: FT, from, to }),
  ];
}
/**
 * The twin cisterns (as twin) standing whole: the beam slides in front of the wheels on a stone block, its needle stands on it,
 * the shared pipe rests on an iron rod, the phasic pipe on a rod of its own, the flood pipe drops onto the shared pipe.
 */
export function twinOn(p, { y1, y2, net, a1 = 0, a2 = 0, jOn = 1, flood = 0, x0 = 0, gap = 2.4, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const dx = clamp(1.4 * net, -0.8, 0.8); const yb = FLOOR_Y + 0.02; const zb = 0.45; const ja = (alpha ?? 1) * clamp01(jOn);
  return [
    ...cistern(`${p}-on`, [x0 - gap, yb, 0], y1, { w: 1.2, h: 1.5, d: 0.9, from, to, alpha }),
    ...cistern(`${p}-off`, [x0 + gap, yb, 0], y2, { w: 1.2, h: 1.5, d: 0.9, from, to, alpha }),
    wheel(`${p}-w1`, [x0 - gap + 1.15, -1.05, 0.1], a1, { radius: 0.42, from, to, alpha }),
    wheel(`${p}-w2`, [x0 + gap - 1.15, -1.05, 0.1], a2, { radius: 0.42, from, to, alpha }),
    { id: `${p}-beam`, kind: 'bar', material: 'brass', channel: 1, a: [x0 - 0.75 + dx, -1.05, zb], b: [x0 + 0.75 + dx, -1.05, zb], thick: 0.06, g: 40, ...s },
    { id: `${p}-ndl`, kind: 'bar', material: 'brass', channel: 1, a: [x0 + dx, -0.985, zb], b: [x0 + dx, -0.45, zb], thick: 0.022, g: 16, ...s },
    { id: `${p}-bk`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x0, (-1.115 + FT) / 2, zb], size: [0.3, -1.115 - FT, 0.3], g: 30, ...s },
    { id: `${p}-pipe`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[x0 - gap, -0.32, 0], [x0 - gap, 0.2, 0], [x0 + gap, 0.2, 0], [x0 + gap, -0.32, 0]]], thick: 0.05, g: 80, straight: true, ...s },
    ...rod(`${p}-pr`, [x0, 0.15, 0], { from, to, alpha }),
    { id: `${p}-jp`, kind: 'tubes', smooth: SMOOTH_PIPE, material: 'brass', channel: 1, paths: [[[x0 - gap - 1.5, 0.55, 0.2], [x0 - gap - 0.6, 0.55, 0.2], [x0 - gap - 0.4, -0.3, 0.2]]], thick: 0.05, g: 50, alpha: ja, ...sh(from, to) },
    ...(ja > 0.02 ? rod(`${p}-jr`, [x0 - gap - 1.5, 0.5, 0.2], { from, to, alpha: ja }) : []),
    ...(flood > 0.02 ? [{ id: `${p}-fl`, kind: 'tubes', material: 'brass', channel: 1, paths: [[[x0, 0.9, 0], [x0, 0.26, 0]]], thick: 0.11, g: 30, alpha: (alpha ?? 1) * clamp01(flood), ...sh(from, to) }] : []),
  ];
}
