/**
 * What holds episode 14's sets up (ep14-film.js, and through it deep dives 1 and 2): thin iron rods down to the floor of the
 * scene check (y = -1.9), on the pattern of ep13-stand.js, so nothing hangs in the air (tools/scene-check.mjs) and the
 * approved look is kept. A support carries no grains of its own (grains: false), takes the channel of the body it holds and
 * becomes solid with it. Pure; every result is a body spec with an id of its own, scene-thing-part.
 *   rod(id, top, held, o?)   one upright rod from top (a point just under the held body) down to the floor
 *   floated(spec, why)       a body that hangs on purpose (a diagram, or a thing held by grains), saying why
 *   trimmed(a, b, r)         the bar from a to b cut back by r at both ends (a link that starts at a bead's surface)
 *   legs, phonedPlay, FLOOR  from ep13-stand.js
 */
export { legs, phonedPlay, FLOOR } from './ep13-stand.js';
import { FLOOR } from './ep13-stand.js';

export const rod = (id, top, held, { thick = 0.022, floorY = FLOOR } = {}) => ({
  id, kind: 'bar', material: 'iron', tint: '#4a4440', grains: false, channel: held.channel, solid: held.solid,
  a: [top[0], top[1], top[2]], b: [top[0], floorY, top[2]], thick,
});
export const floated = (spec, why) => ({ ...spec, float: why });
export function trimmed(a, b, r) {
  const d = b.map((x, i) => x - a[i]); const L = Math.hypot(...d) || 1; const k = Math.min(r, L / 2 - 1e-3) / L;
  return [a.map((x, i) => x + d[i] * k), b.map((x, i) => x - d[i] * k)];
}
