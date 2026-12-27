/**
 * Pieces station c22's films (book cmrb) draw: a bell tower of one bronze, a bridge built from both banks with its lamp, a
 * mosaic of glass tiles on its easel, a row of fires on a stone bank with its activator line, a flag of cells on a rubber
 * sheet on its easel, and a scale with tools and a mirror. Built on station c18's kit (bell, balance, lantern, slate, plaque)
 * and the standing pieces of the repaired stations (c12 rod and ownSet, c14 slateOn, c17 phone plans, c18 hung bells and
 * balances, c19 line wrapping). Pure: every position is a closed form of its arguments.
 */
import { lab, win, floor, FLOOR_Y, slate, strike, curve, trace, plaque, bell, balance, lantern, dial as dial18, seedling, cam, shots, clamp, clamp01, flame, cloud, trail, txt, ids, sh, ease, set as set0 } from './c18-kit.js';
import { bellIn, balanceHung, plaqueOn, boardBehind, ownSet } from './c18-kit.js';
import { rod, FT, easel, slateOn, wrapLine, phoned, phonedPlay, phonePlan } from './c19-kit.js';

/** set is ownSet (c12-kit): every two-part id becomes its own object, so scene-check sees each thing. */
export { ownSet as set, set0, lab, win, floor, FLOOR_Y, slate, strike, curve, trace, plaque, bell, balance, lantern, seedling, cam, shots, clamp, clamp01, flame, cloud, trail, txt, ids, sh, ease };
/** Standing pieces from the repaired stations. */
export { bellIn, balanceHung, plaqueOn, boardBehind, rod, FT, easel, phoned, phonedPlay, phonePlan };

/** Station c18's brass dial, its needle given grains enough to stand as a body on its own channel. */
export const dial = (...a) => dial18(...a).map((p) => (p.id.endsWith('-ndl') ? { ...p, g: 90 } : p));
/** The dial standing on an iron rod from the floor to the lower edge of its face. */
export const dialOn = (p, pos, u, o = {}) => [...dial(p, pos, u, o), ...rod(p, [pos[0], pos[1] - (o.r ?? 0.55), pos[2] - 0.03], sh(o.from, o.to, o.alpha))];

export const FLAG_TINT = Object.freeze({ B: '#3f63c9', W: '#ffffff', R: '#c4443a' });
const grey = (u) => { const v = Math.round(22 + 233 * clamp01(u) ** 1.3); const h = v.toString(16).padStart(2, '0'); return `#${h}${h}${Math.min(255, v + 12).toString(16).padStart(2, '0')}`; };
export { grey };

/**
 * A slate on its easel (c14 slateOn: the slab `${id}-slate` enters with its first line) from lines { text, from, ink } or
 * strings; a line longer than the slate may be is broken at a space (c19 wrapLine), so the slate is at most maxW wide and a
 * phone can frame it whole with letters at least 9 px high. Each piece keeps its line's shot and ink.
 */
export function board(id, pos, lines, o = {}) {
  const h = o.h ?? 0.2; const max = Math.floor(((o.maxW ?? 5.4) - 0.5) / (0.6 * h)); const texts = []; const froms = []; const inks = [];
  lines.map((l) => (typeof l === 'string' ? { text: l } : l)).forEach((l) => wrapLine(l.text, max).forEach((t) => { texts.push(t); froms.push(l.from ?? o.from); inks.push(l.ink ?? o.ink ?? 'gold'); }));
  const { maxW, ink, ...rest } = o;
  return slateOn(id, pos, texts, { ...rest, h, froms, inks });
}
/** The text piece of a board that reads `text`. */
const lineOf = (parts, text) => parts.find((q) => q.kind === 'text' && q.text === text);
/** A rust strike through the board line that reads `text` (part of the slate: `${id}`). */
export function strikeOn(parts, text, id, o = {}) { const l = lineOf(parts, text); return strike(id, l.pos, text, l.height, { thick: 0.008, ...o }); }
/** A rust strike through one term of the board line that reads `line`. */
export function strikeTermOn(parts, line, term, id, o = {}) {
  const l = lineOf(parts, line); const cw = 0.6 * l.height; const i = line.indexOf(term);
  const cx = l.pos[0] - (line.length * cw) / 2 + (i + term.length / 2) * cw;
  return strike(id, [cx, l.pos[1], l.pos[2]], term, l.height, { thick: 0.008, ...o });
}

