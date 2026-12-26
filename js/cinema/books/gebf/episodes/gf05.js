/**
 * Film gf05 of the GEB foundations (book gebf), "Sets, functions, relations and isomorphism": the module the book loads
 * (js/cinema/books/gebf/reg/gf05.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf05.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf05-sets.js and ./gf05-sets2.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf05-play.js';
import { SETS1 } from './gf05-sets.js';
import { SETS2 } from './gf05-sets2.js';
import { HOLD } from './gf05-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf05-play.js';
export { PROOFS } from './gf05-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf05d1', title: 'Threads between pegs: relations, equivalences and orders', scene: 'funnels', blurb: 'Threads strung between brass pegs record ordered pairs; knotted into bundles they become partitions, and made one-way and stacked by height they become orders, all 512 relations on three pegs sorted.', load: () => import('./gf05-d1.js') }),
  Object.freeze({ id: 'gf05d2', title: 'When two machines are the same', scene: 'seal', blurb: 'A brass dial geared to a stone tile turns ℤ4 into quarter turns; all 24 wirings are tried, 2 hold; and a toggle machine jams on an invariant, the order of an element.', load: () => import('./gf05-d2.js') }),
]);
