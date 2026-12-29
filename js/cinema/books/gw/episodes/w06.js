/**
 * Film w06 of Grossberg's works (book gw): "The weakest span" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 1).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w06.test.mjs. Built on the shared dive kit
 * from ./w06-sets.js. Its three dives: ./w06-d1.js to ./w06-d3.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w06-play.js';
import { SETS, HOLD } from './w06-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w06-play.js';
export { PROOFS } from './w06-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'w06d1', title: 'Two ramps of blocks', scene: 'rivals', blurb: 'What every wrong word takes from a link, block by block; why the middle is weakest, and a printed sum that stops one word short.', load: () => import('./w06-d1.js') }),
  Object.freeze({ id: 'w06d2', title: 'Two jars of sand', scene: 'ends', blurb: 'The rivals of the first and the last link, level against level, as the threshold rises; what is proved and what is only tested.', load: () => import('./w06-d2.js') }),
  Object.freeze({ id: 'w06d3', title: 'Waves, boats and a tow', scene: 'rest', blurb: 'The pace that suits the lag, a list that grows together from its ends, a known run inside a new list, and a word that runs as one.', load: () => import('./w06-d3.js') }),
]);
