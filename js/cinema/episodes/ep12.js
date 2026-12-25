// Episode 12, "Numbers that name sentences": the module the registry loads (js/cinema/episodes/index.js); the contract is
// tests/cinema-episodes.test.mjs (docs/rebuild/cinema/03-BUILDER.md). The interactive hold is ep12-hold.js.
export { makeEpisode } from './ep12-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep12-play.js';
export { PROOFS } from './ep12-rigor.js';
export { createHold } from './ep12-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep12d1', title: 'Lists and tests', scene: 'search', blurb: 'Listing the MIU-numbers, testing them, and why a missing number gives no sign.', load: () => import('./ep12-d1.js') }),
  Object.freeze({ id: 'ep12d2', title: 'TNT about TNT', scene: 'meta', blurb: '"Is a theorem" and "is consistent" as sentences of arithmetic, and the ladder of meta-statements.', load: () => import('./ep12-d2.js') }),
  Object.freeze({ id: 'ep12d3', title: 'From one eye to arithmetic', scene: 'card', blurb: 'The wheel of three notches that settles the MU-puzzle, wrong invariants broken in one step, letters cast as numbers, and an abacus on which every rule is arithmetic with powers of ten.', load: () => import('./ep12-d3.js') }),
  Object.freeze({ id: 'ep12d4', title: 'MUMON and the codons', scene: 'producible', blurb: 'MIU-numbers coming out like stars with a patch at 30 that never lights, MUMON read two ways, and TNT strung as codons on a cord.', load: () => import('./ep12-d4.js') }),
  Object.freeze({ id: 'ep12d5', title: 'Keys, locks and proof-pairs', scene: 'proof', blurb: 'Two MIU keys checked tooth by tooth, the chapter\'s TNT keys parted by 611, one key against a road of keys, and the ∃ that takes the seal away.', load: () => import('./ep12-d5.js') }),
  Object.freeze({ id: 'ep12d6', title: 'Saying theoremhood, and swapping a variable', scene: 'meta', blurb: 'Seals over seals from MUMON to META-META-JOSHU, a seal that cannot refuse, iron type where a becomes SS0 by powers of ten, and the three wheels of SUB.', load: () => import('./ep12-d6.js') }),
]);
