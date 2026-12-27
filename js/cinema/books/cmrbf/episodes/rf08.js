/**
 * Film rf08 of the CMRB foundations (book cmrbf), "Systems of equations and the phase plane": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf08.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf08.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf08-sets.js and ./rf08-sets2.js;
 * the station's hold "Share or choose" is the scene `share`, after the bridge to the brain's pairs.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf08-play.js';
import { SETS1 } from './rf08-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout } from './rf08-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf08-play.js';
export { PROOFS } from './rf08-rigor.js';
export { judge, readout, holdLayout };

/** The hold "Share or choose": a dial for the inhibition a and one for how far the two starts sit from the diagonal. */
export const HOLD = Object.freeze({
  id: 'share', start: START, dials: DIALS, title: 'Share or choose', grains: true,
  goal: 'Find the inhibition a at which sharing turns into choosing: below it both starts end at one point, above it they end at different winners.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [-2.5, 0.5, 7.8], look: [-2.5, -0.7, 0], span: 6.4, phone: Object.freeze({ look: [-2.6, -0.75, 0.1], span: 5.8 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf08d1', title: 'The fire and its ash', scene: 'lens', blurb: 'The Gierer-Meinhardt reaction without diffusion, step by step: its terms, the flat steady state (2, 2), the Jacobian [[1, −1], [4, −2]] with trace −1 and det 2, a stable focus with eigenvalues −0.5 ± 1.3229i that a disturbed hearth spirals back into, and why such a stable reaction is where Turing patterns begin (D_y above 11.66, proved later).'.replace('D_y', 'Dᵧ'), load: () => import('./rf08-d1.js') }),
  Object.freeze({ id: 'rf08d2', title: 'Pairs of channels and honest reductions', scene: 'tomodels', blurb: 'The gated dipole as a slow plane: fast cells, slow transmitter gates 0.4 and 0.667, the ON output 0.267, the rebound 0.133 when the input stops and its decay at rate 1.5 measured from the time course; then when 2n cells honestly reduce to two variables, and when a pattern breaks the reduction.', load: () => import('./rf08-d2.js') }),
]);
