/**
 * Station gf24 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a body
 * spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the floor through
 * parts that touch (tools/scene-check.mjs). Reuses gf23's kit (and through it the slate, plaques, the floor), read-only.
 *   the lantern frame: two iron posts on the floor carrying iron rails; on each rail nine lanterns hang from brass hooks, each a brass
 *     cap over a glass globe (a candle lantern's metal frame and glass panes, reduced to cap and globe); a lit globe glows amber and
 *     holds a flame of fire grains, a dark one is smoked grey. Row 0 is tonight, the rails below are the nights after.
 *   the tapestry: an upright dark stone board framed in wood on two legs; each night is a row of pebbles set in it, gold where the
 *     lantern was lit (the pebbles of Pascal's triangle mod two).
 *   the garden bed: a raised bed of four wooden planks filled with soil, strung into square cells with thread (square-foot gardening);
 *     a live cell is a sprout (a leaf); a brass ring marks one square the camera watches.
 *   the dunes: a strip of sand behind the bed with two crescent dunes (a small one and a large one) that creep along it.
 * Words stand beside the things on plaques, the slate or the board's margin, never on another object.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, range, SLATE, sh } from './gf23-kit.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, range, SLATE, sh };
export const AMBER = '#f2c75c'; export const SMOKE = '#4a4f57'; export const IRON = '#5a5f68'; export const SPROUT = '#5f9a3c'; export const SANDY = '#d8b878';

// ---- the lantern frame ----------------------------------------------------------------------------------------------------------
export const LF = Object.freeze({ x0: -4.3, dx: 0.45, n: 9, ys: Object.freeze([0.35, -0.25, -0.85]), z: -0.3, post: Object.freeze([-4.65, -0.35]), drop: 0.22, r: 0.13 });
export const lanternX = (i) => LF.x0 + i * LF.dx;
export const globeAt = (i, row) => [lanternX(i), LF.ys[row] - LF.drop, LF.z];
/** The frame: two iron posts and the rails in use (rails 0 .. rows − 1). */
export function lanternFrame(id, rows, o = {}) {
  const s = sh(o); const top = LF.ys[0] + 1.25;
  return [
    ...LF.post.map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'iron', channel: 1, tint: IRON, a: [x, GROUND, LF.z], b: [x, top, LF.z], thick: 0.05, g: 30, ...s })),
    { id: `${id}-top`, kind: 'bar', material: 'iron', channel: 1, tint: IRON, a: [LF.post[0], top - 0.05, LF.z], b: [LF.post[1], top - 0.05, LF.z], thick: 0.04, g: 30, ...s },
    ...range(rows).map((r) => ({ id: `${id}-rail${r}`, kind: 'bar', material: 'iron', channel: 1, tint: IRON, a: [LF.post[0], LF.ys[r], LF.z], b: [LF.post[1], LF.ys[r], LF.z], thick: 0.035, g: 30, ...s })),
  ];
}
/** One rail's nine lanterns: hooks, caps, lit and dark globes, and the flames of the lit ones (fire grains). */
export function lanterns(id, row, cells, o = {}) {
  const s = sh(o); const y = LF.ys[row]; const lit = []; const dark = [];
  cells.forEach((c, i) => (c ? lit : dark).push(globeAt(i, row)));
  return [
    { id: `${id}-hooks`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: range(LF.n).map((i) => [[lanternX(i), y - 0.045, LF.z], [lanternX(i), y - LF.drop + LF.r + 0.03, LF.z]]), thick: 0.012, g: 40, ...s },
    { id: `${id}-caps`, kind: 'spheres', material: 'brass', channel: 1, points: range(LF.n).map((i) => [lanternX(i), y - LF.drop + LF.r + 0.01, LF.z]), radius: 0.05, g: 60, float: 'caps hung on their hooks', ...s },
    ...(lit.length ? [{ id: `${id}-lit`, kind: 'spheres', material: 'glass', channel: 2, tint: AMBER, points: lit, radius: LF.r, g: 50 * lit.length, float: 'globes hung under their caps', ...s }] : []),
    ...(dark.length ? [{ id: `${id}-dark`, kind: 'spheres', material: 'glass', channel: 2, tint: SMOKE, points: dark, radius: LF.r, g: 30 * dark.length, float: 'globes hung under their caps', ...s }] : []),
    ...(lit.length ? [{ id: `${id}-flame`, kind: 'cloud', material: 'fire', body: false, g: 60 * lit.length, k: 1.4, points: (j) => { const c = lit[j % lit.length]; const u = ((j * 0.618034) % 1); const a = j * 2.4; return [c[0] + 0.035 * Math.cos(a) * (1 - u), c[1] - 0.06 + 0.13 * u, c[2] + 0.035 * Math.sin(a) * (1 - u)]; }, ...s }] : []),
  ];
}
/** A brass bracket round lanterns i − 1 .. i + 1 of a rail (the window the rule reads), and a rod down to lantern i of the next rail. */
export function bracket(id, i, row, o = {}) {
  const s = sh(o); const y = LF.ys[row]; const x0 = lanternX(i - 1) - 0.2; const x1 = lanternX(i + 1) + 0.2; const z = LF.z + 0.2;
  const y0 = y - LF.drop - LF.r - 0.05; const y1 = y - 0.05;
  return [
    { id: `${id}-frame`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [[[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]]], thick: 0.018, g: 60, float: 'a bracket held before the rail', ...s },
    ...(row + 1 < LF.ys.length ? [{ id: `${id}-rod`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [[[lanternX(i), y0, z], [lanternX(i), LF.ys[row + 1] - LF.drop + LF.r + 0.06, z]]], thick: 0.014, g: 30, float: 'a pointer from the window to the lantern it lights', ...s }] : []),
  ];
}

