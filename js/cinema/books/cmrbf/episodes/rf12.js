/**
 * Film rf12 of the CMRB foundations (book cmrbf), "Diffusion, filling-in and Turing patterns": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf12.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf12.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf12-sets.js and ./rf12-sets2.js; the
 * station's hold "Space the fires" is the scene `fires`, after the bridge to the dives.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf12-play.js';
import { SETS1 } from './rf12-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, createHold, advance } from './rf12-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf12-play.js';
export { PROOFS } from './rf12-rigor.js';
export { judge, readout, holdLayout, createHold, advance };

/** The hold "Space the fires": one dial for the smoke's spread Dy on 60 cells; the meadow's fires and the board's profile answer. */
export const HOLD = Object.freeze({
  id: 'fires', start: START, dials: DIALS, title: 'Space the fires', createHold,
  goal: 'Find the threshold: see the meadow burn evenly below Dy = 11.66 and break into fires above it; then set Dy so that exactly five fires stand.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [-1.2, 0.9, 9.4], look: [-1.6, -0.7, 0], span: 7.8, phone: Object.freeze({ look: [-3.7, -1.25, 0.3], span: 4.4 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf12d1', title: 'Modes and their decay', scene: 'ink', blurb: 'Sand ripples flattening under trickling water: the cosines that only shrink, their rates 0.0246 to 3.9754 on 20 cells, mode 1 keeping 0.7817 after ten units exactly as e^(−10λ) says, fine detail gone 161 times faster than the swell, and a brass rod whose continuous rates part from the cells\' at the finest scale.', load: () => import('./rf12-d1.js') }),
  Object.freeze({ id: 'rf12d2', title: 'Patterns from spreading', scene: 'wax', blurb: 'Campfires whose smoke runs far: the flat state stable alone, the determinant that must turn negative, the threshold Dy > 11.66 derived from 3 + 2√2, the band of wavelengths 7.16 to 17.44 with the fastest at 10.83, peaks 3, 5, 12 on longer meadows in our seeded run, and what such spacing cannot explain.', load: () => import('./rf12-d2.js') }),
]);
