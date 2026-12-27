/**
 * Station rf19 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf18's kits (read only:
 * floor, text, slates, the upright board and its plots, rf18's cistern, branches, tap and drops). New here, each built as the
 * real thing is (sources in the films' credits):
 * - a bank of turnstiles: three stone sills on wooden piers, eight brass gates on each, a post with a hub and an arm that lies
 *   level across the way when shut and stands up when open; a brass dial with a needle for the voltage;
 * - a spring bar mousetrap: a wooden block, an iron hinge rod across it, an iron bar under spring tension (a coil at the hinge)
 *   that swings over from its set side to the sprung side, an iron trip plate at the front; a brass push rod nudges it;
 * - a tipping bucket, built as a rain gauge's: a brass funnel on two wooden posts, a pivoted seesaw beneath with a small wooden
 *   bucket at each end, a brass stop peg each side; it tips when the upper bucket is full, and the other bucket comes up;
 * - a folded slope: an upright wooden table on two feet, a ridge of sand along the cubic, a brass rod along the straight
 *   nullcline, a glass marble at the state (v, w);
 * - the membrane cistern of rf18 given a raised basin at +50 mV (sodium) and a drain whose mouth is at −77 mV (potassium).
 * Every angle, level and position is a computed value from the scene's own gates, voltages or rates.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash, drops, cistern, surfY, tap, branch, CS } from './rf18-kit.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash, drops, cistern, surfY, tap, branch, CS };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const { cos, sin, PI } = Math;

// ---- plots of voltage on the board --------------------------------------------------------------------------------------------
/** Board height (world units above the plot's base) of a voltage: −95 mV at 0, +55 mV at 1.5. */
export const vPlot = (v) => (1.5 * (Math.max(-95, Math.min(55, v)) + 95)) / 150;
/** A voltage trace on the board: samples (t, v) over [t0, t1] (model ms), drawn up to tNow, nPts points. */
export function traceCurve(id, tr, t0, t1, tNow, o = {}) {
  const n = o.n ?? 90; const k1 = Math.min(tNow, t1); if (k1 <= t0) return null;
  const pts = range(n + 1).map((i) => { const t = t0 + ((k1 - t0) * i) / n; const k = Math.min(tr.v.length - 1, Math.round(t / tr.dt)); return [(t - t0) / (t1 - t0), vPlot(tr.v[k])]; });
  return curve(id, pts, { material: o.material ?? 'thread', tint: o.tint ?? (o.material ? undefined : '#e0b04a'), thick: o.thick ?? 0.012, g: o.g ?? 70 });
}

