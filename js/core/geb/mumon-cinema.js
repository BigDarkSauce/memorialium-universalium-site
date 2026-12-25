/**
 * MUMON and the codons, computed for the deep dive "MUMON and the codons" (js/cinema/episodes/ep12-d4.js;
 * docs/rebuild/geb-study/coverage/s3.json, s3.dv12). Pure.
 *
 *   producibleByDepth(depth) -> [Set of MIU-numbers first made at each depth] (from 31 by the arithmetic rules)
 *   isMiuNumber(n) -> the test without search: digits 3 then 0s and 1s, and a count of 1s that is no multiple of 3
 *   pqNumbers(depth) -> pq-numbers (- as 1, p as 2, q as 3) made from the axioms by the one rule, by depth
 *   numeral(n) · mumon() -> MUMON written as the MIU-number predicate applied to the numeral of 30
 *   CODONS (the codons the book's own examples use) · toCodons(text) · fromCodons(digits) · insertS(codons)
 *   BACH -> the four letters as notes (German names: B is B flat, H is B natural)
 */
import { arith } from './godelnum-cinema.js';

export function producibleByDepth(depth) {
  const seen = new Set(['31']); let layer = [31n]; const out = [new Set(['31'])];
  for (let d = 0; d < depth; d += 1) {
    const next = [];
    for (const x of layer) for (const { result } of arith(x)) { const k = String(result); if (!seen.has(k) && k.length <= 14) { seen.add(k); next.push(result); } }
    out.push(new Set(next.map(String))); layer = next;
  }
  return out;
}
export function isMiuNumber(n) { const s = String(n); if (!/^3[01]*$/.test(s)) return false; const ones = [...s].filter((c) => c === '1').length; return ones % 3 !== 0; }

const PQ = { '-': '1', p: '2', q: '3' };
const pqNum = (s) => [...s].map((c) => PQ[c]).join('');
/** pq theorems x p y q z with x + y = z: axioms x p - q x- for x = 1..depth, rule: x p y q z -> x p y- q z-. */
export function pqNumbers(depth) {
  const h = (k) => '-'.repeat(k); const seen = new Set(); const out = [];
  let layer = []; for (let x = 1; x <= depth; x += 1) layer.push([x, 1]);
  for (let d = 0; d < depth; d += 1) {
    const here = []; for (const [x, y] of layer) { const s = `${h(x)}p${h(y)}q${h(x + y)}`; if (!seen.has(s)) { seen.add(s); here.push(pqNum(s)); } }
    out.push(here); layer = layer.map(([x, y]) => [x, y + 1]);
  }
  return out;
}

export const numeral = (n) => `${'S'.repeat(n)}0`;
export const mumon = () => `MIU-NUMBER{${numeral(30)}/b}`;

/** Codons as the book's examples use them (austere TNT; no codon for b, c, d, e). */
export const CODONS = Object.freeze({ 0: '666', S: '123', '=': '111', '+': '112', '(': '362', ')': '323', a: '262', "'": '163', ':': '636', '∀': '626', '~': '223', '∃': '333', '·': '236' });
const BACK = Object.freeze(Object.fromEntries(Object.entries(CODONS).map(([k, v]) => [v, k])));
export const toCodons = (text) => [...text].filter((c) => !/\s/.test(c)).map((c) => { if (!CODONS[c]) throw new RangeError(`no codon for ${c}`); return CODONS[c]; }).join(',');
export function fromCodons(digits) { return digits.split(',').map((c) => { if (!BACK[c]) throw new RangeError(`no symbol for ${c}`); return BACK[c]; }).join(''); }
/** The rule "add S", renamed "insert 123": the same digits with 123 in front, which is adding 123 × 10^(places). */
export function insertS(codons) { const d = codons.replace(/,/g, ''); return { byDigits: BigInt(`123${d}`), byArithmetic: 123n * 10n ** BigInt(d.length) + BigInt(d) }; }

export const BACH = Object.freeze([['B', 'B♭', 10], ['A', 'A', 9], ['C', 'C', 12], ['H', 'B♮', 11]].map(([letter, note, semitone]) => Object.freeze({ letter, note, semitone })));
