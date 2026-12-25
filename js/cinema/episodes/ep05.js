// Episode 5, "Recursion": the module the registry loads (js/cinema/episodes/index.js); contract in
// docs/rebuild/cinema/03-BUILDER.md (tests/cinema-episodes.test.mjs).
export { makeEpisode } from './ep05-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep05-play.js';
export { PROOFS } from './ep05-rigor.js';
export { createHold } from './ep05-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep05d1', title: 'Looking ahead', scene: 'pebble', blurb: 'A game played by recursion: judge each move from the other side, until the game ends or the depth runs out.', load: () => import('./ep05-d1.js') }),
  Object.freeze({ id: 'ep05d2', title: 'Keys on a stack', scene: 'stack', blurb: 'Modulations push keys, returns pop them, and a piece rests only at the tonic.', load: () => import('./ep05-d2.js') }),
]);
