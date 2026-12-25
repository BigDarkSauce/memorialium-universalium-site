// Episode 16, "Strange loops", the finale: the module the registry loads (js/cinema/episodes/index.js); contract in
// docs/rebuild/cinema/03-BUILDER.md and tests/cinema-episodes.test.mjs.
export { makeEpisode } from './ep16-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep16-play.js';
export { PROOFS } from './ep16-rigor.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep16d1', title: 'Choosing at a fork', scene: 'self', blurb: 'A marble that turns by the digits of root two, then one that predicts itself and cannot: free will as a loop.', load: () => import('./ep16-d1.js') }),
  Object.freeze({ id: 'ep16d2', title: 'Strange loop or plain feedback?', scene: 'tangle', blurb: 'Why two vines holding each other up are no strange loop, and a staircase that only climbs is.', load: () => import('./ep16-d2.js') }),
  Object.freeze({ id: 'ep16d3', title: 'Jars that hold their own labels', scene: 'twist', blurb: 'Russell\'s jar R, words that describe themselves, the liar spread over signposts, and the tower of types that forbids even its own explanation.', load: () => import('./ep16-d3.js') }),
  Object.freeze({ id: 'ep16d4', title: 'Loops you can walk around', scene: 'seam', blurb: 'Glass bars that close only from one place, loops ranked by their steps, a globe of nested pictures, a wheel for an endless climb, and one solid with three shadows.', load: () => import('./ep16-d4.js') }),
  Object.freeze({ id: 'ep16d5', title: 'The self-symbol, borrowed code and Lucas', scene: 'self', blurb: 'Watchers who need watchers until one symbol models its holder, a horn two subsystems borrow, tiles that seem to choose their shapes, and Lucas\'s machine that must grow a new part.', load: () => import('./ep16-d5.js') }),
  Object.freeze({ id: 'ep16d6', title: 'Stepping out, and only seeming to', scene: 'game', blurb: 'A river that cuts a new channel still runs downhill; a program that rewrites its rules by a rule it never rewrites; mirrors, a stone too heavy, judges above judges, and a gate with a frame outside it.', load: () => import('./ep16-d6.js') }),
  Object.freeze({ id: 'ep16d7', title: 'Pictures that leave their frames', scene: 'cross', blurb: 'A pipe carried out of a painting, a clay pipe beside a ladder of rhymes whose top rung the song leaves empty, mirrors that always hide one more back, and a sentence whose "this" can point three ways.', load: () => import('./ep16-d7.js') }),
]);
