// Episode 15, "Church, Turing and halting": the module the registry loads (js/cinema/episodes/index.js); contract in
// docs/rebuild/cinema/03-BUILDER.md and tests/cinema-episodes.test.mjs.
export { makeEpisode } from './ep15-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep15-play.js';
export { PROOFS } from './ep15-rigor.js';
export { createHold } from './ep15-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep15d1', title: 'A decider put to the test', scene: 'contrary', blurb: 'A real decider, a watcher of n steps, run against every two-state machine, then fooled by its own contrary.', load: () => import('./ep15-d1.js') }),
  Object.freeze({ id: 'ep15d2', title: 'The thesis, weak to bold', scene: 'versions', blurb: 'Each strength of the Church–Turing thesis, the evidence for it, and what it says about minds.', load: () => import('./ep15-d2.js') }),
  Object.freeze({ id: 'ep15d3', title: 'Form, beauty and levels of error', scene: 'church', blurb: 'Why a test of form ends and a search for theorems need not; beauty, Tarski\'s liar on its substrate, the versions weighed against the Crab, and Lucas answered by levels.', load: () => import('./ep15-d3.js') }),
  Object.freeze({ id: 'ep15d4', title: 'The Magnificrab: beauty, tiles and the napkin', scene: 'church', blurb: 'The Crab\'s pieces checked for form and truth, the song of Pythagoras proved, fifty weighed in two ways, the napkin\'s Goldbach left open, and a greeting said backwards.', load: () => import('./ep15-d4.js') }),
  Object.freeze({ id: 'ep15d5', title: 'Ants below, soup above', scene: 'versions', blurb: 'Levels in a mind: ants and their trail, neurons and the informal level, roots below ground, letters that spell only with organised input, and the faith that every cell can be computed.', load: () => import('./ep15-d5.js') }),
  Object.freeze({ id: 'ep15d6', title: 'Looms, hourglasses and two instruments', scene: 'thesis', blurb: 'The versions of the thesis on a ladder, two looms that weave the same cloth, a calculator that slows as the digits grow, and one score played by two different instruments.', load: () => import('./ep15-d6.js') }),
  Object.freeze({ id: 'ep15d7', title: 'Intuition and the goddess of numbers', scene: 'thesis', blurb: 'Deduction floods, judgment chooses; a lister that never says no; a compass that is often right; Ramanujan\'s flashes checked, right and wrong; 1729 and a street solved by a continued fraction.', load: () => import('./ep15-d7.js') }),
  Object.freeze({ id: 'ep15d8', title: 'No key, no mirror: Church and Tarski', scene: 'church', blurb: 'The two proofs worked through: G jams a represented theoremhood both ways; the parallel with halting; Tarski\'s uncle arithmoquined until T says it is false, and truth melts out of TNT.', load: () => import('./ep15-d8.js') }),
  Object.freeze({ id: 'ep15d9', title: 'The imitation game', scene: 'tape', blurb: 'Turing\'s test: three rooms joined by tubes that carry only strings, the sum with a dropped carry, the ninth objection in numbers, and two template talkers stamping at each other.', load: () => import('./ep15-d9.js') }),
  Object.freeze({ id: 'ep15d10', title: 'Goldbach, its mirror and the wondrous path', scene: 'church', blurb: 'Sums of two primes and a 1729 that is no prime, the near misses, why a sum test ends and a difference test need not, parity settling 7, and the wondrous path of 15.', load: () => import('./ep15-d10.js') }),
  Object.freeze({ id: 'ep15d11', title: 'Can the loom originate?', scene: 'coda', blurb: 'Babbage\'s store, mill and cards run on a chain that rewrites itself; Lovelace\'s two claims; rules that change rules; and the limits of machines beside a flute automaton of 1754.', load: () => import('./ep15-d11.js') }),
]);
