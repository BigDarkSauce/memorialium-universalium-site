/**
 * What holds episode 11's deep dives 4 and 5 up (ep11-d4.js, ep11-d5.js): thin iron rods, rails and axle pins down to the
 * floor of the scene check (y = -1.9) or into a wall already in the scene, on the pattern of ep09-stand-e.js, so nothing
 * hangs in the air (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own
 * (grains: false), takes the channel of what it holds and becomes solid with it (its from/to/alpha/delay). Pure; every
 * result is a dive-kit piece with an id of its own, scene-thing-part.
 *   bounds, rod, under, pin, stood, holdUp, floated, phonedPlay   from ep09-stand-e.js
 *   strut(id, a, b, p, o?)   one thin iron bar from a to b (an axle pin, a rail, a post), on p's channel and timing
 *   named(p, id)             the same piece with an id of its own (parts of one object share scene-thing)
 */
export { bounds, rod, under, pin, stood, holdUp, floated, phonedPlay, FLOOR } from './ep09-stand-e.js';

const KEEP = ['from', 'to', 'alpha', 'delay'];
const keep = (p) => Object.fromEntries(KEEP.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
export const strut = (id, a, b, p = {}, { thick = 0.022, ...o } = {}) => ({
  id, kind: 'bar', material: 'iron', tint: '#4a4440', channel: p.channel ?? 1, grains: false, a, b, thick, ...keep(p), ...o,
});
export const named = (p, id) => ({ ...p, id });
