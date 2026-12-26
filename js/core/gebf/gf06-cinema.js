/**
 * Station gf06 (GEB foundations, "Counting the infinite"): the small computations its films show beyond js/core/gebf/cardinal.js
 * and the reused GEB cores (js/core/geb/diagonal.js, bluecat-cinema.js). Pure: no DOM, no clock, no randomness.
 *
 *   decimalValue(digits, tail) -> [p, q] (BigInt): the number 0.d1 d2 ... dk ttt... (tail repeated for ever), exactly
 *   sameNumber(a, b) -> do two expansions { digits, tail } name the same number?
 *   doubleExpansion(e) -> does an expansion end in all 0s or all 9s (so that the number has a second expansion)?
 *   TRAP: our constructed decimal ledger; trapRow(rule) -> the new row { digits, tail } a rule writes for it
 *   firstSeen(list) -> the indices kept when repeats are skipped (a list with repeats is still a surjection)
 *   leastIndex(list) -> each member's least index: the injection read off a surjection
 *   dSet(f, n) -> D = { x : x not in f(x) } for f: n -> subsets (bitmasks), and whether some f(a) equals D
 *   squaresBelow(N) -> { N, squares, density }   tower(k) -> 2, 4, 16, 65536 ... (|P(P(...))| of a two-element set)
 *   group3(bigint) -> its digits in groups of three   dictionaryPrefix(k) -> a, aa, aaa, ... (alphabetical order's first k)
 *   cwChildren([a, b]) -> [[a, a + b], [a + b, b]]  (the Calkin-Wilf tree)    integers(k) -> 0, 1, -1, 2, -2, ...
 *   sbChain(k) -> the first k points of the chain 1, 1/2, 1/4, ... as [p, q]
 */
import { bookRule, safeRule } from '../geb/bluecat-cinema.js';

const B = (x) => BigInt(x);

/** The exact value of 0.d1...dk followed by `tail` repeated for ever, as a fraction [p, q] of BigInts (unreduced). */
export function decimalValue(digits, tail = 0) {
  if (!digits.every((d) => Number.isInteger(d) && d >= 0 && d <= 9) || !(Number.isInteger(tail) && tail >= 0 && tail <= 9)) throw new RangeError('decimal digits are 0..9');
  const k = digits.length; const P = digits.reduce((s, d) => s * 10n + B(d), 0n);
  return [9n * P + B(tail), 9n * 10n ** B(k)];
}

export function sameNumber(a, b) {
  const [p, q] = decimalValue(a.digits, a.tail); const [r, s] = decimalValue(b.digits, b.tail);
  return p * s === r * q;
}

export const doubleExpansion = (e) => e.tail === 0 || e.tail === 9;

/**
 * Our constructed ledger of decimals (our model, labelled on screen): row 0 is 0.5000..., and every later row n has the
 * digit 0 in its own place n, so a rule that turns 0 into 9 writes 9s for ever after its first digit. Rows are shown to
 * six places; each row's digits past six repeat its tail.
 */
export const TRAP = Object.freeze([
  Object.freeze({ digits: Object.freeze([5, 0, 0, 0, 0, 0]), tail: 0 }),
  Object.freeze({ digits: Object.freeze([3, 0, 7, 1, 4, 2]), tail: 6 }),
  Object.freeze({ digits: Object.freeze([8, 2, 0, 6, 1, 9]), tail: 3 }),
  Object.freeze({ digits: Object.freeze([1, 6, 4, 0, 3, 3]), tail: 7 }),
]);
/** Digit n of row n of the trap ledger, for every n: the shown rows, then 0 for every later row (the construction). */
export const trapDiagonal = (n) => (n < TRAP.length ? TRAP[n].digits[n] : 0);

/** The new row a rule writes: its digit n is rule(digit n of row n); from row 4 on the diagonal is all 0, so the tail is rule(0). */
export function trapRow(rule) {
  return Object.freeze({ digits: Object.freeze([0, 1, 2, 3].map((n) => rule(trapDiagonal(n)))), tail: rule(0) });
}
export const BOOK = trapRow(bookRule);
export const SAFE = trapRow(safeRule);

export function firstSeen(list) {
  const seen = new Set(); const keep = [];
  list.forEach((x, i) => { if (!seen.has(x)) { seen.add(x); keep.push(i); } });
  return keep;
}

export function leastIndex(list) {
  const out = new Map(); list.forEach((x, i) => { if (!out.has(x)) out.set(x, i); });
  return out;
}

/** f: an array of n bitmasks (f(a) as a subset of {0..n-1}). */
export function dSet(f, n = f.length) {
  let D = 0; for (let a = 0; a < n; a += 1) if (!((f[a] >> a) & 1)) D |= 1 << a;
  return { D, hit: f.indexOf(D) };
}

export const squaresBelow = (N) => { let r = Math.floor(Math.sqrt(N)); while (r * r > N) r -= 1; while ((r + 1) * (r + 1) <= N) r += 1; return { N, squares: r, density: r / N }; };

export function tower(k) {
  const out = [2n]; while (out.length < k) out.push(2n ** out.at(-1)); return out;
}

export const group3 = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export const dictionaryPrefix = (k) => Array.from({ length: k }, (_, i) => 'a'.repeat(i + 1));

export const cwChildren = ([a, b]) => [[a, a + b], [a + b, b]];

export const integers = (k) => Array.from({ length: k }, (_, i) => (i === 0 ? 0 : i % 2 ? (i + 1) / 2 : -i / 2));

export const sbChain = (k) => Array.from({ length: k }, (_, i) => [1, 2 ** i]);
