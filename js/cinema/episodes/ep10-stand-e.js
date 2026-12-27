/**
 * What holds episode 10's deep dives 14 to 16 up (ep10-d14.js, ep10-d15.js, ep10-d16.js): thin iron rods, legs and stems
 * down to the floor of the scene check (y = -1.9) or onto the piece below, on the pattern of ep09-stand-f.js, so nothing
 * hangs in the air (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own (grains:
 * false), sits on the channel of the piece it holds and becomes solid with it (its from/to/alpha/delay). Pure; every result
 * is a dive-kit piece with an id of its own, scene-thing-part.
 *   box, rod, bar, legs, pin, floated, stood   from ep09-stand-f.js
 *   phonedPlay                                 from ep07-stand.js (a phone frame per caption on the film's own camera path)
 *   corners(id, p, o?)       four thin legs under a slab's corners (a chair seat), inset from its edges, down to floorY
 *   stems(id, paths, held, o?) thin rods from the two lowest ends of a web's radii straight down to floorY (z behind by dz)
 */
import { rod, box } from './ep09-stand-f.js';

export { box, rod, bar, legs, pin, floated, stood, FLOOR } from './ep09-stand-f.js';
export { phonedPlay } from './ep07-stand.js';

export function corners(id, p, { inset = 0.05, floorY, thick = 0.016 } = {}) {
  const { lo, hi } = box(p); const xs = [lo[0] + inset, hi[0] - inset]; const zs = [lo[2] + inset, hi[2] - inset];
  return xs.flatMap((x, i) => zs.map((z, k) => rod(`${id}-leg${i}${k}`, [x, lo[1] + 0.004, z], p, { floorY, thick })));
}
export function stems(id, paths, held, { floorY, thick = 0.016, dz = 0 } = {}) {
  const ends = paths.map((q) => q.at(-1)).sort((a, b) => a[1] - b[1]).slice(0, 2);
  return ends.map((e, k) => rod(`${id}-stem${k}`, [e[0], e[1], e[2] + dz], held, { floorY, thick }));
}
