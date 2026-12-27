/**
 * Film gf11 of the GEB foundations (book gebf), "Peano arithmetic: numbers as a formal system": the module the book loads
 * (js/cinema/books/gebf/reg/gf11.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf11.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf11-sets.js and ./gf11-sets2.js.
 * The station's interactive hold, "Choose the induction", plays in scene `hold` (./gf11-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf11-play.js';
import { SETS1 } from './gf11-sets.js';
import { SETS2 } from './gf11-sets2.js';
import { HOLD } from './gf11-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf11-play.js';
export { PROOFS } from './gf11-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf11d1', title: 'The railway yard: standard and nonstandard numbers', scene: 'comb', blurb: 'A toy yard with two turntables obeys every axiom but induction, and 0 + α lands on β; a real nonstandard model of PA is ℕ followed by copies of ℤ ordered like the fractions; and no program can add in one.', load: () => import('./gf11-d1.js') }),
  Object.freeze({ id: 'gf11d2', title: 'Truths beyond PA', scene: 'fork', blurb: 'Sand in nested sacks: Goodstein\'s sequence from 4 climbs 26, 41, 60, ... and still reaches 0, by ordinals PA cannot climb; Robinson\'s Q proves 2 + 2 = 4 but not 0 + a = a; Paris–Harrington, the hydra, and why an undecided Goldbach would be true.', load: () => import('./gf11-d2.js') }),
]);
