// Episode 10, "Minds and symbols": the module the registry loads (js/cinema/episodes/index.js); contract as in ep02.js.
export { makeEpisode } from './ep10-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep10-play.js';
export { PROOFS } from './ep10-rigor.js';
export { createHold } from './ep10-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep10d1', title: 'Critical mass', scene: 'threshold', blurb: 'Colonies of every size, ten of each: where does enough begin?', load: () => import('./ep10-d1.js') }),
  Object.freeze({ id: 'ep10d2', title: 'Symbols that wake symbols', scene: 'brain', blurb: 'Four wired groups of neurons: a symbol that wakes only when two others are active.', load: () => import('./ep10-d2.js') }),
  Object.freeze({ id: 'ep10d3', title: 'Four voices about to enter', scene: 'whole', blurb: 'A rope, a round and a braid: hearing a fugue whole or voice by voice, and how its devices are built.', load: () => import('./ep10-d3.js') }),
  Object.freeze({ id: 'ep10d4', title: 'Aunt Hillary and the picture of MU', scene: 'whole', blurb: 'A picture that reads MU, HOLISM, REDUCTIONISM and MU again; a colony who converses; a surgeon who eats ants.', load: () => import('./ep10-d4.js') }),
  Object.freeze({ id: 'ep10d5', title: 'Castes, signals and purpose', scene: 'signal', blurb: 'Sparks that fizzle or catch, a steady rill of random drops, castes that know where the anteater is, signals that swap every member.', load: () => import('./ep10-d5.js') }),
  Object.freeze({ id: 'ep10d6', title: 'Symbols, the self, and Fermant', scene: 'state', blurb: 'Letters that mean nothing, one state told three ways, a colony rebuilt from the same ants, and Fourmi\'s one-line proof.', load: () => import('./ep10-d6.js') }),
  Object.freeze({ id: 'ep10d7', title: 'Descriptions that float free', scene: 'brain', blurb: 'Two terms for fifty, an April Fool crash that outlives its retraction, and an instance that splits off its class.', load: () => import('./ep10-d7.js') }),
  Object.freeze({ id: 'ep10d8', title: 'The neuron, and the grain at which brains match', scene: 'threshold', blurb: 'A tipping bucket that sums, glia in the wall, worms that match cell for cell and leaves that do not, two eyes merging.', load: () => import('./ep10-d8.js') }),
  Object.freeze({ id: 'ep10d9', title: 'Where is a memory, and how does a picture reach it?', scene: 'signal', blurb: 'A store that fades by amount, not place; an exchange that reroutes; contrast cells, a sheet mapped into a block, cells for bars.', load: () => import('./ep10-d9.js') }),
  Object.freeze({ id: 'ep10d10', title: 'From signature to symbol', scene: 'state', blurb: 'A cell for Granny or chords of cells, recognition as a crystal, modules passing through each other, bells waking bells.', load: () => import('./ep10-d10.js') }),
]);
