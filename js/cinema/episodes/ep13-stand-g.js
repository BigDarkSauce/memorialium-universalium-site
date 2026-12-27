/**
 * What holds episode 13's deep dives 3 and 4 up (ep13-d3.js, ep13-d4.js): thin iron rods, rails, stems and hangers down to
 * the floor of the scene check (y = -1.9) or onto a part already in the set, on the pattern of ep09-stand-e.js and
 * ep11-stand-h.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. The sets are those of
 * ep13-kit.js, where every prop is grains and a body: a support here samples no grains (n: 0), so each shot's formation of
 * grains is exactly what it was; it takes the channel of the prop it holds (a solid body fades its channel's grains) and its
 * timing (win, solidAt), so it becomes solid with it. Pure; every result is a kit prop with an id of its own, scene-thing-part.
 *   iron(id, a, b, p?, o?)     one thin iron bar from a to b, on p's channel and timing (o: thick, live, ...)
 *   down(id, top, p?, o?)      one upright rod from top straight down to floorY
 *   legs(id, p, o?)            two rods under an unturned slab at ±spread of its width (back: behind its back face instead)
 *   floated(p, why)            a prop that hangs on purpose, saying why
 *   phonedPlay, FLOOR          from ep11-stand.js
 */
export { phonedPlay, FLOOR } from './ep11-stand.js';
import { FLOOR } from './ep11-stand.js';

const KEEP = ['win', 'solidAt'];
const keep = (p) => Object.fromEntries(KEEP.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
export const iron = (id, a, b, p = {}, { thick = 0.022, ...o } = {}) => ({
  id, kind: 'bar', material: 'iron', tint: '#4a4440', channel: p.channel ?? 2, n: 0, a, b, thick, ...keep(p), ...o,
});
export const down = (id, top, p = {}, { floorY = FLOOR, ...o } = {}) => iron(id, [top[0], top[1], top[2]], [top[0], floorY, top[2]], p, o);
/** Two rods under an unturned slab (from its underside), or behind its back face from a little up it (back: true). */
export function legs(id, p, { spread = 0.36, back = false, up = 0.3, floorY = FLOOR, thick = 0.022, z = null, dx = 0, ...o } = {}) {
  const lo = p.pos.map((x, d) => x - p.size[d] / 2); const hi = p.pos.map((x, d) => x + p.size[d] / 2);
  const zz = z ?? (back ? lo[2] - thick - 0.004 : p.pos[2]); const top = back ? lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4) : lo[1];
  return ['L', 'R'].map((s, i) => down(`${id}-leg${s}`, [p.pos[0] + dx + (i ? 1 : -1) * p.size[0] * spread, top, zz], p, { floorY, thick, ...o }));
}
export const floated = (p, why) => ({ ...p, float: why });
