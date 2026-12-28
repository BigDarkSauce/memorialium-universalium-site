/**
 * Film gf19 of the GEB foundations (book gebf), "Representability": the module the book loads (js/cinema/books/gebf/reg/gf19.js).
 * The contract is tests/cinema-episodes.test.mjs; the station's own tests are tests/cinema-gf19.test.mjs. Built on the shared
 * dive kit (js/cinema/dive-kit.js) from ./gf19-sets.js; the slate takes turns with the thing (./gf19-play.js PAT, gf17's turnSets).
 * The station's interactive hold, "Stamp the tablets", plays in scene `hold` (./gf19-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, PAT } from './gf19-play.js';
import { SETS1 } from './gf19-sets.js';
import { HOLD, holdSet } from './gf19-hold.js';
import { turnSets, isSlate } from './gf17.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf19-play.js';
export { PROOFS } from './gf19-rigor.js';
export { turnSets, isSlate };

export const SETS = turnSets(PLAY, { ...SETS1, hold: holdSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf19d1', title: 'Arithmetic speaks about its own proofs', scene: 'talk', blurb: 'A tapestry woven from punched cards: one cloth read as numbers and, through a key card, as proofs; why Prf, sub and diag are represented; Diag is functional; the numeral of 320302321 symbols nobody writes; a second key card gives a second reading; GEB\'s proof-pair claim made exact.', load: () => import('./gf19-d1.js') }),
  Object.freeze({ id: 'gf19d2', title: 'What representability does not give', scene: 'ring', blurb: 'A check valve in a pipe cut open: truth is not definable (Tarski, from the diagonal lemma); only decidable sets are represented; provability runs one way; ω-consistency; and theories that escape: Presburger\'s + alone, real closed fields, true arithmetic.', load: () => import('./gf19-d2.js') }),
]);
