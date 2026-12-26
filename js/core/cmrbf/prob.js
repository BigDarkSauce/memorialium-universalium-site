/**
 * Probability (CMRB foundations, Board 4; owner module, plan section 5: rf14 chance, rf15 detection, rf16 psychophysics, rf22, rf26).
 * Pure: no DOM, no random source, no clock. prob.js owns `mean` (integral.js's mean of a function is `meanValue`).
 *
 *   pdfNormal(x, mu, sigma)             Gaussian density
 *   cdfNormal(x, mu, sigma)             Phi((x - mu)/sigma), from erf by a positive series (|z| small) and erfc by a continued fraction (tails)
 *   invNormal(p, mu, sigma)             the quantile, by bisection on cdfNormal
 *   binomial(n, p, k?)                  P(K = k) for K ~ Bin(n, p), or all n + 1 shares when k is omitted
 *   mean(xs, ws?)                       sample mean, or the mean of a distribution with weights ws
 *   variance(xs, ws?, { unbiased })     population variance (or n - 1 divisor), weighted when ws is given
 *   bayes(priors, likelihoods)          { evidence, posterior }
 *   likelihoodRatio(sens, fpr, outcome) LR+ = sens/fpr, LR- = (1 - sens)/(1 - fpr)
 *   dprime(H, F)                        z(H) - z(F)
 *   rocPoint(d, c, sigmaS)              { H, F } for noise N(0, 1), signal N(d, sigmaS^2), criterion c (zero at the noise mean)
 *   rocArea(d, sigmaS)                  Phi(d / sqrt(1 + sigmaS^2)); Phi(d/sqrt 2) for equal variances
 *   entropy(ps, base)                   -sum p log p (bits by default)
 *   surprisal(p, base)                  -log p (bits by default)
 */

const SQRT2 = Math.SQRT2;
const SQRT_PI = Math.sqrt(Math.PI);
const INV_SQRT_2PI = 1 / Math.sqrt(2 * Math.PI);

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}
function unit(name, v, open = false) {
  const ok = open ? v > 0 && v < 1 : v >= 0 && v <= 1;
  if (!(Number.isFinite(v) && ok)) throw new RangeError(`${name} must be in ${open ? '(0, 1)' : '[0, 1]'}, got ${v}`);
}

/** Gaussian density. @param {number} x @param {number} [mu] @param {number} [sigma] @returns {number} */
export function pdfNormal(x, mu = 0, sigma = 1) {
  positive('sigma', sigma);
  const z = (x - mu) / sigma;
  return (INV_SQRT_2PI / sigma) * Math.exp(-0.5 * z * z);
}

/** erf(x) for x >= 0 by 2/sqrt(pi) e^{-x^2} sum 2^n x^{2n+1}/(1*3*...*(2n+1)): every term positive, no cancellation. */
function erfSeries(x) {
  let term = x; let sum = x;
  for (let n = 1; n < 500; n++) {
    term *= (2 * x * x) / (2 * n + 1);
    sum += term;
    if (term < sum * 1e-17) break;
  }
  return (2 / SQRT_PI) * Math.exp(-x * x) * sum;
}

/** erfc(x) for x > 0 by the continued fraction e^{-x^2}/sqrt(pi) * 1/(x + (1/2)/(x + 1/(x + (3/2)/(x + ...)))) (modified Lentz). */
function erfcFraction(x) {
  const tiny = 1e-300;
  let f = x; let C = x; let D = 0;
  for (let k = 1; k < 1000; k++) {
    const a = k / 2;
    D = x + a * D; D = Math.abs(D) < tiny ? tiny : D; D = 1 / D;
    C = x + a / C; C = Math.abs(C) < tiny ? tiny : C;
    const delta = C * D;
    f *= delta;
    if (Math.abs(delta - 1) < 1e-16) break;
  }
  return Math.exp(-x * x) / (SQRT_PI * f);
}

/** Complementary error function, accurate in both tails. @param {number} x */
function erfc(x) {
  if (x < 0) return 2 - erfc(-x);
  return x < 2.5 ? 1 - erfSeries(x) : erfcFraction(x);
}

/** P(X <= x) for X ~ N(mu, sigma^2). @param {number} x @param {number} [mu] @param {number} [sigma] @returns {number} */
export function cdfNormal(x, mu = 0, sigma = 1) {
  positive('sigma', sigma);
  if (x === Infinity) return 1;
  if (x === -Infinity) return 0;
  return 0.5 * erfc(-(x - mu) / (sigma * SQRT2));
}

/** The p-quantile of N(mu, sigma^2), by bisection on cdfNormal over [-40, 40]. @param {number} p in (0, 1) @returns {number} */
export function invNormal(p, mu = 0, sigma = 1) {
  unit('p', p, true);
  positive('sigma', sigma);
  let lo = -40; let hi = 40;
  for (let i = 0; i < 200 && hi - lo > 1e-15; i++) {
    const m = (lo + hi) / 2;
    if (cdfNormal(m) < p) lo = m; else hi = m;
  }
  return mu + sigma * ((lo + hi) / 2);
}

const lnFact = [0];
function lnFactorial(n) {
  for (let i = lnFact.length; i <= n; i++) lnFact[i] = lnFact[i - 1] + Math.log(i);
  return lnFact[n];
}

/**
 * Binomial shares. With k: P(K = k) = C(n, k) p^k (1 - p)^(n - k). Without k: the n + 1 shares for k = 0..n.
 * @param {number} n trials (integer >= 0) @param {number} p success probability @param {number} [k]
 * @returns {number | number[]}
 */
