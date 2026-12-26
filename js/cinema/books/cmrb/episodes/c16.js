/**
 * Film c16 of Conscious Mind, Resonant Brain, "Reaching, hearing and speaking": the module the book loads
 * (js/cinema/books/cmrb/reg/c16.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c16.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c16-sets.js and
 * ./c16-sets2.js; the hold (one drum for three sledges) is ./c16-hold.js YOKE_HOLD.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c16-play.js';
import { SETS_A } from './c16-sets.js';
import { SETS_B } from './c16-sets2.js';
import { YOKE_HOLD } from './c16-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c16-play.js';
export { PROOFS } from './c16-rigor.js';

const SETS = Object.freeze({ ...SETS_A, ...SETS_B });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: YOKE_HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c16d1', title: 'Velocity profiles, VAM calibration and Newtonian forces', scene: 'yoke', blurb: 'Honey from two ladles pouring one curve at two sizes; chalk curves whose symmetry rises with speed; a balance trued by a file; a puppet on pulleys held between two springs.', load: () => import('./c16-d1.js') }),
  Object.freeze({ id: 'c16d2', title: 'Motor equivalence, DIVA and auditory neglect', scene: 'yoke', blurb: 'An iron arm steering an unmeasured stick to a lighthouse; a potter\'s rim reached from wherever the finger was; a stage whose left lantern has gone out.', load: () => import('./c16-d2.js') }),
  Object.freeze({ id: 'c16d3', title: 'Streams, chunks and speaker normalisation', scene: 'harmonic-sieve', blurb: 'Terraces whose gates part two voices; pearls that forget or keep their order; three voices slid on brass rails to one key; glass panes that shift a voice by its anchor.', load: () => import('./c16-d3.js') }),
]);
