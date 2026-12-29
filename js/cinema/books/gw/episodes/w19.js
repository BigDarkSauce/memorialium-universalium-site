/** Film w19 of Grossberg's works (book gw), "The cord that stretches as a whole": the module the palace loads (see ./w19-play.js). */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w19-play.js';
import { SETS, HOLD } from './w19-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w19-play.js';
export { PROOFS } from './w19-rigor.js';
export { SETS, HOLD };
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
