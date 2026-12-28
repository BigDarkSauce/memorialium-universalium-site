/**
 * Film gf13 of the GEB foundations (book gebf), "Primitive recursive functions: computation with bounded loops": the module the
 * book loads (js/cinema/books/gebf/reg/gf13.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf13.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf13-sets.js and ./gf13-sets2.js.
 * The station's interactive hold, "Build multiplication", plays in scene `hold` (./gf13-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf13-play.js';
import { SETS1 } from './gf13-sets.js';
import { SETS2 } from './gf13-sets2.js';
import { HOLD } from './gf13-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf13-play.js';
export { PROOFS } from './gf13-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf13d1', title: 'One number holds a list', scene: 'sieve', blurb: 'A diagonal walk numbers every pair (π(2, 1) = 7, π(3, 4) = 32, and back by a fenced search); a knotted cord stores ⟨3, 1, 2⟩ as 2⁴·3²·5³ = 18000, with +1 so that zeros show; and a coded history lets Fibonacci read all its earlier values.', load: () => import('./gf13-d1.js') }),
  Object.freeze({ id: 'gf13d2', title: 'The diagonal that escapes', scene: 'hourglass', blurb: 'Every definition is a string with a place in one list; a stylus that reads any row is computable and always finishes; ten rows of a ledger and the stripe plus one that matches none; and why the same move fails once some rows never finish.', load: () => import('./gf13-d2.js') }),
]);
