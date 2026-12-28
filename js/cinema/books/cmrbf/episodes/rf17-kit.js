/**
 * Station rf17 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf16's kits (read only:
 * floor, slates, text, the upright board and its plots, rf06's open mercury columns). New here, each built as the real thing
 * is (sources in the films' credits):
 * - a monochord: a long wooden sound box with two brass bridges and one string of thread between them, its shape any
 *   displacement the scene computes (a sinusoid, a standing wave, a clipped wave squeezed between two iron fret bars);
 * - tuning forks of brass (a stem, a U-shaped bend, two tines) standing on wooden resonance boxes, the tines swinging apart;
 * - a small harp: a wooden sound box, a pillar and a neck, strings of thread between them;
 * - open flue organ pipes on a wooden wind chest: a conical foot from the toe, a cylindrical body (a hollow turned wall, up
 *   the outside and back down the inside), an open top, the mouth's dark labium; lengths 1/k of the longest for harmonic k;
 * - a reading bench: a wooden table, an upright parchment on two posts carrying a row of ink marks or ink stripes, a brass
 *   stencil hung from a brass rail by two rods, its windows glazed clear (weights above zero) or with smoked glass (below);
 *   open mercury columns in front, one per position of the stencil, about brass rings at zero;
 * - a row of cast bells (crown, shoulder, waist, a thick sound bow, the lip; a hollow turned wall) hung dead from a wooden
 *   beam on two posts by iron staples, rung by a mallet;
 * - an iron picket fence (two posts, a top and a bottom rail, evenly spaced pointed pickets) before a striped banner of
 *   thread hung from a wooden frame;
 * - a stone tablet with a mosaic of chalk cone dots in a triangular lattice.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash } from './rf12-kit.js';
import { mercuryColumn, jarLevelY } from './rf06-kit.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_NECK = 'a harp neck is a curved beam';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash, mercuryColumn, jarLevelY };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

// ---- the monochord -----------------------------------------------------------------------------------------------------------------
export const MC = Object.freeze({ x0: -5.25, x1: -2.55, z: 0.3, box: 0.22, bridge: 0.25, amp: 0.22 });
export const mcY = MC.box + MC.bridge + TOP + 0.012;
/** The sound box, two bridges and the string: shape(u) is the displacement (−1..1, times amp) at u = 0..1 along the string. */
export function monochord(id, shape, o = {}) {
  const { x0, x1, z, box, bridge, amp } = MC; const cx = (x0 + x1) / 2;
  const pts = range(97).map((i) => { const u = i / 96; return [x0 + (x1 - x0) * u, mcY + amp * shape(u), z]; });
  return [
    { id: `${id}-box`, kind: 'slab', material: 'wood', channel: 1, tint: '#6a4a2c', pos: [cx, TOP + box / 2, z], size: [x1 - x0 + 0.5, box, 0.5], g: 60, ...sh(o) },
    ...[x0, x1].map((x, k) => ({ id: `${id}-bridge${k}`, kind: 'extrude', material: 'brass', channel: 1, pos: [x, TOP + box, z - 0.12], outline: [[-0.05, 0], [0.05, 0], [0.008, bridge], [-0.008, bridge]], depth: 0.24, bevel: 0.003, g: 14, ...sh(o) })),
    { id: `${id}-string`, kind: 'tubes', material: 'thread', channel: 2, tint: o.tint ?? '#f6ecd0', paths: [pts], thick: 0.016, g: 140, ...sh(o) },
  ];
}
/** Two iron fret bars squeezing the string at ±c (of amp), on iron posts set in the sound box. */
export function frets(id, c, o = {}) {
  const { x0, x1, z, amp } = MC; const xa = x0 + 0.25; const xb = x1 - 0.25;
  return [
    ...[1, -1].map((s) => ({ id: `${id}-bar${s > 0 ? 'T' : 'B'}`, kind: 'bar', material: 'iron', channel: 1, tint: '#7a8088', a: [xa, mcY + s * (amp * c + 0.028), z], b: [xb, mcY + s * (amp * c + 0.028), z], thick: 0.022, g: 30, ...sh(o) })),
    ...[xa, xb].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'iron', channel: 1, tint: '#5a6068', a: [x, TOP + MC.box, z - 0.04], b: [x, mcY + amp * c + 0.04, z - 0.04], thick: 0.02, g: 10, ...sh(o) })),
  ];
}

