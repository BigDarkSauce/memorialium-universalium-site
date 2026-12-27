/**
 * What holds episode 6's deep dives 3 to 6 up (ep06-d3.js to ep06-d6.js): thin iron rods behind a board down to the floor of
 * the scene check (y = -1.9), on the pattern of ep05-legs.js, so nothing hangs in the air (tools/scene-check.mjs) and the
 * approved look is kept. Pure; every result is a body spec with an id of the form scene-thing-part.
 *   boardLegs(id, pieces, o?)   two rods behind the first slab of a board (dive kit `board`), from a third of its height down
 *   backLegs(id, slab, o?)      two rods behind any upright slab
 *   withIds(id, pieces)         the pieces of a board with ids: the slab `${id}-slab`, its lines `${id}-line{k}`
 */
import { legs } from './ep05-legs.js';

export { rod, legs, opened } from './ep05-legs.js';
export { phonedAt } from '../books/cmrb/episodes/c04-parts.js';

const keep = (p) => Object.fromEntries(['from', 'to', 'alpha'].filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
/** Two rods behind an upright slab (down to the floor), or none when its foot already reaches the floor. */
export const backLegs = (id, slab, { spread = 0.32, ...o } = {}) => (slab.pos[1] - slab.size[1] / 2 <= -1.78 ? [] : legs(id, slab, { back: true, spread, ...keep(slab), ...o }));
/** Two rods behind the slab of a board made by the dive kit. */
export const boardLegs = (id, pieces, o = {}) => { const s = pieces.find((p) => p.kind === 'slab'); return s ? backLegs(id, s, o) : []; };
/** A board's pieces with stable ids. */
export const withIds = (id, pieces) => { let k = 0; return pieces.map((p) => (p.kind === 'slab' ? { ...p, id: `${id}-slab` } : { ...p, id: `${id}-line${k++}` })); };
