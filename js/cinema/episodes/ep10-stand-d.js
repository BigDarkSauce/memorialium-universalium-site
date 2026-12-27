/**
 * What holds episode 10's deep dives 11 to 13 up (ep10-d11.js, ep10-d12.js, ep10-d13.js): thin iron rods down to the floor of
 * the scene check (y = -1.9), on the pattern of ep09-stand-e.js, so nothing hangs in the air (tools/scene-check.mjs) and the
 * approved look is kept. A support carries no grains of its own (grains: false), takes the channel of the piece it holds and
 * becomes solid with it (its from/to/alpha/delay). Pure; every result is a dive-kit piece with an id of its own, scene-thing-part.
 *   corners(id, p, o?)   four rods under the corners of an unturned slab (o: inset, floorY, thick)
 *   rod, under, pin, stood, holdUp, bounds, floated, phonedPlay   from ep09-stand-e.js
 */
import { rod, bounds } from './ep09-stand-e.js';

export { rod, under, pin, stood, holdUp, bounds, floated, phonedPlay, FLOOR } from './ep09-stand-e.js';
/** Four thin rods under a slab, `inset` in from each corner, from its underside down to floorY. */
export function corners(id, p, { inset = 0.15, ...o } = {}) {
  const { lo, hi } = bounds(p);
  return [[lo[0] + inset, lo[2] + inset], [hi[0] - inset, lo[2] + inset], [lo[0] + inset, hi[2] - inset], [hi[0] - inset, hi[2] - inset]]
    .map(([x, z], k) => rod(`${id}-leg${k}`, [x, lo[1] + 0.004, z], p, o));
}
