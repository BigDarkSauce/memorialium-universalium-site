/**
 * What holds episode 13's deep dives 10, 11 and 13 up (ep13-d10.js, ep13-d11.js, ep13-d13.js): thin iron rods and legs down to
 * the floor of the scene check (y = -1.9) or onto a table, step or press already in the scene, on the pattern of ep09-stand-e.js
 * and ep11-stand-h.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. A support carries no
 * grains of its own (grains: false), takes the channel of what it holds and becomes solid with it (its from/to/alpha/delay).
 * Pure; every result is a dive-kit piece with an id of its own, scene-thing-part.
 *   bounds, rod, under, pin, stood, holdUp, strut, floated, phonedPlay, FLOOR   from ep11-stand-h.js
 *   lowRod(id, p, o?)   one rod from the lowest of 120 points of a turned piece (a lifted sheet) straight down
 */
import { sample } from '../dive-kit.js';
import { rod } from './ep11-stand-h.js';

export { bounds, rod, under, pin, stood, holdUp, strut, floated, phonedPlay, FLOOR } from './ep11-stand-h.js';

export function lowRod(id, p, o = {}) {
  let low = null;
  for (let j = 0; j < 120; j += 1) { const q = sample(p, j, 120, 0); if (q && Number.isFinite(q[1]) && (!low || q[1] < low[1])) low = q; }
  return rod(id, [low[0], low[1] + 0.004, low[2]], p, o);
}
