/**
 * Saying theoremhood, and swapping a variable: computed for the deep dive "Saying theoremhood, and swapping a variable"
 * (js/cinema/episodes/ep12-d6.js; docs/rebuild/geb-study/coverage/s4.json, s4.dv23). Pure.
 *
 *   godel(text) -> the codon number of a TNT string, as a BigInt · numeralLength(n) -> symbols in the numeral of n
 *   towerBound(k) -> a lower bound on the S-count of the numeral inside META^(k-1)-JOSHU, as { exact?, tens }
 *   substitute(text, k) -> the string with the numeral of k for every free variable
 *   substByArithmetic(codons, k) -> the result's number built from the formula's number by powers of ten alone
 *   checkTriple(formulaCodons, k, resultCodons) -> { ok, want }
 *   pqEnumeration(steps) -> the first pq theorems in a fixed order · confirmedBy(s, steps)
 */
import { toCodons, fromCodons, numeral } from './mumon-cinema.js';
import { isTheorem } from './pq.js';

export const godel = (text) => BigInt(toCodons(text).replace(/,/g, ''));
export const numeralLength = (n) => n + 1n;

/** Level 1: JOSHU's numeral is that of 666,111,666. Each META level holds the numeral of the last level's number, whose
 * digits are three per symbol: so the S-count at level k + 1 is at least 10^(3 × S-count at level k − 1). tens counts the
 * 10^ in the tower. */
export function towerBound(k) {
  if (k === 1) return { exact: 666111666n, tens: 0 };
  return { exact: null, tens: k - 1 };
}

/** Variables are a followed by primes; a variable is free unless a quantifier ∃x: or ∀x: of the same name governs it. */
export function substitute(text, k) {
  const bound = new Set([...text.matchAll(/[∃∀](a'*):/g)].map((m) => m[1]));
  return text.replace(/([∃∀]?)(a'*)/g, (all, q, v) => (q || bound.has(v) ? all : numeral(k)));
}
/** The same substitution done on the number: walk the codons, multiply by a power of ten and add each piece. */
export function substByArithmetic(codons, k) {
  const text = fromCodons(codons); const bound = new Set([...text.matchAll(/[∃∀](a'*):/g)].map((m) => m[1]));
  const syms = codons.split(','); let acc = 0n; const num = BigInt(toCodons(numeral(k)).replace(/,/g, '')); const numLen = BigInt(3 * (k + 1));
  for (let i = 0; i < syms.length; i += 1) {
    if (syms[i] === '262') {
      let j = i + 1; while (syms[j] === '163') j += 1;
      const name = fromCodons(syms.slice(i, j).join(',')); const quantified = i > 0 && (syms[i - 1] === '333' || syms[i - 1] === '626');
      if (!quantified && !bound.has(name)) { acc = acc * 10n ** numLen + num; i = j - 1; continue; }
    }
    acc = acc * 1000n + BigInt(syms[i]);
  }
  return acc;
}
export function checkTriple(formulaCodons, k, resultCodons) {
  const want = toCodons(substitute(fromCodons(formulaCodons), k));
  return { ok: want === resultCodons, want };
}

/** pq theorems in a fixed order: by z = x + y, then by x. */
export function pqEnumeration(steps) {
  const out = []; const h = (n) => '-'.repeat(n);
  for (let z = 2; out.length < steps; z += 1) for (let x = 1; x < z && out.length < steps; x += 1) out.push(`${h(x)}p${h(z - x)}q${h(z)}`);
  return out;
}
export const confirmedBy = (s, steps) => { const i = pqEnumeration(steps).indexOf(s); return i < 0 ? null : i + 1; };
export { isTheorem };
