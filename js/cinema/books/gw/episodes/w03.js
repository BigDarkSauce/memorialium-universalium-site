/**
 * Film w03 of Grossberg's works (book gw): "Three bowls, no visitor" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w03.test.mjs. Built on the shared dive kit
 * from ./w03-sets.js. The dives w03d1 to w03d4 open from the scenes named in DEEPER; their tests are tests/cinema-w03d.test.mjs.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w03-play.js';
import { SETS, HOLD } from './w03-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w03-play.js';
export { PROOFS } from './w03-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'w03d1', title: 'Three bowls: the proof', scene: 'blend', blurb: 'Why the shares must settle at all, step by step with the premises: one-way gates round a sheepfold.', load: () => import('./w03-d1.js') }),
  Object.freeze({ id: 'w03d2', title: 'Long pipe, slow leak', scene: 'limits', blurb: 'Why a delay can help forgetting, what a straight-line approximation loses, and where a delay does harm.', load: () => import('./w03-d2.js') }),
  Object.freeze({ id: 'w03d3', title: 'A plough and its banks', scene: 'frozen', blurb: 'What a wave that goes round keeps of a learned order, what a burst spoils, and the field turned upside down.', load: () => import('./w03-d3.js') }),
  Object.freeze({ id: 'w03d4', title: 'Wind from its own fire', scene: 'self', blurb: 'A cell that feeds itself can rest in two places; a printed theorem allowed one. How it was found.', load: () => import('./w03-d4.js') }),
]);
