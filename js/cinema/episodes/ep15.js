// Episode 15, "Church, Turing and halting": the module the registry loads (js/cinema/episodes/index.js); contract in
// docs/rebuild/cinema/03-BUILDER.md and tests/cinema-episodes.test.mjs.
export { makeEpisode } from './ep15-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep15-play.js';
export { PROOFS } from './ep15-rigor.js';
export { createHold } from './ep15-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep15d1', title: 'A decider put to the test', scene: 'contrary', blurb: 'A real decider, a watcher of n steps, run against every two-state machine, then fooled by its own contrary.', load: () => import('./ep15-d1.js') }),
  Object.freeze({ id: 'ep15d2', title: 'The thesis, weak to bold', scene: 'versions', blurb: 'Each strength of the Church–Turing thesis, the evidence for it, and what it says about minds.', load: () => import('./ep15-d2.js') }),
]);
