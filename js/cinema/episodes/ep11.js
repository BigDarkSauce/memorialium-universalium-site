// Episode 11, "BlooP and FlooP": the module the registry loads (js/cinema/episodes/index.js); contract as in ep02.js.
export { makeEpisode } from './ep11-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep11-play.js';
export { PROOFS } from './ep11-rigor.js';
export { createHold } from './ep11-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep11d1', title: 'Tests, bounded and free', scene: 'tests', blurb: 'A test inside a test, every even number checked, and the question no bounded loop can ask.', load: () => import('./ep11-d1.js') }),
  Object.freeze({ id: 'ep11d2', title: 'The diagonal, worked through', scene: 'loom', blurb: 'Number every BlooP program, walk the diagonal, and see why the new row is no row.', load: () => import('./ep11-d2.js') }),
  Object.freeze({ id: 'ep11d3', title: 'The blue catalogue and the diagonal', scene: 'loom', blurb: 'Three sieves, a library by length, Bluediag worked through, and Cantor\'s wall of digits.', load: () => import('./ep11-d3.js') }),
  Object.freeze({ id: 'ep11d4', title: 'Why strength is the trap', scene: 'door', blurb: 'A refrigerator, a phonograph, Ganto\'s ax, a thief\'s million, and an orchard seen from the right angle.', load: () => import('./ep11-d4.js') }),
  Object.freeze({ id: 'ep11d5', title: 'BlooP, line by line', scene: 'mul', blurb: 'Candles cut to their ceilings, a tower of 512, the mill of MINUS, and the sluice of PRIME?.', load: () => import('./ep11-d5.js') }),
  Object.freeze({ id: 'ep11d6', title: 'Which candles can be cut', scene: 'tests', blurb: 'GOLDBACH?[10] traced, a rack of bounded and unbounded candles, seven tests about systems, and signs against keys.', load: () => import('./ep11-d6.js') }),
  Object.freeze({ id: 'ep11d7', title: 'FlooP, the stopping test and GlooP', scene: 'holes', blurb: 'A whirlpool of wondrous drops, a centrifuge of machines, a program as a number, green rows sieved red, rivers to one sea.', load: () => import('./ep11-d7.js') }),
]);
