// Episode 4, "Consistency and geometry": the module the registry loads (js/cinema/episodes/index.js); contract in
// docs/rebuild/cinema/03-BUILDER.md (tests/cinema-episodes.test.mjs).
export { makeEpisode } from './ep04-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep04-play.js';
export { PROOFS } from './ep04-rigor.js';
export { createHold } from './ep04-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep04d1', title: 'Area from angles', scene: 'excess', blurb: 'Girard\'s proof: lunes, their double cover, and why a triangle\'s excess is its area.', load: () => import('./ep04-d1.js') }),
  Object.freeze({ id: 'ep04d2', title: 'A record for every player', scene: 'goblet', blurb: 'Two mappings that backfire: every glass has its record, even one that retunes itself.', load: () => import('./ep04-d2.js') }),
  Object.freeze({ id: 'ep04d3', title: 'Records against players', scene: 'goblet', blurb: 'A groove cut from a player\'s own blueprint, a crude player that muffles, Record Player Omega and its fixed furnace, and a hammer against a note.', load: () => import('./ep04-d3.js') }),
  Object.freeze({ id: 'ep04d4', title: 'Where the meaning hides', scene: 'goblet', blurb: 'A bell in a pumped jar, two levels of meaning in a record, B-A-C-H breaking its glass on H, the chart onto Gödel, and a map that never holds its maker.', load: () => import('./ep04-d4.js') }),
  Object.freeze({ id: 'ep04d5', title: 'The fifth stone', scene: 'keystone', blurb: 'A proof that cracks in silence, an arch that stands without its fifth stone, three shafts to one vein, and POINTS that are pairs of opposite spots.', load: () => import('./ep04-d5.js') }),
  Object.freeze({ id: 'ep04d6', title: 'Consistent with what?', scene: 'level', blurb: 'Scales that tip until the reading changes, three stones that cannot all win under "bigger than", and sieves for the brands of consistency.', load: () => import('./ep04-d6.js') }),
  Object.freeze({ id: 'ep04d7', title: 'Floors, worlds and moulds', scene: 'complete', blurb: 'A set floor under rival storeys and a stair that cannot close, two trees above one bridge, and a mould whose hollows fill only under the right reading.', load: () => import('./ep04-d7.js') }),
  Object.freeze({ id: 'ep04d8', title: 'The phonograph war, and the screen inside the screen', scene: 'goblet', blurb: 'A ship rebuilt at sea around one fixed beam, guard bees that admit only the hive\'s own records, and a camera filming its own screen.', load: () => import('./ep04-d8.js') }),
]);
