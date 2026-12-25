// Episode 7, "The propositional calculus": the module the registry loads (js/cinema/episodes/index.js); contract in docs/rebuild/cinema/03-BUILDER.md.
export { makeEpisode } from './ep07-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep07-play.js';
export { PROOFS } from './ep07-rigor.js';
export { createHold } from './ep07-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep07d1', title: 'The Tortoise\'s regress', scene: 'detach', blurb: 'Write a rule down as a string, and you need a rule to use it: the tablets never end.', load: () => import('./ep07-d1.js') }),
  Object.freeze({ id: 'ep07d2', title: 'Derived rules', scene: 'chain', blurb: 'Patterns proved once from outside: the chain rule, and a mould for every <x∨~x>.', load: () => import('./ep07-d2.js') }),
  Object.freeze({ id: 'ep07d3', title: 'Who decides what a message means?', scene: 'coda', blurb: 'Tablets that explain tablets, a toy that just walks, weight against mass on two worlds, and plaques that carry their own rule.', load: () => import('./ep07-d3.js') }),
  Object.freeze({ id: 'ep07d4', title: 'Green, not green, and the refusal of "and"', scene: 'strings', blurb: 'What a contradiction is, a coupling that turns verbs into nouns, and a watcher whose own feet are tangled.', load: () => import('./ep07-d4.js') }),
  Object.freeze({ id: 'ep07d5', title: 'From words to well-formed strings', scene: 'wff', blurb: 'Four lanes of gates through every row, eight test strings and the Fibonacci joke, and hammers on an empty anvil.', load: () => import('./ep07-d5.js') }),
  Object.freeze({ id: 'ep07d6', title: 'Inside and outside a supposition', scene: 'fantasy', blurb: 'A match that leaves one engraving, a glass alcove that lets light in and nothing out, and basins that detach.', load: () => import('./ep07-d6.js') }),
  Object.freeze({ id: 'ep07d7', title: 'Rewiring the gates and Ganto\'s axe', scene: 'chain', blurb: 'The three interchanges, every row on the balance, and the koan of the axe derived in 25 checked lines, two of them corrected.', load: () => import('./ep07-d7.js') }),
  Object.freeze({ id: 'ep07d8', title: 'Tables, proofs of consistency and shortcuts', scene: 'weigh', blurb: 'Eight cards on the balance, an egg in nested boxes, a mould for every <x∨~x>, and a ladder of meta-levels.', load: () => import('./ep07-d8.js') }),
  Object.freeze({ id: 'ep07d9', title: 'One drop of ink', scene: 'explode', blurb: 'A route against its footsteps, a contradiction that stains every string at once, and the mesh and spoon of repair.', load: () => import('./ep07-d9.js') }),
  Object.freeze({ id: 'ep07d10', title: 'What the Tortoise said', scene: 'coda', blurb: 'Carroll\'s dialogue: steps that grow, papers beside a lock, a stair beside the rising screw, and a wheel that only obeys.', load: () => import('./ep07-d10.js') }),
]);
