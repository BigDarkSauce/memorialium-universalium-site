// Episode 8, "Typographical number theory": the module the registry loads (js/cinema/episodes/index.js); contract in docs/rebuild/cinema/03-BUILDER.md.
export { makeEpisode } from './ep08-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep08-play.js';
export { PROOFS } from './ep08-rigor.js';
export { createHold } from './ep08-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep08d1', title: 'Addition commutes', scene: 'induction', blurb: 'A lemma first, then the theorem: two inductions prove that c plus d is d plus c.', load: () => import('./ep08-d1.js') }),
  Object.freeze({ id: 'ep08d2', title: 'Why the rules have fences', scene: 'derive', blurb: 'Ignore one restriction and ten neat lines prove S0=0; the checker refuses the bad line.', load: () => import('./ep08-d2.js') }),
]);
