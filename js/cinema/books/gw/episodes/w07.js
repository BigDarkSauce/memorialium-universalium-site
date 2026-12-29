/**
 * Film w07 of Grossberg's works (book gw): "A movement cut into stills" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w07.test.mjs. Built on the shared dive kit
 * from ./w07-sets.js. Two dives open from it.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w07-play.js';
import { SETS, HOLD } from './w07-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w07-play.js';
export { PROOFS } from './w07-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'w07d1', title: 'Six fountains from one pipe', scene: 'row', blurb: 'Six ways to wire one line of pictures: with common places or places of its own, with one more cell at each step, row by row, and upright.', load: () => import('./w07-d1.js') }),
  Object.freeze({ id: 'w07d2', title: 'One stage, many troupes', scene: 'limits', blurb: 'Starts that scatter, a second start too soon, two acts on the same cells, acts that are built in, and a line whose end calls its own start.', load: () => import('./w07-d2.js') }),
]);