// ---- the tapestry board -----------------------------------------------------------------------------------------------------------
export const TAP = Object.freeze({ x: -2.45, y: -0.35, z: -0.5, p: 0.12, w: 4.5, h: 2.3, mid: 17 });
/** Where a plaque raised over the board stands: its centre height. */
export const SIGN_Y = TAP.y + TAP.h / 2 + 0.55;
const TAP_FACE = TAP.z + 0.03 + 0.05;
export const pebbleAt = (t, i, p = TAP.p, x = TAP.x, y = TAP.y + 8 * TAP.p, mid = TAP.mid) => [x + (i - mid) * p, y - t * p, TAP_FACE + 0.04];
export function tapestry(id, o = {}) {
  const s = sh(o); const { x, y, z, w, h } = TAP;
  return [
    { id: `${id}-face`, kind: 'slab', material: 'stone', channel: 1, tint: '#23262b', pos: [x, y, z], size: [w, h, 0.06], g: 160, k: 0.45, float: 'a board held in its frame on legs', ...s },
    { id: `${id}-frame`, kind: 'tubes', material: 'wood', channel: 1, straight: true, paths: [[[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], [x - w / 2, y - h / 2, z]]], thick: 0.05, g: 60, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w * 0.38, y - h / 2, z - 0.05], b: [x + k * w * 0.42, GROUND, z - 0.3], thick: 0.045, g: 16, ...s })),
  ];
}
/** The pebbles of rows 0 .. upTo (inclusive): one gold stone pebble per live cell. `at` maps (t, i) to a point. */
export function pebbles(id, rows, upTo, o = {}) {
  const at = o.at ?? pebbleAt; const pts = [];
  rows.forEach((r, t) => { if (t <= upTo) r.forEach((c, i) => { if (c) pts.push(at(t, i)); }); });
  return pts.length ? [{ id: `${id}-pebbles`, kind: 'spheres', material: 'stone', channel: 2, tint: o.tint ?? '#e0c070', points: pts, radius: o.r ?? 0.052, g: Math.max(60, 4 * pts.length), float: 'pebbles set in the board', ...sh(o) }] : [];
}
/** A brass frame round a rectangle on the board's face (a column, a row, a cell's place). */
export const boardFrame = (id, x0, y0, x1, y1, o = {}) => ({ id: `${id}-mark`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [[[x0, y0, TAP_FACE + 0.06], [x1, y0, TAP_FACE + 0.06], [x1, y1, TAP_FACE + 0.06], [x0, y1, TAP_FACE + 0.06], [x0, y0, TAP_FACE + 0.06]]], thick: 0.016, g: 50, float: 'a frame laid on the board', ...sh(o) });

