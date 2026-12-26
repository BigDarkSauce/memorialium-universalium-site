/**
 * Film c03 made from its sets with the shared dive kit (js/cinema/dive-kit.js): every frame is a pure function of t; scenes
 * that show our own parameters carry their model badge (PLAY scenes' `model`).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c03-play.js';
import { SETS_A } from './c03-sets.js';
import { SETS_B } from './c03-sets2.js';
import { HOLD } from './c03-hold.js';

export const SETS = Object.freeze({ ...SETS_A, ...SETS_B });

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
