// Episode 7, "The propositional calculus": the module the registry loads (js/cinema/episodes/index.js); contract in docs/rebuild/cinema/03-BUILDER.md.
export { makeEpisode } from './ep07-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep07-play.js';
export { PROOFS } from './ep07-rigor.js';
export { createHold } from './ep07-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep07d1', title: 'The Tortoise\'s regress', scene: 'detach', blurb: 'Write a rule down as a string, and you need a rule to use it: the tablets never end.', load: () => import('./ep07-d1.js') }),
  Object.freeze({ id: 'ep07d2', title: 'Derived rules', scene: 'chain', blurb: 'Patterns proved once from outside: the chain rule, and a mould for every <x∨~x>.', load: () => import('./ep07-d2.js') }),
]);
