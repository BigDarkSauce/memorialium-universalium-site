/**
 * Film gf06 of the GEB foundations (book gebf), "Counting the infinite": the module the book loads
 * (js/cinema/books/gebf/reg/gf06.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf06.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf06-sets.js and ./gf06-sets2.js.
 * The station's interactive hold, "Find the stone", plays in its first dive (gf06d1, scene pairing), where the stones are.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf06-play.js';
import { SETS1 } from './gf06-sets.js';
import { SETS2 } from './gf06-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf06-play.js';
export { PROOFS } from './gf06-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf06d1', title: 'A path through every pair, fraction and word', scene: 'theatre', blurb: 'A sand path walks a field of stepping stones diagonal by diagonal and numbers every pair; you walk it back to find three stones; a root lists every fraction once, and words fall into line shortest first.', load: () => import('./gf06-d1.js') }),
  Object.freeze({ id: 'gf06d2', title: 'The set nobody names, the ladder, and two injections make a bijection', scene: 'ledger', blurb: 'Glass jars hold slips naming jars, and the jar nobody names escapes all 66 067 maps; a stone staircase climbs from ℕ through every power set; and two shelves pass points along a chain until two injections become one bijection.', load: () => import('./gf06-d2.js') }),
]);
