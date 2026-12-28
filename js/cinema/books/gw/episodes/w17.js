/**
 * Film w17 of Grossberg's works (book gw): "The net that must come to rest" (docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 7).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w17.test.mjs. Built on the shared dive kit from
 * ./w17-sets.js. No dive is made yet, so DEEPER is empty.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w17-play.js';
import { SETS, HOLD } from './w17-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w17-play.js';
export { PROOFS } from './w17-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
