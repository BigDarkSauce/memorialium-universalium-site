/**
 * What holds episode 12's deep dives 9 and 10 up (ep12-d9.js, ep12-d10.js): thin iron rods and legs down to the floor of the
 * scene check (y = -1.9), on the pattern of ep07-stand.js and ep10-stand-f.js, so nothing hangs in the air
 * (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own, takes the channel of the
 * piece it holds (a solid body fades its channel's grains) and becomes solid with it (its from/to/alpha/delay). Pure; every
 * result is a dive-kit piece with an id of its own, scene-thing-part.
 *   drop(id, top, p, o?)     one upright rod from top straight down to the floor, on p's channel and timing
 *   legs, strut, stood, floated, phonedPlay, FLOOR   from ep10-stand-f.js
 */
import { strut, FLOOR } from './ep10-stand-f.js';

export { legs, strut, stood, floated, phonedPlay, FLOOR } from './ep10-stand-f.js';
export const drop = (id, top, p, o = {}) => strut(id, top, [top[0], FLOOR, top[2]], p, o);
