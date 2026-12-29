/**
 * Film w15 of Grossberg's works (book gw): "Four boats and a walker on the quay" (docs/rebuild/grossberg-study/21-PALACE-PLAN-WAVE2.md, brief w15).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w15.test.mjs. Built on the shared dive kit from
 * ./w15-sets.js. No dive is made yet, so DEEPER is empty.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w15-play.js';
import { SETS, HOLD } from './w15-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w15-play.js';
export { PROOFS } from './w15-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
