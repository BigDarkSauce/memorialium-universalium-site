/**
 * Film gf09 of the GEB foundations (book gebf), "Axioms and models: consistency, independence, geometry": the module the book
 * loads (js/cinema/books/gebf/reg/gf09.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf09.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf09-sets.js and ./gf09-sets2.js.
 * The station's interactive hold, "Measure both worlds", plays in scene `hold` (./gf09-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf09-play.js';
import { SETS1 } from './gf09-sets.js';
import { SETS2 } from './gf09-sets2.js';
import { HOLD } from './gf09-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf09-play.js';
export { PROOFS } from './gf09-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf09d1', title: 'Bridges that carry contradictions', scene: 'globe-disk', blurb: 'The disk built inside the plane, the plane inside pairs of numbers, numbers inside sets: each bridge carries a contradiction across, so consistency travels back along it; seven checked lines turn one contradiction into every sentence; Hilbert\'s hope, Gödel\'s second theorem stated, Gentzen\'s answer, and the fog under the last bridge.', load: () => import('./gf09-d1.js') }),
  Object.freeze({ id: 'gf09d2', title: 'Complete theories and incomplete ones', scene: 'key', blurb: 'A complete logic and an incomplete theory side by side; two gear trains, one where the order of turns never matters and one where 18 of 36 pairs disagree; Cantor\'s back and forth matching two dense orders step by step; and why completeness with listable axioms gives a decision procedure.', load: () => import('./gf09-d2.js') }),
]);
