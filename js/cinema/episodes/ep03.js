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
  Object.freeze({ id: 'ep03d3', title: 'The voice you do not hear', scene: 'negative', blurb: 'One voice on the telephone implies the other: prints in snow, an unplayed bass, one word with two puzzles, shadows with gaps.', load: () => import('./ep03-d3.js') }),
  Object.freeze({ id: 'ep03d4', title: 'Beads that multiply', scene: 'net', blurb: 'The six moves of a scribe, multiplication by copying rows of beads, and composites rising from the sand in no particular order.', load: () => import('./ep03-d4.js') }),
  Object.freeze({ id: 'ep03d5', title: 'Gold letters, roots and two voices', scene: 'island', blurb: 'What a cut leaves behind, a word whose gaps spell a word, theorems as roots with a mirror, and one line heard as two.', load: () => import('./ep03-d5.js') }),
  Object.freeze({ id: 'ep03d6', title: 'Listing, deciding, and primes', scene: 'both', blurb: 'Two walkers on one beach, a lamplighter in order, a stair built from its own gaps, and primes caught by a ladder that only climbs.', load: () => import('./ep03-d6.js') }),
]);
