/**
 * Film c14 of Conscious Mind, Resonant Brain, "The laminar cortex": the module the book loads
 * (js/cinema/books/cmrb/reg/c14.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c14.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c14-sets.js and
 * ./c14-sets2.js; the hold (prime, group, cross over on one loom column) is ./c14-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c14-play.js';
import { SETS1 } from './c14-sets.js';
import { SETS2 } from './c14-sets2.js';
import { HOLD } from './c14-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c14-play.js';
export { PROOFS } from './c14-rigor.js';

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c14d1', title: 'A universal code and two paths into layer 4', scene: 'trough', blurb: 'An arch that holds itself up on its own shelves; a trough that keeps ratios; a lamp with a switch and a dimmer; and two springs whose slight bias helps a dim bulb and dims a bright one.', load: () => import('./c14-d1.js') }),
  Object.freeze({ id: 'c14d2', title: 'Self-similar hierarchy, one model for many data, learning without awareness', scene: 'pedestals', blurb: 'Two sieves of one weave and different reach; a brass balance whose flankers lift a light pan and sink a heavy one; a lantern that shields a target from its mask; and a courtyard rim worn smooth though nobody watched.', load: () => import('./c14-d2.js') }),
]);
