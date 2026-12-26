/**
 * Film c19 of Conscious Mind, Resonant Brain, "How prefrontal cortex works": the module the book loads (js/cinema/books/cmrb/reg/c19.js).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-c19.test.mjs. Built on the shared dive
 * kit (js/cinema/dive-kit.js) from the sets in ./c19-sets.js and ./c19-sets2.js; the hold (sate one food, switch a lesion) is
 * ./c19-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c19-play.js';
import { SETS1 } from './c19-sets.js';
import { SETS2 } from './c19-sets2.js';
import { HOLD } from './c19-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c19-play.js';
export { PROOFS } from './c19-rigor.js';

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c19d1', title: 'Desirability: satiation, MOTIVATOR and taste-drive cells', scene: 'lottery-lock', blurb: 'Two orchards and a full basket, a harbour bell that rings only for ships nobody expected, and a spice rack whose lamps of hunger dim as the meal goes on.', load: () => import('./c19-d1.js') }),
  Object.freeze({ id: 'c19d2', title: 'Availability, visual search and contextual cueing', scene: 'two-seesaws', blurb: 'Three wells and a pouch of pebbles that remembers the last five draws, a red poppy that pops out of the grass, and a gardener learning where the eggs are laid.', load: () => import('./c19-d2.js') }),
  Object.freeze({ id: 'c19d3', title: 'What-to-Where search and the meaning of word sequences', scene: 'sluice-sieve', blurb: 'A tower room of eight windows and a brass telescope, a stack of sieves primed from the top, and two strings of words that warm or chill the same dog.', load: () => import('./c19-d3.js') }),
]);
