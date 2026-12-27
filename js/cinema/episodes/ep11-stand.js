/**
 * What holds episode 11's films up (ep11-film.js, ep11-d3.js): thin iron rods down to the floor of the scene check
 * (y = -1.9), on the pattern of ep07-stand.js and ep09-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the
 * approved look is kept. A support goes on the channel of what it holds and carries no grains of its own; it becomes solid
 * with that piece. Pure; every result is a body spec (or dive-kit piece) with its own id, scene-thing-part.
 *   post(id, top, solid, o?)     one upright iron rod from top straight down to floorY, solid as given (o: channel, floorY, thick)
 *   posts(id, xs, top, solid, o?) one post at each x, all from the same top (y) at z (o.z, default 0)
 *   legs, backLegs, pinned, rodsAt, plated, box, floated, phonedPlay, FLOOR   from ep09-stand.js
 */
import { rod } from './ep07-stand.js';

export { legs, backLegs, pinned, rodsAt, plated, box, floated, phonedPlay, FLOOR } from './ep09-stand.js';
export const post = (id, top, solid, { channel = 2, ...o } = {}) => ({ ...rod(id, top, {}, o), channel, solid });
export const posts = (id, xs, y, solid, { z = 0, ...o } = {}) => xs.map((x, k) => post(`${id}${k}`, [x, y, z], solid, o));
/** For the dive kit's pieces (ep11-d3.js): rods on the channel and timing of the piece they hold (ep09-stand-e.js). */
export { rod as pieceRod, under as pieceUnder, pin as piecePin, bounds, stood } from './ep09-stand-e.js';
