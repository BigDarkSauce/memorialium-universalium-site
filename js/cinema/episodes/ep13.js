// Episode 13, "The incompleteness theorem": the module the registry loads (js/cinema/episodes/index.js); the contract is
// tests/cinema-episodes.test.mjs (docs/rebuild/cinema/03-BUILDER.md). The interactive hold is ep13-hold.js.
export { makeEpisode } from './ep13-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep13-play.js';
export { PROOFS } from './ep13-rigor.js';
export { createHold } from './ep13-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep13d1', title: 'The uncle, step by step', scene: 'mirror', blurb: 'From Quine\'s sentence to arithmoquining to the uncle, and how G comes to speak of itself.', load: () => import('./ep13-d1.js') }),
  Object.freeze({ id: 'ep13d2', title: 'Can arithmetic vouch for itself?', scene: 'lock', blurb: 'Gödel\'s second theorem: a consistent system cannot prove its own consistency.', load: () => import('./ep13-d2.js') }),
  Object.freeze({ id: 'ep13d3', title: 'From serial number to G', scene: 'subst', blurb: 'Arithmoquining a die with its own serial, the uncle pressed with u, G read in three steps, and the two cabinets that map the liar onto G.', load: () => import('./ep13-d3.js') }),
  Object.freeze({ id: 'ep13d4', title: 'The quining bench', scene: 'quote', blurb: 'Use and mention, a word answered as type, a phrase after its own quotation, two strips that match letter for letter, a sentence that counts itself, and Quine\'s liar turned into a gap.', load: () => import('./ep13-d4.js') }),
  Object.freeze({ id: 'ep13d5', title: 'The lock, the oath and the fence', scene: 'lock', blurb: 'Why neither G nor ~G is a theorem, why TNT cannot swear its own consistency, and the fence of checked posts with no certificate.', load: () => import('./ep13-d5.js') }),
  Object.freeze({ id: 'ep13d6', title: 'Supernatural numbers', scene: 'fork', blurb: 'Adding ~G: older widenings of number, notches past every numeral, i and −i, tables no program fills, and infinitesimals.', load: () => import('./ep13-d6.js') }),
  Object.freeze({ id: 'ep13d7', title: 'The oyster and the pearl', scene: 'liar', blurb: 'A glass that never rests, a press that halts at one tablet, and one number read twice: the liar against Gödel\'s sentence.', load: () => import('./ep13-d7.js') }),
  Object.freeze({ id: 'ep13d8', title: 'The story and the theorem', scene: 'iceberg', blurb: 'The record-player story as a paraphrase of Gödel: shadows of its things, the threads it ties, and its two mirrored halves.', load: () => import('./ep13-d8.js') }),
  Object.freeze({ id: 'ep13d9', title: 'The knot and the Central Dogma', scene: 'lock', blurb: 'A cord that describes its knotted twin, a question no answer survives, and arithmetic that carries its own metalanguage.', load: () => import('./ep13-d9.js') }),
  Object.freeze({ id: 'ep13d10', title: 'Lucas, the Dragon and the ladder of names', scene: 'coda', blurb: 'Lucas\'s chain of seven links and where it opens, a paper dragon photographed flat, a stair of ordinal names up to ε₀, and Whiteley\'s sentence at a table of mirrors.', load: () => import('./ep13-d10.js') }),
  Object.freeze({ id: 'ep13d11', title: 'Patch it, and it opens again', scene: 'patch', blurb: 'A boulder named G plugs the dam and a seam opens above, the uncle\'s stencil widened to print G′, MU and MUU as 30300, and the tree of extensions with Rosser\'s correction.', load: () => import('./ep13-d11.js') }),
  Object.freeze({ id: 'ep13d12', title: 'The mould, the tray and the mill', scene: 'table', blurb: 'A mould casts G, G′, G″ and its own measure makes a lock none of them opens, a tray whose diagonal is never in the list, and a mill that turns only with three gates up.', load: () => import('./ep13-d12.js') }),
  Object.freeze({ id: 'ep13d13', title: 'Which arithmetic, and a Diophantine G', scene: 'patch', blurb: 'Planks that add and clouds that merge, a ruler measuring rulers, a sieve shaken for whole-number solutions, and an equation that is true exactly when G is.', load: () => import('./ep13-d13.js') }),
  Object.freeze({ id: 'ep13d14', title: 'Bells up to epsilon zero', scene: 'patch', blurb: 'One more bell for every question, rows of bells recast as ω and ω², a tower named ε₀, and each bell engraved with its own G.', load: () => import('./ep13-d14.js') }),
  Object.freeze({ id: 'ep13d15', title: 'The theorem as a mirror, not a law', scene: 'lock', blurb: 'A camera obscura that cannot picture its own pinhole, a rack too small to list itself beside a diagonal no rack holds, and a thermometer whose disturbance can be corrected.', load: () => import('./ep13-d15.js') }),
]);
