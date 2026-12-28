/**
 * Film rf22 of the CMRB foundations (book cmrbf), "The eye: optics, retina and receptive fields": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf22.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf22.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf22-sets.js and ./rf22-sets2.js; the
 * station's hold "Find the best spot" is the scene `spot`, after contrast. The eye has physical structure, but no approved
 * three-dimensional probe of an eye part exists (js/core/reason/structure.js lists rubisco, rh and kcsa), so the film opens none:
 * its room, mosaic and mound are analogies and optical diagrams, said so in its notes.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf22-play.js';
import { SETS1 } from './rf22-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, readings, createHold } from './rf22-sets2.js';
import { SB } from './rf22-kit.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf22-play.js';
export { PROOFS } from './rf22-rigor.js';
export { judge, readout, holdLayout, readings, createHold };

/** The hold "Find the best spot": the light disk's radius and the surround's width. */
export const HOLD = Object.freeze({
  id: 'spot', start: START, dials: DIALS, title: 'Find the best spot', createHold,
  goal: 'Bring the light disk within 1 percent of the radius that gives the largest response.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [-0.6, 1.7, 8.8], look: [-1.9, -0.6, 0], span: 7.8, phone: Object.freeze({ look: [SB.X + 0.6, -0.75, 0.15], span: 4.0 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf22d1', title: 'Counting photons', scene: 'mosaic', blurb: 'Rain gauges for cones: a funnel cannot tell where its rain came from, so one cone matches 600 nm light by 1.296 times the light at its peak and 528 nm by the same factor; two kinds of funnel compare, 0.796 against 1.844, and a mixture of 0.412 and 0.863 units matches 570 nm exactly; a float rises as I/(I + σ), 0.500, 0.909, 0.990, and a brass collar sliding σ up turns twelve decades of light into a 4.08 percent Weber step; many funnels into one tube buy ten times the signal for a tenth of the detail.', load: () => import('./rf22-d1.js') }),
  Object.freeze({ id: 'rf22d2', title: 'A broken picture', scene: 'holes', blurb: 'A leaded window with a missing pane: the optic disc leaves a hole 5.5° wide, 9.61 cm on a wall a metre away, which nothing reports and the brain completes; veins lie in front of the receptors and vanish because their shadows never move; and the eye jumps three times a second, 12 percent of its time in flight, so that nothing stays still long enough to fade.', load: () => import('./rf22-d2.js') }),
]);
