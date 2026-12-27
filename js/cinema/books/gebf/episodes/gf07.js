/**
 * Film gf07 of the GEB foundations (book gebf), "Diagonals, paradoxes and levels": the module the book loads
 * (js/cinema/books/gebf/reg/gf07.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf07.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf07-sets.js and ./gf07-sets2.js.
 * The station's interactive hold, "Light the ring", plays in its second dive (gf07d2, scene odd-even), where the lanterns are.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf07-play.js';
import { SETS1 } from './gf07-sets.js';
import { SETS2 } from './gf07-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf07-play.js';
export { PROOFS } from './gf07-rigor.js';

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf07d1', title: 'The fixed-point form', scene: 'loom', blurb: 'Mercury runs through a grid of glass channels and drains through a brass valve on the diagonal: Lawvere\'s theorem proved in three steps, Cantor read backwards from it on all 512 grids, and a still valve whose row settles; then why a stirred cup is not this theorem.', load: () => import('./gf07-d1.js') }),
  Object.freeze({ id: 'gf07d2', title: 'Liars, adjectives and the smallest undefinable number', scene: 'berry-index', blurb: 'Lanterns lit exactly when the next is dark flicker in odd rings and settle in even ones; "heterological" bounces between two columns; Berry\'s phrase catches fire; and you light rings of your own until one has two lightings and one has none.', load: () => import('./gf07-d2.js') }),
]);
