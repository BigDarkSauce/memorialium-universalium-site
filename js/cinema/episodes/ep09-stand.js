/**
 * What holds episode 9's films up (ep09-film.js, ep09-d3.js, ep09-d4.js): thin iron rods and legs down to the floor of the
 * scene check (y = -1.9), on the pattern of ep07-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the
 * approved look is kept. A support goes on the channel of what it holds and carries no grains of its own; it becomes solid
 * with that piece (from/to/alpha). Pure; every result is a dive-kit piece or body spec with its own id, scene-thing-part.
 *   legs(id, p, o?)       two thin rods under a piece, from its lowest point down (o: spread, dx, z, floorY, thick)
 *   backLegs(id, p, o?)   two thin rods behind an upright piece's back face, from a little up it down
 *   plated(id, pieces, o?) a plate (ep09-parts.js plate) followed by the two rods behind its slab
 *   post(id, top, o?)     one upright rod from top down to the floor (a body spec for ep09-film.js: give it solid and channel)
 *   pinned(id, p, o?)     one thin rod under a piece's middle
 *   rodsAt(id, p, xs, o?) thin rods at the given x, behind an upright piece (back, the default) or under it, down to floorY
 */
import { under, rod, pin, box, FLOOR as FLOOR_Y } from './ep07-stand.js';

export { box, floated, phonedPlay, FLOOR } from './ep07-stand.js';
export const legs = (id, p, o = {}) => under(id, p, { channel: p.channel ?? 1, ...o });
export const backLegs = (id, p, o = {}) => legs(id, p, { back: true, ...o });
export const plated = (id, pieces, o = {}) => [...pieces, ...backLegs(id, pieces[0], o)];
export const post = (id, top, o = {}) => rod(id, top, {}, o);
export const pinned = (id, p, o = {}) => pin(id, p, { channel: p.channel ?? 1, ...o });
export function rodsAt(id, p, xs, { floorY = FLOOR_Y, thick = 0.022, back = true, up = 0.3, channel = null } = {}) {
  const { lo, hi } = box(p); const z = back ? lo[2] - thick - 0.004 : (lo[2] + hi[2]) / 2; const top = back ? lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4) : lo[1] + 0.004;
  return xs.map((x, k) => rod(`${id}-leg${k}`, [x, top, z], p, { floorY, thick, channel: channel ?? p.channel ?? 1 }));
}
