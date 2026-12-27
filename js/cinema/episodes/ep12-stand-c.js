/**
 * What holds episode 12's deep dives 5 and 6 up (ep12-d5.js, ep12-d6.js): thin iron rods, legs, a lintel and hoist arms down
 * to the floor of the scene check (y = -1.9) or onto a table already in the scene, on the pattern of ep09-stand-e.js and
 * ep11-stand-h.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. A support carries no
 * grains of its own (grains: false), takes the channel of what it holds and becomes solid with it (its from/to/alpha/delay).
 * Pure; every result is a dive-kit piece with an id of its own, scene-thing-part.
 *   bounds, rod, under, pin, stood, holdUp, floated, phonedPlay, strut, named   from ep11-stand-h.js
 *   legs(id, p, o?)   four rods under a slab's corners (inset by o.inset), from its underside down to o.floorY
 */
import { bounds, rod } from './ep11-stand-h.js';

export { bounds, rod, under, pin, stood, holdUp, floated, phonedPlay, strut, named, FLOOR } from './ep11-stand-h.js';
export function legs(id, p, { inset = 0.3, ...o } = {}) {
  const { lo, hi } = bounds(p);
  return [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, k], n) => rod(`${id}-leg${n}`, [i ? hi[0] - inset : lo[0] + inset, lo[1] + 0.004, k ? hi[2] - inset : lo[2] + inset], p, o));
}
