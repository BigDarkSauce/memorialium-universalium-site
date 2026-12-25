// Episode 6, "Canons and fugues": the module the registry loads (js/cinema/episodes/index.js); contract in docs/rebuild/cinema/03-BUILDER.md.
export { makeEpisode } from './ep06-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep06-play.js';
export { PROOFS } from './ep06-rigor.js';
export { createHold } from './ep06-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep06d1', title: 'The crab canon in full', scene: 'crab', blurb: 'Bach\'s two violins all the way through: the line folds onto itself at its middle, chord for chord.', load: () => import('./ep06-d1.js') }),
  Object.freeze({ id: 'ep06d2', title: 'Copies that lose nothing', scene: 'twist', blurb: 'Every twist can be undone and stacked in any order, so a follower keeps its whole theme.', load: () => import('./ep06-d2.js') }),
  Object.freeze({ id: 'ep06d3', title: 'The king gives a theme', scene: 'voice', blurb: 'Potsdam, 1747: a theme woven into six voices, a hidden RICERCAR, copies that can be undone, and a canon that rises forever.', load: () => import('./ep06-d3.js') }),
  Object.freeze({ id: 'ep06d4', title: 'B-A-C-H and the hidden weave', scene: 'crab', blurb: 'A goblet that breaks on its maker\'s name, four bells that survive only a double turn, and a cloth whose first beads spell Bach backwards.', load: () => import('./ep06-d4.js') }),
  Object.freeze({ id: 'ep06d5', title: 'The fortune, the jukebox and the stretched theme', scene: 'augment', blurb: 'One slip read in two frames, one card played by three boxes, and B-A-C-H stretched into C-A-G-E and B-C-A-H.', load: () => import('./ep06-d5.js') }),
  Object.freeze({ id: 'ep06d6', title: 'The crab dialogue: words, genes and glass', scene: 'crab', blurb: 'A conversation that folds onto itself, a voice on the axis, puns that work both ways, a gene that turns round, and three panes that need three different turns.', load: () => import('./ep06-d6.js') }),
  Object.freeze({ id: 'ep06d7', title: 'Ground bass, nine canons and a gold box', scene: 'riddle', blurb: 'Thirty variations on one ground with nine canons (not ten), a finite count nobody knows, a seam hidden by padding, and Cantor on a lid.', load: () => import('./ep06-d7.js') }),
  Object.freeze({ id: 'ep06d8', title: 'The sloth\'s canon', scene: 'inversion', blurb: 'Inversion carried into words, a quick voice that overtakes a slow one at half the pace, and three letters on a score that name their own readers.', load: () => import('./ep06-d8.js') }),
  Object.freeze({ id: 'ep06d9', title: 'Six voices at Madstop', scene: 'fugue', blurb: 'A fugue in words: one sentence entering six times, a stretto of one pun, a round of pronouns and a three-knight chess fugue, hidden RICERCARs, Madstop set backwards, two evenings on one warp, and one small machine smart or stupid by its cards.', load: () => import('./ep06-d9.js') }),
]);
