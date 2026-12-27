/**
 * Film rf04 of the CMRB foundations (book cmrbf), "First-order differential equations: approach and decay": the module the
 * book loads (js/cinema/books/cmrbf/reg/rf04.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf04.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf04-sets.js and ./rf04-sets2.js;
 * the station's hold "Set the gate" is the scene `dial`, right after the gate's step is derived.
 */
import { makeDive } from '../../../dive-kit.js';
import { gateLabels } from './rf01-play.js';
import { PLAY, INDEX, CREDIT, OBJ, PAT } from './rf04-play.js';
import { SETS1 } from './rf04-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, GPOS } from './rf04-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf04-play.js';
export { PROOFS } from './rf04-rigor.js';
export { judge, readout, holdLayout };

/** The hold "Set the gate": one dial for S₁ (from S₀ = 1, A = B = 1); won when the habituated output is 0.8 (S₁ = 4). */
export const HOLD = Object.freeze({
  id: 'gate', start: START, dials: DIALS, title: 'Set the gate', grains: true,
  goal: 'Turn the stepped-up signal until the habituated output reaches 0.8, and read the overshoot and undershoot as you turn.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [0.6, 0.4, 7.4], look: [0.4, -0.3, 0], span: 5, phone: Object.freeze({ look: [GPOS[0], GPOS[1] + 0.25, 0], span: 3.6 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf04d1', title: 'Three vessels and a sieve', scene: 'wheel', blurb: 'One tap feeds a cup, a cistern and a lake behind a dam: the cup is at its balance long before the lake has moved, which is the quasi-steady state and where it fails; a sieve over the lake learns only while open; and sixty graded cisterns time many delays.', load: () => import('./rf04-d1.js') }),
  Object.freeze({ id: 'rf04d2', title: 'Where the transmitter model stops', scene: 'wheel', blurb: 'A tired store recovers along one exponential whatever its use; real synapses recover with a fast and a slow part, as a second reserve pool would give; what survives with one pool, and why the factor B − y cannot go.', load: () => import('./rf04-d2.js') }),
]);
