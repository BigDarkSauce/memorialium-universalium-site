/**
 * Film c22 of Conscious Mind, Resonant Brain, "A universal developmental code": the module the book loads
 * (js/cinema/books/cmrb/reg/c22.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c22.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c22-sets.js and
 * ./c22-sets2.js; the hold (grow a flag of cells beside a fire of the same tissue) is ./c22-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c22-play.js';
import { SETS1 } from './c22-sets.js';
import { SETS2 } from './c22-sets2.js';
import { HOLD } from './c22-hold.js';

export { PLAY, INDEX, CREDIT, CAST, ANCHORS } from './c22-play.js';
export { PROOFS } from './c22-rigor.js';

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c22d1', title: 'Values, the dark side and belief', scene: 'library-tailor', blurb: 'A seesaw whose pivot leans to the sunny side; two rooms that are each both dark and light, and a runway whose shocks warm the hut at its end; and a wide net mended by a village until a costly miss calls for a finer one.', load: () => import('./c22-d1.js') }),
  Object.freeze({ id: 'c22d2', title: 'Form under growth: French flag, gastrula, Rhodnius and slime mold', scene: 'hillside-fire', blurb: 'A flag on a stretching rubber sheet, derived line by line; vines and sticky posts that turn pseudopod counts into a learning law; floats on a sloping lake that remember their depth; and campfires at dusk lit by scattered thresholds.', load: () => import('./c22-d2.js') }),
  Object.freeze({ id: 'c22d3', title: 'Arrows of time and dimensions of space', scene: 'balance', blurb: 'Footprints in wet sand that tilt both ways until a third step points the trail forward; a string pulled straight by one signal; and ripples on a pond that collapse to one bright point when a pebble touches.', load: () => import('./c22-d3.js') }),
]);
