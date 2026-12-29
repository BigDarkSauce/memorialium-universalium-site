/** What the two dives of film w09 build with: jars with a mark, floats whose counterweights press a valve, falling water as wide as it is much. */
import { slab, bar, lathe, ring, rails, range, TOP } from './w03-dkit.js';
import { fall } from './w07-dives-kit.js';

export const GLASS = '#d5e4ea'; export const BRASS = '#caa74e'; export const IRON = '#30343a'; export const BLUE = '#3f9be0'; export const AMBER = '#f0a51e'; export const RED = '#e2432f'; export const CORK = '#d9a066'; export const PALEBLUE = '#8fd0f5';
const WIDE = 0.055;
/** Legs stand on the gutter's bed; arms end at the wall. */
export const FOOT = TOP + 0.085; export const WALLZ = -0.735;
/** Falling water of flow q (its cross-section is in proportion to q); none if there is none. */
export const pour = (id, a, b, q, tint, l, wide = WIDE) => (q > 0.02 && a[1] - b[1] > 0.05 ? fall(id, a, b, wide * Math.sqrt(q), tint, l) : []);
/** A glass jar on a brass ring: base y, radius r, height h, water up to `level`; a red ring stands at `mark`. */
export function jar(id, [x, y, z], r, h, level, mark, tint = BLUE) {
  return [lathe(`${id}-glass`, [x, y, z], [[0, 0], [r, 0], [r, h], [r - 0.02, h], [r - 0.02, 0.02], [0, 0.02]], 'glass', GLASS, { alpha: 0.26, g: 24 }), ring(`${id}-lip`, [x, y + h, z], r - 0.01, 0.012, 'glass', '#dfeef2', { float: 'the lip of the jar' }),
    ...(level > 0.006 ? [lathe(`${id}-water`, [x, y + 0.022, z], [[0, 0], [r - 0.04, 0], [r - 0.04, level], [0, level]], 'wax', tint, { channel: 3, g: 18 })] : []),
    lathe(`${id}-foot`, [x, y - 0.05, z], [[0, 0], [r + 0.03, 0], [r + 0.03, 0.05], [0, 0.05]], 'brass', BRASS, { g: 14 }), ...(mark === null ? [] : [ring(`${id}-mark`, [x, y + 0.022 + mark, z], r + 0.012, 0.016, 'wax', RED, { float: 'a band round the jar' })])];
}
export const legs = (id, x, y, z, r) => rails(`${id}-legs`, [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => [[x + a * r * 0.7, FOOT, z + b * r * 0.4], [x + a * r * 0.7, y - 0.05, z + b * r * 0.4]]), 0.022, 'iron', IRON);
/**
 * A cork float whose cord runs over a stepped pulley to a weight: the float rises, the weight sinks a quarter as far. At the mark the weight meets the plate of a
 * valve; from there on it pushes the plate down. Returns the pieces and how far the plate is down.
 */
export const RATIO = 0.25;
export function linkage(id, [x, y0, z], level, mark, [wx, plate, wz], high = TOP + 2.07) {
  const up = y0 + 0.022 + level; const low = plate + RATIO * (mark - level); const down = Math.max(0, plate - low); const wh = 0.15;
  return { down, pieces: [
    lathe(id.replace(/line$/, 'brake-float'), [x, up - 0.055, z], [[0, 0], [0.042, 0.011], [0.074, 0.042], [0.085, 0.085], [0.074, 0.128], [0.042, 0.159], [0, 0.17]], 'wood', CORK, { g: 12, float: 'a cork float on the water' }),
    rails(`${id}-cord`, [[[x, up + 0.135, z], [x, high, z]], [[x, high + 0.03, z], [wx, high + 0.03, wz]], [[wx, high, wz], [wx, low + wh, wz]]], 0.009, 'chalk', '#efe6d0', { float: 'a cord over two pulleys' }),
    rails(`${id}-arms`, [[[x, high, WALLZ], [x, high, z + 0.05]], [[wx, high, WALLZ], [wx, high, wz + 0.05]]], 0.022, 'iron', IRON), ring(`${id}-pulley0`, [x, high, z + 0.04], 0.07, 0.016, 'brass', BRASS, { rot: [0, 0, 0], float: 'a pulley on its arm' }), ring(`${id}-pulley1`, [wx, high, wz + 0.04], 0.045, 0.014, 'brass', BRASS, { rot: [0, 0, 0], float: 'a pulley on its arm' }),
    lathe(`${id}-weight`, [wx, low, wz], [[0, 0], [0.07, 0], [0.07, wh], [0, wh]], 'iron', '#59616b', { g: 12, float: 'a weight on its cord' })] };
}
export const gutter = (id, w = 5.3) => [slab(`${id}-bed`, 'stone', '#7b8286', [0, TOP + 0.03, 0], [w, 0.06, 0.6], { g: 40 }), slab(`${id}-lip`, 'stone', '#99a1a5', [0, TOP + 0.09, 0.28], [w, 0.1, 0.05], { g: 30 })];
export { bar, range, TOP };
