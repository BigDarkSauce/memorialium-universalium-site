/**
 * Film gf14 of the GEB foundations (book gebf), "Ackermann, unbounded search and partial functions": the module the book loads
 * (js/cinema/books/gebf/reg/gf14.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf14.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf14-sets.js and ./gf14-sets2.js.
 * The station's interactive hold, "Outgrow the posts", plays in scene `hold` (./gf14-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf14-play.js';
import { SETS1 } from './gf14-sets.js';
import { SETS2 } from './gf14-sets2.js';
import { HOLD } from './gf14-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf14-play.js';
export { PROOFS } from './gf14-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf14d1', title: 'Searches whose ending is unknown', scene: 'cave', blurb: 'Hailstones in a cloud: 7 reaches 1 in 16 steps and 27 in 111; the longest start below 1000 is 871; a search for a Goldbach counterexample halts only if the guess is false; checked cases prove nothing about all cases, and the shapes Π₁ and Σ₁.', load: () => import('./gf14-d1.js') }),
  Object.freeze({ id: 'gf14d2', title: 'One search suffices', scene: 'flood', blurb: 'Kleene\'s normal form on a light box: a unary adder\'s run of 3 + 2 as nine frames of film, eight neighbouring pairs each checked by one rule, the output read as five ones; twenty spoiled strips all rejected; halting and provability share one shape.', load: () => import('./gf14-d2.js') }),
]);
