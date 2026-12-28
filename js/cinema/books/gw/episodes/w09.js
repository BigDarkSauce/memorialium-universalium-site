/**
 * Film w09 of Grossberg's works (book gw): "The brake from the side" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2). The contract is
 * tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w09.test.mjs. Built on the shared dive kit from ./w09-sets.js.
 * No dive is made yet, so DEEPER is empty.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w09-play.js';
import { SETS, HOLD } from './w09-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w09-play.js';
export { PROOFS } from './w09-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
