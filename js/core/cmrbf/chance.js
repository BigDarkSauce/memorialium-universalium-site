/**
 * Chance (CMRB foundations, station rf14 `chance`). Pure: no DOM, no random source, no clock. Uses prob.js.
 *
 *   outcomes2d6()                 the 36 ordered pairs of two dice, with their sums
 *   share(outcomes, event, given) the share of a finite, equally likely tray in an event (optionally inside a given event)
 *   atLeastOne(p, n)              1 - (1 - p)^n: one six in 4 throws 0.5177, one double six in 24 throws 0.4914
 *   birthday(n, weights?)         P(some pair of n people shares a day); 0.5073 at 23 (uniform 365), weighted days by an exact
 *                                 elementary symmetric polynomial
 *   firstBirthday(target)         the first n reaching target (23 for 0.5)
 *   galton(rows, p)               bin shares after rows of nails, each sending a grain right with probability p
 *   galtonGap(rows, p)            max over bins of |share - Gaussian density of the same mean and variance|
 *   galtonFirstBelow(eps, p)      the first row count whose gap is below eps (11 at p = 0.5, 173 at p = 0.9 for 0.005)
 *   irwinHallPeak(n)              the peak density of the sum of n uniforms on [0, 1] (0.75 for 3)
 *   sdOfMean(n, sigma, rho)       sigma sqrt((1 + (n - 1) rho)/n): 1, 0.5, 0.25, 0.125 for n = 1, 4, 16, 64; floor sigma sqrt(rho)
 *   cauchyTail(x)                 P(|X| > x) for a standard Cauchy: 0.0635 at 10
 *   doorCode(ps)                  an optimal yes/no question code (Huffman): lengths and average (die: 2.6667 against 2.5850 bits)
 */
import { binomial, pdfNormal } from './prob.js';

const CACHE_LIMIT = 256;
function cached(cache, key, make) {
  if (cache.has(key)) return cache.get(key);
  const v = make();
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value);
  cache.set(key, v);
  return v;
}
function count(name, v, min) {
  if (!(Number.isInteger(v) && v >= min)) throw new RangeError(`${name} must be an integer >= ${min}, got ${v}`);
}
function unit(name, v) {
  if (!(Number.isFinite(v) && v >= 0 && v <= 1)) throw new RangeError(`${name} must be in [0, 1], got ${v}`);
}

/** @typedef {{ a: number, b: number, sum: number }} Pair */

/** The 36 equally likely ordered outcomes of two dice. @returns {Pair[]} */
export function outcomes2d6() {
  const out = [];
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) out.push(Object.freeze({ a, b, sum: a + b }));
  return Object.freeze(out);
}

/**
 * Share of an equally likely tray in an event, or inside `given` (conditioning shrinks the tray). Counts, never assumes.
 * @template T @param {readonly T[]} outcomes @param {(o: T) => boolean} event @param {(o: T) => boolean} [given]
 * @returns {number}
 */
export function share(outcomes, event, given) {
  const tray = given ? outcomes.filter(given) : outcomes;
  if (tray.length === 0) throw new RangeError('the conditioning event is empty');
  return tray.filter(event).length / tray.length;
}

/** P(at least one success in n independent tries of probability p). @param {number} p @param {number} n */
export function atLeastOne(p, n) {
  unit('p', p); count('n', n, 0);
  return -Math.expm1(n * Math.log1p(-p));
}

/**
 * P(at least two of n people share a birthday). Uniform days: 1 - prod (1 - i/days). With day weights w (normalised):
 * P(all distinct) = n! e_n(w), e_n the elementary symmetric polynomial, computed exactly by dynamic programming.
 * @param {number} n @param {number | number[]} [days] 365, or a list of day weights @returns {number}
 */
export function birthday(n, days = 365) {
  count('n', n, 0);
  if (typeof days === 'number') {
    count('days', days, 1);
    let distinct = 1;
    for (let i = 0; i < n; i++) distinct *= (days - i) / days;
    return 1 - distinct;
  }
  const total = days.reduce((a, w) => a + w, 0);
  if (!(total > 0) || days.some((w) => w < 0)) throw new RangeError('day weights must be non-negative with a positive sum');
  if (n > days.length) return 1;
  const e = new Float64Array(n + 1); e[0] = 1;
  for (const w of days) { const p = w / total; for (let k = n; k >= 1; k--) e[k] += e[k - 1] * p; }
  let f = 1; for (let k = 2; k <= n; k++) f *= k;
  return 1 - f * e[n];
}

/** The first n with birthday(n) >= target. @param {number} [target] @param {number} [days] */
export function firstBirthday(target = 0.5, days = 365) {
  for (let n = 1; n <= days + 1; n++) if (birthday(n, days) >= target) return n;
  return days + 1;
}

