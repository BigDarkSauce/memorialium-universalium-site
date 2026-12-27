/**
 * Film rf15 of the CMRB foundations (book cmrbf), "Bayes' rule and signal detection": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf15.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf15.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf15-sets.js and ./rf15-sets2.js;
 * the station's hold "Place the wall" is the scene `place`, after the crossing threads.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf15-play.js';
import { SETS1 } from './rf15-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, readings } from './rf15-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf15-play.js';
export { PROOFS } from './rf15-rigor.js';
export { judge, readout, holdLayout, readings };

/** The hold "Place the wall": the signal's prior, a miss's cost and the wall; heaps, wall and the board's score answer. */
export const HOLD = Object.freeze({
  id: 'place', start: START, dials: DIALS, title: 'Place the wall', grains: true,
  goal: 'Slide the wall to within 0.001 of the best place for the prior and cost you dialled (d′ = 1).',
  judge, readout, layout: (state, prev, mix, time) => holdLayout(state, prev, mix, time),
  camera: Object.freeze({ pos: [-1.3, 1.5, 9.6], look: [-2.0, -0.6, 0], span: 7.6, phone: Object.freeze({ look: [-2.25, -0.55, 0.0], span: 5.9 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf15d1', title: 'The ideal observer', scene: 'thread', blurb: 'A brass balance whose fulcrum slides along a stone rail: the log likelihood ratio d(x − d/2) is a straight line, so the best rule is a wall at c* = d/2 + ln β/d, 0.5000 for equal priors and 1.8863 for a rare signal; the scores 0.6915, 0.8138 and 0.8000; a forced choice that needs no wall, 75 percent at d′ 0.9539; number told by ratio, 8 against 10 like 16 against 20.', load: () => import('./rf15-d1.js') }),
  Object.freeze({ id: 'rf15d2', title: 'Detection in the brain', scene: 'wall', blurb: 'A reading lens over the tinted heap against a hand on the glass wall: a lens on the signal raises d′, a lens over both heaps does not, a moved wall changes only the criterion; a cueing test that tells them apart; vigilance as a wall on a match ratio, moved trial by trial, and the place where the analogy fails; and where the likelihoods of Bayes\' rule come from.', load: () => import('./rf15-d2.js') }),
]);
