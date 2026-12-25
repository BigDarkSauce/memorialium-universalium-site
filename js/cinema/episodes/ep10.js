// Episode 10, "Minds and symbols": the module the registry loads (js/cinema/episodes/index.js); contract as in ep02.js.
export { makeEpisode } from './ep10-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep10-play.js';
export { PROOFS } from './ep10-rigor.js';
export { createHold } from './ep10-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep10d1', title: 'Critical mass', scene: 'threshold', blurb: 'Colonies of every size, ten of each: where does enough begin?', load: () => import('./ep10-d1.js') }),
  Object.freeze({ id: 'ep10d2', title: 'Symbols that wake symbols', scene: 'brain', blurb: 'Four wired groups of neurons: a symbol that wakes only when two others are active.', load: () => import('./ep10-d2.js') }),
]);
