/**
 * Film rf05 of the CMRB foundations (book cmrbf), "Simulating change: Euler, Runge-Kutta and the stable step": the module the
 * book loads (js/cinema/books/cmrbf/reg/rf05.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf05.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf05-sets.js and ./rf05-sets2.js;
 * the station's hold "Find the stable step" is the scene `dial`, right after the stability limit is derived.
 */
import { makeDive } from '../../../dive-kit.js';
import { gateLabels } from './rf01-play.js';
import { PLAY, INDEX, CREDIT, OBJ, PAT } from './rf05-play.js';
import { SETS1 } from './rf05-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout } from './rf05-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf05-play.js';
export { PROOFS } from './rf05-rigor.js';
export { judge, readout, holdLayout };

/** The hold "Find the stable step": dials for Euler's and RK4's steps on dx/dt = −10 x; won at the largest decaying step of each. */
export const HOLD = Object.freeze({
  id: 'step', start: START, dials: DIALS, title: 'Find the stable step', grains: true,
  goal: 'Turn each dial to the largest step, in hundredths, whose iterates still die away: Euler\'s first, then RK4\'s. On the way, set Euler to 0.20 and watch a swing that never dies.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [-0.9, 0.4, 7.4], look: [-0.9, -0.3, 0], span: 5, phone: Object.freeze({ look: [-0.9, -0.15, 0], span: 4.8 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf05d1', title: 'Checking against the truth', scene: 'compasses', blurb: 'RK4 on the shunting cell against its exact answer, 0.432330 against 0.432332; Euler walking an oscillator off its circle, radius 1.3681 after one turn; and how to choose a step for frames true to three decimals.', load: () => import('./rf05-d1.js') }),
  Object.freeze({ id: 'rf05d2', title: 'Stiffness and the fastest rate', scene: 'bucket', blurb: 'The brightest cell sets the step; a lock basin behind a giant paddle shows stiffness; a keeper who balances the end of each interval never explodes but is not always right; and the basin replaced by its balance level.', load: () => import('./rf05-d2.js') }),
  Object.freeze({ id: 'rf05d3', title: 'Trusting a run', scene: 'walk', blurb: 'A surveyor\'s plumb line, spirit level and chain: closed forms, an invariant total of 0.900 and halving; a late capture that only finite precision makes; and frames read from stored samples, the same whichever way you arrive.', load: () => import('./rf05-d3.js') }),
]);
