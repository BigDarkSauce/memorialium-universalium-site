/**
 * What holds episode 14's deep dive 9 up (ep14-d9.js): thin iron rods, legs and a cross-arm down to the floor of the scene
 * check (y = -1.9) or to the piece below, on the pattern of ep09-stand-e.js and ep13-stand-k.js, so nothing hangs in the air
 * (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own (grains: false), takes the
 * channel of what it holds and becomes solid with it (its from/to/alpha/delay). Pure; every result is a dive-kit piece with an
 * id of its own, scene-thing-part.
 *   bounds, rod, under, stood, holdUp, floated, phonedPlay, FLOOR   from ep09-stand-e.js
 *   strut                                                           from ep11-stand-h.js
 *   span(id, x, z, top, bottom, p, o?)   one upright rod between two heights (a rod between two stacked plates)
 *   wallLegs(id, p, a, o?)               two legs under a wall slab turned to face the ring at angle a, along its own width
 */
import { rod } from './ep09-stand-e.js';

export { bounds, rod, under, stood, holdUp, floated, phonedPlay, FLOOR } from './ep09-stand-e.js';
export { strut } from './ep11-stand-h.js';
export const span = (id, x, z, top, bottom, p = {}, o = {}) => rod(id, [x, top, z], p, { floorY: bottom, ...o });
export function wallLegs(id, p, a, { inset = Math.min(0.32, p.size[0] * 0.3), ...o } = {}) {
  const d = [-Math.sin(a), 0, Math.cos(a)]; const y = p.pos[1] - p.size[1] / 2;
  return [-1, 1].map((s, k) => rod(`${id}-leg${k}`, [p.pos[0] + s * inset * d[0], y, p.pos[2] + s * inset * d[2]], p, o));
}