/** Bin shares after `rows` nails with right-probability p (binomial). @param {number} rows @param {number} [p] @returns {number[]} */
export function galton(rows, p = 0.5) {
  count('rows', rows, 0); unit('p', p);
  return /** @type {number[]} */ (binomial(rows, p));
}

const gapCache = new Map();
/**
 * Largest gap between the bin shares and the Gaussian density with mean rows p and variance rows p (1 - p), at the bins.
 * 0.0161, 0.0642, 0.0112, 0.0062, 0.0022, 0.0012 at 1, 2, 5, 10, 20, 30 rows (p = 0.5).
 * @param {number} rows (>= 1) @param {number} [p] in (0, 1) @returns {number}
 */
export function galtonGap(rows, p = 0.5) {
  count('rows', rows, 1);
  if (!(p > 0 && p < 1)) throw new RangeError(`p must be in (0, 1), got ${p}`);
  return cached(gapCache, `${rows}|${p}`, () => {
    const shares = galton(rows, p);
    const mu = rows * p; const sd = Math.sqrt(rows * p * (1 - p));
    return shares.reduce((g, s, k) => Math.max(g, Math.abs(s - pdfNormal(k, mu, sd))), 0);
  });
}

const firstCache = new Map();
/** First row count with galtonGap(rows, p) < eps (searching up to maxRows). @returns {number | null} */
export function galtonFirstBelow(eps = 0.005, p = 0.5, maxRows = 5000) {
  return cached(firstCache, `${eps}|${p}|${maxRows}`, () => {
    for (let r = 1; r <= maxRows; r++) if (galtonGap(r, p) < eps) return r;
    return null;
  });
}

/**
 * Peak density of the Irwin-Hall law (sum of n uniforms), at x = n/2:
 * f(x) = 1/(n-1)! sum_k (-1)^k C(n, k) (x - k)_+^(n-1). n = 1: 1; n = 2: 1; n = 3: 0.75.
 * @param {number} n (>= 1)
 */
export function irwinHallPeak(n) {
  count('n', n, 1);
  if (n === 1) return 1;
  const x = n / 2;
  let fact = 1; for (let k = 2; k < n; k++) fact *= k;
  let c = 1; let s = 0;
  for (let k = 0; k <= n && k < x; k++) {
    s += (k % 2 ? -1 : 1) * c * (x - k) ** (n - 1);
    c = (c * (n - k)) / (k + 1);
  }
  return s / fact;
}

/**
 * Standard error of the mean of n measurements with SD sigma and pairwise correlation rho.
 * rho = 0: sigma/sqrt(n); rho = 0.1: 1, 0.5701, 0.3953, 0.3377 for n = 1, 4, 16, 64, never below sigma sqrt(rho) = 0.3162.
 * @param {number} n @param {number} [sigma] @param {number} [rho]
 */
export function sdOfMean(n, sigma = 1, rho = 0) {
  count('n', n, 1);
  if (!(rho >= 0 && rho <= 1)) throw new RangeError(`rho must be in [0, 1], got ${rho}`);
  return sigma * Math.sqrt((1 + (n - 1) * rho) / n);
}

/** P(|X| > x) for a standard Cauchy variable: 1 - (2/pi) atan x. @param {number} x (>= 0) */
export function cauchyTail(x) {
  if (!(x >= 0)) throw new RangeError(`x must be >= 0, got ${x}`);
  return 1 - (2 / Math.PI) * Math.atan(x);
}

const codeCache = new Map();
/**
 * An optimal binary question code (Huffman: merge the two least likely piles until one is left; each merge adds one door
 * to every outcome inside). (1/2, 1/4, 1/8, 1/8): lengths 1, 2, 3, 3, average 1.75 = the entropy.
 * @param {number[]} ps @returns {{ lengths: number[], average: number }}
 */
export function doorCode(ps) {
  if (ps.length < 1 || ps.some((p) => !(p >= 0))) throw new RangeError('need non-negative probabilities');
  return cached(codeCache, ps.join(','), () => {
    if (ps.length === 1) return Object.freeze({ lengths: [0], average: 0 });
    const lengths = new Array(ps.length).fill(0);
    let piles = ps.map((p, i) => ({ p, members: [i] }));
    while (piles.length > 1) {
      piles = [...piles].sort((x, y) => x.p - y.p || x.members[0] - y.members[0]);
      const [a, b, ...rest] = piles;
      for (const i of [...a.members, ...b.members]) lengths[i] += 1;
      piles = [...rest, { p: a.p + b.p, members: [...a.members, ...b.members] }];
    }
    const total = ps.reduce((s, p) => s + p, 0);
    const average = ps.reduce((s, p, i) => s + (p / total) * lengths[i], 0);
    return Object.freeze({ lengths: Object.freeze(lengths), average });
  });
}
