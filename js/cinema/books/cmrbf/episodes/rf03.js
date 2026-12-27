/**
 * Film rf03 of the CMRB foundations (book cmrbf), "Accumulation: the integral": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf03.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf03.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf03-sets.js and ./rf03-sets2.js;
 * the station's hold "Time the reach" is in its first dive (./rf03-d1.js), where the bell it plays with is derived.
 */
import { makeDive } from '../../../dive-kit.js';
import { gateLabels } from './rf01-play.js';
import { badgesAfterCard } from './rf02.js';
import { PLAY, INDEX, CREDIT, OBJ, PAT } from './rf03-play.js';
import { SETS1 } from './rf03-sets.js';
import { SETS2 } from './rf03-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf03-play.js';
export { PROOFS } from './rf03-rigor.js';

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => badgesAfterCard(makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) }));

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf03d1', title: 'The bell of a reach', scene: 'tanks', blurb: 'The three tanks drain as a hand reaches: the speed g t D₀ e^(−g t²/2) by the chain rule, its peak at 1/√g by the product rule, and the half and 98 percent times whose ratio 0.4209 no gain can change. Then your turn: time the reach.', load: () => import('./rf03-d1.js') }),
  Object.freeze({ id: 'rf03d2', title: 'Leaky memory', scene: 'float', blurb: 'An average is a total over a length, and somewhere the curve meets it; a leaky cistern fed one flash rises and fades; two cisterns fed in turn level at 0.2209 s whatever their distance; and a cistern that never leaks never lets the two meet.', load: () => import('./rf03-d2.js') }),
  Object.freeze({ id: 'rf03d3', title: 'Sliding sums', scene: 'ledger', blurb: 'A stamp with three weighted pads rolls along a printed step: a blur spreads the edge, a centre that inks and two pads that blot print only the edge, ten times brighter light prints ten times darker marks; then two boxes slide through each other into a triangle, and many boxes into a bell.', load: () => import('./rf03-d3.js') }),
]);
