/**
 * Film w01 of Grossberg's works (book gw), "Four ways to wear a rope": the module the book loads (js/cinema/books/gw/reg/w01.js).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w01.test.mjs. Built on the shared dive kit
 * from ./w01-sets.js and ./w01-sets2.js. Its two planned dives (w01d1, w01d2) are not made yet, so DEEPER is empty.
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
export const DEEPER = Object.freeze([]);
