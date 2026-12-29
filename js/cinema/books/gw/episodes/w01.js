/**
 * Film w01 of Grossberg's works (book gw), "Four ways to wear a rope": the module the book loads (js/cinema/books/gw/reg/w01.js).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w01.test.mjs. Built on the shared dive kit
 * from ./w01-sets.js and ./w01-sets2.js. Its two dives (./w01-d1.js, ./w01-d2.js) open from the scenes named in DEEPER.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w01-play.js';
import { SETS1 } from './w01-sets.js';
import { SETS2, HOLD } from './w01-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './w01-play.js';
export { PROOFS } from './w01-rigor.js';
export { HOLD };

export const SETS = Object.freeze({ ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'w01d1', title: 'From A then B to the two laws', scene: 'moments', blurb: 'Two bells and the strands between them: which fact asks for each term of the law of a cell and of the law of a link, and what goes wrong without it.', load: () => import('./w01-d1.js') }),
  Object.freeze({ id: 'w01d2', title: 'Where the stuff is taken from', scene: 'left', blurb: 'Ten ovens and twenty loaves: a link that pays for speaking out of its memory loses it; one that pays from a store only tires.', load: () => import('./w01-d2.js') }),
]);
