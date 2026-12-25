// Episode 14, "Self-reference and self-replication": the module the registry loads (js/cinema/episodes/index.js); the
// contract is tests/cinema-episodes.test.mjs (docs/rebuild/cinema/03-BUILDER.md). The interactive hold is ep14-hold.js.
export { makeEpisode } from './ep14-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep14-play.js';
export { PROOFS } from './ep14-rigor.js';
export { createHold } from './ep14-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep14d1', title: 'Commands at work', scene: 'run', blurb: 'Insert, delete, cut and switch, each run step by step on a short strand.', load: () => import('./ep14-d1.js') }),
  Object.freeze({ id: 'ep14d2', title: 'From letters to life', scene: 'code', blurb: 'Bases, codons and their tRNA adapters, folded proteins, traits: the levels of DNA meaning.', load: () => import('./ep14-d2.js') }),
]);
