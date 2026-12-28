/**
 * Film w12 of Grossberg's works (book gw): "The same sapling in two woods" (docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 3).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w12.test.mjs. Built on the shared dive kit from
 * ./w12-sets.js. No dive is made yet, so DEEPER is empty.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w12-play.js';
import { SETS, HOLD } from './w12-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w12-play.js';
export { PROOFS } from './w12-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
