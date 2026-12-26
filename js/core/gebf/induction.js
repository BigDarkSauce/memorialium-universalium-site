/**
 * Induction, recursion and well-founded descent (GEB foundations, station gf02; reused by gf12 and gf14). Pure: no DOM,
 * no clock, no randomness. Owns `catalan` (gf12 automata imports it) and `collatzSteps` (gf14 mu.collatz wraps it).
 *
 *   numeral(n) -> 'SSS0'     valueOf(numeral) -> n
 *   addTrace(a, b) -> the terms of a + b rewritten by a + 0 = a, a + Sb = S(a + b) (one equation per step)
 *   mulTrace(a, b) -> the terms of a x b rewritten by a x 0 = 0, a x Sb = a x b + a, then the additions
 *   fib(n) (Number to n = 78, BigInt after)   fibCalls(n) -> calls made by the naive recursion   fibIterSteps(n)
 *   G(n), goldenG(n) = floor((n + 1)/phi) in integer arithmetic, Q(n)   (cached: a film may call them every frame)
 *   catalan(n)   balanced(s)   balancedStrings(n)   readings(tokens) -> every full bracketing of an infix chain
 *   factorChain(n) -> { factors, steps }   euclid(a, b) -> { gcd, steps }   collatzSteps(n), collatzPeak(n)
 *   isPrime(n)   stepHolds(claim, from, to) -> { holds, base, checked } | { holds: false, base, failedAt, checked }
 */

/** @param {number} n @returns {string} */
export const numeral = (n) => {
  if (!(Number.isInteger(n) && n >= 0)) throw new RangeError(`a numeral names a natural number: ${n}`);
  return `${'S'.repeat(n)}0`;
};

/** @param {string} s @returns {number} the number a numeral SS...S0 names */
export function valueOf(s) {
  const m = /^(S*)0$/.exec(String(s));
  if (!m) throw new RangeError(`not a numeral: ${s}`);
  return m[1].length;
}

/** @param {number} a @param {number} b @returns {string[]} */
export function addTrace(a, b) {
  const A = numeral(a);
  const out = [`${A}+${numeral(b)}`];
  for (let k = 1; k <= b; k += 1) out.push(`${'S'.repeat(k)}(${A}+${numeral(b - k)})`);
  out.push(numeral(a + b));
  if (b === 0) return [out[0], out.at(-1)];
  // the last two lines S^b(a + 0) and S^b a are one equation apart: a + 0 = a
  return out;
}

const chain = (core, A, k) => {
  let s = core;
  for (let i = 1; i <= k; i += 1) s = `${i === 1 ? s : `(${s})`}+${A}`;
  return s;
};

/** @param {number} a @param {number} b @returns {string[]} */
export function mulTrace(a, b) {
  const A = numeral(a);
  const out = [];
  for (let k = 0; k <= b; k += 1) out.push(chain(`${A}*${numeral(b - k)}`, A, k));
  let acc = 0;
  out.push(chain('0', A, b));
  for (let r = b - 1; r >= 0; r -= 1) { acc += a; out.push(chain(numeral(acc), A, r)); }
  return out.filter((s, i) => i === 0 || s !== out[i - 1]);
}

const FIB = [0, 1];
/** @param {number} n @returns {number|bigint} F(n): a Number up to n = 78, a BigInt after */
export function fib(n) {
  if (!(Number.isInteger(n) && n >= 0)) throw new RangeError(`fib takes a natural number: ${n}`);
  if (n <= 78) { while (FIB.length <= n) FIB.push(FIB.at(-1) + FIB.at(-2)); return FIB[n]; }
  let a = 0n; let b = 1n;
  for (let i = 0; i < n; i += 1) [a, b] = [b, a + b];
  return a;
}

/** The number of calls the naive recursion F(n) = F(n-1) + F(n-2) makes: c(n) = 1 + c(n-1) + c(n-2), c(0) = c(1) = 1. */
export function fibCalls(n) {
  let a = 1; let b = 1;
  for (let i = 2; i <= n; i += 1) [a, b] = [b, 1 + a + b];
  return n === 0 ? 1 : b;
}

/** Steps of the iterative computation (one addition per step from F(0), F(1) to F(n)). */
export const fibIterSteps = (n) => n;

const GS = [0];
/** Hofstadter's G: G(0) = 0, G(n) = n - G(G(n - 1)). */
export function G(n) {
  while (GS.length <= n) { const k = GS.length; GS.push(k - GS[GS[k - 1]]); }
  return GS[n];
}

const isqrt = (x) => { let r = Math.floor(Math.sqrt(x)); while (r * r > x) r -= 1; while ((r + 1) * (r + 1) <= x) r += 1; return r; };
/** floor((n + 1)/phi) computed exactly: with m = n + 1, floor((sqrt(5m^2) - m)/2) = floor((isqrt(5m^2) - m)/2). */
export function goldenG(n) {
  const m = n + 1;
  return Math.floor((isqrt(5 * m * m) - m) / 2);
}

