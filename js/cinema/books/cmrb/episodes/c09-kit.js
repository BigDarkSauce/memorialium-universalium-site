/**
 * Film c09 (book cmrb) and its dives: the pieces they draw again and again, for the shared dive kit (js/cinema/dive-kit.js):
 * a binary pattern as beads on a stencil board (our 5 × 5 letters), wax tablets whose height is a learned trace, sand piles
 * for signals, a candle whose flame is the learning gate, an alarm balance whose beam tilts by ρ|I| − |X*|, iron vanes, glass
 * cups of mercury at computed levels, a bell, a key, and single lines of text. Pure: every position is a closed form of its
 * arguments. Slates and the floor come from station c04 (./c04-parts.js).
 */
import { textWidth } from '../../../dive-kit.js';
import { floor, slate, strike, FLOOR_Y } from './c04-parts.js';
import { set, lab, win, at, cloud, flame, every, clamp01, ease } from '../../../episodes/ep01-parts.js';
import { balance, column } from '../../../../core/cinema/props.js';

/** The floor slab's upper face (half its height and its bevel). */
export const FLOOR_TOP = FLOOR_Y + 0.03 + 0.05;

export { floor, slate, strike, FLOOR_Y, set, lab, win, at, cloud, flame, every, clamp01, ease, textWidth };