// ---- tuning forks ---------------------------------------------------------------------------------------------------------------------
/** A brass tuning fork on a wooden resonance box at x: tines spread by swing (world units), tall h. */
export function fork(id, x, z, swing, o = {}) {
  const h = o.h ?? 0.75; const base = TOP + 0.2; const stemTop = base + 0.2; const gap = 0.05;
  return [
    { id: `${id}-box`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5634', pos: [x, TOP + 0.1, z], size: [0.5, 0.2, 0.3], g: 30, ...sh(o) },
    { id: `${id}-stem`, kind: 'bar', material: 'brass', channel: 1, a: [x, base, z], b: [x, stemTop, z], thick: 0.03, g: 12, ...sh(o) },
    { id: `${id}-bend`, kind: 'tubes', material: 'brass', channel: 1, paths: [range(9).map((i) => { const a = Math.PI * (i / 8); return [x - gap * Math.cos(a), stemTop + 0.02 - gap * Math.sin(a) + gap, z]; })], thick: 0.028, g: 16, ...sh(o) },
    ...[-1, 1].map((s) => ({ id: `${id}-tine${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'brass', channel: 1, a: [x + s * gap, stemTop + 0.02 + gap, z], b: [x + s * (gap + swing), stemTop + 0.02 + gap + h, z], thick: 0.028, g: 20, ...sh(o) })),
  ];
}

// ---- the harp --------------------------------------------------------------------------------------------------------------------------
export const HP = Object.freeze({ x0: -5.0, dx: 0.62, z: 0.2, foot: TOP + 0.3, L: 1.5 });
/** A harp of n strings: string i of length L/(i + 1) from the sound box up to the neck; shapes[i](u) its displacement (world). */
export function harp(id, shapes, o = {}) {
  const n = shapes.length; const xs = range(n).map((i) => HP.x0 + HP.dx * i); const tops = range(n).map((i) => HP.foot + HP.L * (o.len ? o.len[i] : 1 / (i + 1)));
  const xl = HP.x0 - 0.35; const xr = HP.x0 + HP.dx * (n - 1) + 0.3;
  return [
    { id: `${id}-box`, kind: 'slab', material: 'wood', channel: 1, tint: '#6a4a2c', pos: [(xl + xr) / 2, TOP + 0.15, HP.z], size: [xr - xl + 0.1, 0.3, 0.42], g: 50, ...sh(o) },
    { id: `${id}-pillar`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3c22', a: [xl, TOP + 0.3, HP.z], b: [xl, HP.foot + HP.L + 0.08, HP.z], thick: 0.07, g: 20, ...sh(o) },
    { id: `${id}-neck`, kind: 'tubes', smooth: SMOOTH_NECK, material: 'wood', channel: 1, tint: '#5a3c22', paths: [[[xl, HP.foot + HP.L + 0.08, HP.z], ...xs.map((x, i) => [x, tops[i] + 0.04, HP.z]), [xr, tops[n - 1] + 0.04, HP.z]]], thick: 0.06, g: 40, ...sh(o) },
    ...xs.map((x, i) => ({ id: `${id}-s${i}`, kind: 'tubes', material: 'thread', channel: 2, tint: '#e8d8b0', paths: [range(41).map((j) => { const u = j / 40; return [x + shapes[i](u), HP.foot + (tops[i] - HP.foot) * u, HP.z]; })], thick: 0.01, g: 50, ...sh(o) })),
  ];
}

// ---- organ pipes ------------------------------------------------------------------------------------------------------------------------
export const OR = Object.freeze({ x0: -5.15, x1: -2.65, z: 0.0, chest: 0.32, L: 1.75, foot: 0.22 });
/** World x of pipe i of n along the chest. */
export const pipeX = (i, n) => OR.x0 + ((OR.x1 - OR.x0) * (i + 0.5)) / n;
/** An open flue pipe for harmonic k at x: conical foot, hollow cylindrical body L/k long, the mouth's labium; `sound` 0..1 puffs air. */
export function pipe(id, x, k, sound = 0, o = {}) {
  const base = TOP + OR.chest; const len = Math.max(0.1, OR.L / k); const r = Math.max(0.025, 0.1 / Math.sqrt(k)); const ft = OR.foot; const w = Math.min(0.01, r * 0.2);
  return [
    { id: `${id}-body`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, base, OR.z], profile: [[0.012, 0], [r, ft], [r, ft + len], [r - w, ft + len], [r - w, ft + 0.03], [0, ft + 0.03]], g: Math.round(16 + 20 * len), ...sh(o) },
    { id: `${id}-mouth`, kind: 'slab', material: 'iron', channel: 1, tint: '#1e1a16', pos: [x, base + ft + 0.035 + r * 0.4, OR.z + r * 0.92], size: [r * 1.1, r * 0.8, 0.012], g: 6, ...sh(o) },
    ...(sound > 0.05 ? [{ id: `${id}-air`, kind: 'cloud', material: 'light', body: false, g: 18, k: 0.45, alpha: 0.6 * clamp01(sound), points: (j) => [x + 0.6 * r * (hash(j, 11) - 0.5), base + ft + r * 0.4 + 0.12 * hash(j, 13), OR.z + r + 0.08 * hash(j, 17)] }] : []),
  ];
}
/** The wind chest the pipes stand on. */
export const chest = (id, o = {}) => ({ id, kind: 'slab', material: 'wood', channel: 1, tint: '#5e4026', pos: [(OR.x0 + OR.x1) / 2, TOP + OR.chest / 2, OR.z], size: [OR.x1 - OR.x0 + 0.3, OR.chest, 0.42], g: 60, ...sh(o) });

// ---- the reading bench: parchment, ink, stencil and mercury -----------------------------------------------------------------------------
export const RB = Object.freeze({ x0: -5.45, x1: -2.35, z: 0.2, top: TOP + 0.42, ph: 0.62, pz: -0.05, sz: 0.06, cz: 0.48 });
export const benchY = (v) => RB.top + 0.06 + v * RB.ph; // height on the parchment, v = 0..1
/** The wooden table and the parchment standing on it between two posts. */
export function bench(id, o = {}) {
  const { x0, x1, z, top, ph, pz } = RB; const cx = (x0 + x1) / 2; const w = x1 - x0;
  return [
    { id: `${id}-top`, kind: 'slab', material: 'wood', channel: 1, tint: '#6a5038', pos: [cx, top - 0.025, z], size: [w + 0.2, 0.05, 0.95], g: 50, ...sh(o) },
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k) => ({ id: `${id}-leg${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#4a3828', a: [cx + a * (w / 2), TOP, z + b * 0.38], b: [cx + a * (w / 2), top - 0.05, z + b * 0.38], thick: 0.05, g: 10, ...sh(o) })),
    { id: `${id}-parch`, kind: 'slab', material: 'chalk', channel: 1, tint: '#e6d8b8', pos: [cx, top + 0.03 + ph / 2, pz], size: [w - 0.1, ph + 0.06, 0.02], g: 70, ...sh(o) },
    ...[x0 + 0.02, x1 - 0.02].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#4a3828', a: [x, top, pz - 0.03], b: [x, top + ph + 0.42, pz - 0.03], thick: 0.04, g: 12, ...sh(o) })),
    { id: `${id}-rail`, kind: 'bar', material: 'brass', channel: 1, a: [x0 + 0.02, top + ph + 0.36, RB.sz], b: [x1 - 0.02, top + ph + 0.36, RB.sz], thick: 0.022, g: 30, ...sh(o) },
    ...[x0 + 0.02, x1 - 0.02].map((x, k) => ({ id: `${id}-arm${k}`, kind: 'bar', material: 'brass', channel: 1, a: [x, top + ph + 0.36, pz - 0.01], b: [x, top + ph + 0.36, RB.sz + 0.01], thick: 0.018, g: 6, ...sh(o) })),
  ];
}
/** Ink marks on the parchment: cell i at x(i), value v (0..1) as the darkness of a square of ink. */
export const inkMarks = (id, xs, vals, size = 0.26, o = {}) => xs.map((x, i) => {
  const v = clamp01(vals[i]); const c = Math.round(230 - 200 * v).toString(16).padStart(2, '0');
  return { id: `${id}-m${i}`, kind: 'slab', material: 'chalk', channel: 1, tint: `#${c}${c}${Math.min(255, Math.round(240 - 190 * v)).toString(16).padStart(2, '0')}`, pos: [x, benchY(0.5), RB.pz + 0.016], size: [size, size, 0.008], g: 8, float: 'inked on the parchment', ...sh(o) };
});
/** Ink stripes along the parchment: grey at u (world x) given by val(x) in 0..1, n strips from xa to xb, full height. */
export const inkStripes = (id, xa, xb, n, val, o = {}) => range(n).map((i) => {
  const x = xa + ((xb - xa) * (i + 0.5)) / n; const v = clamp01(val(x)); const c = Math.round(230 - 200 * v).toString(16).padStart(2, '0');
  return { id: `${id}-s${i}`, kind: 'slab', material: 'chalk', channel: 1, tint: `#${c}${c}${c}`, pos: [x, benchY(0.5), RB.pz + 0.016], size: [((xb - xa) / n) * 1.02, RB.ph * 0.86, 0.008], g: 4, float: 'inked on the parchment', ...sh(o) };
});
/**
 * A brass stencil hung from the rail, centred at cx: windows [[x, h], ...] (x relative, h the weight, scaled so 1 is the full
 * window height); windows of weight above zero glazed clear, below zero with smoked glass. ww: window width.
 */
export function stencil(id, cx, wins, ww, o = {}) {
  const half = Math.max(...wins.map(([x]) => Math.abs(x))) + ww / 2 + 0.08; const H = RB.ph * 0.9; const cy = benchY(0.5); const z = RB.sz;
  const hole = ([x, h]) => { const hh = Math.max(0.03, Math.min(1, Math.abs(h)) * H * 0.85); return [[x - ww / 2, -hh / 2], [x + ww / 2, -hh / 2], [x + ww / 2, hh / 2], [x - ww / 2, hh / 2]]; };
  const open = wins.filter(([, h]) => Math.abs(h) > 0.02);
  return [
    { id: `${id}-plate`, kind: 'extrude', material: 'brass', channel: 1, pos: [cx, cy, z], outline: [[-half, -H / 2], [half, -H / 2], [half, H / 2], [-half, H / 2]], holes: open.map(hole), depth: 0.02, bevel: 0.003, g: 120, float: 'hung from the brass rail by its two rods', ...sh(o) },
    ...[-1, 1].map((s) => ({ id: `${id}-rod${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'brass', channel: 1, a: [cx + s * (half - 0.06), cy + H / 2, z], b: [cx + s * (half - 0.06), RB.top + RB.ph + 0.35, z], thick: 0.012, g: 8, ...sh(o) })),
    ...open.filter(([, h]) => h < 0).map(([x, h], k) => ({ id: `${id}-smoke${k}`, kind: 'slab', material: 'glass', channel: 2, tint: '#3a3430', pos: [cx + x, cy, z + 0.002], size: [ww * 0.96, Math.max(0.03, Math.min(1, Math.abs(h)) * H * 0.85), 0.006], g: 6, float: 'smoked glass set in the stencil\'s window', ...sh(o) })),
    ...open.filter(([, h]) => h > 0).map(([x, h], k) => ({ id: `${id}-clear${k}`, kind: 'slab', material: 'glass', channel: 2, tint: '#f4e6b8', pos: [cx + x, cy, z + 0.002], size: [ww * 0.96, Math.max(0.03, Math.min(1, h) * H * 0.85), 0.006], g: 6, float: 'clear glass set in the stencil\'s window', ...sh(o) })),
  ];
}
/** A mercury column on the bench's front edge at x: value v about the brass ring at `zero` (0..1 of the column). */
export const benchColumn = (id, x, v, o = {}) => mercuryColumn(id, [x, RB.top, RB.cz], clamp01(v), { h: o.h ?? 1.05, r: o.r ?? 0.085, ringAt: o.zero ?? 0.5, ...sh(o) });

// ---- bells on a beam ---------------------------------------------------------------------------------------------------------------------
export const BL = Object.freeze({ x0: -5.25, dx: 0.42, z: 0.15, beam: TOP + 1.75, drop: 0.12, r: 0.15, h: 0.34 });
export const bellX = (i) => BL.x0 + BL.dx * i;
/** A cast bell hung dead from the beam at x, swung by `swing` radians, with a ring of light grains as loud as `loud` (0..1). */
export function bellAt(id, x, loud, swing = 0, o = {}) {
  const { r, h, z, beam, drop } = BL; const lip = beam - drop - h; const w = 0.022;
  const prof = [[r - w, 0], [r, 0], [r * 0.95, 0.045], [r * 0.64, 0.2], [r * 0.58, 0.3], [r * 0.38, h - 0.01], [0, h], [0, h - w], [r * 0.36 - w * 0.5, h - 0.01 - w], [r * 0.56 - w, 0.3], [r * 0.62 - w, 0.2], [r * 0.93 - w, 0.045]];
  return [
    { id: `${id}-staple`, kind: 'bar', material: 'iron', channel: 1, tint: '#5a5048', a: [x, beam - 0.06, z], b: [x, lip + h - 0.005, z], thick: 0.022, g: 8, ...sh(o) },
    { id: `${id}-bell`, kind: 'lathe', material: 'brass', channel: 1, tint: '#b07a3a', pos: [x, lip, z], rot: [0, 0, swing], profile: prof, g: 50, float: 'hung dead from the beam by its iron staple', ...sh(o) },
    ...(loud > 0.03 ? [{ id: `${id}-ring`, kind: 'cloud', material: 'light', body: false, g: Math.round(30 + 90 * loud), k: 0.8, points: (j) => { const a = 6.283 * hash(j, 21); const rr = r * (1.15 + 0.9 * loud * hash(j, 23)); return [x + rr * Math.cos(a), lip + 0.05 + 0.25 * hash(j, 25), z + rr * Math.sin(a)]; } }] : []),
  ];
}
/** The wooden beam on two posts carrying n bells. */
export function beam(id, n, o = {}) {
  const xa = bellX(0) - 0.32; const xb = bellX(n - 1) + 0.32;
  return [
    { id: `${id}-beam`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3c22', pos: [(xa + xb) / 2, BL.beam, BL.z], size: [xb - xa + 0.1, 0.12, 0.16], g: 50, ...sh(o) },
    ...[xa, xb].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#4a3018', a: [x, TOP, BL.z], b: [x, BL.beam - 0.06, BL.z], thick: 0.08, g: 16, ...sh(o) })),
  ];
}
/** A wooden mallet resting on its stand, lifted by `lift` (0 down on the beam's end, 1 raised). */
export function mallet(id, lift, o = {}) {
  const x = bellX(0) - 0.32; const head = [x, BL.beam + 0.1 + 0.25 * lift, BL.z + 0.28];
  return [
    { id: `${id}-head`, kind: 'slab', material: 'wood', channel: 1, tint: '#8a6440', pos: head, size: [0.16, 0.09, 0.09], g: 10, float: 'a mallet held over the beam', ...sh(o) },
    { id: `${id}-handle`, kind: 'bar', material: 'wood', channel: 1, tint: '#6a4a2c', a: [head[0] + 0.07, head[1], head[2]], b: [head[0] + 0.45, head[1] + 0.1, head[2] + 0.05], thick: 0.022, g: 8, float: 'the mallet\'s handle', ...sh(o) },
  ];
}

// ---- the picket fence and the banner ------------------------------------------------------------------------------------------------------
export const PF = Object.freeze({ x0: -5.4, x1: -2.4, z: 0.55, h: 0.95, n: 12, bz: 0.0, bh: 1.2 });
export const picketX = (i) => PF.x0 + 0.12 + ((PF.x1 - PF.x0 - 0.24) * (i + 0.5)) / PF.n;
/** Two iron posts, a top and a bottom rail, n pointed iron pickets. */
export function fence(id, o = {}) {
  const { x0, x1, z, h, n } = PF; const w = 0.05;
  return [
    ...[x0, x1].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x, TOP, z], b: [x, TOP + h + 0.08, z], thick: 0.06, g: 14, ...sh(o) })),
    ...[0.18, h - 0.12].map((y, k) => ({ id: `${id}-rail${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x0, TOP + y, z + 0.04], b: [x1, TOP + y, z + 0.04], thick: 0.03, g: 30, ...sh(o) })),
    ...range(n).map((i) => ({ id: `${id}-p${i}`, kind: 'extrude', material: 'iron', channel: 1, pos: [picketX(i), TOP + 0.05, z + 0.075], outline: [[-w / 2, 0], [w / 2, 0], [w / 2, h - 0.05], [0, h + 0.04], [-w / 2, h - 0.05]], depth: 0.02, bevel: 0.002, g: 12, ...sh(o) })),
  ];
}
/** A banner of thread stripes on a wooden frame behind the fence: val(x) grey 0..1 at world x, n stripes. */
export function banner(id, val, n = 90, o = {}) {
  const { x0, x1, bz, bh } = PF; const y0 = TOP + 0.12; const w = (x1 - x0 + 0.2) / n;
  return [
    ...[x0 - 0.15, x1 + 0.15].map((x, k) => ({ id: `${id}-pole${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#4a3018', a: [x, TOP, bz], b: [x, y0 + bh + 0.1, bz], thick: 0.05, g: 12, ...sh(o) })),
    { id: `${id}-bar`, kind: 'bar', material: 'wood', channel: 1, tint: '#4a3018', a: [x0 - 0.15, y0 + bh + 0.06, bz], b: [x1 + 0.15, y0 + bh + 0.06, bz], thick: 0.04, g: 20, ...sh(o) },
    ...range(n).map((i) => { const x = x0 - 0.1 + w * (i + 0.5); const v = clamp01(val(x)); const c = Math.round(40 + 190 * v).toString(16).padStart(2, '0'); return { id: `${id}-t${i}`, kind: 'band', material: 'thread', channel: 2, tint: `#${c}${Math.round(30 + 150 * v).toString(16).padStart(2, '0')}${Math.round(30 + 110 * v).toString(16).padStart(2, '0')}`, path: [[x, y0, bz + 0.02], [x, y0 + bh, bz + 0.02]], width: w * 1.02, g: 3, float: 'a woven stripe of the banner hung from its bar', ...sh(o) }; }),
  ];
}

// ---- the cone mosaic -------------------------------------------------------------------------------------------------------------------------
export const MS = Object.freeze({ cx: -3.9, cy: TOP + 0.95, z: 0.1, w: 2.6, h: 1.5, d: 0.16 });
/** A stone tablet on two feet with a triangular lattice of chalk dots; lit(x, y) 0..1 sets each dot's brightness (a grating behind). */
export function mosaic(id, lit, o = {}) {
  const { cx, cy, z, w, h, d } = MS; const pts = { lo: [], hi: [] };
  for (let r = 0; r * d * 0.866 < h - 0.2; r += 1) for (let c = 0; c * d < w - 0.2; c += 1) {
    const x = cx - w / 2 + 0.1 + c * d + (r % 2) * d / 2; const y = cy - h / 2 + 0.12 + r * d * 0.866; if (x > cx + w / 2 - 0.08) continue;
    (lit(x, y) > 0.5 ? pts.hi : pts.lo).push([x, y, z + 0.05]);
  }
  return [
    { id: `${id}-tablet`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [cx, cy, z], size: [w, h, 0.08], g: 80, ...sh(o) },
    ...[-1, 1].map((s) => ({ id: `${id}-foot${s < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'stone', channel: 1, tint: '#2e2a26', pos: [cx + s * (w / 2 - 0.25), TOP + (cy - h / 2 - TOP) / 2, z], size: [0.3, cy - h / 2 - TOP, 0.3], g: 12, ...sh(o) })),
    ...(pts.hi.length ? [{ id: `${id}-hi`, kind: 'spheres', material: 'stone', channel: 2, tint: '#f4ecd8', points: pts.hi, radius: 0.058, g: 4 * pts.hi.length, float: 'chalk dots drawn on the tablet', ...sh(o) }] : []),
    ...(pts.lo.length ? [{ id: `${id}-lo`, kind: 'spheres', material: 'stone', channel: 2, tint: '#4a443e', points: pts.lo, radius: 0.05, g: 4 * pts.lo.length, float: 'chalk dots drawn on the tablet', ...sh(o) }] : []),
  ];
}
void lerp; void ease; void win; void txt; void board; void BZ; void FL; void PL; void pP; void bP; void jarLevelY; void lab; void set; void floor; void bars; void curve; void baseLine; void PB; void plotBoard;
