/**
 * Film c12 (book cmrb) and its dives: the pieces they draw again and again, for the shared dive kit
 * (js/cinema/dive-kit.js): Gaussian dunes of sand at computed heights, a ridge (the summed G-wave) as a gold tube, a brass
 * needle on a rail that points at the summit, arrows (a bar and a bead), embers, a stamped ribbon of arrows, a dial, and
 * single lines of text. Pure: every position is a closed form of its arguments. Slates, floor, strike and curves come from
 * station c04 (./c04-parts.js) and the text, gauge and bell helpers from station c09 (./c09-kit.js).
 */
import { floor, slate, strike, FLOOR_Y, curve, trace } from './c04-parts.js';
import { set, lab, win, at, every, clamp01, ease, clamp, mix, hash, grid, txt, gauge, bell, textWidth } from './c09-kit.js';
import { kernel } from '../../../../core/cmrb/gwave.js';

export { floor, slate, strike, FLOOR_Y, curve, trace, set, lab, win, at, every, clamp01, ease, clamp, mix, hash, grid, txt, gauge, bell, textWidth };
export const FY = FLOOR_Y + 0.04;
const sh = (from, to, alpha) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) });

/**
 * A Gaussian dune of sand grains: height h * exp(-(x - c)^2 / (2 (K s)^2)) over a strip of depth `depth`, x in world units
 * where one unit of w is `s` world units.
 */
export const dune = (id, c, h, K, { s = 1, y0 = FY, z = 0, depth = 0.9, g = 700, from, to, mat = 'sand' } = {}) => ({
  id, kind: 'cloud', material: mat, body: false, g, k: 1, ...sh(from, to),
  points: (j) => {
    const u = hash(j, 11) * 2 - 1; const x = c + u * 3.2 * K * s; const top = h * Math.exp(-((x - c) ** 2) / (2 * (K * s) ** 2));
    return [x, y0 + top * hash(j, 13) ** 0.35, z + (hash(j, 17) - 0.5) * depth];
  },
});

/** The ridge of a profile y(w) on [w0, w1], mapped to world by x = x0 + w s, y = y0 + y scale. */
export const ridge = (id, fn, { w0, w1, x0 = 0, s = 1, y0 = FY, scale = 1, z = 0, mat = 'brass', thick = 0.03, n = 64, from, to, alpha, channel = 2 }) =>
  curve(id, fn, { x0: w0, x1: w1, n, map: (w, y) => [x0 + w * s, y0 + y * scale, z], material: mat, thick, channel, from, to, alpha });

/** G(w) = x0 g(w) + xL g(w - L) for the ridge. */
export const gw = (x0, xL, L, K) => (w) => x0 * kernel(w, K) + xL * kernel(w - L, K);

/** A brass rail along the front of a strip and a needle standing at x (pointing up at the summit). */
export function needle(id, x, { x0 = -3, x1 = 3, y0 = FY, z = 0.7, h = 0.55, from, to, alpha, mat = 'brass' } = {}) {
  return [
    { id: `${id}-rail`, kind: 'bar', material: 'iron', channel: 1, a: [x0, y0 + 0.04, z], b: [x1, y0 + 0.04, z], thick: 0.025, g: 40, ...sh(from, to, alpha) },
    { id: `${id}-n`, kind: 'bar', material: mat, channel: 2, a: [x, y0 + 0.04, z], b: [x, y0 + h, z], thick: 0.03, g: 30, ...sh(from, to, alpha) },
    { id: `${id}-tip`, kind: 'spheres', material: mat, channel: 2, radius: 0.06, points: [[x, y0 + h + 0.04, z]], g: 16, ...sh(from, to, alpha) },
  ];
}

const SPHERE_OK = new Set(['glass', 'mercury', 'ice', 'water', 'stone', 'gold', 'brass']);
const TUBE_OK = new Set(['root', 'wood', 'thread', 'iron', 'brass', 'chalk', 'leaf']);
/** The bead material for an arrow of material mat (spheres come in fewer materials than bars). */
export const headOf = (mat) => (SPHERE_OK.has(mat) ? mat : 'stone');

/** An arrow from p along the unit direction (dx, dy) of length len: a bar and a bead at its head. */
export function arrow(id, p, deg, len, { mat = 'gold', thick = 0.025, bead = 0.05, channel = 2, z, from, to, alpha, tint } = {}) {
  const a = (deg * Math.PI) / 180; const q = [p[0] + len * Math.cos(a), p[1] + len * Math.sin(a), z ?? p[2]];
  const t = tint ? { tint } : {};
  return [
    { id: `${id}-s`, kind: 'bar', material: mat, channel, ...t, a: [p[0], p[1], z ?? p[2]], b: q, thick, g: 24, ...sh(from, to, alpha) },
    { id: `${id}-h`, kind: 'spheres', material: headOf(mat), channel, ...(tint || !SPHERE_OK.has(mat) ? { tint: tint ?? '#e8e2d4' } : {}), radius: bead, points: [q], g: 10, ...sh(from, to, alpha) },
  ];
}