export function binomial(n, p, k) {
  if (!(Number.isInteger(n) && n >= 0)) throw new RangeError(`n must be an integer >= 0, got ${n}`);
  unit('p', p);
  const at = (j) => {
    if (!Number.isInteger(j) || j < 0 || j > n) return 0;
    if (p === 0) return j === 0 ? 1 : 0;
    if (p === 1) return j === n ? 1 : 0;
    return Math.exp(lnFactorial(n) - lnFactorial(j) - lnFactorial(n - j) + j * Math.log(p) + (n - j) * Math.log1p(-p));
  };
  if (k !== undefined) return at(k);
  return Array.from({ length: n + 1 }, (_, j) => at(j));
}

function weightsFor(xs, ws) {
  if (!Array.isArray(xs) || xs.length === 0) throw new RangeError('need a non-empty array of values');
  if (ws === undefined) return null;
  if (ws.length !== xs.length) throw new RangeError('weights must match the values in length');
  const total = ws.reduce((a, w) => a + w, 0);
  if (!(total > 0) || ws.some((w) => w < 0)) throw new RangeError('weights must be non-negative with a positive sum');
  return ws.map((w) => w / total);
}

/** Mean of a sample, or of a distribution (values xs with weights ws). Die: 3.5. @param {number[]} xs @param {number[]} [ws] */
export function mean(xs, ws) {
  const w = weightsFor(xs, ws);
  if (!w) return xs.reduce((a, x) => a + x, 0) / xs.length;
  return xs.reduce((a, x, i) => a + x * w[i], 0);
}

/**
 * Variance: population (divisor n) by default, n - 1 with unbiased; weighted when ws is given. Die: 35/12 = 2.9167.
 * @param {number[]} xs @param {number[]} [ws] @param {{ unbiased?: boolean }} [o] @returns {number}
 */
export function variance(xs, ws, { unbiased = false } = {}) {
  const w = weightsFor(xs, ws);
  const m = mean(xs, ws);
  if (w) return xs.reduce((a, x, i) => a + w[i] * (x - m) ** 2, 0);
  const ss = xs.reduce((a, x) => a + (x - m) ** 2, 0);
  if (unbiased) {
    if (xs.length < 2) throw new RangeError('the unbiased variance needs at least two values');
    return ss / (xs.length - 1);
  }
  return ss / xs.length;
}

/**
 * Bayes' rule over hypotheses: posterior_i = prior_i L_i / sum_j prior_j L_j.
 * @param {number[]} priors @param {number[]} likelihoods @returns {{ evidence: number, posterior: number[] }}
 */
export function bayes(priors, likelihoods) {
  if (priors.length !== likelihoods.length || priors.length === 0) throw new RangeError('priors and likelihoods must match');
  const joint = priors.map((p, i) => p * likelihoods[i]);
  const evidence = joint.reduce((a, v) => a + v, 0);
  if (!(evidence > 0)) throw new RangeError('the evidence has probability 0 under every hypothesis');
  return { evidence, posterior: joint.map((v) => v / evidence) };
}

/**
 * Likelihood ratio of a test result. sens 0.9, fpr 0.05: LR+ 18, LR- 0.1053.
 * @param {number} sens P(+ | ill) @param {number} fpr P(+ | healthy) @param {'positive' | 'negative'} [outcome]
 */
export function likelihoodRatio(sens, fpr, outcome = 'positive') {
  unit('sens', sens); unit('fpr', fpr);
  if (outcome === 'positive') return sens / fpr;
  if (outcome === 'negative') return (1 - sens) / (1 - fpr);
  throw new RangeError(`outcome must be 'positive' or 'negative', got ${outcome}`);
}

/** Sensitivity index d' = z(H) - z(F). (0.84, 0.16): 1.9889. @param {number} H @param {number} F */
export function dprime(H, F) {
  return invNormal(H) - invNormal(F);
}

/**
 * Hit and false-alarm rates of the criterion c, measured from the noise mean: noise N(0, 1), signal N(d, sigmaS^2).
 * d = 1, c = 0.5: H 0.6915, F 0.3085.
 * @param {number} d @param {number} c @param {number} [sigmaS] @returns {{ H: number, F: number }}
 */
export function rocPoint(d, c, sigmaS = 1) {
  positive('sigmaS', sigmaS);
  return { H: cdfNormal((d - c) / sigmaS), F: cdfNormal(-c) };
}

/**
 * Area under the ROC: P(S > N) for S ~ N(d, sigmaS^2), N ~ N(0, 1), = Phi(d / sqrt(1 + sigmaS^2)). d = 1: 0.7602.
 * @param {number} d @param {number} [sigmaS]
 */
export function rocArea(d, sigmaS = 1) {
  positive('sigmaS', sigmaS);
  return cdfNormal(d / Math.sqrt(1 + sigmaS * sigmaS));
}

/** Entropy -sum p log p (zeros contribute 0). Die: 2.5850 bits. @param {number[]} ps sums to 1 @param {number} [base] */
export function entropy(ps, base = 2) {
  const total = ps.reduce((a, p) => a + p, 0);
  if (ps.some((p) => !(p >= 0)) || Math.abs(total - 1) > 1e-9) throw new RangeError(`probabilities must be >= 0 and sum to 1, got sum ${total}`);
  const lb = Math.log(base);
  return ps.reduce((a, p) => (p > 0 ? a - (p * Math.log(p)) / lb : a), 0);
}

/** Surprisal -log p. 1/8: 3 bits; 1/1000: 9.9658 bits. @param {number} p in (0, 1] @param {number} [base] */
export function surprisal(p, base = 2) {
  if (!(p > 0 && p <= 1)) throw new RangeError(`p must be in (0, 1], got ${p}`);
  const s = -Math.log(p) / Math.log(base);
  return s === 0 ? 0 : s;
}
