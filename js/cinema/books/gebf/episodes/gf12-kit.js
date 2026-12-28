/**
 * Station gf12 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf09's, gf10's and gf11's kits read-only.
 *   the stop dial: an upright dark board on two legs; a brass disc on an iron axle in front of it, an index arm on the disc
 *     pointing at one of n stops; each stop an iron detent pin at the rim (a spring catch that holds a wheel at a notch, as
 *     rotary switches are indexed); the stop numbers on the board outside the rim, the input digits along its top.
 *   the rooms: stone floor slabs in a row, low stone walls between them with a doorway in each; a brass walker (a turned
 *     pawn) going from room to room; a chalk mark on a floor entered twice.
 *   the tiles: small stone tiles standing on a stone ledge, one letter centred on each.
 *   the plate dispenser: an iron base, four iron guide rods, a platform on a coiled iron spring, stone plates stacked on it;
 *     the spring lets the platform sink as plates are added so the top plate stays at one height (self-levelling
 *     dispensers counter the stack's weight with springs and keep it straight with guide rods).
 *   the staircase: stone landings rising left to right, each a block standing on the floor.
 * Words stand beside the things on plaques, kerbs or boards, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, SLATE, plaque, bench, BENCH_Y, kerb, block } from './gf11-kit.js';
import { boardFrame, board, path } from './gf09-kit.js';
import { pawn } from './gf10-kit.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, SLATE, plaque, bench, BENCH_Y, kerb, block, boardFrame, board, path, pawn };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
const range = (n) => Array.from({ length: n }, (_, i) => i);
export const DARK = '#262a2f';
/** A small head for a drawn arrow: chalk heads are pale stone beads (beads are not made of chalk). */
export const headBead = (material) => (material === 'chalk' ? { material: 'stone', tint: '#e8e2d0' } : { material });

// ---- the stop dial --------------------------------------------------------------------------------------------------------
/** The angle of stop r of n (stop 0 at the top, the rest clockwise). */
export const stopAngle = (r, n) => Math.PI / 2 - (2 * Math.PI * r) / n;
/** A turn between two stops at u (0..1), the short way round. */
export function turnAngle(a, b, n, u) {
  const A = stopAngle(a, n); let d = stopAngle(b, n) - A; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return A + d * ease(u);
}
/**
 * A stop dial: board centred at [x, y, z] (w by H); the disc of radius R at board point (0, dy); arm at angle `arm`.
 * `lit` stops have gold numbers (the accepting stops), `digits` the input along the top with digit `at` in gold.
 */
