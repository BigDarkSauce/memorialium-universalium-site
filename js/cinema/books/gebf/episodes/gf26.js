/**
 * Film gf26 of the GEB foundations (book gebf), "The genetic code: life as a formal system": the module the book loads
 * (js/cinema/books/gebf/reg/gf26.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf26.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf26-sets.js; the slate takes turns with
 * the thing (./gf26-play.js PAT, gf17's turnSets). The station's interactive hold, "The rack", plays in scene `hold` (./gf26-hold.js).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, PAT } from './gf26-play.js';
import { SETS1 } from './gf26-sets.js';
import { HOLD } from './gf26-hold.js';
import { turnSets } from './gf17.js';
import { PROOFS as ALL } from './gf26-rigor.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf26-play.js';
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([k]) => k.startsWith('gf26.'))));
export const SETS = turnSets(PLAY, SETS1, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf26d1', title: 'The code that reads itself', scene: 'rack', blurb: 'The table lives in adaptor molecules the DNA itself encodes: a loom that weaves its own pattern card; bootstrapping like a self-compiling compiler; von Neumann\'s constructor, copier and controller with their description, each matched to the cell and marked exact or loose; and a quine, which borrows the interpreter a cell has to build.', load: () => import('./gf26-d1.js') }),
  Object.freeze({ id: 'gf26d2', title: 'A game that is a formal system', scene: 'loom', blurb: 'Glass beads lettered A, C, G and T read in pairs into a beaded tool that cuts and copies its own kind of strand; our run of the game; an exhaustive search for a strand that copies itself; and a ledger of where "DNA is a program" is exact and where it is loose.', load: () => import('./gf26-d2.js') }),
]);
