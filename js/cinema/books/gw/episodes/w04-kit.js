/**
 * Film w04 (book gw): the things it draws, on w01's kit (read only). Built as the real thing is (sources in the film's credit):
 * - a roof tile of wet clay laid out to dry on a board: a flat plate with a raised flange along each side, as Roman tiles have;
 * - a dog's print in it: one large pad and four toes, each a pit with a low rim of clay pushed up round it. The AREA of a pit is its part of the
 *   memory; all pits are equally deep, so at one water level the water in a pit is in proportion to that part;
 * - a cut reed with its joints, pressed into one toe: the question; water that wells up in the pits: the answer;
 * - brass rings that mark how large a pit was; two heaps of clay, dug out and washed back, whose volumes are the two forces.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, slab, bar } from './w01-kit.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, slab, bar };
export const M = Object.freeze({ c: 0.85, deep: 0.25, thick: 0.4, w: 4.6, d: 3.2, mid: 0.17, board: 0.08, flange: 0.2, least: 0.004 });
/** Pad and toes on the tile (x, z), z towards the eye. */
export const SPOTS = Object.freeze([[0, 0.8], [-1.28, 0], [-0.46, -0.72], [0.46, -0.72], [1.28, 0]].map(Object.freeze));
export const ASKER = Object.freeze([-1.75, 1.2]);
export const FACE = TOP + M.board + M.thick;
const snap = (v, q = 0.004) => Math.round(v / q) * q;
/** The radius of a pit for its part of the whole: its area is the part. */
export const radiusOf = (part) => snap(M.c * Math.sqrt(Math.max(0, part)));
const WET = [226, 204, 172]; const DONE = [201, 104, 66]; const hex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const clay = (bake, k = 1) => hex(WET.map((v, i) => lerp(v, DONE[i], bake) * k));
export const ASKED = '#d98f2b';

const WALL = [[1, 0], [0.97, -0.3], [0.86, -0.75], [0.66, -0.96], [0, -1]]; // the inside of a pit: radius and height in units of its own
const inner = (y) => { for (let i = 1; i < WALL.length; i += 1) { const [r0, y0] = WALL[i - 1]; const [r1, y1] = WALL[i]; if (y >= y1) return lerp(r0, r1, (y0 - y) / (y0 - y1)); } return 0; };
/** One pit with its pushed-up rim at p = [x, y, z] (y the face of the tile), water filled to `level` of its depth. */
export function pit(id, i, p, r, { k = 1, level = 0, tint = clay(0, 0.5), brim = 0, ...o } = {}) {
  const e = 0.055 * k; const D = M.deep * k; const h = (0.045 + brim) * k; const y = snap(-1 + 0.92 * clamp01(level), 0.02);
  return [
    { id: `${id}-pit${i}`, kind: 'lathe', material: 'earth', channel: 1, tint, pos: p, g: 70, ...(r < 0.12 ? { float: 'a narrow pit hangs by its rim in the hole of the tile' } : {}), ...o,
      profile: [[r + 2 * e, 0.002], [r + e, h], [r + 0.4 * e, h], ...WALL.map(([a, b]) => [a * r, b * D])] },
    ...(level > 0.03 ? [
      // blue under the thin surface, so that the clay's colour does not shine through
      { id: `${id}-depth${i}`, kind: 'lathe', material: 'wax', channel: 1, tint: '#3f9fd6', pos: p, g: 60, ...o, profile: [[r * inner(y) - 0.012 * k, y * D - 0.016 * k], [r * inner(y) - 0.012 * k, y * D - 0.006 * k], [0, y * D - 0.006 * k]] },
      { id: `${id}-water${i}`, kind: 'water', material: 'water', channel: 2, tint: '#58b8ea', pos: [p[0], p[1] + y * D, p[2]], radius: snap(r * inner(y), 0.002), g: 60, ...o }] : []),
  ];
}
const circle = (x, z, r) => range(28).map((i) => { const a = -(i / 28) * 2 * Math.PI; return [x + r * Math.cos(a), -z + r * Math.sin(a)]; });

/**
 * A tile. o: { at: [x, z], k, Y (parts of the five spots), level (0..1), asked (that toe's rim in the reed's colour), bake (0..1), brim,
 *   asker ({ level }: a pit of its own beside the paw), holes ([[x, z, r]...] in place of a paw), w, d }.
 */
