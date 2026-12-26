/**
 * Film c10 of Conscious Mind, Resonant Brain, "Conscious seeing and invariant recognition": the module the book loads
 * (js/cinema/books/cmrb/reg/c10.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c10.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c10-sets.js and
 * ./c10-sets2.js; the hold (scan an object under the cloth, then look away) is ./c10-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c10-play.js';
import { SETS1 } from './c10-sets.js';
import { SETS2 } from './c10-sets2.js';
import { CLOTH_HOLD } from './c10-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c10-play.js';
export { PROOFS } from './c10-rigor.js';

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: CLOTH_HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c10d1', title: 'Why V4; neglect; seeing and imagining', scene: 'shroud', blurb: 'A stage where only the unhidden parts are lit, a cloth torn on its left, and a window that slides with the eyes over a painted landscape while a lever opens the projector of imagery.', load: () => import('./c10-d1.js') }),
  Object.freeze({ id: 'c10d2', title: 'Crowding and the blindnesses', scene: 'two-towers', blurb: 'Paper that coarsens toward its edge: letters that keep their halos at the centre merge in the periphery, the Bouma ratio derived exactly; and a cup of water spread thin by every flicker.', load: () => import('./c10-d2.js') }),
  Object.freeze({ id: 'c10d3', title: 'Saccades, remapping and invariance', scene: 'two-towers', blurb: 'Water lapping only at closed walls, candles snuffed corner by corner, a pinned map under a jumping lens, and lanterns that burn on after the match goes out.', load: () => import('./c10-d3.js') }),
  Object.freeze({ id: 'c10d4', title: 'Swaps, stable stereo and Where\'s Waldo', scene: 'reset-lid', blurb: 'A magician\'s swap under the cloth, an iron scaffold that keeps a random dot shape fused while the lenses jump, and a bell that lights lanterns where its views are.', load: () => import('./c10-d4.js') }),
  Object.freeze({ id: 'c10d5', title: 'Two kinds of learning: What and Where', scene: 'seal-map', blurb: 'A library that never discards a book beside a tailor who wipes last year\'s chalk, and two hemispheres that split the work.', load: () => import('./c10-d5.js') }),
]);