/**
 * A plaque raised on two iron posts that stand behind the thing it explains, so it reads above the thing, clear of the caption.
 * o: { y (centre), z, h, inks }.
 */
export function raised(id, x, words, o = {}) {
  const parts = plaque(id, x, words, { ...o, float: 'a plaque fixed to the top of its post' }); const p = parts[0]; const half = p.size[0] / 2 - 0.15;
  return [...parts, ...[-1, 1].map((k) => ({ id: `${id}-post${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [x + k * half, GROUND, p.pos[2] - 0.06], b: [x + k * half, p.pos[1] - p.size[1] / 2 + 0.02, p.pos[2] - 0.06], thick: 0.03, g: 14 }))];
}

// ---- the garden bed ------------------------------------------------------------------------------------------------------------
export const BED = Object.freeze({ x: -2.4, z: 0.1, cols: 16, rows: 11, p: 0.28, top: GROUND + 0.14 });
const BW = BED.cols * BED.p; const BD = BED.rows * BED.p;
export const BED_BOX = Object.freeze({ x0: BED.x - BW / 2, x1: BED.x + BW / 2, z0: BED.z - BD / 2, z1: BED.z + BD / 2 });
/** The centre of square (cx, cy) on the soil (cy runs towards the viewer, as y runs down a page). */
export const squareAt = (cx, cy, h = 0) => [BED_BOX.x0 + (cx + 0.5) * BED.p, BED.top + h, BED_BOX.z0 + (cy + 0.5) * BED.p];
export function bed(id, o = {}) {
  const s = sh(o); const { x0, x1, z0, z1 } = BED_BOX; const H = 0.2; const T = 0.06;
  const sy = BED.top + 0.065; // above the soil's drawn top (a slab is drawn 0.05 larger), resting on the planks' rims
  const lines = [...range(BED.cols - 1).map((k) => [[x0 + (k + 1) * BED.p, sy, z0], [x0 + (k + 1) * BED.p, sy, z1]]), ...range(BED.rows - 1).map((k) => [[x0, sy, z0 + (k + 1) * BED.p], [x1, sy, z0 + (k + 1) * BED.p]])];
  return [
    { id: `${id}-soil`, kind: 'slab', material: 'earth', channel: 1, tint: '#4a3626', pos: [BED.x, (GROUND + BED.top) / 2, BED.z], size: [BW, BED.top - GROUND, BD], g: 220, k: 0.5, ...s },
    { id: `${id}-plankN`, kind: 'slab', material: 'wood', channel: 1, pos: [BED.x, GROUND + H / 2, z0 - T / 2], size: [BW + 2 * T, H, T], g: 30, ...s },
    { id: `${id}-plankS`, kind: 'slab', material: 'wood', channel: 1, pos: [BED.x, GROUND + H / 2, z1 + T / 2], size: [BW + 2 * T, H, T], g: 30, ...s },
    { id: `${id}-plankW`, kind: 'slab', material: 'wood', channel: 1, pos: [x0 - T / 2, GROUND + H / 2, BED.z], size: [T, H, BD], g: 30, ...s },
    { id: `${id}-plankE`, kind: 'slab', material: 'wood', channel: 1, pos: [x1 + T / 2, GROUND + H / 2, BED.z], size: [T, H, BD], g: 30, ...s },
    { id: `${id}-strings`, kind: 'tubes', material: 'thread', channel: 1, tint: '#d9ccaa', straight: true, paths: lines, thick: 0.012, g: 80, float: 'strings stretched over the soil', ...s },
  ];
}
/** Sprouts on the live cells (cells in Life coordinates, shifted by [dx, dy]); cells off the bed are refused, never drawn. */
export function sprouts(id, cells, dx = 0, dy = 0, o = {}) {
  const pts = cells.map(([x, y]) => [x + dx, y + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < BED.cols && y < BED.rows).map(([x, y]) => squareAt(x, y, 0.03));
  return pts.length ? [sproutBody(`${id}-sprouts`, pts, o)] : [];
}
/** Sprouts standing at the given soil points: a stem and two leaf blades each (leaf, drawn along paths). */
export function sproutBody(id, pts, o = {}) {
  const k = o.size ?? 1.5;
  const paths = pts.flatMap(([x, y, z]) => [
    [[x, y, z], [x + 0.01 * k, y + 0.1 * k, z], [x, y + 0.2 * k, z]],
    [[x, y + 0.08 * k, z], [x + 0.06 * k, y + 0.15 * k, z + 0.02 * k], [x + 0.11 * k, y + 0.17 * k, z + 0.03 * k]],
    [[x, y + 0.11 * k, z], [x - 0.06 * k, y + 0.18 * k, z - 0.02 * k], [x - 0.1 * k, y + 0.21 * k, z - 0.03 * k]],
  ]);
  return { id, kind: 'tubes', material: 'leaf', channel: 2, tint: o.tint ?? SPROUT, paths, thick: 0.03 * k, g: Math.max(60, 16 * pts.length), float: 'sprouts rooted in the soil', ...sh(o) };
}
/** Whether every cell lies on the bed (a picture that refuses a cell would show fewer than it counts). */
export const onBed = (cells, dx = 0, dy = 0) => cells.every(([x, y]) => x + dx >= 0 && y + dy >= 0 && x + dx < BED.cols && y + dy < BED.rows);
/** A brass ring lying round one square (the one the camera watches). */
export const squareRing = (id, cx, cy, o = {}) => ({ id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 3, pos: squareAt(cx, cy, 0.02), radius: BED.p * 0.42, thick: 0.03, rot: [Math.PI / 2, 0, 0], g: 80, ...sh(o) });
/** A rope laid on the soil round squares x0..x1, y0..y1 (a bounded box). */
export function ropeBox(id, x0, y0, x1, y1, o = {}) {
  const a = squareAt(x0, y0, 0.02); const b = squareAt(x1, y1, 0.02); const h = BED.p / 2 - 0.01;
  const p = [[a[0] - h, a[1], a[2] - h], [b[0] + h, a[1], a[2] - h], [b[0] + h, a[1], b[2] + h], [a[0] - h, a[1], b[2] + h], [a[0] - h, a[1], a[2] - h]];
  return { id: `${id}-rope`, kind: 'tubes', material: 'thread', channel: 3, tint: '#b8402a', straight: true, paths: [p], thick: 0.035, g: 60, float: 'a rope laid on the soil', ...sh(o) };
}

// ---- the dunes --------------------------------------------------------------------------------------------------------------------
export const DUNE = Object.freeze({ z0: -1.86, z1: -4.05, x0: -4.95, x1: -2.3, lanes: Object.freeze([-2.3, -3.35]) });
/** The sand strip behind the bed (earth tinted as sand: the dunes stand on it). */
export const sandStrip = (id, o = {}) => ({ id: `${id}-strip`, kind: 'slab', material: 'earth', channel: 1, tint: '#c9b083', pos: [(DUNE.x0 + DUNE.x1) / 2, GROUND + 0.02, (DUNE.z0 + DUNE.z1) / 2], size: [DUNE.x1 - DUNE.x0, 0.04, DUNE.z0 - DUNE.z1], g: 120, ...sh(o) });
/** A dune: a low mound of sand-coloured earth, `L` across and `H` high, its top at x (a turned profile: a heap, not a barchan's horns). */
export function dune(id, x, lane, L, H, o = {}) {
  const r = L / 2; const prof = [[0, 0], [r, 0], [r * 0.7, H * 0.35], [r * 0.4, H * 0.8], [r * 0.15, H * 0.97], [0, H]];
  return { id: `${id}-dune`, kind: 'lathe', material: 'earth', channel: 2, tint: SANDY, pos: [x, GROUND + 0.04, DUNE.lanes[lane]], profile: prof, g: 120, ...sh(o) };
}
/** Loose sand on the strip (grains only): granular stuff stays grains. */
export const looseSand = (id, x0, x1, o = {}) => ({ id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g: 500, k: 0.9, points: (j) => { const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; return [x0 + (x1 - x0) * u, GROUND + 0.05 + 0.02 * v, DUNE.z1 + 0.05 + (DUNE.z0 - DUNE.z1 - 0.1) * v]; }, ...sh(o) });
