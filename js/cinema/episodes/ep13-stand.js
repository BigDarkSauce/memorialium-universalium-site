/**
 * What holds episode 13's sets up (ep13-film.js, and through it deep dives 1 and 2): thin iron rods down to the floor of the
 * scene check (y = -1.9), on the pattern of ep07-stand.js and ep11-stand.js, so nothing hangs in the air
 * (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own (grains: false), takes the
 * channel of the body it holds and becomes solid with it. Pure; every result is a body spec with an id of its own,
 * scene-thing-part.
 *   legs(id, body, xs, top, z, o?)   one upright rod at each x from top (y) down to the floor, on body's channel and solidity
 *   phonedPlay, FLOOR                from ep11-stand.js
 */
export { phonedPlay, FLOOR } from './ep11-stand.js';
import { FLOOR } from './ep11-stand.js';

export const legs = (id, body, xs, top, z, { thick = 0.022, floorY = FLOOR } = {}) => xs.map((x, k) => ({
  id: `${id}${xs.length > 1 ? k : ''}`, kind: 'bar', material: 'iron', tint: '#4a4440', grains: false, channel: body.channel,
  solid: body.solid, a: [x, top, z], b: [x, floorY, z], thick,
}));
