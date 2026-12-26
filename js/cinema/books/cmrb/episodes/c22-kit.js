/**
 * Pieces station c22's films (book cmrb) draw: a bell tower of one bronze, a bridge built from both banks with its lamp, a
 * mosaic of glass tiles, a row of fires with its activator line, a Hydra polyp of sections, a flag of cells on a rubber
 * sheet, vines and posts, floats on a sloping lake, campfires, footprints, and a scale with tools and a mirror. Built on
 * station c18's kit (house-free parts: bell, balance, lantern, slate, plaque) and station c04's parts. Pure: every
 * position is a closed form of its arguments.
 */
import { set, lab, win, floor, FLOOR_Y, slate, strike, curve, trace, plaque, bell, balance, lantern, dial as dial18, seedling, cam, shots, clamp, clamp01, flame, cloud, trail, txt, ids, sh, ease } from './c18-kit.js';

export { set, lab, win, floor, FLOOR_Y, slate, strike, curve, trace, plaque, bell, balance, lantern, seedling, cam, shots, clamp, clamp01, flame, cloud, trail, txt, ids, sh, ease };

/** Station c18's brass dial, its needle given grains enough to stand as a body on its own channel. */
export const dial = (...a) => dial18(...a).map((p) => (p.id.endsWith('-ndl') ? { ...p, g: 90 } : p));

export const FLAG_TINT = Object.freeze({ B: '#3f63c9', W: '#ffffff', R: '#c4443a' });
const grey = (u) => { const v = Math.round(22 + 233 * clamp01(u) ** 1.3); const h = v.toString(16).padStart(2, '0'); return `#${h}${h}${Math.min(255, v + 12).toString(16).padStart(2, '0')}`; };
export { grey };