const sh = (from, to, alpha) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) });
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const mix = (a, b, u) => a + (b - a) * clamp01(u);
export const hash = (j, s) => { const x = Math.sin(j * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);

/** One line of text as a solid text body (gold letters by default), centred on pos. */
export const txt = (id, text, pos, { h = 0.2, ink = 'gold', font = 'mono', align, from, to, alpha } = {}) => ({ id, kind: 'text', text, pos, height: h, font, material: ink, channel: 3, ...(align ? { align } : {}), ...sh(from, to, alpha) });

/** Centres of the on-cells of a cols-wide binary pattern, centred on pos, cell pitch `cell` (row 0 at the top). */
export function cells(v, pos, { cell = 0.16, cols = 5 } = {}) {
  const rows = Math.ceil(v.length / cols); const out = [];
  v.forEach((on, i) => { if (on) { const c = i % cols; const r = Math.floor(i / cols); out.push([pos[0] + (c - (cols - 1) / 2) * cell, pos[1] + ((rows - 1) / 2 - r) * cell, pos[2]]); } });
  return out;
}

/** A pattern as beads (one spheres body); null when it has no on-cell. */
export function beads(id, v, pos, { cell = 0.16, cols = 5, mat = 'gold', radius, tint, from, to, alpha, g = 70, channel = 2 } = {}) {
  const points = cells(v, pos, { cell, cols });
  if (!points.length) return null;
  return { id, kind: 'spheres', material: mat, channel, radius: radius ?? cell * 0.36, points, g, ...(tint ? { tint } : {}), ...sh(from, to, alpha) };
}

/** A stencil board behind a pattern: a thin dark slab with a faint grid of all cells. */
export function board(id, pos, { cell = 0.16, cols = 5, rows = 5, tint = '#2a2730', mat = 'stone', from, to, alpha, g = 70 } = {}) {
  const w = cols * cell + 0.12; const h = rows * cell + 0.12;
  return { id, kind: 'slab', material: mat, channel: 1, tint, pos: [pos[0], pos[1], pos[2] - 0.05], size: [w, h, 0.05], g, k: 0.4, ...sh(from, to, alpha) };
}

/** A letter on its board: the board, the beads and (optionally) a name under it. */
export function plate(id, v, pos, o = {}) {
  return [board(`${id}-bd`, pos, o), beads(`${id}-bx`, v, [pos[0], pos[1], pos[2] + 0.02], o)];
}

/** A wax tablet standing on y0 whose height is the trace z (scale: height per unit). */
export const tablet = (id, pos, z, { scale = 1.6, w = 0.42, d = 0.22, tint, from, to, alpha } = {}) => {
  const h = Math.max(0.03, z * scale);
  return { id, kind: 'slab', material: 'wax', channel: 2, ...(tint ? { tint } : {}), pos: [pos[0], pos[1] + h / 2, pos[2]], size: [w, h, d], g: 70, ...sh(from, to, alpha) };
};

/** A cone of sand of height h on y0 (grains only). */
export const pile = (id, pos, h, { r = 0.32, g = 220, from, to } = {}) => ({ id, kind: 'cloud', material: 'sand', body: false, g, k: 1, ...sh(from, to),
  points: (j) => { const u = Math.sqrt(hash(j, 3)); const a = hash(j, 5) * Math.PI * 2; const rr = r * u; return [pos[0] + rr * Math.cos(a), pos[1] + Math.max(0.01, h) * (1 - u) * hash(j, 7) ** 0.3, pos[2] + rr * Math.sin(a) * 0.6]; } });

/** A candle: a wax stick on a brass dish, its flame a bead of light whose solidity is the gate (0 out, 1 lit). */
export function candle(id, pos, lit, { h = 0.7, from, to } = {}) {
  return [
    { id: `${id}-dish`, kind: 'disc', material: 'brass', channel: 1, pos: [pos[0], pos[1] + 0.03, pos[2]], rot: [Math.PI / 2, 0, 0], radius: 0.2, thick: 0.05, g: 30, ...sh(from, to) },
    { id: `${id}-wax`, kind: 'bar', material: 'wax', channel: 2, a: [pos[0], pos[1] + 0.05, pos[2]], b: [pos[0], pos[1] + h, pos[2]], thick: 0.07, g: 40, ...sh(from, to) },
    { id: `${id}-fl`, kind: 'spheres', material: 'gold', channel: 3, tint: '#ffb04a', radius: 0.07, points: [[pos[0], pos[1] + h + 0.1, pos[2]]], g: 16, ...sh(from, to, clamp01(lit)) },
  ];
}

/**
 * The alarm balance: the cast balance of js/core/cinema/props.js (stand, knife edge, pierced beam, pans on chains); the beam
 * tilts toward the heavier side, angle ∝ net = ρ|I| − |X*| (left pan, the sand, goes down when net > 0). left and right are
 * the floors of the two pans, where the sand and the stones lie.
 */
export function alarm(id, pivot, net, { L = 1.3, k = 0.18, max = 0.3, floorY = FLOOR_TOP, from, to } = {}) {
  const d = Math.abs(net) < 1e-9 ? 0 : clamp(Math.sign(net) * 0.05 + net * k, -max, max); // positive d lifts the right end and drops the left pan: net > 0 drops the sand
  const b = balance(id, { pivot, arm: L, tilt: d, floorY, ...sh(from, to) });
  return { left: b.at.left, right: b.at.right, pieces: b.pieces };
}

/**
 * A display stand for an upright panel (a stencil board, a wax pool, a ring): two wooden posts behind the panel on flat feet,
 * and a ledge between them that the panel's lower edge rests on. x: [left, right] of the panel, y: [bottom, top], z its
 * centre and d its thickness.
 */
export function easel(id, { x, y, z, d = 0.05, floorY = FLOOR_TOP, from, to }) {
  const [x0, x1] = x; const [y0, y1] = y; const zb = z - d / 2 - 0.035; const t = sh(from, to); const wood = { material: 'wood', channel: 1 };
  const zf = z + d / 2 + 0.05; const ledge = 0.05;
  return [
    { id: `${id}-ledge`, kind: 'slab', ...wood, pos: [(x0 + x1) / 2, y0 - ledge / 2, (zb + zf) / 2 - 0.01], size: [x1 - x0 + 0.08, ledge, zf - zb + 0.06], g: 30, ...t },
    ...[x0 + 0.06, x1 - 0.06].flatMap((px, i) => [
      { id: `${id}-post${'LR'[i]}`, kind: 'bar', ...wood, a: [px, floorY, zb], b: [px, Math.max(y0 + 0.2, y1 - 0.08), zb], thick: 0.035, g: 18, ...t },
      { id: `${id}-foot${'LR'[i]}`, kind: 'slab', ...wood, pos: [px, floorY + 0.025, zb + 0.06], size: [0.08, 0.05, 0.5], g: 14, ...t },
    ]),
  ];
}

/** A wall shelf of several ledges on two tall posts: ys are the ledges' upper faces, top the posts' height. */
export function shelf(id, { x, ys, z, d = 0.05, top, floorY = FLOOR_TOP, from, to }) {
  const [x0, x1] = x; const zb = z - d / 2 - 0.035; const zf = z + d / 2 + 0.05; const t = sh(from, to); const wood = { material: 'wood', channel: 1 };
  return [
    ...ys.map((y, k) => ({ id: `${id}-ledge${k}`, kind: 'slab', ...wood, pos: [(x0 + x1) / 2, y - 0.025, (zb + zf) / 2 - 0.01], size: [x1 - x0 + 0.12, 0.05, zf - zb + 0.06], g: 40, ...t })),
    ...[x0, x1].flatMap((px, i) => [
      { id: `${id}-post${'LR'[i]}`, kind: 'bar', ...wood, a: [px, floorY, zb], b: [px, top, zb], thick: 0.05, g: 20, ...t },
      { id: `${id}-foot${'LR'[i]}`, kind: 'slab', ...wood, pos: [px, floorY + 0.025, zb + 0.06], size: [0.1, 0.05, 0.55], g: 14, ...t },
    ]),
  ];
}

/** A stencil board (kit board) at pos on its own stand. */
export const standing = (id, pos, o = {}) => {
  const cell = o.cell ?? 0.16; const w = (o.cols ?? 5) * cell + 0.12; const h = (o.rows ?? 5) * cell + 0.12;
  return [board(id, pos, o), ...easel(`${id}-ez`, { x: [pos[0] - w / 2, pos[0] + w / 2], y: [pos[1] - h / 2, pos[1] + h / 2], z: pos[2] - 0.05, d: 0.05, from: o.from, to: o.to, ...(o.floorY !== undefined ? { floorY: o.floorY } : {}) })];
};

/** A stone plinth (props column) from the floor up to topY at (x, z): what a ring or a tablet stands on. */
export const plinth = (id, x, z, topY, { radius = 0.18, floorY = FLOOR_TOP, from, to } = {}) => column(id, { foot: [x, floorY, z], height: topY - floorY, radius, ...sh(from, to) }).pieces;

/** n stones in a pan at c (a small heap of pebbles), as one spheres body. */
export function stones(id, c, n, { r = 0.055, from, to, tint = '#8d8679', mat = 'stone' } = {}) {
  if (n <= 0) return null;
  const pts = Array.from({ length: n }, (_, i) => { const ring = i < 6 ? 0 : 1; const a = (i * 2.399963); const rr = ring ? 0.08 : 0.15 + 0.02 * (i % 2); return [c[0] + rr * Math.cos(a), c[1] + 0.04 + ring * 0.08, c[2] + rr * Math.sin(a) * 0.6]; });
  return { id, kind: 'spheres', material: mat, channel: 2, tint, radius: r, points: pts, g: 60, ...sh(from, to) };
}

/** A brass bell hung at pos, swung by angle. */
export const bell = (id, pos, angle, { radius = 0.26, depth = 0.34, from, to, alpha } = {}) => ({ id, kind: 'bowl', material: 'brass', channel: 2, pos, radius, depth, rot: [Math.PI, 0, angle], g: 70, ...sh(from, to, alpha) });

/** An iron key lying along x at pos: bow (disc), shank (bar) and two bits. */
export function key(id, pos, { len = 0.7, from, to, alpha, tint, mat = 'iron' } = {}) {
  const [x, y, z] = pos; const t = tint ? { tint } : {};
  return [
    { id: `${id}-bow`, kind: 'disc', material: mat, channel: 2, ...t, pos: [x - len / 2, y, z], radius: 0.11, thick: 0.04, g: 24, ...sh(from, to, alpha) },
    { id: `${id}-sh`, kind: 'bar', material: mat, channel: 2, ...t, a: [x - len / 2 + 0.1, y, z], b: [x + len / 2, y, z], thick: 0.025, g: 20, ...sh(from, to, alpha) },
    { id: `${id}-bit`, kind: 'bar', material: mat, channel: 2, ...t, a: [x + len / 2 - 0.05, y, z], b: [x + len / 2 - 0.05, y - 0.12, z], thick: 0.03, g: 10, ...sh(from, to, alpha) },
  ];
}

/** An iron vane on a post: the vane points along the unit direction dir (x right, y up, z out), length ∝ len. */
export function vane(id, base, dir, { len = 1, post = 1.2, from, to } = {}) {
  const top = [base[0], base[1] + post, base[2]]; const tip = top.map((v, d) => v + dir[d] * len);
  return [
    { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, a: base, b: top, thick: 0.035, g: 24, ...sh(from, to) },
    { id: `${id}-arm`, kind: 'bar', material: 'iron', channel: 2, a: top, b: tip, thick: 0.03, g: 30, ...sh(from, to) },
    { id: `${id}-fin`, kind: 'disc', material: 'iron', channel: 2, pos: top.map((v, d) => v + dir[d] * len * 0.8), rot: [0, Math.atan2(dir[0], dir[2]), 0], radius: 0.14, thick: 0.02, g: 30, ...sh(from, to) },
  ];
}

/** A glass cup on y0 holding mercury at level 0..1 of its height h. */
export function cup(id, pos, level, { h = 1.2, w = 0.42, from, to } = {}) {
  const y = pos[1] + 0.06 + clamp01(level) * (h - 0.12);
  return [
    { id: `${id}-gl`, kind: 'slab', material: 'glass', channel: 1, pos: [pos[0], pos[1] + h / 2, pos[2]], size: [w, h, w], g: 50, k: 0.4, ...sh(from, to) },
    { id: `${id}-hg`, kind: 'water', material: 'mercury', channel: 2, pos: [pos[0], y, pos[2]], radius: w / 2 - 0.03, ripples: 1, g: 60, ...sh(from, to) },
    { id: `${id}-col`, kind: 'spheres', material: 'mercury', channel: 2, radius: 0.05, points: Array.from({ length: 6 }, (_, i) => [pos[0], pos[1] + 0.08 + (y - pos[1] - 0.08) * (i / 5), pos[2] + w / 2 - 0.06]), g: 30, ...sh(from, to) },
  ];
}

/** A column of light value v (a gauge: a brass bar of height v * scale on y0). */
export const gauge = (id, pos, v, { scale = 1, thick = 0.07, mat = 'brass', tint, from, to, alpha } = {}) => ({ id, kind: 'bar', material: mat, channel: 2, ...(tint ? { tint } : {}), a: pos, b: [pos[0], pos[1] + Math.max(0.02, v * scale), pos[2]], thick, g: 30, ...sh(from, to, alpha) });

/** Points of a circle of radius r about c in the x-y plane. */
export const circle = (c, r, m = 32, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: m }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (m - 1); return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]]; });