export function dial(id, x, y, z, n, arm, o = {}) {
  const w = o.w ?? 2.6; const H = o.H ?? 2.5; const R = o.R ?? 0.62; const dy = o.dy ?? -0.25; const B = boardFrame([x, y, z], w, H); const s = sh(o);
  const c = B.at(0, dy, 0); const rim = (a, r) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const tip = rim(arm, R * 0.92); const lit = o.lit ?? [0]; const digits = o.digits ?? ''; const dh = 0.2;
  return { B, c, pieces: [
    ...board(`${id}`, B, s),
    { id: `${id}-axle`, kind: 'bar', material: 'iron', channel: 1, a: [c[0], c[1], B.z + 0.02], b: [c[0], c[1], B.z + 0.1], thick: 0.06, g: 10, ...s },
    { id: `${id}-disc`, kind: 'disc', material: 'brass', channel: 1, pos: [c[0], c[1], B.z + 0.13], radius: R, thick: 0.06, g: 140, float: 'a brass disc on its axle', ...s },
    { id: `${id}-arm`, kind: 'bar', material: 'iron', channel: 2, tint: '#2c2f34', a: [c[0], c[1], B.z + 0.2], b: [tip[0], tip[1], B.z + 0.2], thick: 0.05, g: 80, float: 'an index arm fixed on the disc', ...s },
    { id: `${id}-pins`, kind: 'spheres', material: 'brass', tint: '#4a4f57', channel: 1, points: range(n).map((r) => { const p = rim(stopAngle(r, n), R + 0.09); return [p[0], p[1], B.z + 0.1]; }), radius: 0.055, g: 10 * n, float: 'detent pins set in the board at the rim', ...s },
    ...range(n).map((r) => { const p = rim(stopAngle(r, n), R + 0.34); return txt(`${id}-n${r}`, String(r), [p[0], p[1] - 0.09, B.z + 0.13], { h: 0.2, ink: lit.includes(r) ? 'gold' : 'chalk', ...s }); }),
    ...[...digits].map((d, i) => txt(`${id}-d${i}`, d, [x - ((digits.length - 1) / 2) * 0.24 + i * 0.24, y + H / 2 - 0.3, B.z + 0.12], { h: dh, ink: i === o.at ? 'gold' : 'chalk', ...s })),
  ] };
}
/** A glass lamp on a short iron bracket on the board, lit gold when `on`. */
export function lamp(id, B, u, v, on, o = {}) {
  const p = B.at(u, v, 0.14); const s = sh(o);
  return [
    { id: `${id}-bracket`, kind: 'bar', material: 'iron', channel: 1, a: [p[0], p[1], B.z + 0.02], b: [p[0], p[1], p[2] - 0.08], thick: 0.03, g: 8, ...s },
    { id: `${id}-glass`, kind: 'spheres', material: on ? 'gold' : 'glass', channel: 2, ...(on ? {} : { tint: '#3a3f46' }), points: [p], radius: 0.11, g: 30, float: 'a lamp on its bracket', ...s },
  ];
}
/** A pebble (a stone ball) at p. */
export const pebble = (id, p, o = {}) => ({ id: `${id}-pebble`, kind: 'spheres', material: 'stone', channel: 2, tint: o.tint ?? '#d8d0c2', points: [p], radius: o.r ?? 0.07, g: 20, float: 'a pebble running down the chute', ...sh(o) });
/** A wooden chute from a to b (a trough leaning on the board). */
export const chute = (id, a, b, o = {}) => ({ id: `${id}-chute`, kind: 'bar', material: 'wood', channel: 1, tint: '#7a5634', a, b, thick: 0.07, g: 30, float: 'a chute leaning on the board', ...sh(o) });

