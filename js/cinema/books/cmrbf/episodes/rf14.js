/**
 * Film rf14 of the CMRB foundations (book cmrbf), "Probability, distributions, the Gaussian and surprise": the module the book
 * loads (js/cinema/books/cmrbf/reg/rf14.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf14.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf14-sets.js and ./rf14-sets2.js;
 * the station's hold "Build the bell" is the scene `build`, after the pegboard.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf14-play.js';
import { SETS1 } from './rf14-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, createHold, advance, readings } from './rf14-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf14-play.js';
export { PROOFS } from './rf14-rigor.js';
export { judge, readout, holdLayout, createHold, advance, readings };

/** The hold "Build the bell": rows of nails and each nail's bias; the heaps, the board's bars and the chalk bell answer. */
export const HOLD = Object.freeze({
  id: 'build', start: START, dials: DIALS, title: 'Build the bell', createHold, grains: true,
  goal: 'Bring the largest gap between bins and chalk bell below 0.005 with fair nails, then with every nail biased 0.9.',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, prev, mix, time),
  camera: Object.freeze({ pos: [-1.2, 0.9, 9.6], look: [-1.9, -0.4, 0], span: 7.8, phone: Object.freeze({ look: [-3.45, 0.05, 0.1], span: 3.8 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf14d1', title: 'Noise and averaging', scene: 'pegboard', blurb: 'Lamps on a stone wall before a column in fog: the noise of a mean falls as σ/√n, 1.0000, 0.5000, 0.2500, 0.1250 for 1, 4, 16, 64 looks; a threshold trades false alarms against misses; and a gust that dims every lamp at once, a smear on the glass and a squaring before the average are what no averaging removes.', load: () => import('./rf14-d1.js') }),
  Object.freeze({ id: 'rf14d2', title: 'Surprise and information', scene: 'fog', blurb: 'A stone corridor of yes/no doors: an outcome of chance 1/8 lies three doors deep, surprise must be −log p because independent surprises add, entropy is the average of the doors, 1.7500 for (½, ¼, ⅛, ⅛) met exactly by a door code, largest when all are equal; and the one room that bits cannot value.', load: () => import('./rf14-d2.js') }),
]);
