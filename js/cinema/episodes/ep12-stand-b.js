/**
 * What holds episode 12's deep dives 3 and 4 up (ep12-d3.js, ep12-d4.js): thin iron rods and legs down to the floor of the
 * scene check (y = -1.9) or onto a ground already in the scene, on the pattern of ep09-stand-e.js and ep11-stand-h.js, so
 * nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own
 * (grains: false), takes the channel of what it holds and becomes solid with it (its from/to/alpha/delay). Pure; every
 * result is a dive-kit piece with an id of its own, scene-thing-part.
 *   bounds, rod, under, pin, stood, holdUp, floated, phonedPlay, strut, named, FLOOR   from ep11-stand-h.js
 *   ends(id, a, b, p, o?)   two rods, one under each end of a horizontal line from a to b (a cord, a staff), on p's channel
 *   aloft(p, why, on)       p marked as hanging on purpose while on is true (a piece carried through the air), else p
 */
import { rod } from './ep11-stand-h.js';

export { bounds, rod, under, pin, stood, holdUp, floated, phonedPlay, strut, named, FLOOR } from './ep11-stand-h.js';
export const ends = (id, a, b, p = {}, o = {}) => [rod(`${id}-postL`, a, p, o), rod(`${id}-postR`, b, p, o)];
export const aloft = (p, why, on) => (on ? { ...p, float: why } : p);