export function tile(id, { at = [0, 0], k = 1, Y = [], level = 0, asked = false, bake = 0, brim = 0, asker = null, holes = null, w = M.w, d = M.d, ...o }) {
  const pits = holes ?? [...Y.map((part, i) => (part > M.least ? [...SPOTS[i], radiusOf(part), i] : null)).filter(Boolean), ...(asker ? [[...ASKER, 0.17, 'q']] : [])];
  const y = TOP + M.board + (M.thick * k) / 2; const face = TOP + M.board + M.thick * k; const [cx, cz] = at; const mid = holes ? 0 : M.mid; const W = w * k; const Dp = d * k; const fx = (W / 2 + (M.flange * k) / 2);
  const box = [[-W / 2, -Dp / 2], [W / 2, -Dp / 2], [W / 2, Dp / 2], [-W / 2, Dp / 2]]; const rot = [-Math.PI / 2, 0, 0];
  const flange = [[-0.1, 0], [0.1, 0], [0.09, 0.55], [0.03, 0.6], [-0.08, 0.6]].map(([a, b]) => [a * k, b * k]);
  return [
    { id: `${id}-board`, kind: 'extrude', material: 'wood', channel: 1, tint: '#6d4a2a', pos: [cx, TOP + M.board / 2, cz + mid * k], rot, outline: box.map(([a, b]) => [a * 1.13, b * 1.08]), depth: M.board, bevel: 0.004, g: 60, ...o },
    { id: `${id}-tile`, kind: 'extrude', material: 'stone', channel: 1, tint: clay(bake), pos: [cx, y, cz + mid * k], rot, outline: box, holes: pits.map(([x, z, r]) => circle(x * k, (z - mid) * k, (r + 0.012) * k)), depth: M.thick * k, bevel: 0.004, g: 320, ...o },
    ...[-1, 1].map((s) => ({ id: `${id}-flange${s}`, kind: 'extrude', material: 'stone', channel: 1, tint: clay(bake, 0.92), pos: [cx + s * fx, TOP + M.board, cz + mid * k], outline: s < 0 ? flange : flange.map(([a, b]) => [-a, b]).reverse(), depth: Dp, bevel: 0.004, g: 50, ...o })),
    ...pits.flatMap(([x, z, r, i]) => pit(id, i, [cx + x * k, face, cz + z * k], r * k, { k, level: i === 'q' ? asker.level : level, tint: (asked && i === 4) || i === 'q' ? ASKED : clay(bake, 0.5), brim: i === 'q' ? 0 : brim, ...o })),
  ];
}
/** The place of a spot of a tile, on its face. */
export const spotAt = ({ at = [0, 0], k = 1 }, i) => { const [x, z] = i === 'q' ? ASKER : SPOTS[i]; return [at[0] + x * k, TOP + M.board + M.thick * k, at[1] + z * k]; };
/** A reed over a place: down 1 stands on the floor of the pit, down 0 is held above it. */
export function reed(id, [x, y, z], down, k = 1, o = {}) {
  const r = 0.085 * k; const L = 1.5 * k; const joint = (h) => [[r, h - 0.03 * k], [r * 1.22, h], [r, h + 0.03 * k]];
  // named by its caller as a part of the tile: it is meant to stand inside a pit, which the scene check takes for solid
  return [{ id: `${id}-reed`, kind: 'lathe', material: 'wood', channel: 1, tint: '#e2c56b', pos: [x, y - M.deep * k + 0.012 + 1.15 * k * (1 - down), z], g: 60, ...(down < 0.98 ? { float: 'the reed is in the hand of the one who asks' } : {}), ...o,
    profile: [[0, 0], [r, 0], ...joint(0.45 * k), ...joint(0.95 * k), [r, L], [r * 0.6, L], [r * 0.6, L - 0.1 * k], [0, L - 0.1 * k]] }];
}
/** A brass ring lying round a pit: how large it was. */
export const mark = (id, [x, y, z], r, o = {}) => ({ id: `${id}-mark`, kind: 'ring', material: 'brass', channel: 2, pos: [x, y + 0.035, z], radius: r, thick: 0.028, rot: [Math.PI / 2, 0, 0], g: 70, ...o });
/** A heap of clay whose volume is the amount (one fills the base r0). */
export function heap(id, [x, z], amount, r0, tint, o = {}) {
  const r = snap(r0 * Math.cbrt(Math.max(0, amount))); if (r < 0.03) return [];
  return [{ id: `${id}-heap`, kind: 'lathe', material: 'earth', channel: 1, tint, pos: [x, TOP, z], g: 90, ...o, profile: [[0, 0], [r, 0], [r * 0.93, r * 0.07], [r * 0.6, r * 0.38], [r * 0.25, r * 0.66], [r * 0.08, r * 0.73], [0, r * 0.74]] }];
}
