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
  Object.freeze({ id: 'ep10d11', title: 'The atlas in your head', scene: 'whole', blurb: 'A wordless map filled from memory, a car driving another person\'s atlas, and one aquifer under three wells.', load: () => import('./ep10-d11.js') }),
  Object.freeze({ id: 'ep10d12', title: 'How many symbols are in there?', scene: 'wake', blurb: 'Mercury beads that fuse, a moon that stays or is torn from its planet, and two pebbles whose ripples cross the same pads.', load: () => import('./ep10-d12.js') }),
  Object.freeze({ id: 'ep10d13', title: 'Lifting the pattern: arch, wasp and imagined road', scene: 'whole', blurb: 'Termites raise an arch no termite planned, bells known only by their ropes, a wasp looping forty times, a road pressed into sand.', load: () => import('./ep10-d13.js') }),
  Object.freeze({ id: 'ep10d14', title: 'Knowing how and knowing that', scene: 'coda', blurb: 'An almanac beside six rules that write English, a tune rebuilt in twelve keys, Chicago fetched and chairs counted, a tap on the way to the hand.', load: () => import('./ep10-d14.js') }),
  Object.freeze({ id: 'ep10d15', title: 'Two minds, two webs', scene: 'state', blurb: 'Two webs no map can match thread for thread, a poem across five centuries, an ant and a hawk who disagree, and three ponds for Jabberwocky.', load: () => import('./ep10-d15.js') }),
  Object.freeze({ id: 'ep10d16', title: 'Trips and translations', scene: 'wake', blurb: 'Worn paths that sort knowledge from fancy, a dream that steps only on real paths, and a street sign repainted before one gate.', load: () => import('./ep10-d16.js') }),
  Object.freeze({ id: 'ep10d17', title: 'Messages, fusions and skeletons', scene: 'brain', blurb: 'Pockets waiting in a stream, two threads tied at a knot, one armature under many skins, and a house whose doors open one room each.', load: () => import('./ep10-d17.js') }),
  Object.freeze({ id: 'ep10d18', title: 'The pond and its bottom', scene: 'whole', blurb: 'Analogies as chords on stone keys, iron and wax bolts, an iceberg under a child\'s story, and ten lanterns on a murky pond.', load: () => import('./ep10-d18.js') }),
]);
