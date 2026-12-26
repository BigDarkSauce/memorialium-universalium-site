/**
 * Film c05 of Conscious Mind, Resonant Brain, "Constructing reality: boundaries, surfaces and painters": the module the book
 * loads (js/cinema/books/cmrb/reg/c05.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c05.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c05-sets.js.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c05-play.js';
import { SETS } from './c05-sets.js';
import { HOLD } from './c05-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './c05-play.js';
export { PROOFS } from './c05-rigor.js';

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c05d1', title: 'The noisy retina, Kanizsa squares and what an illusion is', scene: 'invisible', blurb: 'A trembling window whose lead tracery fades and leaves an edge in pieces; two bowls equally mended; four Kanizsa squares, brighter and nearer on equal paper.', load: () => import('./c05d1.js') }),
  Object.freeze({ id: 'c05d2', title: 'Streams, modules and a new geometry of groupings', scene: 'banks-and-flood', blurb: 'A river delta of paired channels, a mosaic through a keyhole, filings round turning magnets, fog freezing into one frost line, and a leopard joined from its spots.', load: () => import('./c05d2.js') }),
  Object.freeze({ id: 'c05d3', title: 'From Seurat to radar; Matisse and the watercolour illusion', scene: 'depth-webs', blurb: 'A night road seen through adapting smoked glass and radar returns over five decades, paper cut-outs dulled by outlines, and a high dike sapping a low one.', load: () => import('./c05d3.js') }),
  Object.freeze({ id: 'c05d4', title: 'Monet, glare and anchoring white', scene: 'depth-webs', blurb: 'A dimmer that matches a red and a green lamp and a meadow that sways, tiles that glow inside steep ash, and sand heaps smoothed by a rake that decides what is white.', load: () => import('./c05d4.js') }),
  Object.freeze({ id: 'c05d5', title: 'Colour fields, stripes, protractors and first impressions', scene: 'depth-webs', blurb: 'Coloured smoke beside merging slats, woven ribbons followed by a tiring lantern, and a sand facade whose first coarse throws already carry its gist.', load: () => import('./c05d5.js') }),
]);
