/**
 * Computations the gf02 films (induction, recursion and well-founded descent) need beyond js/core/gebf/induction.js. Pure:
 * no DOM, no clock, no randomness. Each function computes what a scene shows, so the screen never asserts a number.
 *
 *   horseOverlap(n)          two n-horse groups of an (n+1)-horse set, one without the first, one without the last: |A ∩ B|
 *   horseBase(n, colours)    is "every set of n horses is one colour" true when horses may take `colours` colours?
 *   brokenLinks(claim, a, b) the n in a..b-1 where claim(n) holds and claim(n+1) fails (a domino that cannot topple the next)
 *   chain(claim, base, to)   the row from `base`: does the base hold, and how far do the dominoes fall?
 *   firstFailure(claim, a, b) the first n in a..b where claim fails, or null
 *   sumLines(n)              the five values of the sum formula's step at n (each line of the derivation, evaluated)
 *   powLines(n)              the values of the 2^n > n step's lines at n (BigInt)
 *   depths(s)                the running count of '(' minus ')' after each symbol (the dolls left open)
 *   firstReturn(w)           w = (u)v split at the first return of the count to zero
 *   evalReading(r, vals)     the truth value of a fully bracketed reading like '((p v q) & r)'
 *   squareRatio(k, bMax)     positive a, b <= bMax with a^2 = k b^2 (none for k = 2), and the descent of a pair
 *   descend(a, b)            halve a pair while both are even: the walker's steps
 *   pinned(k)                the rule f(n) = f(n+1) + 1 forces f(0) = f(k) + k, so f(0) >= k
 *   strongQ(P, n)            Q(n) = P(k) for every k <= n
 */

/** @param {number} n */
export function horseOverlap(n) {
  if (!(Number.isInteger(n) && n >= 1)) throw new RangeError(`a group has at least one horse: ${n}`);
  const all = Array.from({ length: n + 1 }, (_, i) => i);
  const A = new Set(all.filter((i) => i !== 0)); const B = all.filter((i) => i !== n);
  return B.filter((i) => A.has(i)).length;
}

/** Enumerates every colouring of n horses with the given number of colours: true when every colouring is one colour. */
export function horseBase(n, colours = 2) {
  if (!(Number.isInteger(n) && n >= 0 && n <= 60)) throw new RangeError(`horseBase counts colourings of 0..60 horses: ${n}`);
  // from two horses on, the second colouring tried (first horse coloured 1) is already mixed, so the loop ends at once
  const total = colours ** n;
  for (let c = 0; c < total; c += 1) {
    const cols = []; let x = c;
    for (let i = 0; i < n; i += 1) { cols.push(x % colours); x = Math.floor(x / colours); }
    if (new Set(cols).size > 1) return false;
  }
  return true;
}

export function brokenLinks(claim, a, b) {
  const out = [];
  for (let n = a; n < b; n += 1) if (claim(n) && !claim(n + 1)) out.push(n);
  return out;
}

/**
 * The domino row from `base` to `to`: base holds or not; the dominoes fall from base while each next claim holds; `stop` is
 * the last fallen domino (base - 1 when the base fails), `reaches` whether the row falls to `to`.
 */
export function chain(claim, base, to) {
  if (!claim(base)) return { baseHolds: false, stop: base - 1, reaches: false };
  let n = base;
  while (n < to && claim(n + 1)) n += 1;
  return { baseHolds: true, stop: n, reaches: n === to };
}

export function firstFailure(claim, a, b) {
  for (let n = a; n <= b; n += 1) if (!claim(n)) return n;
  return null;
}

/**
 * The sum formula's step at n, line by line (phase3/ch02.md B.2): [1 + ... + n + (n+1) by adding, n(n+1)/2 + (n+1) by the
 * hypothesis, n(n+1)/2 + 2(n+1)/2, (n+1)(n+2)/2]. All four are equal when the derivation is right.
 */
export function sumLines(n) {
  let direct = 0; for (let k = 1; k <= n + 1; k += 1) direct += k;
  return [direct, (n * (n + 1)) / 2 + (n + 1), (n * (n + 1) + 2 * (n + 1)) / 2, ((n + 1) * (n + 2)) / 2];
}

/** The 2^n > n step at n: [2^(n+1), 2^n + 2^n, n + 2^n, n + 1] as BigInt; the proof claims l0 = l1 > l2 >= l3. */
export function powLines(n) {
  const p = 2n ** BigInt(n); const m = BigInt(n);
  return [2n * p, p + p, m + p, m + 1n];
}

/** @param {string} s */
export function depths(s) {
  const out = []; let d = 0;
  for (const c of s) { d += c === '(' ? 1 : c === ')' ? -1 : 0; out.push(d); }
  return out;
}

/** w balanced and non-empty: { u, v } with w = '(' + u + ')' + v, split where the count first returns to zero. */
export function firstReturn(w) {
  const d = depths(w); const k = d.indexOf(0);
  if (w[0] !== '(' || k < 0) throw new RangeError(`not a non-empty balanced string: ${w}`);
  return { u: w.slice(1, k), v: w.slice(k + 1) };
}

/** Evaluates a fully bracketed reading over atoms p, q, r with 'v' (or) and '&' (and). */
export function evalReading(r, vals) {
  let i = 0; const s = r.replace(/\s+/g, '');
  const term = () => {
    if (s[i] === '(') {
      i += 1; const a = term(); const op = s[i]; i += 1; const b = term();
      if (s[i] !== ')') throw new RangeError(`unbalanced reading: ${r}`);
      i += 1;
      if (op === 'v') return a || b;
      if (op === '&') return a && b;
      throw new RangeError(`unknown connective ${op}`);
    }
    const name = s[i]; i += 1;
    if (!(name in vals)) throw new RangeError(`no value for ${name}`);
    return Boolean(vals[name]);
  };
  const v = term();
  if (i !== s.length) throw new RangeError(`trailing symbols in ${r}`);
  return v;
}

/** Positive pairs (a, b), b <= bMax, with a^2 = k b^2. */
export function squareRatio(k, bMax) {
  const out = [];
  for (let b = 1; b <= bMax; b += 1) {
    const t = k * b * b; const a = Math.round(Math.sqrt(t));
    if (a * a === t) out.push([a, b]);
  }
  return out;
}

/** The descent of the irrationality proof: from (a, b), while both are even, step to (a/2, b/2). */
export function descend(a, b) {
  const steps = [[a, b]];
  while (a % 2 === 0 && b % 2 === 0) { a /= 2; b /= 2; steps.push([a, b]); }
  return steps;
}

/**
 * The rule f(n) = f(n + 1) + 1 unrolled k times: f(0) = f(k) + k. Over the naturals f(k) >= 0, so f(0) >= k for every k:
 * returns the unrolled terms for the film's counter.
 */
export function pinned(k) {
  return Array.from({ length: k + 1 }, (_, j) => `f(0) = f(${j}) + ${j}`);
}

/** Q(n): P(k) for every k <= n. */
export function strongQ(P, n) {
  for (let k = 0; k <= n; k += 1) if (!P(k)) return false;
  return true;
}
