/**
 * Film gf20 of the GEB foundations (book gebf), "The diagonal lemma and the first incompleteness theorem": the module the book
 * loads (js/cinema/books/gebf/reg/gf20.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf20.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf20-sets.js; the slate takes turns
 * with the thing (./gf20-play.js PAT, gf17's turnSets). The station's interactive hold, "Insert the print", plays in scene `hold`
 * (./gf20-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, PAT } from './gf20-play.js';
import { SETS1 } from './gf20-sets.js';
import { HOLD, holdSet } from './gf20-hold.js';
import { turnSets, isSlate } from './gf17.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf20-play.js';
export { PROOFS } from './gf20-rigor.js';
export { turnSets, isSlate };

export const SETS = turnSets(PLAY, { ...SETS1, hold: holdSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf20d1', title: 'Rosser: consistency alone suffices', scene: 'rosser-door', blurb: 'Two runners on a numbered track, a proof of R and a proof of ¬R: Rosser\'s sentence says any proof of it comes after a proof of its negation; both halves proved from plain consistency, the bounded check below a post shown; why decidable axioms are needed; essential incompleteness; R is true; Gödel 1931 and Rosser 1936.', load: () => import('./gf20-d1.js') }),
  Object.freeze({ id: 'gf20d2', title: 'Tarski: truth cannot be defined inside', scene: 'tarski-door', blurb: 'A lantern labelled "this lantern is dark": with a truth formula the diagonal lemma makes L ↔ ¬L, so no truth formula exists; three limits from one lemma (Gödel, Tarski, Turing); Gödel from Tarski and what it costs; truth defined from outside, the hierarchy of languages and Kripke\'s partial truth.', load: () => import('./gf20-d2.js') }),
]);
