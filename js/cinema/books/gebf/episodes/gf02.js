/**
 * Film gf02 of the GEB foundations (book gebf), "Induction, recursion and well-founded descent": the module the book loads
 * (js/cinema/books/gebf/reg/gf02.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf02.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf02-sets.js and ./gf02-sets2.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf02-play.js';
import { SETS1 } from './gf02-sets.js';
import { SETS2 } from './gf02-sets2.js';
import { HOLD } from './gf02-hold.js';
import { COLLATZ27 } from './gf02-values.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf02-play.js';
export { PROOFS } from './gf02-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf02d1', title: 'The floor of the numbers', scene: 'dominoes', blurb: 'A brass rod laid stair by stair proves strong induction; a root tree splits 84 to its primes; a walker stops on a stone floor beside a bottomless well; and √2 is chased down the stairs until the floor forbids it.', load: () => import('./gf02-d1.js') }),
  Object.freeze({ id: 'gf02d2', title: 'Recursions that bottom out, and one nobody can settle', scene: 'bottom', blurb: `An hourglass runs down beside Hofstadter's G, a spring keeps Q flowing as far as anyone has looked, a brass counter carries Euclid to its end, and a staircase climbs with Collatz from 27 to ${COLLATZ27.peak} and back.`, load: () => import('./gf02-d2.js') }),
]);
