// Episode 3, "Figure and ground": the module the registry loads (js/cinema/episodes/index.js); contract in
// docs/rebuild/cinema/03-BUILDER.md (tests/cinema-episodes.test.mjs).
export { makeEpisode } from './ep03-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep03-play.js';
export { PROOFS } from './ep03-rigor.js';
export { createHold } from './ep03-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep03d1', title: 'The diagonal', scene: 'both', blurb: 'Why some listable sets have a ground no machine can list: flip the diagonal of a table of sieves.', load: () => import('./ep03-d1.js') }),
  Object.freeze({ id: 'ep03d2', title: 'Primes, written out', scene: 'primes', blurb: 'The P-system line by line: does not divide, the ladder that only climbs, and P-----.', load: () => import('./ep03-d2.js') }),
]);
