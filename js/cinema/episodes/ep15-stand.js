/**
 * What holds episode 15's sets up (ep15-film.js, and through it deep dives 1 and 2): thin iron rods, a rail under the
 * tape, an axle and post behind the moving head, beams and posts for the looms, short studs between the tablets, legs
 * under the abacus and the grid, and two struts under the knot, on the pattern of ep13-stand.js, so nothing hangs in the
 * air (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own (grains: false), takes
 * the channel of the body it holds and becomes solid with it. Pure; every result is a body spec with an id of its own,
 * scene-thing-part.
 *   bar(id, a, b, held, o?)     one thin iron bar from a to b, on held's channel and solidity (o.thick: its radius)
 *   post(id, top, held, o?)     one upright rod from top straight down to the floor
 *   floated(p, why)             a body that hangs on purpose, saying why
 *   phonedPlay, FLOOR           from ep11-stand.js
 */
export { phonedPlay, FLOOR } from './ep11-stand.js';
import { FLOOR } from './ep11-stand.js';

const IRON = { kind: 'bar', material: 'iron', tint: '#4a4440', grains: false };
export const bar = (id, a, b, held, { thick = 0.022 } = {}) => ({ id, ...IRON, channel: held.channel, solid: held.solid, a, b, thick });
export const post = (id, top, held, o) => bar(id, top, [top[0], FLOOR, top[2]], held, o);
export const floated = (p, why) => ({ ...p, float: why });
