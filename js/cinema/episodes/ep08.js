// Episode 8, "Typographical number theory": the module the registry loads (js/cinema/episodes/index.js); contract in docs/rebuild/cinema/03-BUILDER.md.
export { makeEpisode } from './ep08-film.js';
export { PLAY, INDEX, CREDIT, CAST } from './ep08-play.js';
export { PROOFS } from './ep08-rigor.js';
export { createHold } from './ep08-hold.js';

/** Deep dives (sublessons): short films that branch from a scene of this episode and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'ep08d1', title: 'Addition commutes', scene: 'induction', blurb: 'A lemma first, then the theorem: two inductions prove that c plus d is d plus c.', load: () => import('./ep08-d1.js') }),
  Object.freeze({ id: 'ep08d2', title: 'Why the rules have fences', scene: 'derive', blurb: 'Ignore one restriction and ten neat lines prove S0=0; the checker refuses the bad line.', load: () => import('./ep08-d2.js') }),
  Object.freeze({ id: 'ep08d3', title: 'Reading and growing a formula', scene: 'quantifier', blurb: 'Six formulas read ring by ring from one atom, powers spelled without exponents, type set by the formation rules, and five stamps instead of every truth.', load: () => import('./ep08-d3.js') }),
  Object.freeze({ id: 'ep08d4', title: 'Every post, and not the fence', scene: 'fence', blurb: 'Each post derived from the one before, a model whose fog hides supernatural rungs, and induction built from a fantasy, every line checked.', load: () => import('./ep08-d4.js') }),
  Object.freeze({ id: 'ep08d5', title: 'Strings first, meanings later', scene: 'numerals', blurb: 'TNT as type and N as meaning, numerals as tally sticks, brackets that cannot be skipped, and three tests a string can pass: well formed, true, theorem.', load: () => import('./ep08-d5.js') }),
  Object.freeze({ id: 'ep08d6', title: 'Seven punches for all of arithmetic', scene: 'translate', blurb: 'Six sentences struck with a handful of symbols, greater-than as a ratchet, numerals poured into an open formula, and different keys for one meaning.', load: () => import('./ep08-d6.js') }),
  Object.freeze({ id: 'ep08d7', title: 'The rules at work', scene: 'derive', blurb: 'A net lifted and thrown back, two wheels kept level through 1+1 and 1·1, and a dam whose fence stops a captured variable.', load: () => import('./ep08-d7.js') }),
  Object.freeze({ id: 'ep08d8', title: 'The long proof and the thin rope', scene: 'rope', blurb: 'Addition commutes in 68 checked links, a mill that would decide everything if TNT were complete, and why a thin rope cannot hold its consistency.', load: () => import('./ep08-d8.js') }),
  Object.freeze({ id: 'ep08d9', title: 'The net cast for all of arithmetic', scene: 'rope', blurb: 'Why proofs were cut in stone, what consistent and complete mean as a net over fish and stones, and the three seals of 1931.', load: () => import('./ep08-d9.js') }),
  Object.freeze({ id: 'ep08d10', title: 'Numbers that hold still', scene: 'numerals', blurb: 'Counting from both ends, drops that merge, Euclid\'s N!+1 as a chain on toothed wheels, and the step from any N to every N.', load: () => import('./ep08-d10.js') }),
  Object.freeze({ id: 'ep08d11', title: 'The Magnificrab I: coins and flute', scene: 'translate', blurb: 'An endless ladder of multipliers, a reversed name, 1729, three trivially true coins, and TNT strings played as tunes whose beauty tracks their truth.', load: () => import('./ep08-d11.js') }),
  Object.freeze({ id: 'ep08d12', title: 'The chapter\'s exercises, worked', scene: 'derive', blurb: 'Generalization refused inside a fantasy and Euclid\'s every N, ~∀b:∃a:Sa=b in six stamped lines, Peano\'s fourth postulate on two wheels, and three sentences set in type.', load: () => import('./ep08-d12.js') }),
]);
