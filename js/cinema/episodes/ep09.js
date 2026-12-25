// Episode 9, "Levels of description": the module the registry loads (js/cinema/episodes/index.js); contract as in ep02.js.
export { makeEpisode } from './ep09-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep09-play.js';
export { PROOFS } from './ep09-rigor.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep09d1', title: 'One computation, three levels', scene: 'microscope', blurb: 'A line of source, compiled, assembled and run: one computation told at three levels.', load: () => import('./ep09-d1.js') }),
  Object.freeze({ id: 'ep09d2', title: 'A law with words of its own', scene: 'kinds', blurb: 'Molecules bounce in a box, and their blows add up to a law about pressure no molecule has.', load: () => import('./ep09-d2.js') }),
]);
