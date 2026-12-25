// Episode 11, "BlooP and FlooP": the module the registry loads (js/cinema/episodes/index.js); contract as in ep02.js.
export { makeEpisode } from './ep11-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep11-play.js';
export { PROOFS } from './ep11-rigor.js';
export { createHold } from './ep11-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep11d1', title: 'Tests, bounded and free', scene: 'tests', blurb: 'A test inside a test, every even number checked, and the question no bounded loop can ask.', load: () => import('./ep11-d1.js') }),
  Object.freeze({ id: 'ep11d2', title: 'The diagonal, worked through', scene: 'loom', blurb: 'Number every BlooP program, walk the diagonal, and see why the new row is no row.', load: () => import('./ep11-d2.js') }),
]);
