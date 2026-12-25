// Episode 16, "Strange loops", the finale: the module the registry loads (js/cinema/episodes/index.js); contract in
// docs/rebuild/cinema/03-BUILDER.md and tests/cinema-episodes.test.mjs.
export { makeEpisode } from './ep16-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep16-play.js';
export { PROOFS } from './ep16-rigor.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep16d1', title: 'Choosing at a fork', scene: 'self', blurb: 'A marble that turns by the digits of root two, then one that predicts itself and cannot: free will as a loop.', load: () => import('./ep16-d1.js') }),
  Object.freeze({ id: 'ep16d2', title: 'Strange loop or plain feedback?', scene: 'tangle', blurb: 'Why two vines holding each other up are no strange loop, and a staircase that only climbs is.', load: () => import('./ep16-d2.js') }),
]);
