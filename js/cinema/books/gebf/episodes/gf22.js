/**
 * Film gf22 of the GEB foundations (book gebf), "Symmetry and groups": the module the book loads (js/cinema/books/gebf/reg/gf22.js).
 * The contract is tests/cinema-episodes.test.mjs; the station's own tests are tests/cinema-gf22.test.mjs. Built on the shared dive
 * kit (js/cinema/dive-kit.js) from ./gf22-sets.js; the slate takes turns with the thing (./gf22-play.js PAT, gf17's turnSets). The
 * station's interactive hold, "The socket", plays in scene `hold` (./gf22-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { PLAY, INDEX, CREDIT, PAT } from './gf22-play.js';
import { SETS1 } from './gf22-sets.js';
import { HOLD } from './gf22-hold.js';
import { turnSets } from './gf17.js';
import { floor, socket, tile, poseNum } from './gf22-kit.js';
import { XL, XR } from './gf22-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf22-play.js';
export { PROOFS } from './gf22-rigor.js';

/** This film's own anchors (the dive kit's mod.ANCHORS): things on a games table. */
export const ANCHORS = Group('Games table', Anchor('die', 'a cube whose rotations act on its faces'), Anchor('dial', 'twelve hours added round and round'));
const holdSet = { layout: () => [floor('hs-floor'), ...socket('hsl', { x: XL }), ...socket('hsr', { x: XR }), ...tile('hslt', poseNum([0, 1, 2, 3]), 0, { x: XL }), ...tile('hsrt', poseNum([0, 1, 2, 3]), 0, { x: XR })] };
export const SETS = turnSets(PLAY, { ...SETS1, hold: holdSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf22d1', title: 'Counting up to symmetry', scene: 'count-door', blurb: 'Bead necklaces on a turntable: sixteen colourings of four beads fall into six orbits under turning; the naive 16/4 = 4 undercounts the symmetric ones; Burnside\'s lemma proved by counting pairs two ways, its fixed counts, k to the number of cycles, three colours, flips, and the faces of a cube in two colours: 10.', load: () => import('./gf22-d1.js') }),
  Object.freeze({ id: 'gf22d2', title: 'The canon as a group element', scene: 'canons', blurb: 'A tune punched in a music box strip: transposition adds to every pitch, retrograde reads it backwards, inversion mirrors it about middle C; R and I commute and form the Klein four-group, while transposition and inversion do not; the crab canon, augmentation, and what the group does not decide.', load: () => import('./gf22-d2.js') }),
]);
