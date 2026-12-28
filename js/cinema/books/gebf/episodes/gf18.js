/**
 * Film gf18 of the GEB foundations (book gebf), "Arithmetization: Gödel numbering": the module the book loads
 * (js/cinema/books/gebf/reg/gf18.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf18.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf18-sets.js and ./gf18-sets2.js.
 * The slate takes turns with the thing (./gf18-play.js PAT, gf17's turnSets): its pieces are in a set only while a w caption
 * plays. The station's interactive hold, "Store a sequence in three wheels", plays in dive gf18d1 (./gf18-hold.js), where the
 * β-function it needs is built.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, PAT } from './gf18-play.js';
import { SETS1 } from './gf18-sets.js';
import { SETS2 } from './gf18-sets2.js';
import { turnSets, isSlate } from './gf17.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf18-play.js';
export { PROOFS } from './gf18-rigor.js';
export { turnSets, isSlate };

export const SETS = turnSets(PLAY, { ...SETS1, ...SETS2 }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf18d1', title: 'Sequences hidden in remainders: the β-function', scene: 'quipu', blurb: 'Arithmetic has no symbol for powers, so Gödel stored whole lists in two numbers: gear wheels of 3, 5 and 7 teeth read 2, 0, 3 after 80 clicks; why the factorial moduli are coprime; Sunzi\'s remainder theorem proved; powers written with + and · alone; and your turn to store a list in three wheels.', load: () => import('./gf18-d1.js') }),
  Object.freeze({ id: 'gf18d2', title: 'The code is a choice: recoding and MIU as arithmetic', scene: 'fork', blurb: 'One valley in two inks under tracing paper: GEB\'s codons, our primes and a third table name the same strings through a computable translation; a scrawled map shows the coding that breaks the argument; the MIU rules done as arithmetic; and why 270 is the name of 0=0, not the formula.', load: () => import('./gf18-d2.js') }),
]);
