/**
 * Station rf11 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf10's kits (read only:
 * floor, slates, text, the upright board, the hearth, the ring of fires, the glass bowl and marble, the gauge tube). New here,
 * each built as the real thing is (sources in the films' credits):
 * - a glass tank (a turned glass jar with its inner wall) holding water or honey, the liquid's surface on top and its body
 *   as grains; over it a brass gallows (an upright on a turned foot, an arm, a pivot ring) from which a brass pendulum hangs:
 *   a rod and a bob, swung to the computed angle;
 * - a metronome built as a mechanical metronome is: a wooden case cut as a tapering plate, a pivot low on its face, a rod
 *   carrying a fixed weight below the pivot and a sliding weight above it (the tempo), a winding key at the side; the rod
 *   stands at the computed angle (the escapement's kick at the middle of each swing is the van der Pol pump);
 * - a kettle on an iron trivet over a hearth: a turned brass body with its inner wall, a lid knob, a spout carrying a whistle,
 *   a handle; steam as smoke grains from the whistle, as long as the computed amplitude;
 * - a phase-plane board: chalk axes on rf07's upright board, brass wire along computed trajectories, a gold bead at the state;
 * - a plank on two tin cans that sways, for coupled metronomes; a tree with fireflies; a lamp with a slow gauge (the dives).
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL } from './rf10-kit.js';
import { hearth, glassBowl, marble } from './rf08-kit.js';
import { ringOfFires, HEARTHS, gauge } from './rf09-kit.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PLOT = 'a plotted wire joins its points smoothly';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, hearth, glassBowl, marble, ringOfFires, HEARTHS, gauge };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const turned = (id, material, pos, profile, o = {}) => ({ id, kind: 'lathe', material, channel: o.channel ?? 1, tint: o.tint, pos, profile, g: o.g ?? 40, ...(o.rot ? { rot: o.rot } : {}), ...(o.float ? { float: o.float } : {}), ...sh(o) });

// ---- the tank and its pendulum --------------------------------------------------------------------------------------------
export const TK = Object.freeze({ H: 1.2, r: 0.36, fill: 0.74, top: TOP + 1.78, L: 1.42 });
const LIQ = { water: '#7ccaff', honey: '#d99a2b', thick: '#9c5a12' };
/** A glass tank at (x, z) holding liquid ('water', 'honey', 'thick' or null): hollow glass, liquid grains, the surface. */
export function tank(id, x, z, liquid, o = {}) {
  const { H, r, fill } = TK; const ly = TOP + 0.03 + fill * H; const mat = liquid === 'water' ? 'water' : 'honey';
  return [
    turned(`${id}-glass`, 'glass', [x, TOP, z], [[0, 0], [r, 0], [r, H], [r - 0.025, H], [r - 0.025, 0.03], [0, 0.03]], { tint: '#cfe6ee', g: 90, ...o }),
    ...(liquid ? [
      { id: `${id}-liquid`, kind: 'cloud', material: mat, body: false, g: liquid === 'water' ? 160 : 260, k: 0.7, points: (j) => { const a = hash(j, 3) * Math.PI * 2; const rr = (r - 0.05) * Math.sqrt(hash(j, 5)); return [x + rr * Math.cos(a), TOP + 0.05 + (ly - TOP - 0.07) * hash(j, 7), z + rr * Math.sin(a)]; }, ...sh(o) },
      { id: `${id}-surface`, float: 'the liquid surface in its glass', kind: 'water', material: mat, channel: 3, tint: LIQ[liquid], pos: [x, ly, z], radius: r - 0.03, ripples: 0, g: 30, ...sh(o) },
    ] : []),
  ];
}
/** A brass gallows standing beside the tank at x, with the pendulum swung to angle th (radians, from the vertical). */
export function pendulum(id, x, z, th, o = {}) {
  const { top, L } = TK; const px = x + (o.dx ?? 0); const bob = [px + L * Math.sin(th), top - L * Math.cos(th), z];
  // the upright stands beside the tank, or (back) behind the pendulum's plane so a wide swing clears it
  const post = o.back ? [x, z - 0.4] : [x + 0.56, z];
  const arm = o.back ? [[x, top + 0.08, z - 0.4], [x, top + 0.08, z + 0.02]] : o.rail ? [[x + 0.56, top + 0.08, z], [x - 0.6, top + 0.08, z]] : [[x + 0.56, top + 0.08, z], [px - 0.02, top + 0.08, z]];
  return [
    turned(`${id}-foot`, 'brass', [post[0], TOP, post[1]], [[0, 0], [0.13, 0], [0.12, 0.03], [0.04, 0.06], [0, 0.065]], { g: 16, ...o }),
    { id: `${id}-post`, kind: 'bar', material: 'brass', channel: 1, a: [post[0], TOP + 0.06, post[1]], b: [post[0], top + 0.08, post[1]], thick: 0.03, g: 20, ...sh(o) },
    { id: `${id}-arm`, kind: 'bar', material: 'brass', channel: 1, a: arm[0], b: arm[1], thick: 0.026, g: 14, ...sh(o) },
    ...(o.rail ? [{ id: `${id}-carriage`, kind: 'slab', material: 'brass', channel: 2, pos: [px, top + 0.08, z], size: [0.14, 0.07, 0.08], g: 12, float: 'a carriage riding on the rail', ...sh(o) }] : []),
    { id: `${id}-pivot`, kind: 'ring', material: 'brass', channel: 1, pos: [px, top + 0.03, z], radius: 0.035, thick: 0.01, g: 10, ...sh(o) },
    { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 2, a: [px, top, z], b: bob, thick: 0.014, g: 50, ...sh(o) },
    { id: `${id}-bob`, kind: 'spheres', material: 'brass', channel: 2, points: [bob], radius: o.bob ?? 0.07, g: 40, ...sh(o) },
  ];
}
/** Bob position of the tank pendulum at angle th (for labels). */
export const bobAt = (x, z, th) => [x + TK.L * Math.sin(th), TK.top - TK.L * Math.cos(th), z];

