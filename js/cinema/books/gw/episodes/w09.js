/**
 * Film w09 of Grossberg's works (book gw): "The brake from the side" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2). The contract is
 * tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w09.test.mjs. Built on the shared dive kit from ./w09-sets.js.
 * Its first two dives are ./w09-d1.js and ./w09-d2.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w09-play.js';
import { SETS, HOLD } from './w09-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w09-play.js';
export { PROOFS } from './w09-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'w09d1', title: 'A float and a second tank', scene: 'lines', blurb: 'The proof under the brake: why there is one rise and one fall, how long the cell speaks, and two filters that let nothing slip.', load: () => import('./w09-d1.js') }),
  Object.freeze({ id: 'w09d2', title: 'Weirs raised by memory', scene: 'change', blurb: 'A gate that opens for one learned picture: a lower and an upper mark for each share, set by memory, and what brighter light does to them.', load: () => import('./w09-d2.js') }),
  Object.freeze({ id: 'w09d3', title: 'Kettles, a balance and a crank', scene: 'weak', blurb: 'How long an answer takes and who gives it: three waits, a race to a line, a reply that is there and never shows, and one gesture at many speeds.', load: () => import('./w09-d3.js') }),
  Object.freeze({ id: 'w09d4', title: 'Two balloons and a slack cord', scene: 'two', blurb: 'A need and its opposite press each other: relief that comes back to rest and not over it, and a background that carries a weak pull through six relays.', load: () => import('./w09-d4.js') }),
]);
