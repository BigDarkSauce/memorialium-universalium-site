/**
 * Film gf17 of the GEB foundations (book gebf), "Fixed points, quines and Kleene's recursion theorem": the module the book loads
 * (js/cinema/books/gebf/reg/gf17.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-gf17.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./gf17-sets.js and ./gf17-sets2.js.
 * The slate takes turns with the thing (./gf17-play.js PAT): its pieces are in a set only while a w caption plays.
 * The station's interactive hold, "Set the press", plays in scene `hold` (./gf17-hold.js, the generic dial panel).
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, PAT, letterAt } from './gf17-play.js';
import { SETS1 } from './gf17-sets.js';
import { SETS2 } from './gf17-sets2.js';
import { HOLD } from './gf17-hold.js';

export { PLAY, INDEX, CREDIT, CAST } from './gf17-play.js';
export { PROOFS } from './gf17-rigor.js';

/** A slate's piece: its id carries -pf (gf06's proof board and its lines). */
export const isSlate = (p) => /-pf(-|$)/.test(p.id ?? '');
/** The scene's set with its slate taken out while the caption playing is an o (the thing, close). */
export const turnSets = (play, sets, pats = PAT) => Object.freeze(Object.fromEntries(Object.entries(sets).map(([id, st]) => {
  const sc = play.scenes.find((s) => s.id === id); const pat = pats[id];
  if (!sc || !pat) return [id, st];
  return [id, { ...st, layout: (l) => (letterAt(sc, pat, l) === 'o' ? st.layout(l).filter((p) => !isSlate(p)) : st.layout(l)) }];
})));

export const SETS = turnSets(PLAY, { ...SETS1, ...SETS2 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'gf17d1', title: 'Gears that copy and drop: S, K, I and Θ', scene: 'press', blurb: 'Computation with no variables: three gear blocks that pass, drop and copy a shaft; S K K x becomes x in two steps; Turing\'s Θ of 1937 makes Θ f into f (Θ f); factorial as the fixed point of a rule that never calls itself; and why Θ of "not" never settles.', load: () => import('./gf17-d1.js') }),
  Object.freeze({ id: 'gf17d2', title: 'Programs that know their own code', scene: 'kleene', blurb: 'A loom that weaves its own pattern card: from the theorem, a program may use its own text; a quine and a program that tells its own length; halting and Rice\'s theorem proved again by a contrary weathervane; and compilers that compile themselves, with Thompson\'s lecture of 1984.', load: () => import('./gf17-d2.js') }),
]);
