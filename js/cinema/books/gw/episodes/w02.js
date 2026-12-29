/**
 * Film w02 of Grossberg's works (book gw), "Bells of a stopped tower": the module the book loads (js/cinema/books/gw/reg/w02.js).
 * The contract is tests/cinema-episodes.test.mjs; the film's own tests are tests/cinema-w02.test.mjs. Its three dives
 * (w02d1 to w02d3) open from the scenes named in DEEPER; their tests are tests/cinema-w02d.test.mjs.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './w02-play.js';
import { SETS, HOLD } from './w02-sets.js';

export { PLAY, INDEX, CREDIT, CAST } from './w02-play.js';
export { PROOFS } from './w02-rigor.js';
export { SETS, HOLD };

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'w02d1', title: 'Toward each other', scene: 'settle', blurb: 'Two walkers and a post: why the two shares meet in the dark, and why with a light on the memory turns at most once', load: () => import('./w02-d1.js') }),
  Object.freeze({ id: 'w02d2', title: 'Three wells and no road', scene: 'loud', blurb: 'Why a link cannot know its neighbours, and what took the place of the ratio: a sill, a channel, and a price', load: () => import('./w02-d2.js') }),
  Object.freeze({ id: 'w02d3', title: 'One proof for hundreds of laws', scene: 'fair', blurb: 'Rings on the poles of a tent: why only the highest and the lowest matter, and the place where the proof is still open', load: () => import('./w02-d3.js') }),
]);
