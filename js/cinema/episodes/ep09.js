// Episode 9, "Levels of description": the module the registry loads (js/cinema/episodes/index.js); contract as in ep02.js.
export { makeEpisode } from './ep09-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep09-play.js';
export { PROOFS } from './ep09-rigor.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep09d1', title: 'One computation, three levels', scene: 'microscope', blurb: 'A line of source, compiled, assembled and run: one computation told at three levels.', load: () => import('./ep09-d1.js') }),
  Object.freeze({ id: 'ep09d2', title: 'A law with words of its own', scene: 'kinds', blurb: 'Molecules bounce in a box, and their blows add up to a law about pressure no molecule has.', load: () => import('./ep09-d2.js') }),
  Object.freeze({ id: 'ep09d3', title: 'Prelude: the gift', scene: 'levels', blurb: 'A proof and a counterexample in one balance, a lake run backwards, and two records that wake an old thrill.', load: () => import('./ep09-d3.js') }),
  Object.freeze({ id: 'ep09d4', title: 'Descriptions that do and do not meet', scene: 'chess', blurb: 'Threads and a face, stars and chunks, dolls painted alike: when two descriptions of one thing collide.', load: () => import('./ep09-d4.js') }),
  Object.freeze({ id: 'ep09d5', title: 'Down in the machine', scene: 'microscope', blurb: 'A street of numbered words, a punch set that assembles, and tongs that forge better tongs: the bottom of a computer.', load: () => import('./ep09-d5.js') }),
  Object.freeze({ id: 'ep09d6', title: 'Levels in nature, and what floats on them', scene: 'laws', blurb: 'Teams and quarks, terraces that seal off, a cone of sand, and a wave that stands while the water runs: levels in nature.', load: () => import('./ep09-d6.js') }),
  Object.freeze({ id: 'ep09d7', title: 'Reading a program, reading a brain', scene: 'chunk', blurb: 'Two clocks that agree, a dump read upward, a net read in chunks, and a delta whose floods the map cannot foretell.', load: () => import('./ep09-d7.js') }),
  Object.freeze({ id: 'ep09d8', title: 'A frontier that moves', scene: 'chess', blurb: 'A waterline that retreats from every machine, a carved tree that teaches its own guess, and a triangle flipped onto itself.', load: () => import('./ep09-d8.js') }),
  Object.freeze({ id: 'ep09d9', title: 'Twelve boxes', scene: 'picture', blurb: 'A Bongard-style problem of our own: twelve panes, descriptions tried and discarded, a template rebuilt, a lamp and a filter, and slides of every size.', load: () => import('./ep09-d9.js') }),
  Object.freeze({ id: 'ep09d10', title: 'When the levels leak', scene: 'chunk', blurb: 'One fault told three ways, a translator that guesses, and a puppet blamed for the stagehand: where levels show through.', load: () => import('./ep09-d10.js') }),
  Object.freeze({ id: 'ep09d11', title: 'What slips', scene: 'levels', blurb: 'Wax recast with its number slipped, a lake melted down through the replays to bedrock, two rulers that disagree about a lottery, and a lantern whose lens cannot be swapped (hosted here for the analogy chapter).', load: () => import('./ep09-d11.js') }),
  Object.freeze({ id: 'ep09d12', title: 'Almost', scene: 'laws', blurb: 'A river whose side channels rejoin or run dry, a loom whose frame, warp and weft slip in order, and soft wax chests squashed into each other\'s drawers (hosted here for the analogy chapter).', load: () => import('./ep09-d12.js') }),
  Object.freeze({ id: 'ep09d13', title: 'Blocks, names and motives (the SHRDLU mechanisms)', scene: 'chess', blurb: 'Our own blocks world: a keyboard that spells two names, beams that look for the pyramid meant, a tree of goals read for why and how, rules traced in sand, a mould that tests and builds, and a world in a bottle (hosted here for the AI chapter).', load: () => import('./ep09-d13.js') }),
]);
