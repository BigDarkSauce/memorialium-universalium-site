/**
 * Film rf16 of the CMRB foundations (book cmrbf), "Psychophysics: thresholds, Weber, Fechner and contrast": the module the
 * book loads (js/cinema/books/cmrbf/reg/rf16.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf16.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf16-sets.js and ./rf16-sets2.js;
 * the station's hold "Silence the uniform light" is the scene `silence`, after the Mach bands.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf16-play.js';
import { SETS1 } from './rf16-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, readings } from './rf16-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf16-play.js';
export { PROOFS } from './rf16-rigor.js';
export { judge, readout, holdLayout, readings };

/** The hold "Silence the uniform light": the centre B, the surround C and how many jars get more light; jars and board answer. */
export const HOLD = Object.freeze({
  id: 'silence', start: START, dials: DIALS, title: 'Silence the uniform light', grains: true,
  goal: 'Set B and C so that uniform light leaves all five jars at zero; then light more jars and watch the pattern.',
  judge, readout, layout: (state, prev, mix) => holdLayout(state, prev, mix),
  camera: Object.freeze({ pos: [-1.3, 1.4, 9.6], look: [-2.1, -0.6, 0], span: 7.6, phone: Object.freeze({ look: [-3.9, 0.0, 0.35], span: 4.5 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf16d1', title: 'Measuring sensation', scene: 'candles', blurb: 'A glass staircase over a floor that brightens by ratios: Weber\'s law integrated step by step gives S = k ln(I/I₀), 0, 2.3026, 4.6052, 6.9078 at 1, 10, 100, 1000, but only if every step is felt alike; a curved glass ramp beside it for Stevens\' power law, brightness ×2 and ×8 giving 1.2570 and 1.9862, a shock ×2 giving 11.3137; ratios to differences against ratios to ratios; and whether sensation can be measured at all.', load: () => import('./rf16-d1.js') }),
  Object.freeze({ id: 'rf16d2', title: 'Weber\'s law from a shunting network', scene: 'ratios', blurb: 'Mercury jars on one shared tray: x = B Iᵢ/(A + I) keeps 1 : 2 : 1 at every scale, totals 0.8000, 0.9756, 0.9975 under the rim, while jars on separate trays fill to the brim; a brass slide rule for the shift property, a background five times larger sliding the curve by ln 5 = 1.609; and where the explanation stops: receptors, a mistuned surround, number.', load: () => import('./rf16-d2.js') }),
]);
