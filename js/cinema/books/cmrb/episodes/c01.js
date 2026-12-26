/**
 * Film c01 of Conscious Mind, Resonant Brain, "Why a mind is hard to see": the overture, the module the book loads
 * (js/cinema/books/cmrb/reg/c01.js). Built last, from the motifs every other film of the palace made (imported read-only
 * through ./c01-kit.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-c01.test.mjs.
 * Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c01-sets.js and ./c01-sets2.js; the hold (two
 * flames over a row of lanterns) is ./c01-hold.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { PLAY, INDEX, CREDIT } from './c01-play.js';
import { SETS1 } from './c01-sets.js';
import { SETS2 } from './c01-sets2.js';
import { HOLD } from './c01-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c01-play.js';
export { PROOFS } from './c01-rigor.js';

/** This film's own anchors: the palace's motifs, gathered for the overture (concrete nouns, checked with the palette). */
export const ANCHORS = G('The palace\'s motifs', A('mercury', 'columns that rise in proportion and never overflow'), A('cistern', 'drains with use and refills slowly'), A('rope bridge', 'holds only when anchored from both banks'), A('hourglass', 'graded sizes that run out at graded times'), A('loom', 'six bars weaving threads up and down'), A('wax seal', 'takes a mark only while it is warm'));

const SETS = Object.freeze({ ...SETS1, ...SETS2 });

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c01d1', title: 'A few laws, many modules, one method', scene: 'gap', blurb: 'Three threads tied into a few knots and sewn into many garments; a mobile that tips when one string shortens; a sand sculpture beside a growing mosaic; a river whose currents show only when a stone falls.', load: () => import('./c01-d1.js') }),
  Object.freeze({ id: 'c01d2', title: 'Flat pictures, deep scenes', scene: 'illusion', blurb: 'Paper cut-outs rise from a flat print into layers; tinted panes turn glassy or opaque by their greys alone; two half-maps on frosted glass, outline and colour, clear each other in stages.', load: () => import('./c01-d2.js') }),
  Object.freeze({ id: 'c01d3', title: 'Why we are conscious, and the Hard Problem', scene: 'surveyors', blurb: 'A lens ground stage by stage until it is clear enough to mount in the ship\'s lantern; a canyon a river deepens; a tuning fork that sings the feature it is struck with, and the rival lamps.', load: () => import('./c01-d3.js') }),
]);
