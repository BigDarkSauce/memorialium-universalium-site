/**
 * Film w05 of Grossberg's works (book gw), "Five walkers in the snow": the module the book loads (js/cinema/books/gw/reg/w05.js).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w05.test.mjs. Built on the shared dive kit
 * from ./w05-sets.js and ./w05-sets2.js. The dives: ./w05-d1.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w05-play.js';
import { SETS1 } from './w05-sets.js';
import { SETS2, HOLD } from './w05-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './w05-play.js';
export { PROOFS } from './w05-rigor.js';
export { HOLD };

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'w05d1', title: 'One garden, two listeners', scene: 'fifth', blurb: 'Strengths that grow little by little and answers that come all at once, from one law; rivals, errors, pairs and chains.', load: () => import('./w05-d1.js') }),
]);
