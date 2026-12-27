/**
 * Station c05 (book cmrb): pieces its film and dives draw again and again, for the shared dive kit (js/cinema/dive-kit.js).
 * A dark floor; slates of algebra (reused from c04's parts: gold letters 0.12 in front of the face); a paper sheet standing
 * up to the camera; grains of light or ink scattered with a density that follows a computed filled-in field (so the glow a
 * viewer sees is the solver's answer); circles and arcs as paths; a small well of ink at a computed level. Pure.
 */
import { slate, strike, curve, trace } from './c04-parts.js';
import { set, lab, win, at as cam, every, clamp01, ease } from '../../../episodes/ep01-parts.js';
import { easel } from './c09-kit.js';

export { slate, strike, curve, trace, set, lab, win, cam, every, clamp01, ease };

export const FLOOR_Y = -1.92;
export const floor = (id, o = {}) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint: '#26242a', pos: [0, FLOOR_Y, 0], size: [13, 0.06, 5], g: 160, k: 0.3, ...o });
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** A deterministic hash in 0..1 (no correlation with the golden-ratio pick). */
export const hash = (j, s) => { const x = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };
const sh = (o) => Object.fromEntries(['from', 'to', 'alpha'].filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));

/** A sheet of paper standing upright, facing the camera (a pale chalk slab). */
export const PAPER = '#f3eee2';
export const paper = (id, pos, size, o = {}) => ({ id, kind: 'slab', material: 'chalk', channel: 1, tint: o.tint ?? PAPER, pos, size: [size[0], size[1], 0.004], g: o.g ?? 220, k: 0.5, ...sh(o) });

/** The floor's upper face: what easels, posts and feet stand on. */
export const FLOOR_TOP = FLOOR_Y + 0.03;
/**
 * An upright sheet on an easel (station c09's: two wooden posts behind it on flat feet, a ledge its lower edge rests on), so it
 * stands instead of hanging in the air. Same arguments as paper; returns [sheet, ...easel].
 */
export const standPaper = (id, pos, size, o = {}) => [paper(id, pos, size, o), ...easel(`${id}-ez`, { x: [pos[0] - size[0] / 2, pos[0] + size[0] / 2], y: [pos[1] - size[1] / 2, pos[1] + size[1] / 2], z: pos[2], d: 0.004, floorY: FLOOR_TOP, ...sh(o) })];

/** Points round a circle (in the xy plane at depth z, or on the floor when flat). */
export const ring = (c, r, n = 48, { flat = false, a0 = 0, a1 = Math.PI * 2 } = {}) => Array.from({ length: n }, (_, i) => {
  const a = a0 + ((a1 - a0) * i) / (n - 1);
  return flat ? [c[0] + r * Math.cos(a), c[1], c[2] + r * Math.sin(a)] : [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]];
});

/**
 * Grains of a material scattered over the cells of an n x n field with density following max(0, S - base)/scale (a computed
 * filled-in field shown as the brightness of a sheet). Cells are cell x cell world units, centred at c on a plane facing +z
 * (or lying on the floor when flat). Deterministic: a low-discrepancy pick through the cumulative weights.
 */
export function fieldGrains(id, field, n, c, cell, { material = 'light', base = 0, scale = 1, g = 900, k = 1.1, cells = null, flat = false, lift = 0.05, ...o } = {}) {
  const ks = cells ?? Array.from({ length: n * n }, (_, i) => i);
  const w = ks.map((q) => Math.max(0, field[q] - base) / scale); const cum = []; let tot = 0; for (const v of w) { tot += v; cum.push(tot); }
  const pick = (u) => { let lo = 0; let hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < u * tot) lo = m + 1; else hi = m; } return ks[lo]; };
  return { id, kind: 'cloud', material, body: false, g, k, ...sh(o), points: (j) => {
    if (!(tot > 0)) return [c[0], c[1] - 50, c[2]];
    const q = pick(((j * 0.618034) % 1)); const jx = (hash(j, 1) - 0.5) * cell * 1.2; const jy = (hash(j, 2) - 0.5) * cell * 1.2;
    const x = ((q % n) - (n - 1) / 2) * cell + jx; const y = (Math.floor(q / n) - (n - 1) / 2) * cell + jy;
    return flat ? [c[0] + x, c[1] + lift, c[2] + y] : [c[0] + x, c[1] - y, c[2] + lift];
  } };
}

/** World position of cell q of an n-grid centred at c with the given cell size (upright, y down the rows). */
export const cellAt = (q, n, c, cell, z = 0.06) => [c[0] + ((q % n) - (n - 1) / 2) * cell, c[1] - (Math.floor(q / n) - (n - 1) / 2) * cell, c[2] + z];

/** A well holding ink at level u (0..1): a glass back plate, an ink column (iron tinted deep blue) under an ink surface (the ink cast's body) and a gold level line. */
export function inkWell(id, x, y0, h, u, { w = 0.26, z = 0, tint, ...o } = {}) {
  const yl = y0 + 0.04 + clamp01(u) * (h - 0.08);
  return [
    { id: `${id}-g`, kind: 'slab', material: 'glass', channel: 3, pos: [x, y0 + h / 2, z - w / 2], size: [w, h, 0.02], g: 26, k: 0.4, ...sh(o) },
    { id: `${id}-col`, kind: 'bar', material: 'iron', channel: 1, tint: '#2b3a7a', a: [x, y0, z], b: [x, Math.max(y0 + 0.01, yl), z], thick: w * 0.32, g: 24, ...sh(o) },
    { id: `${id}-i`, kind: 'water', material: 'ink', channel: 2, pos: [x, yl, z], radius: w / 2 - 0.02, ripples: 1, g: 24, k: 0.9, ...(tint ? { tint } : {}), ...sh(o) },
    { id: `${id}-c`, kind: 'bar', material: 'gold', channel: 3, a: [x - w / 2, yl, z + w / 2], b: [x + w / 2, yl, z + w / 2], thick: 0.018, g: 8, ...sh(o) },
  ];
}

/**
 * A Kanizsa pac-man on an upright sheet: a flat ribbon (band) swept round three quarters of a circle at half the radius with the
 * full radius as its width, so it is a solid disc with its mouth quarter open toward dir (the square's centre). `turn`
 * rotates it about its centre (degrees).
 */
export function pacman(id, c, r, dir, { tint = '#1d1b20', z = 0.03, turn = 0, material = 'iron', ...o } = {}) {
  const m = Math.atan2(dir[1], dir[0]) + (turn * Math.PI) / 180; const a0 = m + Math.PI / 4; const a1 = m + (7 * Math.PI) / 4;
  const path = Array.from({ length: 25 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 24; return [c[0] + (r / 2) * Math.cos(a), c[1] + (r / 2) * Math.sin(a), c[2] + z]; });
  return [{ id: `${id}-d`, kind: 'band', material, channel: 1, tint, path, width: r, twist: 0, g: 70, ...sh(o) }];
}
