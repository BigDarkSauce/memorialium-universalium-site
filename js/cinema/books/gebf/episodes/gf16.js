/**
 * Film gf16 of the GEB foundations (book gebf), "The halting problem and the shape of the undecidable": the module the book
 * loads (js/cinema/books/gebf/reg/gf16.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf16.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf16-sets.js and ./gf16-sets2.js.
 * The station's interactive hold, "Defeat the decider", plays in scene `hold` (./gf16-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf16-play.js';
import { SETS1 } from './gf16-sets.js';
import { SETS2 } from './gf16-sets2.js';
import { HOLD } from './gf16-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf16-play.js';
export { PROOFS } from './gf16-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf16d1', title: 'Hilbert\'s decision problem', scene: 'lock', blurb: 'A notary who stamps every proof but cannot refuse: Hilbert and Ackermann\'s question of 1928, Church\'s and Turing\'s answer of 1936, a machine\'s run written as first-order sentences whose implication is valid exactly when it halts, and why eight rows decide propositional logic while quantifiers have no bound.', load: () => import('./gf16-d1.js') }),
  Object.freeze({ id: 'gf16d2', title: 'From undecidable to unprovable', scene: 'painters', blurb: 'A lighthouse logbook of ships that never come: a sound theory with listable theorems cannot prove every true "e never halts on e", the missing sentence is a universal one, soundness against consistency, and the road to Chaitin.', load: () => import('./gf16-d2.js') }),
]);
