/**
 * Film gf03 of the GEB foundations (book gebf), "Propositional logic I: syntax and truth": the module the book loads
 * (js/cinema/books/gebf/reg/gf03.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf03.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf03-sets.js and ./gf03-sets2.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf03-play.js';
import { SETS1 } from './gf03-sets.js';
import { SETS2 } from './gf03-sets2.js';
import { HOLD } from './gf03-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf03-play.js';
export { PROOFS } from './gf03-rigor.js';
export { createHold } from './gf03-hold.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf03d1', title: 'One gate builds them all, two gates cannot', scene: 'wall', blurb: 'A wall lit for odd parity is written as a normal form, a crate of brass NAND gates is wired into every connective, and water in one-way pipes shows why ∧ and ∨ alone can never say ¬.', load: () => import('./gf03-d1.js') }),
  Object.freeze({ id: 'gf03d2', title: 'Searching for a satisfying row', scene: 'limits', blurb: 'A combination lock is opened by forced moves (DPLL), knotted cords are cut until nothing is left (resolution), a triangle refuses two colours, and the line between slow and impossible is drawn.', load: () => import('./gf03-d2.js') }),
]);
