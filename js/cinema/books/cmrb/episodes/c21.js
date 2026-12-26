/**
 * Film c21 of Conscious Mind, Resonant Brain, "Learning maps to navigate space": the module the book loads
 * (js/cinema/books/cmrb/reg/c21.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c21.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c21-sets.js and
 * ./c21-sets2.js; the hold (two picket fences crossed: turn one, add a third) is ./c21-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { PLAY, INDEX, CREDIT } from './c21-play.js';
import { SETS1 } from './c21-sets.js';
import { SETS2 } from './c21-sets2.js';
import { HOLD } from './c21-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c21-play.js';
export { PROOFS } from './c21-rigor.js';

/** This film's own anchors (concrete nouns, checked by js/core/cinema/metaphor.js with the station palette). */
export const ANCHORS = G('Walking and marking', A('footprints', 'the trace a walk leaves where it has been'), A('milestone', 'a stone that marks where all the cogs\' chalk marks meet'));

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c21d1', title: 'Cues, difference vectors and a hierarchy of identical maps', scene: 'honeycomb', blurb: 'A knotted cord of turns and runs that brings a ship home; a reel paid out between two buoys and stopped by a throttle; and wax moulds that take the shape of the brass stamps that press them hardest.', load: () => import('./c21-d1.js') }),
  Object.freeze({ id: 'c21d2', title: 'GRIDSmap, hexagons beat squares, and development', scene: 'ring-track', blurb: 'An iron sieve whose grates at any angle still drop gravel on a honeycomb; cisterns with two and three spouts in the rain; a measuring chain along a straight run; and a nest the pups leave at two and a half weeks.', load: () => import('./c21-d2.js') }),
  Object.freeze({ id: 'c21d3', title: 'Spectral spacing and grid modules', scene: 'cogs', blurb: 'The printed laws of Fig. 16.25 term by term on a film strip; hourglasses of ten speeds whose sand spans ever longer stretches; and a head-direction compass driving walking carousels.', load: () => import('./c21-d3.js') }),
  Object.freeze({ id: 'c21d4', title: 'Remapping, theta and three kinds of model', scene: 'surveyor', blurb: 'Stakes blurred by wind once the plan stops coming; oil that keeps the shutters quick; three looms that weave the same cloth by different means; and a printing press whose stronger stroke prints first.', load: () => import('./c21-d4.js') }),
  Object.freeze({ id: 'c21d5', title: 'SOVEREIGN and episodic memory', scene: 'surveyor', blurb: 'A knotted cord of turns and runs; pebbles dropped at a fork by two scouts and a signpost for the vote; and two rivers that each feed a counting house and a mill.', load: () => import('./c21-d5.js') }),
]);
