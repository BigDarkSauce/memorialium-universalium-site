/**
 * Film rf11 of the CMRB foundations (book cmrbf), "Oscillations, limit cycles and synchrony": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf11.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf11.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf11-sets.js and ./rf11-sets2.js; the
 * station's hold "Birth of a rhythm" is the scene `birth`, after the bridge to the dives.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf11-play.js';
import { SETS1 } from './rf11-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, createHold, advance } from './rf11-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf11-play.js';
export { PROOFS } from './rf11-rigor.js';
export { judge, readout, holdLayout, createHold, advance };

/** The hold "Birth of a rhythm": one dial for the Brusselator's b (a = 1); the kettle's steam and the board's loop answer. */
export const HOLD = Object.freeze({
  id: 'birth', start: START, dials: DIALS, title: 'Birth of a rhythm', createHold,
  goal: 'Raise b past the onset (the trace b − 2 crosses zero), set the half-amplitude between 0.2 and 0.5, then turn b below 2.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [-0.4, 0.8, 9.0], look: [-1.0, -0.6, 0], span: 7.4, phone: Object.freeze({ look: [-2.1, -0.75, 0.15], span: 6.0 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf11d1', title: 'Rivals in a ring', scene: 'metronome', blurb: 'Three bonfires that steal each other\'s fuel: May and Leonard\'s cyclic competition, its interior point 0.3226 with eigenvalues −1 and 0.0161 ± 0.1397i, a blaze that passes round the ring at t = 3.8, 53.9, 120.5, 250.8, lingering longer each time, the rounding that would end it, and why a memory built on symmetric competition never cycles.', load: () => import('./rf11-d1.js') }),
  Object.freeze({ id: 'rf11d2', title: 'Locking and synchrony', scene: 'kettle', blurb: 'Two metronomes on a plank on two cans: φ′ = Δω − 2K sin φ derived, locking at 30.0 degrees, slipping every 2.810 when the gap is too wide; fireflies on one tree and the order parameter of a crowd, 0.815 at three times the threshold; and two lamps that tire in turn, a rivalry born of slow adaptation.', load: () => import('./rf11-d2.js') }),
]);
