/**
 * What holds episode 13's deep dives 7, 9 and 12 up (ep13-d7.js, ep13-d9.js, ep13-d12.js): thin iron rods, pins and arms down
 * to the floor of the scene check (y = -1.9) or onto a sill already in the scene, so nothing hangs in the air
 * (tools/scene-check.mjs) and the approved look is kept. Pure; every result is a prop or piece with an id of its own,
 * scene-thing-part.
 *   For the set kit of ep13-kit.js (dives 7 and 9): a support is a prop with no grains of its own (n: 0), on the channel of
 *   what it holds; the kit makes every prop of a set solid together, so it becomes solid with that piece.
 *     bar(id, a, b, o?)             one thin iron bar from a to b (o: channel, thick, live)
 *     post(id, top, o?)             one upright rod from top straight down to floorY (o.floorY, default the floor)
 *   For the dive kit (dive 12): bounds, rod, under, pin, stood, holdUp, floated, phonedPlay, FLOOR from ep09-stand-e.js and
 *   strut, named from ep11-stand-h.js.
 */
export { bounds, rod, under, pin, stood, holdUp, floated, phonedPlay, FLOOR } from './ep09-stand-e.js';
export { strut, named } from './ep11-stand-h.js';

const IRON = { kind: 'bar', material: 'iron', tint: '#4a4440', n: 0 };
export const bar = (id, a, b, { channel = 2, thick = 0.022, ...o } = {}) => ({ id, ...IRON, channel, a, b, thick, ...o });
export const post = (id, top, { floorY = -1.9, ...o } = {}) => bar(id, top, [top[0], floorY, top[2]], o);
