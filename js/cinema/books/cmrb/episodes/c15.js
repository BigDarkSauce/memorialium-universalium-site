/**
 * Film c15 of Conscious Mind, Resonant Brain, "Seeing in depth": the module the book loads (js/cinema/books/cmrb/reg/c15.js).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-c15.test.mjs. Built on the shared dive
 * kit (js/cinema/dive-kit.js) from the sets in ./c15-sets.js and ./c15-sets2.js; the hold (move a pin, count the beads, choose
 * the scale) is ./c15-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c15-play.js';
import { SETS1 } from './c15-sets.js';
import { SETS2 } from './c15-sets2.js';
import { HOLD } from './c15-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c15-play.js';
export { PROOFS } from './c15-rigor.js';

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c15d1', title: 'Polarity rules, DaVinci stereopsis and the Gillam displays', scene: 'lanterns-threads', blurb: 'A balance gate in the cortex\'s layers that opens only for like polarity and similar contrast, five glass shelves read from the bottom up into two honey-filled frames, and frames that glow so a tilted shelf cannot wipe them.', load: () => import('./c15-d1.js') }),
  Object.freeze({ id: 'c15d2', title: 'Venetian blind, the 3D Cornsweet effect and random dots', scene: 'chalk-line', blurb: 'A weighing pan that balances for Panum\'s two equal beads and tips for dichoptic masking, two blinds that meet every sixth unit and rise in stepped slats, and pollen lifted by a plate no single eye can see.', load: () => import('./c15-d2.js') }),
  Object.freeze({ id: 'c15d3', title: 'Scales and depth: the shaded ellipse, LIGHTSHAFT and Kulikowski', scene: 'chalk-line', blurb: 'Wax rings round a shaded egg rising into a dome, ropes from five sieves to five shelves, and a loom whose coarse warp fuses while its fine weft rivals.', load: () => import('./c15-d3.js') }),
  Object.freeze({ id: 'c15d4', title: 'Rivalry by habituation, the Necker cube and natural scenes', scene: 'rivalry', blurb: 'Water wheels swapped between mills fast and slow, a wire cube whose brass hinges tire and flip, and a stereo pair carved into a stone relief and checked with a ruler.', load: () => import('./c15-d4.js') }),
]);
