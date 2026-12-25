// Episode 1, "The MIU game": the module the registry loads (js/cinema/episodes/index.js). The contract of an episode module
// (tests/cinema-episodes.test.mjs): makeEpisode, PLAY, INDEX, CREDIT, CAST (the cast it shows, with rigor), PROOFS.
import { PALETTES } from '../palettes.js';
import { PROOFS as ALL } from '../rigor.js';

export { makeEpisode } from './ep01-miu.js';
export { createHold } from './ep01-hold.js';
export { PLAY, INDEX, CREDIT } from './ep01-play.js';
export const CAST = PALETTES.miu.cast;
export const PROOFS = Object.freeze(Object.fromEntries(Object.entries(ALL).filter(([id]) => id.startsWith('miu.'))));

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep01d1', title: 'The count decides', scene: 'shadow', blurb: 'The converse: every string the count allows is a theorem, so counting decides the MIU game.', load: () => import('./ep01-d1.js') }),
  Object.freeze({ id: 'ep01d2', title: 'What no move can change', scene: 'shadow', blurb: 'A dial the rules never turn to zero, a net against a sieve, a gate for axioms, and stepping stones.', load: () => import('./ep01-d2.js') }),
  Object.freeze({ id: 'ep01d3', title: 'The flag that cannot be', scene: 'coda', blurb: 'A silk flag with a ring cut out, capital essences, Zeno\'s Theorems as MIII and MU, and sand poured in halves and tenths.', load: () => import('./ep01-d3.js') }),
  Object.freeze({ id: 'ep01d4', title: 'The rules, exactly', scene: 'rule4', blurb: 'Tiles on a slate table, a brass frame called x, four stations acting on MIIII, and why the rules run one way.', load: () => import('./ep01-d4.js') }),
  Object.freeze({ id: 'ep01d5', title: 'Chains, rings and frost', scene: 'endless', blurb: 'Theorems against Theorems, two chains to MUIIU (the book\'s six steps and a shorter five), frost in rings, and a guided lantern.', load: () => import('./ep01-d5.js') }),
  Object.freeze({ id: 'ep01d6', title: 'Inside, outside and neither', scene: 'outside', blurb: 'A mine whose tunnels all start at M, ladders out of a task, two slates for machine and thought, and a third wiped clean.', load: () => import('./ep01-d6.js') }),
  Object.freeze({ id: 'ep01d7', title: 'Searching for a proof, and changing the space', scene: 'endless', blurb: 'Goals on a spike and Zeno\'s road, a dog that finds the gate, and islands of ideas joined by derivation and by analogy.', load: () => import('./ep01-d7.js') }),
  Object.freeze({ id: 'ep01d8', title: 'The race that never starts', scene: 'endless', blurb: 'A race on a stone runway whose legs sum to 100/9 rods, halfway notches that never close, shadow puppets joined by their inventor, and three voices slid against each other (hosted here for the Three-Part Invention).', load: () => import('./ep01-d8.js') }),
]);
