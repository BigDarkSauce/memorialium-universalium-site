/**
 * Film c12 of Conscious Mind, Resonant Brain, "Object motion": the module the book loads (js/cinema/books/cmrb/reg/c12.js).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-c12.test.mjs. Built on the shared
 * dive kit (js/cinema/dive-kit.js) from the sets in ./c12-sets.js and ./c12-sets2.js; the hold (two dunes) is
 * ./c12-hold.js DUNE_HOLD.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c12-play.js';
import { SETS_A } from './c12-sets.js';
import { SETS_B } from './c12-sets2.js';
import { DUNE_HOLD } from './c12-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c12-play.js';
export { PROOFS } from './c12-rigor.js';

const SETS = Object.freeze({ ...SETS_A, ...SETS_B });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: DUNE_HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c12d1', title: 'The G-wave, step by step: the 2K limit and the equal half-time', scene: 'formotion', blurb: 'A cell that rises and fades; one dune whose summit never moves; two dunes handing their summit across; a bridge that holds below 2K and breaks past it; nested dunes that meet only at the middle; the book\'s two slips with the computed truth.', load: () => import('./c12-d1.js') }),
  Object.freeze({ id: 'c12d2', title: 'Feature tracking, Korte\'s laws and Ternus displays', scene: 'two-rivers', blurb: 'An ember leopard whose outline sparks forward; a mill whose gears turn only when pond and race push together; lamps that hand their glow over through smoke, element by element or as a group.', load: () => import('./c12-d2.js') }),
  Object.freeze({ id: 'c12d3', title: 'Scales, induced motion and the slow time course of capture', scene: 'plaid', blurb: 'Rain gauges capped to equal openings that read a squall\'s speed; wax beads melting outward from a candle; an hourglass that stops three ribbons at 167 ms.', load: () => import('./c12-d3.js') }),
  Object.freeze({ id: 'c12d4', title: 'Barberpoles, transparency and the chopsticks', scene: 'tuning-forks', blurb: 'Two salt pans pulling a pointer that snaps; two panes of ice whose drifts split by depth; crossed glass rods that slide together or apart.', load: () => import('./c12-d4.js') }),
  Object.freeze({ id: 'c12d5', title: 'Reference frames, Johansson\'s dots and probabilistic decisions', scene: 'tuning-forks', blurb: 'Gold sand poured and scooped on a ring of bins; two embers on two layers of glass; a ring of mercury wells behind an iron gate; and why Bayes\' rule alone explains nothing.', load: () => import('./c12-d5.js') }),
]);
