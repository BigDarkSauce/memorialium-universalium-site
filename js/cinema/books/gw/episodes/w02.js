/**
 * Film w02 of Grossberg's works (book gw), "Bells of a stopped tower": the module the book loads (js/cinema/books/gw/reg/w02.js).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w02.test.mjs. Its three planned dives
 * (w02d1 to w02d3) are not made yet, so DEEPER is empty.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w02-play.js';
import { SETS, HOLD } from './w02-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w02-play.js';
export { PROOFS } from './w02-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
