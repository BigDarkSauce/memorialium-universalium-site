/**
 * The incompleteness argument in small, computed (pure; for the cinema's episode 13, "The incompleteness theorem").
 *
 *   godelWorlds({ complete? }) -> every assignment of (G true?, G provable?, not-G provable?) that honours what G says
 *     ("G is true exactly when G has no proof") and soundness (whatever is provable is true); with complete, also that
 *     G or not-G is provable. Sound: exactly one world, G true and unprovable, not-G unprovable. Sound and complete: none.
 *   LIAR · liarWorlds() -> the consistent assignments of "this sentence is false" (none)
 *   patch(rows) -> the table with its flipped diagonal added as a new row (padded with 0)   patches(rows, k) -> k + 1 tables
 *   tableOf(rows, cols, seed) -> a deterministic table of 0 and 1 (a list of proofs, as rows)
 */
import { consistent } from './quine.js';
import { flipped } from './diagonal.js';

export function godelWorlds({ complete = false } = {}) {
  const out = [];
  for (const trueG of [true, false]) for (const provG of [true, false]) for (const provNotG of [true, false]) {
    const says = trueG === !provG;
    const sound = (!provG || trueG) && (!provNotG || !trueG);
    const whole = !complete || provG || provNotG;
    if (says && sound && whole) out.push(Object.freeze({ trueG, provG, provNotG }));
  }
  return out;
}

export const LIAR = Object.freeze([Object.freeze({ id: 'L', of: 'L', value: false })]);
export const liarWorlds = () => consistent(LIAR);

export function patch(rows) {
  const w = rows[0].length; const d = flipped(rows);
  if (d.length > w) throw new RangeError('the table is too narrow to patch again');
  return [...rows.map((r) => [...r]), [...d, ...Array(w - d.length).fill(0)]];
}
export function patches(rows, k) { const out = [rows]; for (let i = 0; i < k; i += 1) out.push(patch(out.at(-1))); return out; }

export function tableOf(rows, cols, seed = 1) {
  let a = (seed * 2654435761) >>> 0;
  const bit = () => { a = (Math.imul(a ^ (a >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return (a >>> 13) & 1; };
  return Array.from({ length: rows }, () => Array.from({ length: cols }, bit));
}

/** "G or not-G" under every value of G: true in each row (a tautology, so a theorem of any system with the propositional calculus). */
export const excludedMiddle = () => [true, false].map((g) => g || !g);

/**
 * Arithmoquining a formula of one free variable a (our code table, js/core/geb/godel.js TNT_CODES): its Gödel number g
 * goes in as a numeral (g copies of S before 0). The numeral is far too long to write, so it is described: the result
 * says "g = n" (or its negation) for the formula a=S…0 with n copies of S, and its truth is computed.
 *   arithmoquine(formula) -> { g, says, value }      formula: 'a=S0', '~a=SS0', ...
 */
export function arithmoquine(formula, encode, codes) {
  const m = /^(~?)a=(S*)0$/.exec(formula);
  if (!m) throw new RangeError('a formula a=S…0, perhaps negated');
  const g = encode([...formula], codes); const n = BigInt(m[2].length); const eq = g === n;
  return { g, says: `${m[1] ? 'not ' : ''}${g} = ${n}`, value: m[1] ? !eq : eq };
}

/**
 * Gödel's second theorem in small: every assignment of (Con provable?, G provable?, G true?) that honours what G says,
 * soundness, the fact that the system proves "Con implies G" (the first theorem done inside it), and closure under
 * detachment (a proof of Con and of Con→G gives a proof of G), for a system that is in fact consistent.
 * Every world left has Con unprovable.   secondWorlds() -> [{ provCon, provG, trueG }]
 */
export function secondWorlds() {
  const out = [];
  for (const provCon of [true, false]) for (const provG of [true, false]) for (const trueG of [true, false]) {
    const says = trueG === !provG; const sound = !provG || trueG; const detach = !provCon || provG;
    if (says && sound && detach) out.push(Object.freeze({ provCon, provG, trueG }));
  }
  return out;
}
