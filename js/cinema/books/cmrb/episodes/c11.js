/**
 * Film c11 of Conscious Mind, Resonant Brain, "Seeing a changing world": the module the book loads
 * (js/cinema/books/cmrb/reg/c11.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c11.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c11-sets.js and
 * ./c11-sets2.js; the hold (time the reset) is ./c11-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c11-play.js';
import { SETS1 } from './c11-sets.js';
import { SETS2 } from './c11-sets2.js';
import { HOLD } from './c11-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c11-play.js';
export { PROOFS } from './c11-rigor.js';

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c11d1', title: 'Eight persistence properties, computed', scene: 'reset-blade', blurb: 'The crosswise millraces timed with stopwatches; a bridge with blades only at its anchors that unravels inward; reservoirs pre-drained by an adapter; and a neighbour\'s lamp dimming a candle\'s afterglow.', load: () => import('./c11-d1.js') }),
]);
