/**
 * Film gf24 of the GEB foundations (book gebf), "Cellular automata, levels and emergence": the module the book loads
 * (js/cinema/books/gebf/reg/gf24.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf24.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf24-sets.js; the slate takes turns with
 * the thing (./gf24-play.js PAT, gf17's turnSets). The station's interactive hold, "The garden", plays in scene `hold` (./gf24-hold.js).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, PAT } from './gf24-play.js';
import { SETS1 } from './gf24-sets.js';
import { HOLD } from './gf24-hold.js';
import { turnSets } from './gf17.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf24-play.js';
import { PROOFS as ALL } from './gf24-rigor.js';

export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([k]) => k.startsWith('gf24.'))));
export const SETS = turnSets(PLAY, SETS1, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf24d1', title: 'Machines made of collisions', scene: 'garden', blurb: 'A marble run where two marbles that meet are both lost: crossing a stream with a steady clock gives NOT, and NOT with a crossing gives AND; rule 110\'s repeating background, found by our search, and Cook\'s theorem (stated); a ring of lanterns that must repeat, so a bounded grid is not universal; and von Neumann\'s machine that reads and copies its own description.', load: () => import('./gf24-d1.js') }),
  Object.freeze({ id: 'gf24d2', title: 'Ants, emergence and understanding', scene: 'levels', blurb: 'Ants of our own model on two bridges, one twice as long: no rule reads length, yet the short bridge wins for seed 1, 0.952 of trips early and 0.993 late; over twenty seeds, three lock onto the long bridge; weak and strong emergence, a loose analogy with neurons, and why knowing every rule is not understanding.', load: () => import('./gf24-d2.js') }),
]);
