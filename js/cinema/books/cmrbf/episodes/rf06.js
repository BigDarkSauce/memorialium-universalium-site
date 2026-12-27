/**
 * Film rf06 of the CMRB foundations (book cmrbf), "Vectors, dot products and normalisation": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf06.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf06.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf06-sets.js and ./rf06-sets2.js;
 * the station's hold "Keep the pattern, change the light" is the scene `light`, right after the shunting equilibrium.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, OBJ, PAT, gateLabels } from './rf06-play.js';
import { SETS1 } from './rf06-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout } from './rf06-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf06-play.js';
export { PROOFS } from './rf06-rigor.js';
export { judge, readout, holdLayout };

/** The hold "Keep the pattern, change the light": three input dials and a brightness dial on the shunting tray. */
export const HOLD = Object.freeze({
  id: 'light', start: START, dials: DIALS, title: 'Keep the pattern, change the light', grains: true,
  goal: 'Set the three inputs so the columns keep the pattern (2, 1, 3), a cosine of 0.99 or more at ×1 and at ×1000; then turn the brightness to the first whole value whose total passes 0.95 B.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [-2.6, 0.5, 7.6], look: [-3.3, -0.6, 0], span: 5, phone: Object.freeze({ look: [-3.7, -0.5, 0.2], span: 4.3 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf06d1', title: 'Components, apertures and the population vector', scene: 'shadow', blurb: 'The part of (3, 4) along (1, 1) derived by perpendicularity, (3.50, 3.50); a slit that sees only the normal component of a moving edge, and two slits that fix it at (1.414, 0); ropes from tuned cells pulling a ring to 30.00 degrees, and how clustered posts bias it.', load: () => import('./rf06-d1.js') }),
  Object.freeze({ id: 'rf06d2', title: 'The fuzzy AND and ART\'s two tests', scene: 'tray', blurb: 'Two brass stencils over a lamp: light passes where both are open, the minimum; ART\'s choice 0.667 against 0.444 and its match 0.500 against 1.000 rank two templates in opposite orders, and vigilance settles which one resonates.', load: () => import('./rf06-d2.js') }),
]);
