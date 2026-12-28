/**
 * Station gf14 (book gebf, "Ackermann, unbounded search and partial functions"): the small computations its films show that
 * mu.js does not, each built on mu.js, geb/loops.js, induction.js and turing.js. Pure: no DOM, no clock, no randomness.
 *
 *   rewrites(m, n) -> [{ text, pair, parent }]   A(m, n) rewritten innermost call first, down to its value; `pair` is the call
 *                    rewritten at that line and `parent` the call that created it (null for the first)
 *   lexLess(p, q) -> p < q in the order "first entry, then second"
 *   giant() -> { digits, head, tail, next }   A(4, 2) = 2^65536 - 3 written out exactly; `next` the digit count of A(4, 3)'s
 *                    own digit count, from logarithms with a stated margin (never a rounded giant shown as exact)
 *   race(N) -> [{ n, bound, a, wins }]   the chosen primitive recursive bound 2^(2^n) against A(n, n), decided exactly by ackLess
 *   posts(f, arity, N) -> [bigint]   post n: the largest value of f with every input at most n and some input equal to n
 *   topped(values, k) -> [boolean]   post n is under the flood: values[n] < A(k, n)
 *   trajectory(n) -> the Collatz values from n down to 1              minimalPartition(n) -> least prime p with n - p prime
 *   configText(c, blank) -> a configuration as a string: the state letter stands just before the scanned square
 */
import { closedRow, ackLess, collatz } from './mu.js';
import { isPrime } from './induction.js';

const whole = (n) => Number.isInteger(n) && n >= 0;

// ---- rewriting A(m, n) -----------------------------------------------------------------------------------------------
// A term is a number (a finished value) or a call { m, n: term, parent }: rewrite the innermost call whose arguments are numbers.
const show = (t) => (typeof t === 'number' ? String(t) : `A(${t.m}, ${show(t.n)})`);
function innermost(t) { return typeof t.n === 'number' ? t : innermost(t.n); }
function replace(t, target, by) { if (t === target) return by; return { ...t, n: replace(t.n, target, by) }; }

/** @param {number} m @param {number} n @param {number} [limit] */
export function rewrites(m, n, limit = 200) {
  if (!whole(m) || !whole(n)) throw new RangeError(`rewrites needs whole numbers: ${m}, ${n}`);
  let term = { m, n, parent: null }; const out = [];
  for (let k = 0; k < limit; k += 1) {
    if (typeof term === 'number') { out.push({ text: String(term), pair: null, parent: null }); return out; }
    const c = innermost(term); const pair = [c.m, c.n]; const parent = c.parent;
    out.push({ text: show(term), pair, parent });
    let by;
    if (c.m === 0) by = c.n + 1;
    else if (c.n === 0) by = { m: c.m - 1, n: 1, parent: pair };
    else by = { m: c.m - 1, n: { m: c.m, n: c.n - 1, parent: pair }, parent: pair };
    term = replace(term, c, by);
  }
  throw new RangeError(`A(${m}, ${n}) takes more than ${limit} rewrites`);
}

export const lexLess = (p, q) => p[0] < q[0] || (p[0] === q[0] && p[1] < q[1]);

// ---- the giant -------------------------------------------------------------------------------------------------------
export function giant() {
  const v = closedRow(4, 2); const s = v.toString();
  // A(4, 3) = 2^(A(4, 2) + 3) - 3 has floor((A(4, 2) + 3) log10 2) + 1 digits; that count D lies in [10^(e-1), 10^e) with
  // e = floor(log10 D) + 1, and log10 D = 65536 log10 2 + log10(log10 2) up to a correction far below 1e-9.
  const L = 65536 * Math.log10(2) + Math.log10(Math.log10(2)); const e = Math.floor(L) + 1;
  const margin = Math.min(L - Math.floor(L), Math.ceil(L) - L);
  if (margin < 1e-6) throw new Error('too close to a power of ten to decide by logarithms');
  return { digits: s.length, head: s.slice(0, 6), tail: s.slice(-6), next: e };
}

// ---- the diagonal against a chosen bound -----------------------------------------------------------------------------
export const bound = (n) => 2n ** (2n ** BigInt(n));
export function race(N = 6) {
  return Array.from({ length: N + 1 }, (_, n) => ({ n, bound: bound(n), a: n <= 3 ? closedRow(n, n) : null, wins: ackLess(bound(n), n, n) }));
}

// ---- posts for the hold ----------------------------------------------------------------------------------------------
/** @param {(...x: number[]) => number|bigint} f @param {number} arity @param {number} N */
export function posts(f, arity, N) {
  return Array.from({ length: N + 1 }, (_, n) => {
    if (arity === 1) return BigInt(f(n));
    let best = -1n;
    for (let x = 0; x <= n; x += 1) for (const [a, b] of [[x, n], [n, x]]) { const v = BigInt(f(a, b)); if (v > best) best = v; }
    return best;
  });
}
export const topped = (values, k) => values.map((v, n) => ackLess(v, k, n));

// ---- Collatz, Goldbach -----------------------------------------------------------------------------------------------
export function trajectory(n) {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`a Collatz start is a whole number >= 1: ${n}`);
  const out = [n]; let x = n;
  while (x !== 1) { x = x % 2 === 0 ? x / 2 : 3 * x + 1; out.push(x); if (out.length > 100000) throw new Error('too long'); }
  if (out.length - 1 !== collatz(n)) throw new Error(`trajectory and collatzSteps disagree at ${n}`);
  return out;
}
export function minimalPartition(n) {
  for (let p = 2; p <= n / 2; p += 1) if (isPrime(p) && isPrime(n - p)) return p;
  return null;
}

// ---- configurations --------------------------------------------------------------------------------------------------
export function configText(c, blank = 0) {
  const cells = c.cells.map((x) => (x === blank ? '0' : String(x)));
  const i = c.head - c.low; const left = cells.slice(0, Math.max(0, i)).join('');
  const rest = i >= cells.length ? '0' : cells.slice(i).join('');
  return `${left}${c.state}${rest}`;
}