// ---- the metronome ------------------------------------------------------------------------------------------------------
/** A metronome at (x, y0, z) (y0 its base, default the floor), scale s, its rod at angle th (radians). */
export function metronome(id, x, z, th, o = {}) {
  const s = o.s ?? 1; const y0 = o.y0 ?? TOP; const d = 0.34 * s; const zf = z + d / 2 + 0.035 * s; const piv = [x, y0 + 0.3 * s, zf];
  const along = (u) => [piv[0] + u * Math.sin(th) * s, piv[1] + u * Math.cos(th) * s, zf];
  const w2 = o.weight ?? 0.62;
  return [
    { id: `${id}-case`, kind: 'extrude', material: 'wood', channel: 1, tint: o.tint ?? '#5a3a22', pos: [x, y0, z], outline: [[-0.36, 0], [0.36, 0], [0.12, 1.28], [-0.12, 1.28]].map(([a, b]) => [a * s, b * s]), depth: d, bevel: 0.012 * s, g: 80, ...sh(o) },
    { id: `${id}-face`, kind: 'extrude', material: 'brass', channel: 1, pos: [x, y0, z + d / 2 + 0.006 * s], outline: [[-0.2, 0.42], [0.2, 0.42], [0.08, 1.2], [-0.08, 1.2]].map(([a, b]) => [a * s, b * s]), depth: 0.012 * s, bevel: 0.002, g: 30, float: 'a brass scale plate fixed on the case\'s face', ...sh(o) },
    { id: `${id}-pivot`, kind: 'ring', material: 'brass', channel: 1, pos: piv, radius: 0.035 * s, thick: 0.012 * s, g: 10, float: 'the pivot pin set in the case', ...sh(o) },
    { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 2, a: along(-0.16), b: along(1.12), thick: 0.016 * s, g: 50, ...sh(o) },
    { id: `${id}-low`, kind: 'spheres', material: 'brass', channel: 2, points: [along(-0.16)], radius: 0.05 * s, g: 20, ...sh(o) },
    { id: `${id}-slider`, kind: 'lathe', material: 'brass', channel: 2, pos: along(w2), rot: [0, 0, -th], profile: [[0, -0.06], [0.05, -0.06], [0.07, -0.02], [0.07, 0.02], [0.05, 0.06], [0, 0.06]].map(([a, b]) => [a * s, b * s]), g: 20, ...sh(o) },
    ...(o.key === false ? [] : [
      { id: `${id}-key`, kind: 'bar', material: 'brass', channel: 1, a: [x + 0.15 * s, y0 + 0.28 * s, z], b: [x + 0.44 * s, y0 + 0.28 * s, z], thick: 0.022 * s, g: 10, ...sh(o) },
      { id: `${id}-keybow`, kind: 'ring', material: 'brass', channel: 1, pos: [x + 0.48 * s, y0 + 0.28 * s, z], rot: [0, Math.PI / 2, 0], radius: 0.05 * s, thick: 0.012 * s, g: 10, ...sh(o) },
    ]),
  ];
}
/** The tip of a metronome's rod (for labels). */
export const rodTip = (x, z, th, o = {}) => { const s = o.s ?? 1; const y0 = o.y0 ?? TOP; return [x + 1.12 * Math.sin(th) * s, y0 + 0.3 * s + 1.12 * Math.cos(th) * s, z + 0.2 * s]; };