/** A bell tower: two stone pillars, an iron beam, bells of radii rs hung at xs, each swung by swing(i). */
export function tower(p, xs, rs, { swing = () => 0, top = 2.2, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const L = Math.min(...xs) - 0.8; const R = Math.max(...xs) + 0.8;
  return [
    { id: `${p}-pl`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a534c', pos: [L, (top + FLOOR_Y) / 2, -0.3], size: [0.4, top - FLOOR_Y, 0.5], g: 90, ...s },
    { id: `${p}-pr`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a534c', pos: [R, (top + FLOOR_Y) / 2, -0.3], size: [0.4, top - FLOOR_Y, 0.5], g: 90, ...s },
    { id: `${p}-bm`, kind: 'bar', material: 'iron', channel: 1, a: [L, top + 0.1, -0.1], b: [R, top + 0.1, -0.1], thick: 0.08, g: 60, ...s },
    ...xs.flatMap((x, i) => bell(`${p}-b${i}`, [x, top, 0], { r: rs[i], swing: swing(i), yoke: false, from, to, alpha })),
  ];
}

/** A stone bridge over a gorge: spans grown from both banks by `left`, `right` (0..1 of half the gap), a lamp at mid-deck. */
export function bridge(p, left, right, lit, { gap = 6, y = -0.2, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const half = gap / 2; const out = [];
  out.push({ id: `${p}-bl`, kind: 'slab', material: 'stone', channel: 1, tint: '#6b6157', pos: [-half - 1.0, (y + FLOOR_Y) / 2, 0], size: [2.0, y - FLOOR_Y, 1.4], g: 120, ...s });
  out.push({ id: `${p}-br`, kind: 'slab', material: 'stone', channel: 1, tint: '#6b6157', pos: [half + 1.0, (y + FLOOR_Y) / 2, 0], size: [2.0, y - FLOOR_Y, 1.4], g: 120, ...s });
  const l = Math.max(0.05, half * clamp01(left)); const r = Math.max(0.05, half * clamp01(right));
  out.push({ id: `${p}-sl`, kind: 'slab', material: 'stone', channel: 2, tint: '#8a7f72', pos: [-half + l / 2, y - 0.12, 0], size: [l, 0.24, 1.2], g: 120, ...s });
  out.push({ id: `${p}-sr`, kind: 'slab', material: 'stone', channel: 2, tint: '#8a7f72', pos: [half - r / 2, y - 0.12, 0], size: [r, 0.24, 1.2], g: 120, ...s });
  out.push({ id: `${p}-post`, kind: 'bar', material: 'iron', channel: 1, a: [0, y, -0.5], b: [0, y + 1.3, -0.5], thick: 0.05, g: 30, alpha: (alpha ?? 1) * clamp01((Math.min(left, right) - 0.9) * 10), ...sh(from, to) });
  out.push(...lantern(`${p}-lp`, [0, y + 1.3, -0.5], { fl: lit, s: 0.8, from, to, alpha: (alpha ?? 1) * clamp01((Math.min(left, right) - 0.9) * 10) }));
  return out;
}

/** A mosaic of glass tiles, rows × cols, brightness values (0..1, row-major) at centre c, tile size t. */
export function mosaic(p, c, cols, values, { t = 0.42, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const rows = values.length / cols;
  const out = [{ id: `${p}-frame`, kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b2a', pos: [c[0], c[1], c[2] - 0.08], size: [cols * (t + 0.05) + 0.3, rows * (t + 0.05) + 0.3, 0.08], g: 80, ...s }];
  values.forEach((v, i) => {
    const r = Math.floor(i / cols); const q = i % cols;
    out.push({ id: `${p}-t${i}`, kind: 'slab', material: 'glass', channel: 3, tint: grey(v), pos: [c[0] + (q - (cols - 1) / 2) * (t + 0.05), c[1] + ((rows - 1) / 2 - r) * (t + 0.05), c[2]], size: [t, t, 0.06], g: 10, ...s });
  });
  return out;
}

/**
 * A row of fires over n cells between x0 and x1: fire grains for the activator x (only where above the flat level lv), smoke
 * for the inhibitor y, and a chalk line of x as a body that follows the profile frame by frame.
 */
export function fireRow(p, xIn, yIn, { x0 = -4.5, x1 = 4.5, base = -1.2, scale = 0.45, lv = 2, from, to, alpha, line = true, smoke = true } = {}) {
  const x = Array.from(xIn); const n = x.length; const X = (i) => x0 + ((x1 - x0) * (i + 0.5)) / n; const out = [];
  const hot = []; for (let i = 0; i < n; i += 1) if (x[i] > lv * 1.15) hot.push(i);
  hot.forEach((i) => out.push({ id: `${p}-f${i}`, ...flame([X(i), base, 0], { g: Math.round(18 + 30 * (x[i] - lv)), h: 0.2 + scale * (x[i] - lv) * 0.6, w: Math.min(0.22, (x1 - x0) / n * 0.6), from, to }) }));
  if (smoke) out.push({ id: `${p}-sm`, ...cloud('smoke', [(x0 + x1) / 2, base + 1.7, -0.6], [x1 - x0, 0.6, 0.4], { g: 160, from, to }) });
  if (line) out.push({ id: `${p}-ln`, kind: 'tubes', material: 'chalk', channel: 2, paths: [x.map((v, i) => [X(i), base - 0.35 + 0.22 * v, 0.3])], thick: 0.025, g: 90, ...sh(from, to, alpha) });
  out.push({ id: `${p}-gd`, kind: 'slab', material: 'stone', channel: 1, tint: '#3d3a2e', pos: [(x0 + x1) / 2, base - 0.45, 0], size: [x1 - x0 + 0.3, 0.1, 1.0], g: 90, ...sh(from, to, alpha) });
  return out;
}

/** A Hydra polyp standing on the floor at x: sections from the foot up (labels in `secs`), a crown of tentacles where `heads` names a section index. */
export function hydra(p, x, secs, heads, { h = 0.55, from, to, alpha, tintOf = () => '#9fc48a' } = {}) {
  const s = sh(from, to, alpha); const out = [];
  secs.forEach((name, i) => out.push({ id: `${p}-s${i}`, kind: 'slab', material: 'glass', channel: 2, tint: tintOf(name, i), pos: [x, FLOOR_Y + 0.1 + h * (i + 0.5), 0], size: [0.42, h - 0.06, 0.42], g: 40, ...s }));
  heads.forEach((i) => {
    const y = FLOOR_Y + 0.1 + h * (i + 1);
    out.push({ id: `${p}-h${i}`, kind: 'tubes', material: 'leaf', channel: 3, paths: [-0.6, -0.25, 0.25, 0.6].map((a) => [[x, y, 0], [x + a * 0.6, y + 0.35, 0.05], [x + a * 1.0, y + 0.2, 0.1]]), thick: 0.03, g: 50, ...s });
  });
  return out;
}

/** A flag of n cells across a rubber sheet of width w at c: each cell a slab tinted by its colour letter (B, W, R). */
export function flagSheet(p, c, colours, { w = 6, hgt = 1.6, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const n = colours.length; const cw = w / n;
  return [
    { id: `${p}-sheet`, kind: 'slab', material: 'wax', channel: 1, tint: '#4b3e36', pos: [c[0], c[1], c[2] - 0.08], size: [w + 0.3, hgt + 0.3, 0.06], g: 120, ...s },
    ...[...colours].map((ch, i) => ({ id: `${p}-c${i}`, kind: 'slab', material: 'chalk', channel: 2, tint: FLAG_TINT[ch], pos: [c[0] - w / 2 + cw * (i + 0.5), c[1], c[2]], size: [cw * 0.92, hgt, 0.05], g: Math.max(6, Math.round(240 / n)), ...s })),
    ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b], i) => ({ id: `${p}-pin${i}`, kind: 'spheres', material: 'brass', channel: 3, radius: 0.07, points: [[c[0] + a * (w / 2 + 0.1), c[1] + b * (hgt / 2 + 0.1), c[2] + 0.05]], g: 8, ...s })),
  ];
}

/** Bars of a chart: values (0..1 of `h`) at x positions, standing on y0, gold. */
export function bars(p, xs, vals, { y0 = -1.6, h = 1.6, w = 0.3, z = 0.4, material = 'gold', tints, from, to, alpha } = {}) {
  const s = sh(from, to, alpha);
  return xs.map((x, i) => ({ id: `${p}${i}`, kind: 'slab', material, channel: 1, ...(tints ? { tint: tints[i] } : {}), pos: [x, y0 + Math.max(0.02, h * vals[i]) / 2, z], size: [w, Math.max(0.04, h * vals[i]), 0.2], g: 30, ...s }));
}

/** A scale: brass balance at x with tools (iron) on the left pan and a mirror (glass) on the right; tilt > 0: the right pan down. */
export function toolScale(p, x, tilt, { from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const t = clamp(tilt, -0.5, 0.5); const L = 1.5; const top = 0.55;
  const l = [x - L * Math.cos(t), top + L * Math.sin(t) - 0.75, 0]; const r = [x + L * Math.cos(t), top - L * Math.sin(t) - 0.75, 0];
  return [
    ...balance(`${p}-bal`, x, tilt, { from, to, alpha }),
    { id: `${p}-t1`, kind: 'gear', material: 'iron', channel: 2, pos: [l[0] - 0.15, l[1] + 0.32, 0], radius: 0.24, teeth: 10, angle: 0, thick: 0.08, g: 60, ...s },
    { id: `${p}-t2`, kind: 'bar', material: 'iron', channel: 2, a: [l[0] + 0.05, l[1] + 0.1, 0.1], b: [l[0] + 0.4, l[1] + 0.55, 0.1], thick: 0.05, g: 30, ...s },
    { id: `${p}-mir`, kind: 'slab', material: 'glass', channel: 2, tint: '#d8eef4', pos: [r[0] + 0.12, r[1] + 0.42, -0.25], size: [0.5, 0.7, 0.05], g: 60, ...s },
  ];
}
