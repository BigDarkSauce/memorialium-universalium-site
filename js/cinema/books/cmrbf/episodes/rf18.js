/**
 * Film rf18 of the CMRB foundations (book cmrbf), "The membrane: ions, potentials and the membrane equation": the module the
 * book loads (js/cinema/books/cmrbf/reg/rf18.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf18.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf18-sets.js and ./rf18-sets2.js;
 * the station's hold "Divide, don't subtract" is the scene `dials`, after hyperpolarising inhibition.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf18-play.js';
import { SETS1 } from './rf18-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, readings } from './rf18-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf18-play.js';
export { PROOFS } from './rf18-rigor.js';
export { judge, readout, holdLayout, readings };

/** The hold "Divide, don't subtract": gₑ, gᵢ and the drain's level Eᵢ on the cistern; cistern, drains and board answer. */
export const HOLD = Object.freeze({
  id: 'dials', start: START, dials: DIALS, title: 'Divide, don\'t subtract', grains: true,
  goal: 'Find the Eᵢ at which inhibition alone moves the cell 0 mV; then set gₑ and gᵢ for a rise of 23.33 mV.',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, prev, mix, time ?? 0),
  camera: Object.freeze({ pos: [-1.3, 1.4, 9.6], look: [-2.3, -0.6, 0], span: 7.6, phone: Object.freeze({ look: [-3.6, -0.75, 0.3], span: 4.2 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf18d1', title: 'The resting compromise', scene: 'tray', blurb: 'A brass bar hung on iron springs from brackets at the ions\' reversal potentials: the Goldman-Hodgkin-Katz equation, chloride inverted, puts rest at −69.6 mV, a spike\'s peak at +51.1 and potassium alone at −89.1; the weighted average of conductances proved between its extremes, −35.00, −23.33, −0.69 mV, and where linear springs part from the logarithm (−83.7 against −69.6); the pump that re-winds the anchors, a steady state and not an equilibrium.', load: () => import('./rf18-d1.js') }),
  Object.freeze({ id: 'rf18d2', title: 'Where shunting is real', scene: 'drain', blurb: 'A hewn stone trough of twelve cisterns, a dendrite with its soma at the end: a drain at the soma keeps 0.60 of an input\'s lift, on the path 0.70, at the input 0.75, beyond it 0.98; GABA-A, a chloride channel whose reversal sits near rest, and chloride loading that makes inhibition alone excite (5.00, 10.00 mV) while it still divides; what one compartment leaves out and what survives.', load: () => import('./rf18-d2.js') }),
]);

/**
 * Structures a scene can open in 3D (the film's "In 3D" chip; the probe and view are in the closed lists of js/core/reason/structure.js).
 * In `tray` the gate stands for open channels; KcsA's file is the closed state, a bacterial channel standing for the potassium-channel
 * family, with no voltage sensor: the cut-away shows its pore, the filter that holds two K+ at a time, and its closed gate.
 */
export const STRUCTURES = Object.freeze([Object.freeze({ scene: 'tray', probe: 'kcsa', view: 'cut', title: 'The potassium channel (a bacterial one, crystallised closed)' })]);