/**
 * A bell tower: two stone pillars, an iron beam resting on them, bells of radii rs hung at xs by their crowns under the
 * beam, each swung by swing(i), the clapper on its iron rod inside the mouth (c18 bellIn).
 */
export function tower(p, xs, rs, { swing = () => 0, top = 2.2, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const L = Math.min(...xs) - 0.8; const R = Math.max(...xs) + 0.8;
  return [
    { id: `${p}-pl`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a534c', pos: [L, (top + FLOOR_Y) / 2, -0.3], size: [0.4, top - FLOOR_Y, 0.5], g: 90, ...s },
    { id: `${p}-pr`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a534c', pos: [R, (top + FLOOR_Y) / 2, -0.3], size: [0.4, top - FLOOR_Y, 0.5], g: 90, ...s },
    { id: `${p}-bm`, kind: 'bar', material: 'iron', channel: 1, a: [L, top + 0.08, -0.1], b: [R, top + 0.08, -0.1], thick: 0.08, g: 60, ...s },
    ...xs.flatMap((x, i) => bellIn(`${p}-b${i}`, [x, top - 0.08, -0.1], { r: rs[i], swing: swing(i), yoke: false, from, to, alpha })),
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
  const on = (alpha ?? 1) * clamp01((Math.min(left, right) - 0.9) * 10);
  out.push({ id: `${p}-post`, kind: 'bar', material: 'iron', channel: 1, a: [0, y, -0.5], b: [0, y + 1.3, -0.5], thick: 0.05, g: 30, alpha: on, ...sh(from, to) });
  out.push(...lantern(`${p}-lp`, [0, y + 1.3, -0.5], { fl: lit, s: 0.8, from, to, alpha: on }));
  return out;
}

/** A mosaic of glass tiles, rows × cols, brightness values (0..1, row-major) at centre c, tile size t, its frame on an easel. */
export function mosaic(p, c, cols, values, { t = 0.42, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const rows = values.length / cols; const W = cols * (t + 0.05) + 0.3; const H = rows * (t + 0.05) + 0.3;
  const out = [{ id: `${p}-frame`, kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b2a', pos: [c[0], c[1], c[2] - 0.08], size: [W, H, 0.08], g: 80, ...s }];
  values.forEach((v, i) => {
    const r = Math.floor(i / cols); const q = i % cols;
    out.push({ id: `${p}-t${i}`, kind: 'slab', material: 'glass', channel: 3, tint: grey(v), pos: [c[0] + (q - (cols - 1) / 2) * (t + 0.05), c[1] + ((rows - 1) / 2 - r) * (t + 0.05), c[2]], size: [t, t, 0.06], g: 10, ...s });
  });
  out.push(...easel(`${p}-ez`, { x: [c[0] - W / 2, c[0] + W / 2], y: [c[1] - H / 2, c[1] + H / 2], z: c[2] - 0.08, d: 0.08, floorY: FT, ...sh(from, to) }));
  return out;
}

/**
 * A row of fires over n cells between x0 and x1 on a low stone bank (from y0 up to the fires' base): fire grains for the
 * activator x (only where above the flat level lv), smoke for the inhibitor y, and a chalk line of x drawn on the bank's face.
 */
export function fireRow(p, xIn, yIn, { x0 = -4.5, x1 = 4.5, base = -1.2, scale = 0.45, lv = 2, from, to, alpha, line = true, smoke = true, y0 = FT, depth = 0.36, lineZ = depth / 2 + 0.05 } = {}) {
  const x = Array.from(xIn); const n = x.length; const X = (i) => x0 + ((x1 - x0) * (i + 0.5)) / n; const out = [];
  const hot = []; for (let i = 0; i < n; i += 1) if (x[i] > lv * 1.15) hot.push(i);
  hot.forEach((i) => out.push({ id: `${p}-f${i}`, ...flame([X(i), base, 0], { g: Math.round(18 + 30 * (x[i] - lv)), h: 0.2 + scale * (x[i] - lv) * 0.6, w: Math.min(0.22, (x1 - x0) / n * 0.6), from, to }) }));
  if (smoke) out.push({ id: `${p}-sm`, ...cloud('smoke', [(x0 + x1) / 2, base + 1.7, -0.6], [x1 - x0, 0.6, 0.4], { g: 160, from, to }) });
  if (line) out.push({ id: `${p}-ln`, kind: 'tubes', material: 'chalk', channel: 2, paths: [x.map((v, i) => [X(i), base - 0.35 + 0.22 * v, lineZ])], thick: 0.025, g: 90, ...sh(from, to, alpha) });
  out.push({ id: `${p}-gd`, kind: 'slab', material: 'stone', channel: 1, tint: '#3d3a2e', pos: [(x0 + x1) / 2, (y0 + base) / 2, 0], size: [x1 - x0 + 0.3, Math.max(0.06, base - y0 - 0.02), depth], g: 90, ...sh(from, to, alpha) });
  return out;
}

/**
 * A flag of n cells across a rubber sheet of width w at c: each cell a slab tinted by its colour letter (B, W, R); the sheet
 * pinned at its corners and standing on a wooden easel.
 */
export function flagSheet(p, c, colours, { w = 6, hgt = 1.6, from, to, alpha, stand = true } = {}) {
  const s = sh(from, to, alpha); const n = colours.length; const cw = w / n; const W = w + 0.3; const H = hgt + 0.3;
  return [
    { id: `${p}-sheet`, kind: 'slab', material: 'wax', channel: 1, tint: '#4b3e36', pos: [c[0], c[1], c[2] - 0.08], size: [W, H, 0.06], g: 120, ...s },
    ...[...colours].map((ch, i) => ({ id: `${p}-c${i}`, kind: 'slab', material: 'chalk', channel: 2, tint: FLAG_TINT[ch], pos: [c[0] - w / 2 + cw * (i + 0.5), c[1], c[2]], size: [cw * 0.92, hgt, 0.05], g: Math.max(6, Math.round(240 / n)), ...s })),
    ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b], i) => ({ id: `${p}-pin${i}`, kind: 'spheres', material: 'brass', channel: 3, radius: 0.06, points: [[c[0] + a * (w / 2 + 0.08), c[1] + b * (hgt / 2 + 0.08), c[2] - 0.0]], g: 8, ...s })),
    ...(stand ? easel(`${p}-ez`, { x: [c[0] - W / 2, c[0] + W / 2], y: [c[1] - H / 2, c[1] + H / 2], z: c[2] - 0.08, d: 0.06, floorY: FT, ...sh(from, to) }) : []),
  ];
}

/** Bars of a chart: values (0..1 of `h`) at x positions, standing on y0, gold. */
export function bars(p, xs, vals, { y0 = FT, h = 1.6, w = 0.3, z = 0.4, material = 'gold', tints, from, to, alpha } = {}) {
  const s = sh(from, to, alpha);
  return xs.map((x, i) => ({ id: `${p}-b${i}`, kind: 'slab', material, channel: 1, ...(tints ? { tint: tints[i] } : {}), pos: [x, y0 + Math.max(0.04, h * vals[i]) / 2, z], size: [w, Math.max(0.04, h * vals[i]), 0.2], g: 30, ...s }));
}

/**
 * A scale: a brass balance at x (c18 balanceHung, pans on three cords) with tools (an iron gear and a spanner) lying in the
 * left pan and a glass mirror standing in the right; tilt > 0: the right pan down.
 */
export function toolScale(p, x, tilt, { from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const t = clamp(tilt, -0.5, 0.5); const L = 1.5; const top = 0.55;
  const l = [x - L * Math.cos(t), top + L * Math.sin(t) - 0.75, 0]; const r = [x + L * Math.cos(t), top - L * Math.sin(t) - 0.75, 0];
  const floorL = l[1] - 0.13; const floorR = r[1] - 0.13;
  return [
    ...balanceHung(`${p}-bal`, x, tilt, { L, top, from, to, alpha }),
    { id: `${p}-gear`, kind: 'gear', material: 'iron', channel: 2, pos: [l[0] - 0.15, floorL + 0.22, 0], radius: 0.22, teeth: 10, angle: 0, thick: 0.08, g: 60, ...s },
    { id: `${p}-key`, kind: 'bar', material: 'iron', channel: 2, a: [l[0] + 0.05, floorL + 0.02, 0.12], b: [l[0] + 0.32, floorL + 0.42, 0.12], thick: 0.04, g: 30, ...s },
    { id: `${p}-mir`, kind: 'slab', material: 'glass', channel: 2, tint: '#d8eef4', pos: [r[0], floorR + 0.35, 0], size: [0.46, 0.7, 0.05], g: 60, ...s },
  ];
}
