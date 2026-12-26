/**
 * Film c08 of Conscious Mind, Resonant Brain, "Attention and the ART Matching Rule": the module the book loads
 * (js/cinema/books/cmrb/reg/c08.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c08.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c08-sets.js and
 * ./c08-sets2.js; the hold (slide the prototype over the balances) is ./c08-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c08-play.js';
import { SETS1 } from './c08-sets.js';
import { SETS2 } from './c08-sets2.js';
import { BALANCE_HOLD } from './c08-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c08-play.js';
export { PROOFS } from './c08-rigor.js';

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: BALANCE_HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c08d1', title: 'Maps, learning and amnesia', scene: 'drifts', blurb: 'Many fonts poured into a few funnels and tied to one bell; a seed whose new root must not tear the old ones; and a library whose returns desk has burned: the case of HM.', load: () => import('./c08-d1.js') }),
  Object.freeze({ id: 'c08d2', title: 'Evidence for matching: the Ehrenstein disk and the thalamus', scene: 'balances', blurb: 'Puddles of brightness beside ink strokes predict a dark disk; lamps from the cortex above brighten the line ends instead; and an evidence wall where every finding is threaded to the balance it supports.', load: () => import('./c08-d2.js') }),
  Object.freeze({ id: 'c08d3', title: 'The counting rule of matching', scene: 'drifts', blurb: 'The shunting cell derived beat by beat, the four cases under a lens over dry straw, and why sounds hidden in noise are restored while silence is not.', load: () => import('./c08-d3.js') }),
]);
