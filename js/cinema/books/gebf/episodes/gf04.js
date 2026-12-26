/**
 * Film gf04 of the GEB foundations (book gebf), "Propositional logic II: proof, soundness and completeness": the module the
 * book loads (js/cinema/books/gebf/reg/gf04.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf04.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf04-sets.js and ./gf04-sets2.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf04-play.js';
import { SETS1 } from './gf04-sets.js';
import { SETS2 } from './gf04-sets2.js';
import { HOLD } from './gf04-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf04-play.js';
export { PROOFS } from './gf04-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf04d1', title: 'Finite proofs, infinite sets, and axioms that can be dropped', scene: 'fold', blurb: 'An iron chain over a pulley breaks between finitely many links (compactness); a table decides every theorem; and a brass switch read the strange way shows that N cannot be dropped.', load: () => import('./gf04-d1.js') }),
  Object.freeze({ id: 'gf04d2', title: 'Three keys called "complete"', scene: 'beyond', blurb: 'Three gold keys stamped complete open three different doors: every valid formula proved, every sentence decided, every truth function written. Gödel\'s 1929 and 1931 theorems stop clashing.', load: () => import('./gf04-d2.js') }),
]);
