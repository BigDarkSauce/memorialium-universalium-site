/**
 * Film c13 of Conscious Mind, Resonant Brain, "Tracking, heading and steering": the module the book loads
 * (js/cinema/books/cmrb/reg/c13.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c13.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c13-sets.js and
 * ./c13-sets2.js; the hold (eyes, copy and obstacle) is ./c13-hold.js SNOW_HOLD.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c13-play.js';
import { SETS_A } from './c13-sets.js';
import { SETS_B } from './c13-sets2.js';
import { SNOW_HOLD } from './c13-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c13-play.js';
export { PROOFS } from './c13-rigor.js';

const SETS = Object.freeze({ ...SETS_A, ...SETS_B });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: SNOW_HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c13d1', title: 'Tuning widths, the model\'s growth and opponent cells', scene: 'vanes', blurb: 'Lanterns of different glass, one thickness keeping its beam yet still pointing; a compass fitted in dry dock before the rudder and lookout; an iron balance tipped only when centre and surround disagree.', load: () => import('./c13-d1.js') }),
  Object.freeze({ id: 'c13d2', title: 'Pursuit, saccades and heading\'s aperture problem', scene: 'vanes', blurb: 'A lantern-bearer after a firefly; a rower keeping pace with a drifting lantern by watching the bank; iron filings drawn into line under a brass stencil of the expected flow.', load: () => import('./c13-d2.js') }),
]);