// ---- the bank of turnstiles ---------------------------------------------------------------------------------------------------
export const TS = Object.freeze({ X0: -5.15, DX: 0.3, N: 8, Z: 0.12, Y: [TOP + 1.42, TOP + 0.82, TOP + 0.22], ARM: 0.21, POST: 0.28, SX: -4.1, SW: 2.75 });
/** Three sills (rows m, h, n top to bottom) of eight gates; open fractions fr = [m, h, n]; gate i of a row is open by fr·8 − i. */
export function turnstiles(id, fr, o = {}) {
  const out = [];
  TS.Y.forEach((y, r) => {
    const base = r === 2 ? TOP : TS.Y[r + 1] + 0.03; const top = y - 0.03;
    out.push({ id: `${id}-sill${r}`, kind: 'slab', material: 'stone', channel: 1, tint: '#7d766c', pos: [TS.SX, y - 0.03, TS.Z], size: [TS.SW, 0.06, 0.34], g: 40, ...sh(o) });
    for (const [k, px] of [[0, TS.SX - TS.SW / 2 + 0.08], [1, TS.SX + TS.SW / 2 - 0.08]]) out.push({ id: `${id}-pier${r}${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3c22', a: [px, base, TS.Z], b: [px, top - 0.03, TS.Z], thick: 0.06, g: 14, ...sh(o) });
    const f = clamp01(fr[r]) * TS.N;
    for (let i = 0; i < TS.N; i += 1) {
      const x = TS.X0 + TS.DX * i; const open = clamp01(f - i); const a = (PI / 2) * ease(open); const hub = [x, y + TS.POST - 0.02, TS.Z];
      out.push({ id: `${id}-r${r}g${i}-post`, kind: 'bar', material: 'brass', channel: 1, a: [x, y, TS.Z], b: [x, y + TS.POST, TS.Z], thick: 0.026, g: 8, ...sh(o) });
      out.push({ id: `${id}-r${r}g${i}-arm`, kind: 'bar', material: 'brass', channel: 1, a: [hub[0] + 0.015 * cos(a), hub[1] + 0.015 * sin(a), TS.Z + 0.03], b: [hub[0] + TS.ARM * cos(a), hub[1] + TS.ARM * sin(a), TS.Z + 0.03], thick: 0.018, g: 8, ...sh(o) });
    }
  });
  return out;
}
/** A brass dial ring with a needle for a voltage (−100 mV left to +50 right), over the top sill. */
export function vDial(id, v, o = {}) {
  const c = [o.x ?? -4.1, o.y ?? TOP + 2.08, 0.12]; const r = 0.2; const u = clamp01((v + 100) / 150); const a = PI * (1 - u);
  return [
    { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: c, rot: [0, 0, 0], radius: r, thick: 0.018, g: 24, ...sh(o) },
    { id: `${id}-stem`, kind: 'bar', material: 'brass', channel: 1, a: [c[0], TS.Y[0], c[2] - 0.08], b: [c[0], c[1] - r, c[2] - 0.08], thick: 0.025, g: 8, ...sh(o) },
    { id: `${id}-needle`, kind: 'bar', material: 'iron', channel: 1, a: [c[0], c[1], c[2] + 0.03], b: [c[0] + 0.85 * r * cos(a), c[1] + 0.85 * r * sin(a), c[2] + 0.03], thick: 0.012, g: 8, ...sh(o) },
  ];
}
/** The dial's stand: a wooden post from the top sill's back edge up to the dial's stem. */
export const dialPost = (id, o = {}) => ({ id, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3c22', a: [-4.1, TS.Y[0], TS.Z - 0.08], b: [-4.1, TS.Y[0] + TS.POST + 0.24, TS.Z - 0.08], thick: 0.04, g: 10, ...sh(o) });

// ---- the mousetrap --------------------------------------------------------------------------------------------------------------
export const MTP = Object.freeze({ L: 0.36, D: 0.18, H: 0.035, ARM: 0.15 });
/**
 * A spring bar trap at (x, z) on surface y: the bar lies on the set side (−x) at s = 0 and on the sprung side (+x) at s = 1;
 * o.scale enlarges it. o.rod: length of a brass push rod coming from the left to the trip (0 for none).
 */
export function trap(id, x, z, s, o = {}) {
  const k = o.scale ?? 1; const y = o.y ?? TOP; const L = MTP.L * k; const D = MTP.D * k; const H = MTP.H * k; const A = MTP.ARM * k;
  const hy = y + H + 0.012 * k; const th = PI * (1 - clamp01(s)); // bar angle from +x, about the hinge (axis along z)
  const end = (r) => [x + r * cos(th), hy + r * sin(th)];
  const [ex, ey] = end(A);
  const out = [
    { id: `${id}-block`, kind: 'slab', material: 'wood', channel: 1, tint: '#a07a4c', pos: [x, y + H / 2, z], size: [L, H, D], g: 24, ...sh(o) },
    { id: `${id}-hinge`, kind: 'bar', material: 'iron', channel: 1, tint: '#6a6058', a: [x, hy, z - D / 2 + 0.01], b: [x, hy, z + D / 2 - 0.01], thick: 0.012 * k, g: 8, ...sh(o) },
    { id: `${id}-coil`, kind: 'ring', material: 'iron', channel: 1, tint: '#8a8a90', pos: [x, hy, z - D / 4], rot: [0, 0, 0], radius: 0.018 * k, thick: 0.007 * k, g: 8, ...sh(o) },
    { id: `${id}-armB`, kind: 'bar', material: 'iron', channel: 1, tint: '#7a7470', a: [x, hy, z - D / 2 + 0.02], b: [ex, ey, z - D / 2 + 0.02], thick: 0.018 * k, g: 8, ...sh(o) },
    { id: `${id}-armF`, kind: 'bar', material: 'iron', channel: 1, tint: '#7a7470', a: [x, hy, z + D / 2 - 0.02], b: [ex, ey, z + D / 2 - 0.02], thick: 0.018 * k, g: 8, ...sh(o) },
    { id: `${id}-jaw`, kind: 'bar', material: 'iron', channel: 1, tint: '#7a7470', a: [ex, ey, z - D / 2 + 0.02], b: [ex, ey, z + D / 2 - 0.02], thick: 0.018 * k, g: 8, ...sh(o) },
    { id: `${id}-trip`, kind: 'slab', material: 'iron', channel: 1, tint: '#9a8f80', pos: [x + L * 0.3, y + H + 0.004 * k, z], size: [0.06 * k, 0.008 * k, 0.07 * k], g: 6, ...sh(o) },
  ];
  if (o.rod > 0) out.push({ id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [x + L * 0.3 - 0.04 * k - o.rod, y + H + 0.03 * k, z + D / 2 + 0.05], b: [x + L * 0.3 - 0.04 * k, y + H + 0.03 * k, z + D / 2 + 0.05], thick: 0.014 * k, g: 10, ...sh(o) });
  return out;
}
/** A long stone ledge under a row of traps, from x0 to x1. */
export const LEDGE_H = 0.5;
export const ledge = (id, x0, x1, z, o = {}) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint: '#7d766c', pos: [(x0 + x1) / 2, TOP + LEDGE_H / 2, z], size: [x1 - x0, LEDGE_H, 0.42], g: 60, ...sh(o) });
export const LEDGE_Y = TOP + LEDGE_H;
/** The slow hand that re-sets traps: a brass arm on a wooden rail behind the ledge, its hook at x. */
export function hand(id, x0, x1, x, z, o = {}) {
  const y = LEDGE_Y + 0.32;
  return [
    { id: `${id}-rail`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3c22', a: [x0, y, z], b: [x1, y, z], thick: 0.035, g: 30, ...sh(o) },
    { id: `${id}-postL`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3c22', a: [x0, TOP, z], b: [x0, y - 0.02, z], thick: 0.04, g: 10, ...sh(o) },
    { id: `${id}-postR`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3c22', a: [x1, TOP, z], b: [x1, y - 0.02, z], thick: 0.04, g: 10, ...sh(o) },
    { id: `${id}-arm`, kind: 'bar', material: 'brass', channel: 1, a: [x, y - 0.02, z], b: [x, y - 0.17, z], thick: 0.02, g: 8, ...sh(o) },
  ];
}

// ---- the tipping bucket ---------------------------------------------------------------------------------------------------------
export const TB = Object.freeze({ X: -3.9, Z: 0.15, PY: TOP + 0.75, ARM: 0.42, TILT: 0.32, R: 0.11, H: 0.2 });
/**
 * A rain gauge's tipping bucket at x: a pivoted seesaw tilted ±TILT (side −1 left low, +1 right low, between for a tip in
 * progress), a wooden bucket at each end, the upper one holding fill (0..1); a brass funnel above, drops falling while `flow`.
 */
export function bucket(id, x, tiltU, fill, flow, t, o = {}) {
  const z = o.z ?? TB.Z; const py = o.py ?? TB.PY; const k = o.scale ?? 1; const arm = TB.ARM * k; const R = TB.R * k; const H = TB.H * k;
  const a = TB.TILT * Math.max(-1, Math.min(1, tiltU)); // positive: the right end down
  const endAt = (s) => [x + s * arm * cos(a), py - s * arm * sin(a)];
  const up = a > 0 ? -1 : 1; // the end that is up holds the water
  const fy = py + 0.45 * k; const fx = x + up * arm * cos(a) * 0.0;
  const pieces = [
    { id: `${id}-stand`, kind: 'extrude', material: 'wood', channel: 1, tint: '#6a4a2a', pos: [x, TOP, z - 0.12], outline: [[-0.16 * k, 0], [0.16 * k, 0], [0.025 * k, py - TOP - 0.02], [-0.025 * k, py - TOP - 0.02]], depth: 0.05, bevel: 0.004, g: 30, ...sh(o) },
    { id: `${id}-pivot`, kind: 'bar', material: 'brass', channel: 1, a: [x, py, z - 0.15], b: [x, py, z + 0.02], thick: 0.022 * k, g: 8, ...sh(o) },
    { id: `${id}-beam`, kind: 'extrude', material: 'wood', channel: 1, tint: '#8a6238', pos: [x, py, z], rot: [0, 0, -a], outline: [[-arm, -0.015 * k], [arm, -0.015 * k], [arm, 0.015 * k], [-arm, 0.015 * k]], depth: 0.07 * k, bevel: 0.004, g: 30, ...sh(o) },
    ...[-1, 1].flatMap((s) => {
      const [ex, ey] = endAt(s); const full = s === up ? clamp01(fill) : 0;
      return [
        { id: `${id}-pail${s < 0 ? 'L' : 'R'}`, kind: 'lathe', material: 'wood', channel: 1, tint: '#9a7040', pos: [ex, ey + 0.015 * k, z], profile: [[0, 0], [R * 0.85, 0], [R, H], [R * 0.9, H], [R * 0.76, 0.02 * k], [0, 0.02 * k]], g: 40, ...sh(o) },
        ...(full > 0.03 ? [{ id: `${id}-in${s < 0 ? 'L' : 'R'}`, kind: 'water', material: 'water', channel: 2, pos: [ex, ey + 0.02 * k + full * (H - 0.03 * k), z], radius: R * (0.78 + 0.12 * full), ripples: 1, g: 14, ...sh(o) }] : []),
      ];
    }),
    ...[-1, 1].map((s) => ({ id: `${id}-stop${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'brass', channel: 1, a: [x + s * arm * 0.55, TOP, z - 0.12], b: [x + s * arm * 0.55, py - arm * 0.55 * sin(TB.TILT) - 0.035 * k, z - 0.12], thick: 0.02 * k, g: 8, ...sh(o) })),
  ];
  if (!o.noFunnel) {
    pieces.push(
      { id: `${id}-funnel`, kind: 'lathe', material: 'brass', channel: 1, pos: [fx, fy, z], profile: [[0.02 * k, 0], [0.03 * k, 0], [0.03 * k, 0.08 * k], [0.2 * k, 0.24 * k], [0.21 * k, 0.26 * k], [0.19 * k, 0.26 * k], [0.02 * k, 0.09 * k], [0.015 * k, 0]], g: 40, ...sh(o) },
      ...[-1, 1].map((s) => ({ id: `${id}-fpost${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3c22', a: [fx + s * 0.205 * k, TOP, z - 0.0], b: [fx + s * 0.205 * k, fy + 0.25 * k, z], thick: 0.03, g: 14, ...sh(o) })),
    );
    if (flow > 0.02) { const [ux, uy] = endAt(up); pieces.push({ ...drops(`${id}-rain`, [[fx, fy - 0.02, z], [ux * 0.0 + fx, uy + H + 0.02, z]], t, { n: Math.max(2, Math.round(2 + 6 * flow)), speed: 0.5 + flow, r: 0.016 * k, float: 'water falling from the funnel', ...sh(o) }), g: 70 }); }
  }
  return pieces;
}

// ---- the folded slope (FitzHugh-Nagumo) -------------------------------------------------------------------------------------------
export const FS = Object.freeze({ X: -3.9, Y: TOP + 1.25, Z: 0.1, SX: 0.62, SY: 0.42, W: 3.0, H: 2.15 });
/** World point of the phase-plane state (v, w) on the table's face. */
export const fsAt = (v, w, dz = 0) => [FS.X + FS.SX * v, FS.Y + FS.SY * (w - 0.5), FS.Z + 0.05 + dz];
/** The upright table: a wooden face on two legs, a sand ridge along w = v − v³/3 + I, a brass rod along w = (v + a)/b. */
export function slope(id, I, o = {}) {
  const a = 0.7; const b = 0.8; const vs = (k) => -2.25 + (4.5 * k) / 119;
  const lineEnds = [-1.9, 1.3].map((v) => fsAt(v, (v + a) / b, 0.02));
  return [
    { id: `${id}-face`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3420', pos: [FS.X, FS.Y, FS.Z - 0.04], size: [FS.W, FS.H, 0.06], g: 90, ...sh(o) },
    ...[-1, 1].map((s) => ({ id: `${id}-leg${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#3e2c1c', a: [FS.X + s * (FS.W / 2 - 0.15), TOP, FS.Z - 0.12], b: [FS.X + s * (FS.W / 2 - 0.15), FS.Y - FS.H / 2, FS.Z - 0.12], thick: 0.06, g: 14, ...sh(o) })),
    { id: `${id}-ridge`, kind: 'cloud', material: 'sand', body: false, g: 900, k: 0.8, points: (j) => { const kk = Math.floor(hash(j, 3) * 120); const v = vs(Math.min(119, kk)); const p = fsAt(v, v - v ** 3 / 3 + I, 0.02 + 0.06 * hash(j, 5)); return [p[0] + 0.02 * (hash(j, 7) - 0.5), p[1] + 0.04 * (hash(j, 9) - 0.5), p[2]]; }, ...sh(o) },
    { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 1, a: lineEnds[0], b: lineEnds[1], thick: 0.018, g: 30, ...sh(o) },
  ];
}
/** The glass marble at (v, w) and, if given, its chalk trail [[v, w]...]. */
export function marble(id, v, w, trail, o = {}) {
  return [
    { id: `${id}-ball`, kind: 'spheres', material: 'glass', channel: 2, tint: '#cfeeff', points: [fsAt(v, w, 0.1)], radius: 0.07, g: 40, float: 'held on the table face by its groove', ...sh(o) },
    ...(trail && trail.length > 1 ? [{ id: `${id}-trail`, kind: 'tubes', material: 'chalk', channel: 1, paths: [trail.map(([a, b]) => fsAt(a, b, 0.04))], thick: 0.008, g: 60, float: 'chalk drawn on the table face', ...sh(o) }] : []),
  ];
}
void lerp; void pP; void BZ; void FL; void PL; void board; void bars; void baseLine; void PB; void bP; void win; void lab; void set; void txt; void floor; void surfY; void tap; void branch; void cistern; void CS;
