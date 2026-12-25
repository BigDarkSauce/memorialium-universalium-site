/**
 * Bounded and free loops, computed for the cinema (GEB lesson 14, episode 11). Pure: no DOM, no clock.
 * Built on js/core/geb/loops.js (the lesson's own little loop language, its free searches and Ackermann's function).
 *
 *   stepsOf(name, m, n) -> the steps a bounded program takes, from its inputs alone, before it runs (closed forms)
 *   LADDER: ['succ', 'add', 'mul', 'pow'] · rung(name, m, n) -> run(PROGRAMS[name]) on (m, n) (succ takes n)
 *   ROWS: one-input functions made by bounded programs, listed in order · table(k) -> k × k values, row i at 0..k − 1
 *   diagonalPlusOne(k) -> the k values row_i(i) + 1 · firstMismatch(k) -> for each row, the first column where they differ
 */
import { PROGRAMS, run } from './loops.js';

export const LADDER = Object.freeze(['succ', 'add', 'mul', 'pow']);

export function stepsOf(name, m, n) {
  if (name === 'succ') return 2;
  if (name === 'add') return 1 + n;
  if (name === 'mul') return 1 + m * n;
  if (name === 'pow') { let s = 1; for (let k = 0; k < n; k += 1) s += 2 + m ** (k + 1); return s; }
  throw new RangeError(`no bounded program "${name}"`);
}

export const rung = (name, m, n) => run(PROGRAMS[name], name === 'succ' ? [n] : [m, n]);

/** One-input functions, each the output of a bounded program with some inputs fixed: the rows of the list. */
export const ROWS = Object.freeze([
  Object.freeze({ says: 'n + 1', f: (n) => rung('succ', 0, n).out }),
  Object.freeze({ says: 'n + n', f: (n) => rung('add', n, n).out }),
  Object.freeze({ says: 'n × n', f: (n) => rung('mul', n, n).out }),
  Object.freeze({ says: '2ⁿ', f: (n) => rung('pow', 2, n).out }),
  Object.freeze({ says: 'n + 3', f: (n) => rung('add', n, 3).out }),
  Object.freeze({ says: '3 × n', f: (n) => rung('mul', 3, n).out }),
  Object.freeze({ says: 'nⁿ', f: (n) => rung('pow', n, n).out }),
  Object.freeze({ says: '1', f: (n) => rung('pow', n, 0).out }),
]);

export const table = (k) => ROWS.slice(0, k).map((r) => Array.from({ length: k }, (_, n) => r.f(n)));
export const diagonalPlusOne = (k) => table(k).map((row, i) => row[i] + 1);
export function firstMismatch(k) {
  const d = diagonalPlusOne(k);
  return table(k).map((row) => { const at = row.findIndex((v, n) => v !== d[n]); return at; });
}

// ---- tests: questions answered yes or no ----------------------------------------------------------------------------
/** A bounded primality test: try every divisor from 2 below n (a loop whose bound is n, fixed before it starts). */
export function isPrime(n) { if (n < 2) return false; for (let d = 2; d < n; d += 1) if (n % d === 0) return false; return true; }
/**
 * The bounded Goldbach test for one even number n: loop at most n / 2 times, trying p = 1, 2, …; yes as soon as p and
 * n − p are both prime. -> { yes, turns (passes made), bound (n / 2), pairs (every pair found up to the bound) }
 */
export function goldbach(n) {
  const bound = Math.floor(n / 2); let turns = 0; let yes = false; const pairs = [];
  for (let p = 1; p <= bound; p += 1) { if (!yes) turns += 1; if (isPrime(p) && isPrime(n - p)) { pairs.push([p, n - p]); yes = true; } }
  return { yes, turns, bound, pairs };
}

/** A BlooP-style search with a bound fixed first: LOOP AT MOST b TIMES trying n = 0, 1, …; found only if the bound sufficed. */
export function boundedSquare(a, b) {
  for (let n = 0; n < b; n += 1) if (n * n >= a) return { found: true, value: n, tries: n + 1 };
  return { found: false, value: null, tries: b };
}

// ---- wondrous numbers: halve if even, else triple and add one ---------------------------------------------------------
/** The path of n to 1 (n included, 1 included); null if it has not reached 1 within `limit` steps. */
export function wondrous(n, limit = 10000) {
  const path = [n]; let v = n;
  while (v !== 1) { if (path.length > limit) return null; v = v % 2 === 0 ? v / 2 : 3 * v + 1; path.push(v); }
  return path;
}

// ---- free loops listed: rows that may never finish -------------------------------------------------------------------
/** Free-loop functions of one input, each searching upward; a row that never finds gives no value (null) at any limit. */
export const FREE_ROWS = Object.freeze([
  Object.freeze({ says: 'least m with m² ≥ n', f: (n, limit) => { for (let m = 0; m <= limit; m += 1) if (m * m >= n) return m; return null; } }),
  Object.freeze({ says: 'least m with 2m odd', f: (n, limit) => { for (let m = 0; m <= limit; m += 1) if ((2 * m) % 2 === 1) return m; return null; } }),
  Object.freeze({ says: 'steps of n to 1', f: (n, limit) => { const p = wondrous(Math.max(1, n), limit); return p ? p.length - 1 : null; } }),
  Object.freeze({ says: 'least prime above n', f: (n, limit) => { for (let m = n + 1; m <= n + 1 + limit; m += 1) if (isPrime(m)) return m; return null; } }),
]);
