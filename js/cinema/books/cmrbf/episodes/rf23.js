/**
 * Film rf23 of the CMRB foundations (book cmrbf), "Visual pathways, maps and the laminar cortex": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf23.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf23.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf23-sets.js and ./rf23-sets2.js. The
 * station's hold, "Attention's crossover", is in the first dive (./rf23-d1.js), as the plan places it. Cortex has physical
 * structure, but no approved three-dimensional probe of cortex exists (js/core/reason/structure.js lists rubisco, rh and kcsa),
 * so the film opens none: its waterworks, horn, sheet, tiles, panel and mill are analogies and diagrams, said so in its notes.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf23-play.js';
import { SETS1 } from './rf23-sets.js';
import { SETS2 } from './rf23-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf23-play.js';
export { PROOFS } from './rf23-rigor.js';

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf23d1', title: 'Six floors and a pump', scene: 'layers', blurb: 'A mill of six stone floors stands for a column of cortex: grain arrives on the fourth floor, and a pump on the sixth wets the fourth floor\'s stones while draining them, so alone it lifts the mill only to 0.071, below firing; with grain it helps a weak stream, 0.048 to 0.088, and slows a strong one, 0.800 to 0.618; the turn comes at an input of 0.125, which you find yourself; feedback that only excites would run the mill at 0.500 with no grain at all.', load: () => import('./rf23-d1.js') }),
  Object.freeze({ id: 'rf23d2', title: 'Fields that grow', scene: 'needles', blurb: 'Sand through a column of sieves: each stage of width 1 spreads the stream, 1.414, 1.732, 2.000, because widths add in quadrature, so twentyfold growth would take 400 such stages while measured fields roughly double from V1 to V2 to V4; position is lost as invariance is gained; a return chute carries feedback that matches rather than subtracts; MT\'s 38° tuning pooled with 47.7° gives MST\'s 61.0°; and gain fields read the head\'s frame out of eye-centred cells.', load: () => import('./rf23-d2.js') }),
]);
