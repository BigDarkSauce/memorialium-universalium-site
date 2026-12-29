/**
 * Film gf25 of the GEB foundations (book gebf), "Information, codes and description length": the module the book loads
 * (js/cinema/books/gebf/reg/gf25.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf25.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf25-sets.js; the slate takes turns with
 * the thing (./gf25-play.js PAT, gf17's turnSets). The station's interactive hold, "The chute", plays in scene `hold` (./gf25-hold.js).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, PAT } from './gf25-play.js';
import { SETS1 } from './gf25-sets.js';
import { HOLD } from './gf25-hold.js';
import { turnSets } from './gf17.js';
import { PROOFS as ALL } from './gf25-rigor.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf25-play.js';
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([k]) => k.startsWith('gf25.'))));
export const SETS = turnSets(PLAY, SETS1, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf25d1', title: 'Entropy, the floor of compression', scene: 'floor', blurb: 'Surprise weighed on a brass balance; entropy as weights hung at their surprise on a steelyard, balanced by one weight at 2.1219; the source coding theorem proved with Gibbs\' inequality; blocks of coins closing in on the entropy; and redundancy, waste for storage and armour against noise.', load: () => import('./gf25-d1.js') }),
  Object.freeze({ id: 'gf25d2', title: 'Three bells that find an error', scene: 'errors', blurb: 'Parity sees an odd number of flips but not where; the distance theorem, proved; Hamming(7,4) as three rings of beads under three glass bells that name the flipped bead; all 112 single flips corrected, 16 × 8 = 128, a perfect code; two flips mislead; ECC memory, proofreading and Shannon\'s noisy-channel theorem, stated.', load: () => import('./gf25-d2.js') }),
  Object.freeze({ id: 'gf25d3', title: 'The shortest description', scene: 'press', blurb: 'Kolmogorov complexity on a fixed machine; K(x) ≤ |x| + c; invariance shown on two toy machines of our own; eight sheets and seven shorter formes, so some string is incompressible; and the Berry argument that no program computes K, with Chaitin\'s theorem stated.', load: () => import('./gf25-d3.js') }),
]);
