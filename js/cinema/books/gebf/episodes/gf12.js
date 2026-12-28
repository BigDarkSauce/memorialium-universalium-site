/**
 * Film gf12 of the GEB foundations (book gebf), "Automata, grammars and the stack": the module the book loads
 * (js/cinema/books/gebf/reg/gf12.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf12.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf12-sets.js and ./gf12-sets2.js.
 * The station's interactive hold, "Build the divider", plays in scene `hold` (./gf12-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf12-play.js';
import { SETS1 } from './gf12-sets.js';
import { SETS2 } from './gf12-sets2.js';
import { HOLD } from './gf12-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf12-play.js';
export { PROOFS } from './gf12-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf12d1', title: 'Grammars and their trees', scene: 'house', blurb: 'Roots from a seed into a row of type: S → (S)S | ε gives each balanced string one tree (1, 2, 5, 14, 42 of them); 2 + 2 × 2 grows two root systems, 8 and 6, until layers fix it; and a network that calls itself keeps a stack of return points.', load: () => import('./gf12-d1.js') }),
  Object.freeze({ id: 'gf12d2', title: 'The ladder of machines', scene: 'plates', blurb: 'A staircase of four workshops: a disc, a plate stack, a bounded slate and an endless tape, each landing a strictly larger class of languages; two plate stacks fold into a tape, step by step; and what a machine can see depends on its memory.', load: () => import('./gf12-d2.js') }),
]);
