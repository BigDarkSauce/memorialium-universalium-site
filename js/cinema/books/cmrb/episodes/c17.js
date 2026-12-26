/**
 * Film c17 of Conscious Mind, Resonant Brain, "Working memory, numbers and chunks": the module the book loads
 * (js/cinema/books/cmrb/reg/c17.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c17.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c17-sets.js and
 * ./c17-sets2.js; the hold (the cake re-sliced as each guest arrives) is ./c17-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { PLAY, INDEX, CREDIT } from './c17-play.js';
import { SETS1 } from './c17-sets.js';
import { SETS2 } from './c17-sets2.js';
import { HOLD } from './c17-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c17-play.js';
export { PROOFS } from './c17-rigor.js';

/** This film's own anchors (concrete nouns, checked by js/core/cinema/metaphor.js with the station palette). */
export const ANCHORS = G('Light and sound', A('lantern', 'a row of lamps lit one after another by a runner'), A('bell', 'a brass bell that rings when a flame reaches its pull'));

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c17d1', title: 'Where numbers come from: the number line, place value and Zeno', scene: 'candles', blurb: 'Scoops of sand in a sloping trough whose heaps blur as they grow; terraces of sand trays where two lamps cross on seventy; and a walker who halves the path forever and still arrives.', load: () => import('./c17-d1.js') }),
  Object.freeze({ id: 'c17d2', title: 'Evidence, Item-Order-Rank memories and eye-movement plans', scene: 'cake', blurb: 'Bell ropes whose last swings hardest; a spice rack with numbered drawers for repeated items; and three locks that reorder ships when one gate rusts.', load: () => import('./c17-d2.js') }),
  Object.freeze({ id: 'c17d3', title: 'Gray chip, great ship: resonant transfer and speech gain', scene: 'stencil', blurb: 'Two bonfires racing for the same logs; a water wheel whose sluice the gusts widen; and a spinning top kept going by the right tap and knocked over by the wrong one.', load: () => import('./c17-d3.js') }),
  Object.freeze({ id: 'c17d4', title: 'Word frequency, the timing of read-out, and song', scene: 'runner', blurb: 'A door that admits look-alikes when it slams; two leaky buckets under one tap that time the next step; and a music box whose rhythm strip swaps freely.', load: () => import('./c17-d4.js') }),
  Object.freeze({ id: 'c17d5', title: 'Phonemic restoration and list chunks, first look', scene: 'candles', blurb: 'A marble block whose figure is carved only once the last blow lands; keys of every length and the lock that waits for the longest; and three shelves that store a sentence with a repeated word.', load: () => import('./c17-d5.js') }),
]);
