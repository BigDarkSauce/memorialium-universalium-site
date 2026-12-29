/**
 * Film w08 of Grossberg's works (book gw): "All at once" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2). The contract is
 * tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w08.test.mjs. Built on the shared dive kit from ./w08-sets.js.
 * Two deep dives open from it (DEEPER): the cerebellum beside the net, and a message through a hundred stations.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w08-play.js';
import { SETS, HOLD } from './w08-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w08-play.js';
export { PROOFS } from './w08-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'w08d1', title: 'A vine on an espalier', scene: 'sheet', blurb: 'The cerebellum beside the net of 1969, part for part: what fits, what is missing, and where one argument stops short.', load: () => import('./w08-d1.js') }),
  Object.freeze({ id: 'w08d2', title: 'Beacon fires', scene: 'real', blurb: 'A message over a hundred hills: how it fades, swells or arrives whole.', load: () => import('./w08-d2.js') }),
]);
