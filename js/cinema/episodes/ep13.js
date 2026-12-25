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
]);
