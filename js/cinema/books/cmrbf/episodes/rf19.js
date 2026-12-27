/**
 * Film rf19 of the CMRB foundations (book cmrbf), "The action potential: Hodgkin and Huxley": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf19.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf19.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf19-sets.js and ./rf19-sets2.js;
 * the station's hold "Find the threshold" is the scene `dials`, after the rate scenes.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf19-play.js';
import { SETS1 } from './rf19-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, readings } from './rf19-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf19-play.js';
export { PROOFS } from './rf19-rigor.js';
export { judge, readout, holdLayout, readings };

/** The hold "Find the threshold": the first pulse's strength and length, and a second pulse 10 ms later; traps and trace answer. */
export const HOLD = Object.freeze({
  id: 'dials', start: START, dials: DIALS, title: 'Find the threshold', grains: true,
  goal: 'Fire exactly one spike with a 1 ms pulse within 5% above the least that works; then make the pulse 10 ms later fire again.',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, prev, mix, time ?? 0),
  camera: Object.freeze({ pos: [-1.3, 1.4, 9.6], look: [-2.3, -0.8, 0], span: 7.6, phone: Object.freeze({ look: [-3.9, -1.15, 0.3], span: 3.6 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf19d1', title: 'The step a spike demands', scene: 'sluice', blurb: 'A chalk hand steps the cistern\'s run in strides: under a steady 10 μA/cm², Euler and RK4 at 0.05 ms both survive (peaks 41.5 and 40.1 mV), Euler blows up at 0.08 ms and both at 0.1 ms; not the fastest gate but the voltage\'s own time constant C/g, 0.027 ms at the spike, sets the limit, and the brief spike lets a step somewhat past it through; the first spike at 1.902 ms, and how far coarse steps miss it.', load: () => import('./rf19-d1.js') }),
  Object.freeze({ id: 'rf19d2', title: 'Two variables', scene: 'bucket', blurb: 'A glass marble on an upright table with a ridge of sand along the cubic: FitzHugh-Nagumo with a = 0.7, b = 0.8, ε = 0.08; one equilibrium for every input, kicks of 0.6 leaping where 0.4 returns (a steep threshold, not a sharp one); the trace vanishing at I = 0.3313 and 1.4187, a Hopf bifurcation, a cycle of period 39.47 at I = 0.5; mostly slow drift, and what two variables cannot say.', load: () => import('./rf19-d2.js') }),
]);

/**
 * Structures a scene can open in 3D (the film's "In 3D" chip; the probe and view are in the closed lists of js/core/reason/structure.js).
 * In `spike` potassium carries current out while sodium comes in. KcsA is a bacterial channel crystallised closed, standing for the
 * potassium-channel family; it has no voltage sensor and shows no voltage gating: its filter shows why K+ passes and Na+ does not,
 * and that the filter holds two K+ at a time.
 */
export const STRUCTURES = Object.freeze([Object.freeze({ scene: 'spike', probe: 'kcsa', view: 'filter', title: 'The potassium channel\'s filter (a bacterial one, crystallised closed)' })]);
