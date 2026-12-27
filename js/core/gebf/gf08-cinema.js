/**
 * Station gf08 of the GEB foundations (predicate logic): the few computations its films need beyond js/core/gebf/fol.js.
 * Pure: no DOM, no clock, no randomness. Everything is decided by fol.js's Tarski clauses (evaluate) over finite structures.
 *
 *   relationOf(mask, n)  -> a structure on {0..n-1} with R(x, y) iff bit x·n + y of mask is set
 *   arrowsOf(mask, n)    -> the pairs [x, y] the mask sets
 *   lampsOf(mask)        -> { some: ∀x∃y R(x, y), master: ∃y∀x R(x, y) } on three houses
 *   goalOf(mask)         -> the hold's goal: every house points somewhere, and no house is pointed at by all
 *   goalCount()          -> { forall, exists, goal, total } over all 512 relations on three houses
 *   atLeast(n)           -> the sentence "there are at least n elements": n quantifiers, n(n − 1)/2 disequalities
 *   disequalities(n)     -> n(n − 1)/2, counted from the sentence itself (the number of ≠ atoms it has)
 *   holdsOn(sentence, m) -> is the sentence true in the pure set of m elements (signature: = only)
 *   satisfiedBy(phi, M, values, v) -> the values d of v that make phi true in M (other variables fixed by nothing)
 */
import { structure, evaluate, parse, countModels } from './fol.js';

const range = (n) => Array.from({ length: n }, (_, k) => k);
export const R_SIG = Object.freeze({ constants: [], functions: {}, predicates: Object.freeze({ R: 2 }) });
export const SOME_ALL = '∀x ∃y R(x, y)';
export const ALL_SOME = '∃y ∀x R(x, y)';

export function relationOf(mask, n = 3) {
  if (!Number.isInteger(mask) || mask < 0 || mask >= 2 ** (n * n)) throw new RangeError(`no relation ${mask} on ${n} elements`);
  return structure({ domain: range(n), predicates: { R: (x, y) => ((mask >> (x * n + y)) & 1) === 1 } });
}
export const arrowsOf = (mask, n = 3) => range(n * n).filter((b) => (mask >> b) & 1).map((b) => [Math.floor(b / n), b % n]);
export function lampsOf(mask, n = 3) {
  const M = relationOf(mask, n);
  return { some: evaluate(SOME_ALL, M), master: evaluate(ALL_SOME, M) };
}
export const goalOf = (mask) => { const l = lampsOf(mask); return l.some && !l.master; };
export function goalCount() {
  const a = countModels(SOME_ALL, 3, R_SIG); const b = countModels(ALL_SOME, 3, R_SIG);
  const g = countModels(`(${SOME_ALL} ∧ ¬${ALL_SOME})`, 3, R_SIG);
  return { forall: a.count, exists: b.count, goal: g.count, total: a.total };
}

const VARS = 'xyzwvutsrq';
/** "At least n elements" as a sentence over = alone (n ≤ 10). */
export function atLeast(n) {
  if (!Number.isInteger(n) || n < 1 || n > VARS.length) throw new RangeError(`at least ${n}: 1 to ${VARS.length}`);
  const vs = [...VARS.slice(0, n)];
  const pairs = vs.flatMap((a, i) => vs.slice(i + 1).map((b) => `¬${a} = ${b}`));
  const body = pairs.length ? pairs.reduceRight((acc, p) => (acc === null ? p : `(${p} ∧ ${acc})`), null) : `${vs[0]} = ${vs[0]}`;
  return vs.reduceRight((acc, v) => `∃${v} ${acc}`, body);
}
/** The number of disequalities in atLeast(n), counted on its parse tree. */
export function disequalities(n) {
  let k = 0;
  const go = (x) => { if (x.f === 'not' && x.a.f === 'pred' && x.a.name === '=') { k += 1; return; } if (x.a) go(x.a); if (x.b) go(x.b); };
  go(parse(atLeast(n)));
  return k;
}
export const holdsOn = (sentence, m) => evaluate(sentence, structure({ domain: range(m) }));

/** The values of v (from the list) that satisfy phi in M, all other free variables given by s. */
export const satisfiedBy = (phi, M, values, v, s = {}) => values.filter((d) => evaluate(phi, M, { ...s, [v]: d }));
