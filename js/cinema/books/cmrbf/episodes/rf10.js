/**
 * Film rf10 of the CMRB foundations (book cmrbf), "Bifurcations, thresholds and hysteresis": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf10.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf10.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf10-sets.js and ./rf10-sets2.js; the
 * station's hold "Make a memory switch" is the scene `memory`, after the bridge to the dives.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf10-play.js';
import { SETS1 } from './rf10-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, createHold, advance } from './rf10-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf10-play.js';
export { PROOFS } from './rf10-rigor.js';
export { judge, readout, holdLayout, createHold, advance };

/** The hold "Make a memory switch": dials for the gain w and the input I; the lamp remembers between moves. */
export const HOLD = Object.freeze({
  id: 'memory', start: START, dials: DIALS, title: 'Make a memory switch', createHold,
  goal: 'Open a loop (w > 4), light the lamp with a pulse and leave it lit at I = 0, then switch it off with a negative pulse.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [-0.7, 0.7, 9.0], look: [-0.9, -0.8, 0], span: 7.6, phone: Object.freeze({ look: [-2.2, -0.75, 0.15], span: 6.0 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf10d1', title: 'Bottlenecks and early warning', scene: 'dunes', blurb: 'Hourglasses with narrowing necks: the passage time (2/√r) arctan(10/√r), 31.22, 15.51, 7.65 against π/√r; quadrupling r halves it; recovery slowing to a time constant of 5 before a fold, and the warnings it gives; and why a simulated diagram can put a jump at 0.45 instead of 0.415.', load: () => import('./rf10-d1.js') }),
  Object.freeze({ id: 'rf10d2', title: 'Thresholds in the brain models', scene: 'switch', blurb: 'Mercury jars with a chalk line: (A + m)x² − Bx + AK² = 0 derived from the recurrent shunting network, stored levels 0.905, 0.472, 0.319, 0.240 and thresholds near 0.0040; storage lost in a fold past K = 1.508, 1.091, 0.898; two sand heaps whose summit glides or leaps; and what thresholds buy and risk.', load: () => import('./rf10-d2.js') }),
]);
