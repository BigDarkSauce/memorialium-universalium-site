// Station c02 of Conscious Mind, Resonant Brain, "The birth of brain theory and the equations of memory": the module the
// book loads (js/cinema/books/cmrb/reg/c02.js); the contract is tests/cinema-episodes.test.mjs (docs/rebuild/cinema/03-BUILDER.md).
export { makeEpisode } from './c02-film.js';
export { PLAY, INDEX, CREDIT, CAST, ANCHORS } from './c02-play.js';
export { PROOFS } from './c02-rigor.js';

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'c02d1', title: 'A century of metaphors, and why differential equations', scene: 'three-ns', blurb: 'A cabinet of borrowed brain-machines, Golgi\'s net against Cajal\'s cells, a late stone in a pond, and a clock drawn from its chimes.', load: () => import('./c02d1.js') }),
  Object.freeze({ id: 'c02d2', title: 'Deriving the laws: gated steepest descent and the three memories', scene: 'two-traces', blurb: 'One step of algebra at a time: a thermometer that only climbs, sand through a sieve, pulsing moulds, a tank that overflows, a float that bounds it, and a cistern that tires.', load: () => import('./c02d2.js') }),
  Object.freeze({ id: 'c02d3', title: 'Binary, linear and nonlinear networks', scene: 'two-traces', blurb: 'Dominoes that compute AND but never XOR, weights carried from a back room and a slate wiped by a second task, and a wall of instruments down to the horseshoe crab\'s eye.', load: () => import('./c02d3.js') }),
  Object.freeze({ id: 'c02d4', title: 'The theoretical method and its critics', scene: 'three-clocks', blurb: 'A nautilus that grows by one spiral, a pearl that keeps its old layers, and a bridge built from both banks, with every check computed.', load: () => import('./c02d4.js') }),
]);
