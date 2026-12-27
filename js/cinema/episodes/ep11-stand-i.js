/**
 * What holds episode 11's deep dives 6 and 7 up (ep11-d6.js, ep11-d7.js): thin iron rods down to the floor of the scene check
 * (y = -1.9) or onto the piece below, on the pattern of ep09-stand-e.js, so nothing hangs in the air (tools/scene-check.mjs) and
 * the approved look is kept. A rod carries no grains of its own, takes the channel of the piece it holds and becomes solid with
 * it (its from/to/alpha/delay). Pure; every result is a dive-kit piece with an id of its own, scene-thing-part.
 *   rodsAt(id, p, xs, o?)    upright rods at the given x: behind an upright piece's back face (back, the default) or under it
 *   legsAt(id, p, xzs, o?)   upright rods under a piece at the given [x, z], from its lowest point down
 *   stood, holdUp, bounds, rod, floated, phonedPlay   from ep09-stand-e.js
 */
import { bounds, rod, FLOOR } from './ep09-stand-e.js';

export { stood, holdUp, bounds, rod, floated, phonedPlay, FLOOR } from './ep09-stand-e.js';

export function rodsAt(id, p, xs, { floorY = FLOOR, thick = 0.022, back = true, up = 0.3, z = null } = {}) {
  const { lo, hi } = bounds(p); const zz = z ?? (back ? lo[2] - thick - 0.004 : (lo[2] + hi[2]) / 2);
  const top = back ? lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4) : lo[1] + 0.004;
  return xs.map((x, k) => rod(`${id}-leg${k}`, [x, top, zz], p, { floorY, thick }));
}
export function legsAt(id, p, xzs, { floorY = FLOOR, thick = 0.022 } = {}) {
  const { lo } = bounds(p);
  return xzs.map(([x, z], k) => rod(`${id}-leg${k}`, [x, lo[1] + 0.004, z], p, { floorY, thick }));
}
