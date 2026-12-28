/**
 * Film w11 of Grossberg's works (book gw): "Two bubbles on one pipe" (docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md sections 1 and 2).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w11.test.mjs. Built on the shared dive kit from
 * ./w11-sets.js. No dive is made yet, so DEEPER is empty.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w11-play.js';
import { SETS, HOLD } from './w11-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w11-play.js';
export { PROOFS } from './w11-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
