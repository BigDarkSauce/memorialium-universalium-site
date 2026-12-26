/**
 * Pieces station c20's films (book cmrb) draw again and again, for the shared dive kit (js/cinema/dive-kit.js): glass
 * hourglasses of graded size with sand trickling, brass water wheels fed through iron buckets, gold pans, chart boards with
 * computed curves, a stone dam with wooden blocks, a pond with rings, a tide gauge in a lock, a brass watchdog on an iron
 * leash. Pure: every position is a closed form of its arguments.
 */
import { floor, FLOOR_Y, strike } from './c04-parts.js';
import { slate, txt, curve as tube } from './c03-kit.js';
import { win, lab, set, clamp01, ease, cloud, trail, flame } from '../../../episodes/ep01-parts.js';

export { slate, txt, tube, win, lab, set, clamp01, ease, cloud, trail, flame, floor, FLOOR_Y, strike };

export const sh = (from, to, alpha) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) });
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
export const ids = (prefix, pieces) => pieces.map((p, i) => ({ ...p, id: `${prefix}${i}` }));
export const FLAT = Object.freeze([Math.PI / 2, 0, 0]);
const TAU = Math.PI * 2;

/** A label slab of text the viewer must read, 0.13 in front of a stone face (c03-kit slate) under an id prefix. */
export const board = (prefix, pos, lines, o) => ids(prefix, slate(pos, lines, o));

/**
 * A glass hourglass at x of size s (1 = 1.2 tall): brass caps, two glass bulbs; the top heap of sand shrinks and the bottom
 * one grows as u runs 0..1; while 0 < u < 1 a thin trickle falls. `blur` widens the bottom heap (the spread of its end).
 */
export function hourglass(p, x, s, u, { y0 = FLOOR_Y, z = 0, blur = 0, from, to, alpha, seed = 0 } = {}) {
  const q = sh(from, to, alpha); const H = 1.2 * s; const r = 0.26 * s; const mid = y0 + 0.05 + H / 2; const k = clamp01(u);
  const out = [
    { id: `${p}-cb`, kind: 'disc', material: 'brass', channel: 1, pos: [x, y0 + 0.04, z], rot: FLAT, radius: r * 1.15, thick: 0.05, g: 24, ...q },
    { id: `${p}-ct`, kind: 'disc', material: 'brass', channel: 1, pos: [x, y0 + 0.06 + H, z], rot: FLAT, radius: r * 1.15, thick: 0.05, g: 24, ...q },
    { id: `${p}-gl`, kind: 'spheres', material: 'glass', channel: 1, radius: r, points: [[x, mid + r * 0.95, z], [x, mid - r * 0.95, z]], g: 50, k: 0.5, ...q },
  ];
  if (k < 0.98) out.push({ id: `${p}-st`, ...cloud('sand', [x, mid + r * (0.4 + 0.45 * (1 - k)) , z], [r * 0.6, r * 0.5 * (1 - k) + 0.01, r * 0.6], { g: Math.round(20 + 80 * s * (1 - k)), seed: seed + 1, from, to }) });
  if (k > 0.02) out.push({ id: `${p}-sb`, ...cloud('sand', [x, mid - r * 1.5 + r * 0.25 * k, z], [r * (0.5 + 0.5 * blur), r * 0.4 * k + 0.01, r * (0.5 + 0.5 * blur)], { g: Math.round(20 + 80 * s * k), seed: seed + 2, from, to }) });
  if (k > 0.01 && k < 0.99) out.push({ id: `${p}-tr`, ...trail('sand', [[x, mid, z], [x, mid - r * 1.2, z]], { g: 24, from, to, jitter: 0.01 }) });
  return out;
}

/** A brass water wheel at c, radius r, turned to angle (radians); paddles are its teeth. */
export const waterWheel = (p, c, angle, { r = 0.42, from, to, alpha } = {}) => ({ id: p, kind: 'gear', material: 'brass', channel: 2, pos: c, radius: r, teeth: 10, angle, thick: 0.16, g: 120, ...sh(from, to, alpha) });

/** An iron bucket (a shallow pan) at c that pours a stream of water of strength s (0..1) down to y1. */
export function bucket(p, c, s, { y1, from, to, alpha, r = 0.2 } = {}) {
  const q = sh(from, to, alpha);
  const out = [{ id: `${p}-b`, kind: 'bowl', material: 'iron', channel: 1, pos: c, radius: r, depth: 0.18, g: 40, ...q }];
  if (s > 0.03) out.push({ id: `${p}-w`, ...trail('water', [[c[0] + r * 0.6, c[1] - 0.05, c[2]], [c[0] + r * 0.8, y1, c[2]]], { g: Math.round(10 + 50 * s), from, to, jitter: 0.015 + 0.02 * s }) });
  return out;
}

/**
 * A chart board: a dark stone slab with chalk axes, standing at c (centre), w by h. Returns the board pieces and map(t, v) ->
 * [x, y, z] for curves drawn 0.1 in front, with t in [0, T] and v in [0, vmax].
 */