// ---- the kettle on its trivet over a hearth -------------------------------------------------------------------------------
export const KT = Object.freeze({ ring: TOP + 0.62 });
/** A kettle at (x, z) over a hearth with a fire of height flame; steam from the whistle as long as `steam` (world). */
export function kettle(id, x, z, flame, steam, o = {}) {
  const y = KT.ring; const tip = [x + 0.62, y + 0.55, z];
  return [
    ...hearth(`${id}-h`, x, z, flame, 0.05, { gf: 320, ga: 120, ...sh(o) }),
    { id: `${id}-trivet`, kind: 'ring', material: 'iron', channel: 1, pos: [x, y, z], rot: [Math.PI / 2, 0, 0], radius: 0.3, thick: 0.02, g: 20, ...sh(o) },
    ...range(3).map((k) => { const a = k * 2.094 + 0.5; return { id: `${id}-leg${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x + 0.3 * Math.cos(a), y, z + 0.3 * Math.sin(a)], b: [x + 0.46 * Math.cos(a), TOP + 0.2, z + 0.46 * Math.sin(a)], thick: 0.022, g: 10 }; }).map((p) => ({ ...p, ...sh(o) })),
    turned(`${id}-body`, 'brass', [x, y + 0.02, z], [[0, 0], [0.28, 0], [0.34, 0.1], [0.34, 0.3], [0.2, 0.44], [0.09, 0.48], [0.075, 0.46], [0.185, 0.42], [0.315, 0.29], [0.315, 0.11], [0.26, 0.025], [0, 0.025]], { g: 90, ...o }),
    { id: `${id}-knob`, kind: 'spheres', material: 'brass', channel: 1, points: [[x, y + 0.53, z]], radius: 0.045, g: 10, float: 'the lid knob on its lid', ...sh(o) },
    { id: `${id}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [x + 0.3, y + 0.17, z], b: tip, thick: 0.05, g: 16, ...sh(o) },
    turned(`${id}-whistle`, 'brass', [tip[0] + 0.03, tip[1] + 0.01, z], [[0, -0.04], [0.045, -0.04], [0.05, 0.03], [0.03, 0.06], [0, 0.06]], { rot: [0, 0, -0.75], g: 12, ...o }),
    { id: `${id}-handle`, kind: 'tubes', material: 'brass', channel: 1, paths: [range(13).map((k) => { const a = Math.PI * (k / 12); return [x - 0.2 * Math.cos(a), y + 0.4 + 0.3 * Math.sin(a), z]; })], thick: 0.022, g: 20, ...sh(o) },
    ...(steam > 0.01 ? [{ id: `${id}-steam`, kind: 'cloud', material: 'smoke', body: false, g: 220, k: 0.9, points: (j) => { const u = hash(j, 31); const sp = 0.03 + 0.12 * u; return [tip[0] + 0.1 + u * steam * 0.8 + (hash(j, 33) - 0.5) * sp, tip[1] + 0.1 + u * steam * 0.6 + (hash(j, 35) - 0.5) * sp, z + (hash(j, 37) - 0.5) * sp]; }, ...sh(o) }] : []),
  ];
}
export const whistleAt = (x, z) => [x + 0.66, KT.ring + 0.62, z];

// ---- the phase-plane board ----------------------------------------------------------------------------------------------
export const PL = Object.freeze({ cx: -0.6, w: 2.4, h: 2.55, oy: TOP + 0.14 + 1.275 });
/** Board point of plane point (x, y) for a board of scale u centred at (cx, oy). */
export const pP = (p, x, y, h = 0.01) => [p.cx + p.u * x, p.oy + p.u * y, BZ + h];
/** The board with chalk axes for a plane of scale u (and half-extent ext in plane units). */
export function plane(id, p, o = {}) {
  const e = o.ext ?? 1.1 / p.u;
  return [
    ...board(`${id}-bd`, p.cx, PL.w, PL.h),
    { id: `${id}-axes`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[pP(p, -e, 0), pP(p, e, 0)], [pP(p, 0, -e), pP(p, 0, e)]], thick: 0.006, g: 40, ...sh(o) },
    ...(o.names === false ? [] : [txt(`${id}-ax`, o.xName ?? 'x', [pP(p, e, 0)[0] - 0.1, p.oy - 0.2, BZ + 0.15], { h: 0.14, ink: 'chalk', align: 'left' }), txt(`${id}-ay`, o.yName ?? 'y', [p.cx + 0.06, pP(p, 0, e)[1] - 0.1, BZ + 0.15], { h: 0.14, ink: 'chalk', align: 'left' })]),
  ];
}
/** A brass (or chalk, or gold) wire along plane points. */
export const wire = (id, p, pts, o = {}) => ({ id, float: FL, kind: 'tubes', smooth: SMOOTH_PLOT, material: o.material ?? 'brass', channel: o.channel ?? 2, tint: o.tint, paths: (Array.isArray(pts[0][0]) ? pts : [pts]).map((q) => q.map(([x, y]) => pP(p, x, y, o.h ?? 0.02))).filter((q) => q.length > 1), thick: o.thick ?? 0.012, g: o.g ?? 80, ...sh(o) });
/** Gold beads on plane points. */
export const beads = (id, p, pts, o = {}) => ({ id, float: FL, kind: 'spheres', material: o.material ?? 'gold', channel: 3, points: pts.map(([x, y]) => pP(p, x, y, 0.04)), radius: o.r ?? 0.04, g: 20, ...sh(o) });
/** A circle of radius r in the plane (n points). */
export const circle = (r, n = 64, x0 = 0, y0 = 0) => range(n + 1).map((k) => [x0 + r * Math.cos((2 * Math.PI * k) / n), y0 + r * Math.sin((2 * Math.PI * k) / n)]);

// ---- the plank on two cans -----------------------------------------------------------------------------------------------
export const PK = Object.freeze({ cx: -3.35, z: 0.35, half: 1.35, can: 0.34, cans: [-0.95, 0.95] });
export const plankTop = () => TOP + PK.can + 0.06;
/** Two tin cans standing on the floor and a plank on them shifted sideways by dx (its sway); onTable lays it on the floor. */
export function plank(id, dx, o = {}) {
  const on = !o.onTable; const y = on ? plankTop() - 0.03 : TOP + 0.03;
  return [
    ...(on ? PK.cans.map((c, i) => turned(`${id}-can${i}`, 'iron', [PK.cx + c, TOP, PK.z], [[0, 0], [0.17, 0], [0.17, PK.can], [0.155, PK.can], [0.155, 0.02], [0, 0.02]], { tint: '#a9b0b5', g: 40, ...o })) : []),
    { id: `${id}-board`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5634', pos: [PK.cx + dx, y, PK.z], size: [2 * PK.half, 0.06, 0.56], g: 70, ...sh(o) },
  ];
}

// ---- the tree of fireflies ------------------------------------------------------------------------------------------------
export const TREE = Object.freeze({ x: -3.2, z: 0.1, h: 1.7 });
const BR = [[0.0, 0.7, -0.9, 1.5], [0.0, 0.9, 0.95, 1.55], [0.0, 1.2, -0.55, 2.0], [0.0, 1.25, 0.6, 2.05], [0.0, 1.5, 0.05, 2.2]];
/** The tree: a turned trunk and five branches. */
export function tree(id, o = {}) {
  const { x, z, h } = TREE;
  return [
    turned(`${id}-trunk`, 'wood', [x, TOP, z], [[0, 0], [0.2, 0], [0.13, 0.15], [0.09, h * 0.6], [0.06, h], [0, h + 0.02]], { tint: '#4a3524', g: 60, ...o }),
    { id: `${id}-branches`, kind: 'tubes', material: 'wood', channel: 1, tint: '#4a3524', paths: BR.map(([a, ya, bx, yb]) => [[x + a, TOP + ya, z], [x + bx * 0.55, TOP + (ya + yb) / 2 + 0.08, z + 0.05], [x + bx, TOP + yb, z + 0.1]]), thick: 0.035, g: 60, ...sh(o) },
  ];
}
/** Seats for n fireflies along the branches (deterministic). */
export const flySeats = (n) => range(n).map((j) => { const [a, ya, bx, yb] = BR[j % BR.length]; const u = 0.35 + 0.6 * hash(j, 41); const { x, z } = TREE; return [x + a + (bx - a) * u + (hash(j, 43) - 0.5) * 0.25, TOP + ya + (yb - ya) * u + 0.08 + (hash(j, 45) - 0.5) * 0.25, z + 0.05 + (hash(j, 47) - 0.5) * 0.5]; });

// ---- a lamp at x (for the rivalry scene) --------------------------------------------------------------------------------
/** A lamp at (X, z) whose filament glows with g (0..1): turned foot, socket, bulb with its inner wall. */
export function lampAt(id, X, z, g, o = {}) {
  const v = clamp01(g);
  return [
    turned(`${id}-foot`, 'wood', [X, TOP, z], [[0, 0], [0.22, 0], [0.22, 0.05], [0.08, 0.1], [0.05, 0.42], [0, 0.43]], { tint: '#4a3020', ...o }),
    turned(`${id}-socket`, 'brass', [X, TOP + 0.42, z], [[0, 0], [0.09, 0], [0.09, 0.14], [0.07, 0.16], [0, 0.16]], { g: 24, ...o }),
    turned(`${id}-bulb`, 'glass', [X, TOP + 0.58, z], [[0.06, 0], [0.07, 0.05], [0.2, 0.2], [0.22, 0.33], [0.16, 0.48], [0, 0.52], [0, 0.505], [0.15, 0.465], [0.205, 0.33], [0.185, 0.21], [0.055, 0.05], [0.05, 0]], { tint: v > 0.5 ? '#fff2c8' : '#dfe9ee', g: 90, ...o }),
    { id: `${id}-filament`, float: 'a filament held on the socket\'s wires', kind: 'tubes', material: 'brass', tint: '#ffd27a', channel: 3, paths: [range(13).map((k) => [X - 0.07 + (0.14 * k) / 12, TOP + 0.82 + 0.03 * Math.sin(k * 1.6), z])], thick: 0.008, g: 30, ...sh(o) },
    ...(v > 0.04 ? [{ id: `${id}-glow`, float: 'the light of the filament', kind: 'spheres', material: 'gold', channel: 3, points: [[X, TOP + 0.82, z]], radius: 0.05 + 0.1 * v, g: 30, alpha: (o.alpha ?? 1) * Math.min(1, 0.2 + 0.8 * v) }] : []),
  ];
}
