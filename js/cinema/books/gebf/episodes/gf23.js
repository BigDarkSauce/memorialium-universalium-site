/**
 * Film gf23 of the GEB foundations (book gebf), "Isometries, tilings and the seventeen wallpaper groups": the module the book loads
 * (js/cinema/books/gebf/reg/gf23.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf23.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf23-sets.js; the slate takes turns with
 * the thing (./gf23-play.js PAT, gf17's turnSets). The station's interactive hold, "The pin plates", plays in scene `hold`
 * (./gf23-hold.js, the dial panel remembering the learner's marks).
 */
import { makeDive } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { PLAY, INDEX, CREDIT, PAT } from './gf23-play.js';
import { SETS1, plates } from './gf23-sets.js';
import { HOLD, START } from './gf23-hold.js';
import { turnSets } from './gf17.js';
import { floor } from './gf23-kit.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf23-play.js';
export { PROOFS } from './gf23-rigor.js';

/** This film's own anchors (the dive kit's mod.ANCHORS): things of the workshop. */
export const ANCHORS = Group('Workshop', Anchor('ledger', 'rows of prices that must add up to two'), Anchor('plate', 'a brass plate of pins in a lattice'));
const holdSet = { layout: () => [floor('hs-floor'), ...plates('hsp', START.n, 0)] };
export const SETS = turnSets(PLAY, { ...SETS1, hold: holdSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf23d1', title: 'Tiles that interlock, and tiles no machine can judge', scene: 'fold', blurb: 'A wax tile pressed on a wall: a bump on one edge is copied by the slide onto the opposite edge, so the area stays exactly 1 (20 random bumpings tested); a square cut by a half-turn curve gives a figure whose ground is the same shape, swapped by a colour-reversing half turn; Wang\'s coloured tiles, Berger\'s undecidable domino problem (stated) and the 2023 hat.', load: () => import('./gf23-d1.js') }),
  Object.freeze({ id: 'gf23d2', title: 'Friezes, crystals and the limits of classification', scene: 'pins', blurb: 'Penrose kites and darts in mosaic: no slides, so the restriction does not apply; inflation counts that are Fibonacci numbers and a ratio nearing the golden ratio; seven ribbons for the seven frieze groups, each read back from its marks; crystals in space, 230 space groups (stated), and what classification forgets.', load: () => import('./gf23-d2.js') }),
]);
