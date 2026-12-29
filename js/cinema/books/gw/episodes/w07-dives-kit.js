/** What the two dives of film w07 stand on: the wall of ./w01-dkit.js without its slate, a plate with a name, falling water and water in a bed. */
import { room, slab, bar, text, clamp01, ease, range, TOP, PALE } from './w03-dkit.js';

export const go = (l, a, b) => clamp01((l - a) / (b - a)); export const soft = (l, a, b) => ease(go(l, a, b));
export const DYE = Object.freeze(['#2f7fe0', '#f0a51e', '#e0486a']); export const PLAIN = '#7cc4ee'; export const DARKWOOD = '#22180f';
export const bare = (q, o) => room(q, o).filter((p) => !/-room-(slate|frame)$/.test(p.id));
/** A dark plate with pale letters. */
export const plate = (id, t, [x, y, z], w, h = 0.3, ink = PALE, o = {}) => [slab(`${id}-plate`, 'wood', DARKWOOD, [x, y, z], [w, h, 0.04], { g: 12, ...o }), text(`${id}-name`, t, [x, y, z + 0.1], 0.23, ink)];
/** Water that falls from a to b (straight down), as thick as it is wide, with beads that run in it. */
export function fall(id, a, b, r, tint, l) {
  const n = Math.max(2, Math.round((a[1] - b[1]) / 0.2)); const at = (u) => a.map((v, d) => v + (b[d] - v) * u);
  return [bar(`${id}-stream`, a, b, r, 'wax', tint, { channel: 3, g: 8, float: 'water falling from a spout' }), { id: `${id}-beads`, kind: 'spheres', material: 'ice', channel: 3, tint: '#f2fbff', points: range(n).map((i) => { const u = (i / n + l * 1.4) % 1; const p = at(u); return [p[0], p[1], p[2] + r * 0.8]; }), radius: Math.max(0.014, r * 0.5), g: 6, float: 'drops in the falling water' }];
}
/** A block of water seen from the side, from height y up by h. */
export const pool = (id, x, y, z, w, h, d, tint) => (h > 0.006 ? [{ id, kind: 'extrude', material: 'wax', channel: 3, tint, pos: [x, y, z], outline: [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], depth: d, bevel: 0, g: 16, float: 'water standing in its trough' }] : []);
export { TOP };
