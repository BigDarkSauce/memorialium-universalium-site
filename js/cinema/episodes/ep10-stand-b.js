/**
 * What holds episode 10's deep dives 4 to 6 up (ep10-d4.js, ep10-d5.js, ep10-d6.js): thin iron rods down to the floor of
 * the scene check (y = -1.9), on the pattern of ep07-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the
 * approved look is kept. These films draw their solid things as bodies with a `solid` of their own, so a support copies the
 * channel and solid of the body it holds: it carries no grains, fades nothing a body did not already fade, and comes and
 * goes with it. Pure; every result is a body spec with an id of its own, scene-thing-part.
 *   post(id, top, held, o?)          one upright rod from top straight down to floorY
 *   backLegs(id, slab, held?, o?)    two rods behind an upright slab's back face (pos, size), from a little up it down
 *   bar(id, a, b, held, o?)          a thin rod from a to b (a rail that a row of parts rests on)
 *   floated, phonedPlay              from ep07-stand.js
 */
export { floated, phonedPlay, FLOOR } from './ep07-stand.js';
import { FLOOR as FLOOR_Y } from './ep07-stand.js';

const IRON = { kind: 'bar', material: 'iron', tint: '#4a4440', grains: false };
const like = (held) => ({ channel: held.channel ?? 1, solid: held.solid ?? 1 });

export const bar = (id, a, b, held, { thick = 0.022, ...o } = {}) => ({ id, ...IRON, ...like(held), a: [...a], b: [...b], thick, ...o });
export const post = (id, top, held, { floorY = FLOOR_Y, ...o } = {}) => bar(id, top, [top[0], floorY, top[2]], held, o);
/** Two rods behind an upright, unturned slab, at ±spread of its width (held defaults to the slab itself). */
export function backLegs(id, slab, held = slab, { spread = 0.34, up = 0.3, floorY = FLOOR_Y, thick = 0.022, dx = 0, ...o } = {}) {
  const [x, y, z] = slab.pos; const [w, h, d] = slab.size;
  const zz = z - d / 2 - thick - 0.004; const top = y - h / 2 + Math.min(up, h * 0.4);
  return ['L', 'R'].map((s, i) => post(`${id}-leg${s}`, [x + dx + (i ? 1 : -1) * w * spread, top, zz], held, { floorY, thick, ...o }));
}
