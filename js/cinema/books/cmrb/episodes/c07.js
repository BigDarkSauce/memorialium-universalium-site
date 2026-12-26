/**
 * Film c07 of Conscious Mind, Resonant Brain, "How boundaries form and choose": the module the book loads
 * (js/cinema/books/cmrb/reg/c07.js). The contract is tests/cinema-episodes.test.mjs; the film's own tests are
 * tests/cinema-c07.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from the sets in ./c07-sets.js and
 * ./c07-sets2.js; the hold (string the rope bridge) is ./c07-sets2.js BRIDGE_HOLD.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT } from './c07-play.js';
import { SETS_A } from './c07-sets.js';
import { SETS_B, BRIDGE_HOLD } from './c07-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './c07-play.js';
export { PROOFS } from './c07-rigor.js';

const SETS = Object.freeze({ ...SETS_A, ...SETS_B });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: BRIDGE_HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c07d1', title: 'Two kinds of cooperation, textures and spatial impenetrability', scene: 'double-filter', blurb: 'Salt on a turning slate draws circles only while pairs share a polarity; iron filings show groupings that join or part two quilts; ropes fall slack where a fence crosses, and bricks stop an outline closing.', load: () => import('./c07-d1.js') }),
  Object.freeze({ id: 'c07d2', title: 'Hyperacuity and the Inverted U of illusory contours', scene: 'cc-loop', blurb: 'Two crests of sand under one sieve lean together or apart; a ring of pressure pushes from farther off; candles crowding a cake\'s edge brighten the line, then dim it; the cake sliced into cortical layers.', load: () => import('./c07-d2.js') }),
  Object.freeze({ id: 'c07d3', title: 'From 2D to 3D: T-junctions, DaVinci stereopsis and surface contours', scene: 'cc-loop', blurb: 'A T breaks its own stem; lanterns under tissue turn a gray disk green; glass panes along the line of sight hold red only where an outline closes; a glowing rim prunes copies of itself behind.', load: () => import('./c07-d3.js') }),
  Object.freeze({ id: 'c07d4', title: 'V2, V4 and transparency', scene: 'cc-loop', blurb: 'An x-ray room shows every crate whole while the show window lights only the faces in front; a boundary added at C keeps a near wall opaque; two ropes crossing decide which square is in front, and attention can tip only a balanced pair.', load: () => import('./c07-d4.js') }),
]);
