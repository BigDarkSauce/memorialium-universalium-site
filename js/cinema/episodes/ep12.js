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
]);