/** Several arrows as one tubes body (paths) and one spheres body (heads): cheap for long rows. */
export function arrows(id, list, { mat = 'gold', thick = 0.02, bead = 0.04, channel = 2, from, to, alpha, tint, g = 120 } = {}) {
  if (!list.length) return [];
  const t = tint ? { tint } : {};
  const ends = list.map(({ p, deg, len }) => { const a = (deg * Math.PI) / 180; return [p[0] + len * Math.cos(a), p[1] + len * Math.sin(a), p[2]]; });
  return [
    { id: `${id}-s`, kind: 'tubes', material: TUBE_OK.has(mat) ? mat : 'brass', channel, ...t, paths: list.map(({ p }, i) => [p, ends[i]]), thick, straight: true, g, ...sh(from, to, alpha) },
    { id: `${id}-h`, kind: 'spheres', material: headOf(mat), channel, ...(tint || !SPHERE_OK.has(mat) ? { tint: tint ?? '#e8e2d4' } : {}), radius: bead, points: ends, g: Math.max(20, Math.round(g / 3)), ...sh(from, to, alpha) },
  ];
}

/** A glowing ember (grains of ember around c), brightness by count. */
export const ember = (id, c, { r = 0.16, g = 180, from, to, mat = 'ember' } = {}) => ({
  id, kind: 'cloud', material: mat, body: false, g, k: 1.3, ...sh(from, to),
  points: (j) => { const u = Math.cbrt(hash(j, 21)); const a = hash(j, 23) * Math.PI * 2; const b = Math.acos(2 * hash(j, 29) - 1); return [c[0] + r * u * Math.sin(b) * Math.cos(a), c[1] + r * u * Math.cos(b), c[2] + r * u * Math.sin(b) * Math.sin(a)]; },
});

/** A flat field of loose grains (ash, sand, salt) over a rectangle at height y. */
export const field = (id, c, w, d, { mat = 'ash', g = 600, y, from, to } = {}) => ({
  id, kind: 'cloud', material: mat, body: false, g, k: 0.6, ...sh(from, to),
  points: (j) => [c[0] + (hash(j, 31) - 0.5) * w, (y ?? c[1]) + hash(j, 37) * 0.03, c[2] + (hash(j, 41) - 0.5) * d],
});

/** A brass dial: a disc face and a needle at angle (radians, 0 = up, positive clockwise). */
export function dial(id, c, angle, { r = 0.42, from, to, alpha } = {}) {
  return [
    { id: `${id}-face`, kind: 'disc', material: 'brass', channel: 1, pos: c, radius: r, thick: 0.06, g: 70, ...sh(from, to, alpha) },
    { id: `${id}-n`, kind: 'bar', material: 'iron', channel: 2, a: [c[0], c[1], c[2] + 0.06], b: [c[0] + r * 0.85 * Math.sin(angle), c[1] + r * 0.85 * Math.cos(angle), c[2] + 0.06], thick: 0.022, g: 20, ...sh(from, to, alpha) },
  ];
}

/** A stone tablet (for a table of short rows), its lines as text bodies 0.12 in front. */
export const table = (id, pos, rows, o = {}) => slate(id, pos, rows, o);

// ---- standing pieces (added for the repair: every object stands on the floor or on something that does) --------------------
import { easel, shelf, plinth } from './c09-kit.js';
import { phonedAt } from './c04-parts.js';
export { easel, shelf, plinth, phonedAt };
/** The floor slab's upper face (station c04's floor, 0.06 thick at FLOOR_Y). */
export const FT = FLOOR_Y + 0.03;
/** A piece named `scene-thing` becomes `scene-thing-body`, so the contact check sees it as an object of its own (c11-kit). */
const own = (p) => (/^[^-]+-[^-]+$/.test(p.id ?? '') ? { ...p, id: `${p.id}-body` } : p);
/** The kit's set, every two-part id its own object. */
export const ownSet = (name, layout, labels) => set(name, (l) => layout(l).filter(Boolean).map(own), labels);
/** A camera key (for phonedAt). */
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
/**
 * A slate (c04) whose slab enters with its first line, on a wooden easel standing on the floor (stand: false for none).
 * Lines are { text, from }, as for slate.
 */
export function slateUp(id, pos, lines, o = {}) {
  const first = o.from ?? Math.min(...lines.map((l) => l.from ?? 0));
  const parts = slate(id, pos, lines, { ...o, from: first }); const [w, hgt, d] = parts[0].size;
  if (o.stand === false) return parts;
  return [...parts, ...easel(`${id}-ez`, { x: [pos[0] - w / 2, pos[0] + w / 2], y: [pos[1] - hgt / 2, pos[1] + hgt / 2], z: pos[2], d, floorY: FT, ...sh(first, o.to) })];
}
/** An iron rod from the floor up to top, on a flat foot: what holds a dial, a ring or a panel from behind or below. */
export function rod(id, top, { floorY = FT, thick = 0.03, mat = 'iron', from, to, alpha } = {}) {
  const [x, y, z] = top; const s = sh(from, to, alpha);
  return [
    { id: `${id}-rod`, kind: 'bar', material: mat, channel: 1, a: [x, floorY, z], b: [x, y, z], thick, g: 20, ...s },
    { id: `${id}-foot`, kind: 'slab', material: mat, channel: 1, pos: [x, floorY + 0.02, z], size: [0.3, 0.04, 0.3], g: 12, ...s },
  ];
}
