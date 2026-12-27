/**
 * Film gf10 of the GEB foundations (book gebf), "First-order proof: completeness, compactness and strange models": the module the
 * book loads (js/cinema/books/gebf/reg/gf10.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf10.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf10-sets.js and ./gf10-sets2.js.
 * The station's interactive hold, "Satisfy any handful", plays in scene `hold` (./gf10-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf10-play.js';
import { SETS1 } from './gf10-sets.js';
import { SETS2 } from './gf10-sets2.js';
import { HOLD } from './gf10-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf10-play.js';
export { PROOFS } from './gf10-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf10d1', title: 'Countable models of everything', scene: 'ruler', blurb: 'All the truths of arithmetic plus a number past every numeral, satisfied at once; Henkin\'s house is countable because its bricks are finite strings; set theory\'s countable model and Skolem\'s paradox resolved; and why one countable dense order is unique while first-order arithmetic has uncountably many countable models.', load: () => import('./gf10-d1.js') }),
  Object.freeze({ id: 'gf10d2', title: 'The mill that never says no', scene: 'paper-house', blurb: 'A water mill lists every string in order and prints each one that checks; every valid sentence comes out in the end, an invalid one never does, and no stamp says "never"; tables decide propositional logic, Church and Turing show nothing decides first-order logic, and three sets of sentences are kept apart.', load: () => import('./gf10-d2.js') }),
]);
