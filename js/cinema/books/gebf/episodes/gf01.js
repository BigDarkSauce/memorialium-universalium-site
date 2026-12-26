// Station gf01 of the GEB foundations, "Formal systems: strings, rules and derivations": the module the book loads
// (js/cinema/books/gebf/reg/gf01.js); the contract is tests/cinema-episodes.test.mjs (docs/rebuild/cinema/03-BUILDER.md).
export { makeEpisode } from './gf01-film.js';
export { PLAY, INDEX, CREDIT, CAST, ANCHORS } from './gf01-play.js';
export { PROOFS } from './gf01-rigor.js';

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf01d1', title: 'Deciding and listing', scene: 'mill', blurb: 'The pq-system decided by counting hyphens, both directions proved; why rules that never shorten give a decision procedure and MIU\'s shortening rules do not; listing every theorem, and two lists that decide.', load: () => import('./gf01-d1.js') }),
  Object.freeze({ id: 'gf01d2', title: 'Reading meaning into strings', scene: 'outside', blurb: 'Tracing paper over maps: pq read as addition is sound and complete, read as subtraction still sound, read as multiplication unsound; and the difference between reasoning inside a system and about it.', load: () => import('./gf01-d2.js') }),
]);
