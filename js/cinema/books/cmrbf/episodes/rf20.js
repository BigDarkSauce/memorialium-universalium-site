/**
 * Film rf20 of the CMRB foundations (book cmrbf), "Synapses, transmitters, habituation and the gated dipole": the module the book
 * loads (js/cinema/books/cmrbf/reg/rf20.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf20.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf20-sets.js and ./rf20-sets2.js; the
 * station's hold "Make a rebound" is the scene `dials`, after the weirs. No scene's subject is a potassium channel, so the film
 * opens no 3D structure.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf20-play.js';
import { SETS1 } from './rf20-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, readings, advance, createHold } from './rf20-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf20-play.js';
export { PROOFS } from './rf20-rigor.js';
export { judge, readout, holdLayout, readings, advance, createHold };

/** The hold "Make a rebound": tonic arousal I, phasic input J and refill rate A on the twin stores. */
export const HOLD = Object.freeze({
  id: 'dials', start: START, dials: DIALS, title: 'Make a rebound', createHold,
  goal: 'Make a rebound bigger than the ON response; then a setting with no rebound at all.',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, prev, mix, time ?? 0),
  camera: Object.freeze({ pos: [-1.0, 1.6, 9.6], look: [-2.2, -0.8, 0], span: 7.8, phone: Object.freeze({ look: [-3.9, -1.0, 0.3], span: 4.4 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf20d1', title: 'What habituation computes', scene: 'wheel', blurb: 'The cistern\'s wheel bursts at every change: a step from 1 to 3 jumps by 1.0 and settles only 0.25 higher, four times less, as (A + new S)/A says; on a slow falling ramp the output rises while the input falls, so the gate is no derivative; which marks of behavioural habituation the law gives (decline, recovery, faster decline under stronger input) and which it cannot (dishabituation, faster recovery after frequent input, the intensity rule); and why a depleting gate stays bounded (0.9 at S = 9, 0.99 at S = 99) while a facilitating one runs away to 443 in ten units.', load: () => import('./rf20-d1.js') }),
  Object.freeze({ id: 'rf20d2', title: 'Modulators', scene: 'flood', blurb: 'A slow hand on the globe valve of the common pipe: dopamine, acetylcholine, noradrenaline and serotonin come from small groups of cells, spread widely and act over seconds; in the dipole the arousal I carries no message of its own yet sets every response; the same rise of I strengthens ON below the crest and weakens it above (state dependence); a faster refill A shrinks every rebound as 1/A; which modulator moves which knob is open.', load: () => import('./rf20-d2.js') }),
]);
