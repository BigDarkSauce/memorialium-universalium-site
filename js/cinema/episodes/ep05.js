// Episode 5, "Recursion": the module the registry loads (js/cinema/episodes/index.js); contract in
// docs/rebuild/cinema/03-BUILDER.md (tests/cinema-episodes.test.mjs).
export { makeEpisode } from './ep05-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep05-play.js';
export { PROOFS } from './ep05-rigor.js';
export { createHold } from './ep05-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep05d1', title: 'Looking ahead', scene: 'pebble', blurb: 'A game played by recursion: judge each move from the other side, until the game ends or the depth runs out.', load: () => import('./ep05-d1.js') }),
  Object.freeze({ id: 'ep05d2', title: 'Keys on a stack', scene: 'stack', blurb: 'Modulations push keys, returns pop them, and a piece rests only at the tonic.', load: () => import('./ep05-d2.js') }),
  Object.freeze({ id: 'ep05d3', title: 'Copies inside copies', scene: 'diagramG', blurb: 'A skeleton nested into itself grows INT and Gplot; electrons sprout loops in loops; when are two things the same?', load: () => import('./ep05-d3.js') }),
  Object.freeze({ id: 'ep05d4', title: 'Down the stairs', scene: 'stack', blurb: 'The Little Harmonic Labyrinth as a stack of stories: push down a stair of tales, pop with popcorn, and one frame never closes.', load: () => import('./ep05-d4.js') }),
  Object.freeze({ id: 'ep05d5', title: 'Djinns, the crash and the groove', scene: 'stack', blurb: 'A tower of djinns that finishes in one moment, a wish that crashes the System, and a cadence that only sounds like the end.', load: () => import('./ep05-d5.js') }),
  Object.freeze({ id: 'ep05d6', title: 'Calls, returns and the bottom', scene: 'pebble', blurb: 'Simpler copies bottom out, the same copy never does; held calls resume last first; two pencils draw each other.', load: () => import('./ep05-d6.js') }),
  Object.freeze({ id: 'ep05d7', title: 'Stacks of keys, verbs and nouns', scene: 'network', blurb: 'A gigue sails from home and back, verbs owed hang like hats, and a bead walks FANCY NOUN into smaller copies of itself.', load: () => import('./ep05-d7.js') }),
  Object.freeze({ id: 'ep05d8', title: 'Ferns, marriages and chaos', scene: 'diagramG', blurb: 'Diagram G grows leaf by leaf, H nests one deeper, Q looks back by its own values, and snowballs decide a set.', load: () => import('./ep05-d8.js') }),
  Object.freeze({ id: 'ep05d9', title: 'Loops, procedures and looking ahead', scene: 'qseq', blurb: 'Bounded and free loops, a move tree folded by symmetry, a law that applies to itself, and a program that edits a program.', load: () => import('./ep05-d9.js') }),
  Object.freeze({ id: 'ep05d10', title: 'Where knowledge lives', scene: 'network', blurb: 'Chapter XVIII through networks and threads: data read into action, an axiom that spreads like a scent, chutes that make sentences, goals that backtrack.', load: () => import('./ep05-d10.js') }),
  Object.freeze({ id: 'ep05d11', title: 'Every level, counted', scene: 'stack', blurb: 'The Labyrinth level by level: a promise turned kidnapper, a stack of places that never empties, a wish that flips, and the groove from inside.', load: () => import('./ep05-d11.js') }),
]);
