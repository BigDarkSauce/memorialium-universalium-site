/**
 * Film w03 of Grossberg's works (book gw): "Three bowls, no visitor" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w03.test.mjs. Built on the shared dive kit
 * from ./w03-sets.js. No dive is made yet, so DEEPER is empty.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w03-play.js';
import { SETS, HOLD } from './w03-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w03-play.js';
export { PROOFS } from './w03-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
