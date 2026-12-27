/**
 * Station rf14 (CMRB foundations, `chance`): the station's own computations for its films, beside prob.js and chance.js
 * (read only). Pure: no DOM, no clock; every random draw comes from a seeded generator.
 *
 *   rng(seed)                       a seeded uniform generator on [0, 1) (linear congruential)
 *   normal(r)                       one standard normal draw from a uniform generator (Box-Muller)
 *   walks(n, rows, p, seed)         n seeded paths of ±1 steps (rows steps each, right with probability p): positions after k steps
 *   saltCounts(n, rows, p, seed)    how many of n seeded grains land in each of the rows + 1 bins
 *   rebin(shares, k)                shares of rows + 1 bins gathered into k equal-width bins of k/rows (for a fixed-size tray)
 *   uniformSumDensity(n, x)         the density of a sum of n uniforms on [0, 1] (Irwin-Hall), at x
 *   cauchyRun(n, seed)              the running mean of n seeded standard Cauchy draws
 *   meanSpread(n, sigma, rho, m, seed)  the measured SD of m seeded means of n readings with SD sigma and pairwise correlation rho
 *   diffEntropy(kind)               differential entropy in bits of a unit-variance gauss, laplace or uniform law
 *   moments(values, ps)             { mean, variance } of a finite distribution
 *   balancePoint(values, ps)        the fulcrum where sum p (v - f) = 0, found by bisection (not by the mean formula)
 */

function count(name, v, min) {
  if (!(Number.isInteger(v) && v >= min)) throw new RangeError(`${name} must be an integer >= ${min}, got ${v}`);
}
function unit(name, v) {
  if (!(Number.isFinite(v) && v >= 0 && v <= 1)) throw new RangeError(`${name} must be in [0, 1], got ${v}`);
}

/** A seeded uniform generator on [0, 1). @param {number} seed */
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

/** One standard normal draw (Box-Muller) from a uniform generator. @param {() => number} r */
export function normal(r) {
  const u = Math.max(1e-12, r()); const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** n seeded walks of `rows` ±1 steps; walk j is [0, s1, s1 + s2, ...]. */
export function walks(n, rows, p = 0.5, seed = 14) {
  count('n', n, 0); count('rows', rows, 1); unit('p', p);
  const r = rng(seed);
  return Array.from({ length: n }, () => { const w = [0]; for (let k = 0; k < rows; k += 1) w.push(w[k] + (r() < p ? 1 : -1)); return Object.freeze(w); });
}

/** Counts of n seeded grains in the rows + 1 bins (bin k = k rightward bounces). */
export function saltCounts(n, rows, p = 0.5, seed = 14) {
  count('n', n, 0); count('rows', rows, 1); unit('p', p);
  const r = rng(seed); const c = new Array(rows + 1).fill(0);
  for (let j = 0; j < n; j += 1) { let k = 0; for (let i = 0; i < rows; i += 1) if (r() < p) k += 1; c[k] += 1; }
  return c;
}

/** Shares of rows + 1 bins (bin k at k/rows) gathered into k equal bins of [0, 1]; the total is kept. */
export function rebin(shares, k) {
  count('k', k, 1);
  const n = shares.length - 1; const out = new Array(k).fill(0);
  shares.forEach((s, i) => { const x = n === 0 ? 0.5 : i / n; out[Math.min(k - 1, Math.floor(x * k))] += s; });
  return out;
}

/** Density of the sum of n uniforms on [0, 1] at x: (1/(n−1)!) Σ (−1)^k C(n, k) (x − k)_+^(n−1). */
export function uniformSumDensity(n, x) {
  count('n', n, 1);
  if (x < 0 || x > n) return 0;
  if (n === 1) return 1;
  let fact = 1; for (let k = 2; k < n; k += 1) fact *= k;
  let c = 1; let s = 0;
  for (let k = 0; k <= n; k += 1) { if (x - k > 0) s += (k % 2 ? -1 : 1) * c * (x - k) ** (n - 1); c = (c * (n - k)) / (k + 1); }
  return s / fact;
}

/** The running mean of n seeded standard Cauchy draws (tan of a uniform angle). */
export function cauchyRun(n, seed = 1414) {
  count('n', n, 1);
  const r = rng(seed); const out = []; let s = 0;
  for (let i = 1; i <= n; i += 1) { s += Math.tan(Math.PI * (r() - 0.5)); out.push(s / i); }
  return out;
}

/**
 * The measured SD of m seeded means of n readings, each sigma (√rho Z₀ + √(1 − rho) Zᵢ): a shared part and an own part.
 * @returns {number}
 */
export function meanSpread(n, sigma = 1, rho = 0, m = 4000, seed = 1401) {
  count('n', n, 1); count('m', m, 2); unit('rho', rho);
  const r = rng(seed); let s1 = 0; let s2 = 0;
  for (let k = 0; k < m; k += 1) {
    const z0 = normal(r); let sum = 0;
    for (let i = 0; i < n; i += 1) sum += sigma * (Math.sqrt(rho) * z0 + Math.sqrt(1 - rho) * normal(r));
    const mu = sum / n; s1 += mu; s2 += mu * mu;
  }
  const mean = s1 / m; return Math.sqrt(Math.max(0, s2 / m - mean * mean));
}

/** Differential entropy (bits) of a law of variance 1: gauss ½log₂(2πe), laplace log₂(2be) with b = 1/√2, uniform log₂√12. */
export function diffEntropy(kind) {
  if (kind === 'gauss') return 0.5 * Math.log2(2 * Math.PI * Math.E);
  if (kind === 'laplace') return Math.log2(2 * Math.E / Math.SQRT2);
  if (kind === 'uniform') return Math.log2(Math.sqrt(12));
  throw new RangeError(`unknown law ${kind}`);
}

/** Mean and variance of a finite distribution (ps need not be normalised). */
export function moments(values, ps) {
  if (values.length !== ps.length || values.length < 1) throw new RangeError('values and ps must match');
  const tot = ps.reduce((a, b) => a + b, 0); if (!(tot > 0)) throw new RangeError('ps must have a positive sum');
  const mean = values.reduce((a, v, i) => a + v * ps[i], 0) / tot;
  const variance = values.reduce((a, v, i) => a + (v - mean) ** 2 * ps[i], 0) / tot;
  return { mean, variance };
}

/** The fulcrum f with Σ p(v − f) = 0, by bisection on the torque (the balance found, not the formula). */
export function balancePoint(values, ps) {
  const torque = (f) => values.reduce((a, v, i) => a + ps[i] * (v - f), 0);
  let lo = Math.min(...values); let hi = Math.max(...values);
  for (let k = 0; k < 200; k += 1) { const m = (lo + hi) / 2; if (torque(m) > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
