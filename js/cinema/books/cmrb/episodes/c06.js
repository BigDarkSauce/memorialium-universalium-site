/**
 * Film c06 of Conscious Mind, Resonant Brain, "Brightness and filling-in": the module the book loads
 * (js/cinema/books/cmrb/reg/c06.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c06.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c06-sets.js and
 * ./c06-sets2.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c06-play.js';
import { SETS1 } from './c06-sets.js';
import { SETS2 } from './c06-sets2.js';
import { MILL_HOLD } from './c06-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c06-play.js';
export { PROOFS } from './c06-rigor.js';

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: MILL_HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
