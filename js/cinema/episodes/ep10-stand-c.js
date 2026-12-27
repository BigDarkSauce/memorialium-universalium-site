/**
 * What holds episode 10's deep dives 7 to 10 up (ep10-d7.js to ep10-d10.js): thin iron rods, legs and pegs down to the floor
 * of the scene check (y = -1.9), on the pattern of ep07-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the
 * approved look is kept. These films draw bodies frame by frame (js/cinema/film.js bodiesAt), so every helper returns body
 * specs from known geometry, cheap enough to run per frame. A support takes the channel and solidity of what it holds (a solid
 * body fades its channel's grains) and has an id of its own, scene-thing-part.
 *   rodDown(id, top, { channel, solid }, o?)    one upright rod from top straight down to the floor (o: floorY, thick)
 *   peg(id, a, b, { channel, solid }, o?)        one thin rod from a to b (a pin into a board, a clip, an arm)
 *   backRods(id, slab, o?)                       two rods behind an upright slab's back face, from a little up it down
 *   legsUnder(id, slab, o?)                      two rods under a slab, from its lowest face down
 *   floated(body, why), phonedPlay               from ep07-stand.js
 */
export { floated, phonedPlay } from './ep07-stand.js';

export const FLOOR = -1.9;
const IRON = Object.freeze({ kind: 'bar', material: 'iron', tint: '#4a4440' });
const THIN = 0.022;

export const peg = (id, a, b, { channel, solid }, { thick = THIN } = {}) => ({ id, ...IRON, channel, solid, a, b, thick });
export const rodDown = (id, top, held, { floorY = FLOOR, thick = THIN } = {}) => peg(id, top, [top[0], floorY, top[2]], held, { thick });

const lohi = (s) => ({ lo: s.pos.map((x, d) => x - s.size[d] / 2), hi: s.pos.map((x, d) => x + s.size[d] / 2) });
export function backRods(id, s, { spread = 0.34, up = 0.3, floorY = FLOOR, thick = THIN, dx = 0 } = {}) {
  const { lo, hi } = lohi(s); const w = hi[0] - lo[0]; const z = lo[2] - thick - 0.004; const top = lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4);
  return ['L', 'R'].map((k, i) => rodDown(`${id}-leg${k}`, [s.pos[0] + dx + (i ? 1 : -1) * w * spread, top, z], s, { floorY, thick }));
}
export function legsUnder(id, s, { spread = 0.34, floorY = FLOOR, thick = THIN, z = null } = {}) {
  const { lo, hi } = lohi(s); const w = hi[0] - lo[0];
  return ['L', 'R'].map((k, i) => rodDown(`${id}-leg${k}`, [s.pos[0] + (i ? 1 : -1) * w * spread, lo[1] + 0.004, z ?? s.pos[2]], s, { floorY, thick }));
}