const QS = [0, 1, 1];
/** Hofstadter's Q: Q(1) = Q(2) = 1, Q(n) = Q(n - Q(n - 1)) + Q(n - Q(n - 2)). Total as far as anyone has computed. */
export function Q(n) {
  if (!(Number.isInteger(n) && n >= 1)) throw new RangeError(`Q is defined from 1: ${n}`);
  while (QS.length <= n) { const k = QS.length; QS.push(QS[k - QS[k - 1]] + QS[k - QS[k - 2]]); }
  return QS[n];
}

const CAT = [1];
/** The Catalan number C(n) = sum C(i) C(n - 1 - i), exact while it fits a Number (n <= 30). */
export function catalan(n) {
  if (!(Number.isInteger(n) && n >= 0 && n <= 30)) throw new RangeError(`catalan(n) is exact for n = 0..30: ${n}`);
  while (CAT.length <= n) { const k = CAT.length; let s = 0; for (let i = 0; i < k; i += 1) s += CAT[i] * CAT[k - 1 - i]; CAT.push(s); }
  return CAT[n];
}

/** Is s a balanced string of brackets? (never more ')' than '(' in a prefix, equal at the end, nothing else) */
export function balanced(s) {
  let depth = 0;
  for (const c of String(s)) {
    if (c === '(') depth += 1;
    else if (c === ')') { depth -= 1; if (depth < 0) return false; } else return false;
  }
  return depth === 0;
}

/** Every balanced string of n pairs, in lexicographic order with '(' first. */
export function balancedStrings(n) {
  const out = [];
  const go = (s, open, close) => {
    if (s.length === 2 * n) { out.push(s); return; }
    if (open < n) go(`${s}(`, open + 1, close);
    if (close < open) go(`${s})`, open, close + 1);
  };
  go('', 0, 0);
  return out;
}

/** Every full bracketing of an infix chain [operand, op, operand, ...] (the last operator splitting first). */
export function readings(tokens) {
  if (!Array.isArray(tokens) || tokens.length % 2 !== 1) throw new RangeError('a chain alternates operands and operators');
  const go = (lo, hi) => {
    if (lo === hi) return [String(tokens[lo])];
    const out = [];
    for (let k = hi - 1; k > lo; k -= 2) for (const l of go(lo, k - 1)) for (const r of go(k + 1, hi)) out.push(`(${l} ${tokens[k]} ${r})`);
    return out;
  };
  return go(0, tokens.length - 1);
}

/** The factorisation the strong-induction proof builds: split at the least divisor, recurse on both parts. */
export function factorChain(n) {
  const steps = [];
  const go = (m) => {
    for (let d = 2; d * d <= m; d += 1) if (m % d === 0) { steps.push(`${m} = ${d} x ${m / d}`); return [...go(d), ...go(m / d)]; }
    steps.push(`${m} prime`);
    return [m];
  };
  if (!(Number.isInteger(n) && n >= 2)) throw new RangeError(`factorChain takes n >= 2: ${n}`);
  return { factors: go(n), steps };
}

/** Euclid's algorithm with its steps; the second argument is the termination measure. */
export function euclid(a, b) {
  const steps = [[a, b]];
  while (b) { [a, b] = [b, a % b]; steps.push([a, b]); }
  return { gcd: a, steps };
}

const collatz = (n, onStep) => {
  if (!(Number.isInteger(n) && n >= 1)) throw new RangeError(`Collatz starts from n >= 1: ${n}`);
  let k = 0;
  while (n !== 1) {
    n = n % 2 ? 3 * n + 1 : n / 2;
    if (n > Number.MAX_SAFE_INTEGER) throw new RangeError('Collatz orbit left the safe integers');
    k += 1; onStep(n);
  }
  return k;
};
/** Steps from n to 1 under n -> n/2 (even), 3n + 1 (odd). That it always ends is the open Collatz conjecture. */
export const collatzSteps = (n) => collatz(n, () => {});
/** The highest value on the orbit of n. */
export function collatzPeak(n) { let m = n; collatz(n, (x) => { if (x > m) m = x; }); return m; }

export function isPrime(n) {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false;
  return true;
}

/**
 * Checks claim(n) for n = from..to: the base case and then every step. An illustration over a finite range, not a proof;
 * the proof is the symbolic step shown beside it.
 * @param {(n: number) => boolean} claim
 */
export function stepHolds(claim, from, to) {
  const base = Boolean(claim(from));
  let checked = 0;
  for (let n = from; n <= to; n += 1) {
    checked += 1;
    if (!claim(n)) return { holds: false, base, failedAt: n, checked };
  }
  return { holds: true, base, checked };
}
