// Episode 6, "Canons and fugues": the module the registry loads (js/cinema/episodes/index.js); contract in docs/rebuild/cinema/03-BUILDER.md.
export { makeEpisode } from './ep06-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep06-play.js';
export { PROOFS } from './ep06-rigor.js';
export { createHold } from './ep06-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep06d1', title: 'The crab canon in full', scene: 'crab', blurb: 'Bach\'s two violins all the way through: the line folds onto itself at its middle, chord for chord.', load: () => import('./ep06-d1.js') }),
  Object.freeze({ id: 'ep06d2', title: 'Copies that lose nothing', scene: 'twist', blurb: 'Every twist can be undone and stacked in any order, so a follower keeps its whole theme.', load: () => import('./ep06-d2.js') }),
]);
