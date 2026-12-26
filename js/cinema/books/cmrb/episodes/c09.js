/**
 * Film c09 of Conscious Mind, Resonant Brain, "Learning categories: the ART cycle": the module the book loads
 * (js/cinema/books/cmrb/reg/c09.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c09.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c09-sets.js and
 * ./c09-sets2.js; the hold (vigilance and our letters) is ./c09-hold.js ALARM_HOLD.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c09-play.js';
import { SETS_A } from './c09-sets.js';
import { SETS_B } from './c09-sets2.js';
import { ALARM_HOLD } from './c09-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c09-play.js';
export { PROOFS } from './c09-rigor.js';

const SETS = Object.freeze({ ...SETS_A, ...SETS_B });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: ALARM_HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c09d1', title: 'Deriving ART from the Principle of Sufficient Reason', scene: 'crier', blurb: 'One wax stamp seals two different letters; a signet that keeps the first letter\'s impression shows the difference; a bell every ring hears, pulled by the mail itself; millraces whose drained reservoirs rebound.', load: () => import('./c09-d1.js') }),
  Object.freeze({ id: 'c09d2', title: 'Competitive learning fails; ART 1 learns the alphabet', scene: 'mercury-cups', blurb: 'A dune walks downwind until its first marker stands bare; brass stencils trimmed by chalk letters at two vigilances; a rack without trimming that recodes the same letter forever.', load: () => import('./c09-d2.js') }),
  Object.freeze({ id: 'c09d3', title: 'Symbols, prototypes, match tracking and the 5-4 structure', scene: 'crier', blurb: 'A mosaic and the name carved above it light together; coins worn into dies; a fulcrum nudged just past level by a wrong name; two bells sharing one rope, and the book\'s 2.4, 1.6 and 1.5 recomputed.', load: () => import('./c09-d3.js') }),
  Object.freeze({ id: 'c09d4', title: 'Hypothesis testing, deterministic laws and the brain\'s rhythms', scene: 'vigilance', blurb: 'A navigator\'s sand table where a rejected port\'s sand flows to the others; bell ringers pealing fast for agreement and tolling slow for reset; a brass valve oiling stiff springs.', load: () => import('./c09-d4.js') }),
  Object.freeze({ id: 'c09d5', title: 'Diseases of vigilance: autism, amnesia and Alzheimer\'s', scene: 'vigilance', blurb: 'The door apparatus jammed two ways, a key for every visitor or one key for all; a valve running dry; a courtyard of torches and guards who restrain each other.', load: () => import('./c09-d5.js') }),
]);
