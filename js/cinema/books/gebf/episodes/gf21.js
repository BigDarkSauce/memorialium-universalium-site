/**
 * Film gf21 of the GEB foundations (book gebf), "The second incompleteness theorem, Löb, and provability logic": the module the
 * book loads (js/cinema/books/gebf/reg/gf21.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf21.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf21-sets.js; the slate takes turns
 * with the thing (./gf21-play.js PAT, gf17's turnSets). The station's interactive hold, "Break Löb", plays in the first dive
 * (./gf21-d1.js, on the terraces it explains).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, PAT } from './gf21-play.js';
import { SETS1 } from './gf21-sets.js';
import { turnSets } from './gf17.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf21-play.js';
export { PROOFS } from './gf21-rigor.js';

export const SETS = turnSets(PLAY, SETS1, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf21d1', title: 'The logic of provability: GL on terraces', scene: 'frames-door', blurb: 'Terraces joined by one-way stairs going down: □p holds on a terrace when p holds on every terrace it sees. GL\'s axioms and rules; Segerberg\'s finite strict orders and, separately, Solovay\'s arithmetical completeness; Löb\'s axiom on all 3670 small models and why it holds; loops, cycles and missing shortcuts break it; the fixed points ¬□⊥ and ⊤; a hold where you try to break Löb.', load: () => import('./gf21-d1.js') }),
  Object.freeze({ id: 'gf21d2', title: 'Hilbert\'s programme, Gentzen, and what remains', scene: 'tower-door', blurb: 'A tower that cannot prop itself, carried on iron piles to a deeper foundation: Hilbert\'s aim and why the second theorem blocks it; relative consistency and reverse mathematics; Gentzen\'s proof by induction up to ε0 in three steps; Goodstein\'s sequences, their falling ordinals, Kirby and Paris; what is still open.', load: () => import('./gf21-d2.js') }),
]);
