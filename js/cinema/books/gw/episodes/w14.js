/** Film w14 of Grossberg's works (book gw), "Two pits in one wet sand": the module the palace loads (see ./w14-play.js). */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w14-play.js';
import { SETS, HOLD } from './w14-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w14-play.js';
export { PROOFS } from './w14-rigor.js';
export { SETS, HOLD };
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
