/**
 * What holds episode 12's deep dives 7 and 8 up (ep12-d7.js, ep12-d8.js): thin iron rods, legs and a press post down to the
 * floor of the scene check (y = -1.9), on the pattern of ep09-stand-f.js, so nothing hangs in the air (tools/scene-check.mjs)
 * and the approved look is kept. A support carries no grains of its own (grains: false), sits on the channel of the piece it
 * holds and becomes solid with it (its from/to/alpha/delay). Pure; every result is a dive-kit piece with an id of its own,
 * scene-thing-part.
 *   box, rod, bar, legs, pin, floated, stood, FLOOR   from ep09-stand-f.js
 *   byId(pieces)                   the scene's pieces by id
 *   behind(id, p, x, o?)           one rod just behind a piece's back face at x, from a little up it down to the floor
 */
import { box, rod } from './ep09-stand-f.js';

export { box, rod, bar, legs, pin, floated, stood, FLOOR } from './ep09-stand-f.js';
export const byId = (ps) => new Map(ps.map((p) => [p.id, p]));
export function behind(id, p, x, { thick = 0.022, up = 0.12, ...o } = {}) {
  const { lo, hi } = box(p);
  return rod(id, [x, lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4), lo[2] - thick - 0.004], p, { thick, ...o });
}
