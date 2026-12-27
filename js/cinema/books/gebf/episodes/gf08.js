/**
 * Film gf08 of the GEB foundations (book gebf), "Predicate logic: languages, structures and truth": the module the book
 * loads (js/cinema/books/gebf/reg/gf08.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf08.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf08-sets.js and ./gf08-sets2.js.
 * The station's interactive hold, "Draw a relation", plays in scene `hold` (./gf08-hold.js).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf08-play.js';
import { SETS1 } from './gf08-sets.js';
import { SETS2 } from './gf08-sets2.js';
import { HOLD } from './gf08-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf08-play.js';
export { PROOFS } from './gf08-rigor.js';
export { createHold } from './gf08-hold.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf08d1', title: 'What first-order logic can and cannot say', scene: 'alphabet', blurb: '"Infinitely many primes" spelled with 0, S, + and · and checked on every number to 30; a bracket moved one place empties a claim; a net of "at least n" knots catches every finite school, all its knots together only endless ones, and no net catches only the finite; then what second-order logic buys, and what it pays.', load: () => import('./gf08-d1.js') }),
]);
