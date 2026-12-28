/**
 * Film gf15 of the GEB foundations (book gebf), "Turing machines and the Church-Turing thesis": the module the book loads
 * (js/cinema/books/gebf/reg/gf15.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf15.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf15-sets.js and ./gf15-sets2.js.
 * The station's interactive hold, "Busy beaver, two states", plays in scene `hold` (./gf15-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf15-play.js';
import { SETS1 } from './gf15-sets.js';
import { SETS2 } from './gf15-sets2.js';
import { HOLD } from './gf15-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf15-play.js';
export { PROOFS } from './gf15-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf15d1', title: 'Many machines, one class', scene: 'tape', blurb: 'Looms weaving one pattern: a two-tape machine and its one-tape simulation on tracks give the same verdicts, the one tape paying about a square of the time; a two-way tape folded onto a one-way tape; the tape held as two numbers on an abacus; faster is not more.', load: () => import('./gf15-d1.js') }),
  Object.freeze({ id: 'gf15d2', title: 'The busy beaver', scene: 'musicbox', blurb: 'Beavers building dams beside a tape: the champions of one to four states simulated (1, 4, 6 and 13 ones in 1, 6, 14 and 107 steps), the searches of every two- and three-state table, why no machine computes the step count, and what is known beyond.', load: () => import('./gf15-d2.js') }),
]);
