// Episode 4, "Consistency and geometry": the module the registry loads (js/cinema/episodes/index.js); contract in
// docs/rebuild/cinema/03-BUILDER.md (tests/cinema-episodes.test.mjs).
export { makeEpisode } from './ep04-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep04-play.js';
export { PROOFS } from './ep04-rigor.js';
export { createHold } from './ep04-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep04d1', title: 'Area from angles', scene: 'excess', blurb: 'Girard\'s proof: lunes, their double cover, and why a triangle\'s excess is its area.', load: () => import('./ep04-d1.js') }),
  Object.freeze({ id: 'ep04d2', title: 'A record for every player', scene: 'goblet', blurb: 'Two mappings that backfire: every glass has its record, even one that retunes itself.', load: () => import('./ep04-d2.js') }),
]);
