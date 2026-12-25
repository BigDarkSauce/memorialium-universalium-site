// Episode 14, "Self-reference and self-replication": the module the registry loads (js/cinema/episodes/index.js); the
// contract is tests/cinema-episodes.test.mjs (docs/rebuild/cinema/03-BUILDER.md). The interactive hold is ep14-hold.js.
export { makeEpisode } from './ep14-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep14-play.js';
export { PROOFS } from './ep14-rigor.js';
export { createHold } from './ep14-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep14d1', title: 'Commands at work', scene: 'run', blurb: 'Insert, delete, cut and switch, each run step by step on a short strand.', load: () => import('./ep14-d1.js') }),
  Object.freeze({ id: 'ep14d2', title: 'From letters to life', scene: 'code', blurb: 'Bases, codons and their tRNA adapters, folded proteins, traits: the levels of DNA meaning.', load: () => import('./ep14-d2.js') }),
  Object.freeze({ id: 'ep14d3', title: 'Typogenetics in full', scene: 'typo', blurb: 'The game as the book plays it: CAT from ACA, copy mode and the cut, the switch, duplets and folds, and the self-replication puzzle.', load: () => import('./ep14-d3.js') }),
  Object.freeze({ id: 'ep14d4', title: 'Ladder, tape and keys', scene: 'code', blurb: 'The rope ladder of DNA, transcription checked base by base, codons read in threes, tRNA keys, reading frames, and the book\'s slips put right.', load: () => import('./ep14-d4.js') }),
  Object.freeze({ id: 'ep14d5', title: 'Sentences, programs and keys that copy', scene: 'press', blurb: 'An iceberg of reference, a program that prints itself, a balance of what the copier must know, and what counts as a copy.', load: () => import('./ep14-d5.js') }),
  Object.freeze({ id: 'ep14d6', title: 'What copies itself, and what is the original', scene: 'mirror', blurb: 'A program melted into its number and cast back, families of slowed copies, an echoing error message, and a forge that copies itself.', load: () => import('./ep14-d6.js') }),
  Object.freeze({ id: 'ep14d7', title: 'Arches, rope walks and repair crews', scene: 'enzyme', blurb: 'Why a part\'s role depends on its neighbours, proteins made in canons, the ribosome\'s circle, and the crew that copies DNA.', load: () => import('./ep14-d7.js') }),
  Object.freeze({ id: 'ep14d8', title: 'Levels, the Dogmap and the first candle', scene: 'dogmap', blurb: 'Levels of DNA meaning, the Central Dogmap and a Gödel Code, gates on a river, cells that compute π/4, and the first candle.', load: () => import('./ep14-d8.js') }),
  Object.freeze({ id: 'ep14d9', title: 'Trojan horses and sentences that succeed', scene: 'dogmap', blurb: 'A virus that assembles itself, a phage taking a cell from within, seals and counterfeits, and Henkin\'s sentences that say I am a theorem.', load: () => import('./ep14-d9.js') }),
  Object.freeze({ id: 'ep14d10', title: 'Jukeboxes, keys and a record in space', scene: 'enzyme', blurb: 'Where a message\'s meaning lives: a player against a doorbell, a key without its lock, and a record drifting through space.', load: () => import('./ep14-d10.js') }),
]);
