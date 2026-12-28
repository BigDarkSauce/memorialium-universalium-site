/**
 * Film rf26 of the CMRB foundations (book cmrbf), "Brain systems: emotion, reward, timing and space": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf26.js); the last station of the book. The contract is tests/cinema-episodes.test.mjs; the station's
 * own tests are tests/cinema-rf26.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf26-sets.js and
 * ./rf26-sets2.js. The station's hold, "Teach the cue", is the scene `teach`, after the bucket chain, as the plan places it. The
 * brain has physical structure, but no approved three-dimensional probe of it exists (js/core/reason/structure.js lists rubisco,
 * rh and kcsa), so the film opens none: its town, trays, bells, cisterns, buckets, sluice and plates are analogies and diagrams.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './rf26-play.js';
import { SETS1, HOLD } from './rf26-sets.js';
import { SETS2 } from './rf26-sets2.js';
import * as V from './rf26-values.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf26-play.js';
export { PROOFS } from './rf26-rigor.js';
export { HOLD };

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf26d1', title: 'Clocks of sand', scene: 'time', blurb: 'Hourglasses graded from small to tall are turned at a tone; each runs out at its own time, and a wax mark records which were full when the puff came. Our spectral model trained at 1, 2 and 3 s peaks near each interval with a width that grows with it, roughly a Weber law for time; a timed window then holds off surprise until the reward is due.', load: () => import('./rf26-d1.js') }),
  Object.freeze({ id: 'rf26d2', title: 'Gears of space', scene: 'space', blurb: `Chalk stripes 20 cm apart at 0°, 60° and 120° cross on a hexagonal lattice ${V.HEX20} cm apart, and those triple crossings beat a square lattice's double ones; three gears of 41, 53 and 59 teeth on one rack realign only after their least common multiple, ${V.LCM.big} cm, as a place cell reading several grid scales might.`, load: () => import('./rf26-d2.js') }),
]);
