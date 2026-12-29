/**
 * Film w18 of Grossberg's works (book gw): "The oil lamp that is early, then late again" (docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 8).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w18.test.mjs. Built on the shared dive kit from
 * ./w18-sets.js. No dive is made yet, so DEEPER is empty.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w18-play.js';
import { SETS, HOLD } from './w18-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w18-play.js';
export { PROOFS } from './w18-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
