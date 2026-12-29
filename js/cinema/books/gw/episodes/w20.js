/**
 * Film w20 of Grossberg's works (book gw): "Two brushes, one beat" (docs/rebuild/grossberg-study/21-PALACE-PLAN-WAVE2.md, brief w20).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w20.test.mjs. Built on the shared dive kit from
 * ./w20-sets.js. No dive is made yet, so DEEPER is empty.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w20-play.js';
import { SETS, HOLD } from './w20-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w20-play.js';
export { PROOFS } from './w20-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
