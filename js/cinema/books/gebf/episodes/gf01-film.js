/**
 * Film gf01 made from its sets with the shared dive kit (js/cinema/dive-kit.js): every frame is a pure function of t; the
 * scene of our own fifth rules carries its model badge (PLAY scenes' `model`), and the film holds at `fifth`.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './gf01-play.js';
import { SETS_A } from './gf01-sets.js';
import { SETS_B } from './gf01-sets2.js';
import { HOLD } from './gf01-hold.js';

export const SETS = Object.freeze({ ...SETS_A, ...SETS_B });

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