// ---- the rooms -------------------------------------------------------------------------------------------------------------
export const ROOM = Object.freeze({ w: 1.2, d: 1.1, wall: 0.06, H: 0.32 });
/** n rooms in a row from x0 (room i centred at roomX(x0, i)), depth z; doorways in the walls between. */
export const roomX = (x0, i) => x0 + ROOM.w / 2 + i * ROOM.w;
export function rooms(id, x0, z, n, o = {}) {
  const { w, d, wall, H } = ROOM; const s = sh(o); const x1 = x0 + n * w; const door = 0.42; const side = (d - wall - door) / 2;
  return [
    { id: `${id}-floor`, kind: 'slab', material: 'stone', channel: 1, tint: '#6b655c', pos: [(x0 + x1) / 2, GROUND + 0.02, z], size: [x1 - x0, 0.04, d], g: 120, ...s },
    { id: `${id}-back`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [(x0 + x1) / 2, GROUND + H / 2, z - d / 2], size: [x1 - x0, H, wall], g: 60, ...s },
    ...range(n + 1).flatMap((i) => { const x = x0 + i * w; const ends = i === 0 || i === n;
      return ends ? [{ id: `${id}-end${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, GROUND + H / 2, z], size: [wall, H, d - wall], g: 30, ...s }]
        : [-1, 1].map((k) => ({ id: `${id}-wall${i}${k < 0 ? 'B' : 'F'}`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, GROUND + H / 2, z + wall / 2 + k * (door / 2 + side / 2)], size: [wall, H, side], g: 20, ...s })); }),
  ];
}
/** A chalk mark on a room's floor: a thin chalk ring with a cross inside (drawn by a hand that saw the room twice). */
export const chalkMark = (id, x, z, o = {}) => [
  { id: `${id}-ring`, kind: 'lathe', material: 'chalk', channel: 2, pos: [x, GROUND + 0.09, z], profile: [[0.36, 0], [0.36, 0.02], [0.3, 0.02], [0.3, 0]], g: 60, ...sh(o) },
  { id: `${id}-cross`, kind: 'tubes', material: 'chalk', channel: 2, straight: true, paths: [[[x - 0.2, GROUND + 0.105, z - 0.2], [x + 0.2, GROUND + 0.105, z + 0.2]], [[x - 0.2, GROUND + 0.105, z + 0.2], [x + 0.2, GROUND + 0.105, z - 0.2]]], thick: 0.026, g: 30, ...sh(o) },
];

// ---- tiles ---------------------------------------------------------------------------------------------------------------------
export const TILE = Object.freeze({ w: 0.3, h: 0.36, gap: 0.06 });
export const tileX = (x0, i) => x0 + i * (TILE.w + TILE.gap);
/** A stone ledge from x0 to x1 at depth z on the floor (top at GROUND + 0.3) on which tiles stand. */
export const ledge = (id, x0, x1, z, o = {}) => ({ id: `${id}-ledge`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [(x0 + x1) / 2, GROUND + 0.15, z], size: [x1 - x0, 0.3, 0.4], g: 60, ...sh(o) });
/** A tile standing on a surface at height y, its letter centred, 0.07 past its face. */
export function tile(id, x, y, z, letter, o = {}) {
  const { w, h } = TILE; const D = 0.06; const s = sh(o);
  return [
    { id: `${id}-tile`, kind: 'slab', material: 'stone', channel: 1, tint: o.tint ?? '#d8d0c2', pos: [x, y + h / 2, z], size: [w, h, D], g: 24, ...s },
    txt(`${id}-l`, letter, [x, y + h / 2, z + D / 2 + 0.07], { h: 0.22, ink: o.ink ?? 'iron', ...s }),
  ];
}

// ---- the plate dispenser ---------------------------------------------------------------------------------------------------
export const DISP = Object.freeze({ R: 0.42, t: 0.09, top: 1.25, base: 0.12 });
/** The platform height for n plates: the top plate's upper face stays at GROUND + DISP.top. */
export const platformY = (n, y0 = GROUND) => y0 + DISP.top - n * DISP.t;
/** A plate dispenser at [x, z] holding plates (an array of tints, bottom first); `lid` puts a glass lid over the top. */
export function dispenser(id, x, z, plates, o = {}) {
  const { R, t, top, base } = DISP; const s = sh(o); const n = plates.length; const G = o.y ?? GROUND; const py = platformY(n, G); const rodR = R + 0.07;
  const coil = range(121).map((k) => { const a = (k / 120) * 2 * Math.PI * 7; const y = lerp(G + base, py - 0.03, k / 120); return [x + 0.3 * Math.cos(a), y, z + 0.3 * Math.sin(a)]; });
  return [
    { id: `${id}-base`, kind: 'lathe', material: 'iron', channel: 1, pos: [x, G, z], profile: [[R + 0.16, 0], [R + 0.16, base], [0, base]], g: 40, ...s },
    { id: `${id}-rods`, kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: [0, 1, 2, 3].map((k) => { const a = Math.PI / 4 + (k * Math.PI) / 2; return [[x + rodR * Math.cos(a), G + base, z + rodR * Math.sin(a)], [x + rodR * Math.cos(a), G + top + 0.18, z + rodR * Math.sin(a)]]; }), thick: 0.025, g: 40, ...s },
    { id: `${id}-spring`, kind: 'tubes', material: 'iron', channel: 1, tint: '#6a6f76', paths: [coil], thick: 0.018, g: 120, ...s },
    { id: `${id}-platform`, kind: 'lathe', material: 'iron', channel: 1, pos: [x, py - 0.03, z], profile: [[R, 0], [R, 0.03], [0, 0.03]], g: 30, float: 'a platform carried by its spring', ...s },
    ...plates.map((tint, i) => ({ id: `${id}-plate${i}`, kind: 'lathe', material: 'stone', channel: 2, tint, pos: [x, py + i * t, z], profile: [[0, 0], [0.6 * R, 0], [R, 0.75 * t], [0.93 * R, 0.8 * t], [0.55 * R, 0.25 * t], [0, 0.25 * t]], g: 70, ...s })),
    ...(o.lid ? [{ id: `${id}-lid`, kind: 'lathe', material: 'glass', channel: 1, pos: [x, G + top + 0.18, z], profile: [[rodR + 0.04, 0], [rodR + 0.04, 0.03], [0, 0.03]], g: 40, ...sh(o.lid) }] : []),
  ];
}
/** The heights of plate i's middle (for labels beside the stack). */
export const plateMidY = (n, i, y0 = GROUND) => platformY(n, y0) + i * DISP.t + DISP.t * 0.4;
