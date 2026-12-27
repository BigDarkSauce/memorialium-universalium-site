/**
 * Film rf09 of the CMRB foundations (book cmrbf), "Energy, Lyapunov functions and the Cohen-Grossberg theorem": the module the
 * book loads (js/cinema/books/cmrbf/reg/rf09.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf09.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf09-sets.js and ./rf09-sets2.js; the
 * station's hold "Break the symmetry" is the scene `symmetry`, after the bridge to the dives.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf09-play.js';
import { SETS1 } from './rf09-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, createHold } from './rf09-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf09-play.js';
export { PROOFS } from './rf09-rigor.js';
export { judge, readout, holdLayout, createHold };

/** The hold "Break the symmetry": dials for c₁₂ and c₂₁ of the three-jar network; the board counts V's rises in 100 checks. */
export const HOLD = Object.freeze({
  id: 'symmetry', start: START, dials: DIALS, title: 'Break the symmetry', createHold,
  goal: 'Make V rise by setting the two links apart, then find a run with equal links in which V never rises.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [-1.7, 0.7, 9.6], look: [-1.7, -0.6, 0], span: 8.2, phone: Object.freeze({ look: [-2.3, -0.6, 0.1], span: 6.0 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf09d1', title: 'Memories as hollows', scene: 'rings', blurb: 'A content-addressable memory of six ±1 units: two patterns pressed into the weights W = p₁p₁ᵀ + p₂p₂ᵀ, both at energy −14; a cue with one mark wrong (E = −2) rolls into p₁; ΔE = −Δsᵢhᵢ proved with symmetric W; all 64 starts checked, four rest states; and why a tray pressed too often forgets.', load: () => import('./rf09-d1.js') }),
  Object.freeze({ id: 'rf09d2', title: 'Checking the theorem and its limits', scene: 'campfires', blurb: 'The three jars restarted twenty times: 0 rises in 2000 checks, all ending at (0.000, 0.303, 0.700) with jar 1 silenced; why a sample is not a proof; embers so faint a number rounds them to zero; and where the brain needs settling and where it needs rhythm.', load: () => import('./rf09-d2.js') }),
]);
