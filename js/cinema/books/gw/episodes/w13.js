/** Film w13 of Grossberg's works (book gw), "Two crystals in one jar": the module the palace loads (see ./w13-play.js). */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w13-play.js';
import { SETS, HOLD } from './w13-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w13-play.js';
export { PROOFS } from './w13-rigor.js';
export { SETS, HOLD };
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([]);