export function chart(p, c, w, h, { T, vmax, from, to, alpha, tint = '#3a3631' } = {}) {
  const q = sh(from, to, alpha); const [cx, cy, cz] = c; const x0 = cx - w / 2 + 0.25; const y0 = cy - h / 2 + 0.25; const W = w - 0.45; const Hh = h - 0.5;
  const map = (t, v) => [x0 + (W * t) / T, y0 + (Hh * Math.min(v, vmax * 1.05)) / vmax, cz + 0.1];
  const pieces = [
    { id: `${p}-s`, kind: 'slab', material: 'stone', channel: 1, tint, pos: c, size: [w, h, 0.1], g: 160, k: 0.4, ...q },
    { id: `${p}-ax`, kind: 'tubes', material: 'chalk', channel: 2, paths: [[[x0, y0 + Hh, cz + 0.08], [x0, y0, cz + 0.08], [x0 + W, y0, cz + 0.08]]], thick: 0.015, g: 40, straight: true, ...q },
  ];
  return { pieces, map, x0, y0, W, H: Hh };
}

/** A computed curve on a chart: points [t, v] mapped; drawn as a tube of the given material. */
export const plot = (p, map, pts, { mat = 'brass', thick = 0.028, from, to, alpha, channel = 2, g = 120 } = {}) => (['wax', 'gold'].includes(mat)
  ? { id: p, kind: 'band', material: mat, channel, path: pts.map(([t, v]) => map(t, v)), width: 2 * thick, g, ...sh(from, to, alpha) }
  : { id: p, ...tube(pts.map(([t, v]) => map(t, v)), { mat, thick, channel, g, from, to }), ...(alpha !== undefined ? { alpha } : {}) });

/** A vertical marker on a chart at time t (a gold bar), e.g. the ISI. */
export const marker = (p, map, t, vmax, { mat = 'gold', from, to, alpha } = {}) => ({ id: p, kind: 'bar', material: mat, channel: 3, a: map(t, 0), b: map(t, vmax), thick: 0.018, g: 30, ...sh(from, to, alpha) });

/** A still pond (a water surface) at c of radius R, with glass rings at the given radii (each fading as it spreads). */
export function pond(p, c, R, rings, { from, to, alpha } = {}) {
  const q = sh(from, to, alpha); const [x, y, z] = c;
  const rim = Array.from({ length: 49 }, (_, j) => [x + (R + 0.08) * Math.cos((TAU * j) / 48), y + 0.04, z + (R + 0.08) * Math.sin((TAU * j) / 48)]);
  const out = [{ id: `${p}-w`, kind: 'water', material: 'water', channel: 2, pos: c, radius: R, ripples: 3, g: 360, k: 0.9, ...q },
    { id: `${p}-rim`, kind: 'band', material: 'wax', channel: 1, tint: '#a89a84', path: rim, width: 0.16, closed: true, g: 160, ...q }];
  rings.forEach(([cx, cz, r, a], i) => {
    if (r < 0.05 || a < 0.05) return;
    const path = Array.from({ length: 33 }, (_, j) => [cx + r * Math.cos((TAU * j) / 32), y + 0.03, cz + r * Math.sin((TAU * j) / 32)]);
    out.push({ id: `${p}-r${i}`, kind: 'band', material: 'chalk', channel: 3, path, width: 0.04, closed: true, g: 50, ...sh(from, to, (alpha ?? 1) * clamp01(a)) });
  });
  return out;
}

/** A row of wooden (root) blocks in a dam crest: block i at x_i with swelling s_i (0..1) and wear w_i (0..1). */
export function block(p, x, y, s, w, { z = 0.35, from, to, alpha } = {}) {
  const hgt = 0.25 + 0.45 * clamp01(s) * (1 - 0.7 * clamp01(w));
  return { id: p, kind: 'bar', material: 'wood', channel: 1, a: [x, y, z], b: [x, y + hgt, z], thick: 0.16, g: 40, ...sh(from, to, alpha) };
}

/** A brass watchdog sitting at c facing +x (head raised by bark 0..1), its iron collar ring. */
export function dog(p, c, bark = 0, { from, to, alpha } = {}) {
  const q = sh(from, to, alpha); const [x, y, z] = c; const lift = 0.12 * clamp01(bark);
  return [
    { id: `${p}-b`, kind: 'spheres', material: 'brass', channel: 1, radius: 0.26, points: [[x, y + 0.3, z], [x - 0.28, y + 0.24, z]], g: 50, ...q },
    { id: `${p}-h`, kind: 'spheres', material: 'brass', channel: 1, radius: 0.17, points: [[x + 0.3, y + 0.62 + lift, z]], g: 30, ...q },
    { id: `${p}-l`, kind: 'bar', material: 'brass', channel: 1, a: [x + 0.12, y + 0.05, z], b: [x + 0.12, y + 0.3, z], thick: 0.06, g: 12, ...q },
    { id: `${p}-l2`, kind: 'bar', material: 'brass', channel: 1, a: [x - 0.36, y + 0.05, z], b: [x - 0.36, y + 0.25, z], thick: 0.06, g: 12, ...q },
  ];
}

/** Text of the given ink a viewer must read, under an id. */
export const word = (id, text, pos, o) => ({ id, ...txt(text, pos, o) });

/** A row of n tick labels along a chart's time axis. */
export const ticks = (p, map, ts, { h = 0.13, from, to, fmt = String } = {}) => ts.map((t, i) => word(`${p}${i}`, fmt(t), [map(t, 0)[0], map(t, 0)[1] - 0.2, map(t, 0)[2] + 0.1], { h, ink: 'chalk', from, to }));

export { TAU };
