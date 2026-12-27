/**
 * What holds episode 13's deep dives 14 and 15 up (ep13-d14.js, ep13-d15.js): thin iron rods, wires and legs down to the
 * ground slab already in the scene (its top, y = -1.79) or to the floor of the scene check (y = -1.9), on the pattern of
 * ep09-stand-e.js and ep11-stand-h.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept.
 * A support carries no grains of its own (grains: false), takes the channel of what it holds and becomes solid with it
 * (its from/to/alpha/delay). Pure; every result is a dive-kit piece with an id of its own, scene-thing-part.
 *   bounds, rod, under, pin, stood, holdUp, floated, phonedPlay, FLOOR   from ep09-stand-e.js
 *   strut, named                                                        from ep11-stand-h.js
 *   GROUND                     the top of the scenes' ground slab (pos y -1.85, height 0.12), a hair above it
 *   span(id, x, z, top, bottom, p, o?)   one upright rod between two heights (a rod between two stacked plates)
 */
import { rod } from './ep09-stand-e.js';

export { bounds, rod, under, pin, stood, holdUp, floated, phonedPlay, FLOOR } from './ep09-stand-e.js';
export { strut, named } from './ep11-stand-h.js';
export const GROUND = -1.785;
export const span = (id, x, z, top, bottom, p = {}, o = {}) => rod(id, [x, top, z], p, { floorY: bottom, ...o });
