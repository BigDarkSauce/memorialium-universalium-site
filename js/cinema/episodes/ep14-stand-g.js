/**
 * What holds episode 14's deep dive 10 up (ep14-d10.js): thin iron rods and legs down to the table or stone already in the
 * scene or to the floor of the scene check (y = -1.9), and a thin zero line behind each plotted signal, on the pattern of
 * ep09-stand-e.js and ep13-stand-k.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept.
 * A support carries no grains of its own (grains: false), takes the channel of what it holds and becomes solid with it
 * (its from/to/alpha/delay). Pure; every result is a dive-kit piece with an id of its own, scene-thing-part.
 *   bounds, rod, under, pin, stood, holdUp, phonedPlay, FLOOR   from ep13-stand-k.js
 *   span(id, x, z, top, bottom, p, o?)     one upright rod between two heights (a rod between two stacked plates)
 *   zeroLine(id, x0, x1, y, z, p)          a thin iron line from x0 to x1 at height y, and a post at each end to the floor
 */
import { rod } from './ep13-stand-k.js';

export { bounds, rod, under, pin, stood, holdUp, phonedPlay, FLOOR } from './ep13-stand-k.js';
export const span = (id, x, z, top, bottom, p = {}, o = {}) => rod(id, [x, top, z], p, { floorY: bottom, ...o });
export const zeroLine = (id, x0, x1, y, z, p = {}) => [
  { ...rod(`${id}-line`, [x0, y, z], p), b: [x1, y, z], thick: 0.02 },
  rod(`${id}-postL`, [x0, y - 0.02, z], p), rod(`${id}-postR`, [x1, y - 0.02, z], p),
];
