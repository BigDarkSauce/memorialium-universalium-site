/**
 * Station rf15 of the CMRB foundations (Bayes' rule and signal detection): the few computations its films need beyond
 * detection.js and prob.js. Pure: no DOM, no clock; seeded draws come from rf14-film.js's rng (read only).
 *
 *   people(N, prev, sens, fpr)             a population counted: { ill, caught, healthy, falsePos, positives, share }
 *   repeatPosterior(prev, sens, fpr, rho)  P(ill | two positives) when the second test copies the first with chance rho
 *                                          (our model of a repeated sieve): rho 0 gives 0.7660, rho 1 stays at 0.1538
 *   hitAt(F, d, sigmaS)                    the hit rate of the criterion whose false-alarm rate is F
 *   crossing(a, b)                         the false-alarm rate where two ROCs { d, s } cross (bisection on (1e-6, 0.999))
 *   race(d, n, seed, sigmaS)               share of n seeded pairs (signal, noise) in which the signal value is larger
 *   gainD(g, delta, sigma, onNoise)        d' when a gain g multiplies the signal step, and the noise too if onNoise
 *   heapX(j, n, mu, s)                     the j-th of n quantile positions of N(mu, s^2), interleaved so any prefix spreads
 */
import { cdfNormal, invNormal } from './prob.js';
import { posterior } from './detection.js';
import { rng, normal } from './rf14-film.js';

const unit = (name, v) => { if (!(Number.isFinite(v) && v >= 0 && v <= 1)) throw new RangeError(`${name} must be in [0, 1], got ${v}`); };

/** A population of N counted through one test. 10000, 0.01, 0.9, 0.05: 100 ill, 90 caught, 495 false positives. */
export function people(N, prev, sens, fpr) {
  if (!(Number.isInteger(N) && N > 0)) throw new RangeError(`N must be a positive integer, got ${N}`);
  unit('prev', prev); unit('sens', sens); unit('fpr', fpr);
  const ill = N * prev; const healthy = N - ill; const caught = ill * sens; const falsePos = healthy * fpr;
  return { ill, caught, healthy, falsePos, positives: caught + falsePos, share: caught / (caught + falsePos) };
}

/**
 * Two positives when the second result copies the first with chance rho (else it is an independent run of the test):
 * P(+ + | ill) = sens (rho + (1 - rho) sens), likewise for the healthy. Our model of correlated tests.
 */
export function repeatPosterior(prev, sens, fpr, rho) {
  unit('rho', rho);
  const li = sens * (rho + (1 - rho) * sens); const lh = fpr * (rho + (1 - rho) * fpr);
  const r = (prev * li) / (prev * li + (1 - prev) * lh);
  return rho === 0 ? posterior(prev, sens, fpr, ['positive', 'positive']) : r;
}

/** Hit rate at the criterion with false-alarm rate F (noise N(0, 1), signal N(d, sigmaS^2)). */
export function hitAt(F, d, sigmaS = 1) {
  if (!(F > 0 && F < 1)) throw new RangeError(`F must be in (0, 1), got ${F}`);
  const c = -invNormal(F);
  return cdfNormal((d - c) / sigmaS);
}

/** Where two ROCs cross: the F in (1e-6, 0.999) at which hitAt agrees for a = { d, s } and b = { d, s }; null if none. */
export function crossing(a, b) {
  const g = (F) => hitAt(F, a.d, a.s ?? 1) - hitAt(F, b.d, b.s ?? 1);
  let lo = 1e-6; let hi = 0.999; let glo = g(lo);
  if (glo * g(hi) > 0) return null;
  for (let i = 0; i < 200; i += 1) { const m = (lo + hi) / 2; const gm = g(m); if (gm * glo <= 0) hi = m; else { lo = m; glo = gm; } }
  return (lo + hi) / 2;
}

/** Share of n seeded pairs in which a signal value N(d, sigmaS^2) beats a noise value N(0, 1). */
export function race(d, n, seed = 1501, sigmaS = 1) {
  if (!(Number.isInteger(n) && n > 0)) throw new RangeError(`n must be a positive integer, got ${n}`);
  const r = rng(seed); let k = 0;
  for (let i = 0; i < n; i += 1) { const s = d + sigmaS * normal(r); const z = normal(r); if (s > z) k += 1; }
  return k / n;
}

/** d' = g delta / sigma when the gain acts on the signal only; = delta / sigma when it multiplies the noise as well. */
export function gainD(g, delta, sigma, onNoise = false) {
  if (!(g > 0 && sigma > 0)) throw new RangeError('gain and sigma must be positive');
  return (g * delta) / (onNoise ? g * sigma : sigma);
}

/** Quantile positions of N(mu, s^2): position j of n, in an order that spreads every prefix over the whole heap. */
export function heapX(j, n, mu = 0, s = 1) {
  const k = (j * 7919) % n; // 7919 is prime: a stride that visits every quantile once when n is not a multiple of it
  return mu + s * invNormal((k + 0.5) / n);
}
