/**
 * Synapses (CMRB foundations, Board 5, station rf20 `synapse`; also rf26). Pure: no DOM, no random source, no clock.
 * The transmitter gate and the gated dipole are reused from js/core/cmrb/gate.js and dipole.js, which stay read-only.
 *
 *   release(n, p)                    quantal release from n sites with probability p (on prob.js binomial): mean 3.0, variance
 *                                    2.10, P(0) 0.0282, P(3) 0.2668, CV 0.4830 for n = 10, p = 0.3
 *   quantaFromFailures(f)            the Poisson mean from the failure rate, -ln f: 2.3026 at f = 0.1
 *   recoveryTime(S, frac, { A, B })  time for a gate habituated at S to regain frac of B once the signal stops: 2.0149
 *   invertedUPeak(p, range)          the arousal of the largest ON response of the threshold dipole: I = 1.000, ON 0.5
 *
 * Quantal analysis (del Castillo and Katz 1954) is external.
 */
import { binomial, mean, variance } from './prob.js';
import { invertedU } from '../cmrb/dipole.js';

const SCAN = 400; // grid points before the golden-section refinement
const GOLDEN = (Math.sqrt(5) - 1) / 2;

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/**
 * Quantal release: the shares of k = 0..n quanta, their mean, variance, standard deviation and coefficient of variation
 * (computed from the shares, not from n p).
 * @param {number} n release sites @param {number} p release probability per site
 * @returns {{ shares: number[], mean: number, variance: number, sd: number, cv: number }}
 */
export function release(n, p) {
  const shares = /** @type {number[]} */ (binomial(n, p));
  const ks = shares.map((_, k) => k);
  const m = mean(ks, shares);
  const v = variance(ks, shares);
  return { shares, mean: m, variance: v, sd: Math.sqrt(v), cv: Math.sqrt(v) / m };
}

/**
 * Mean quantal content from the share of failures, if the count is Poisson: P(0) = e^(-m), so m = -ln f.
 * @param {number} f failure share in (0, 1) @returns {number}
 */
export function quantaFromFailures(f) {
  if (!(f > 0 && f < 1)) throw new RangeError(`failure share must lie in (0, 1), got ${f}`);
  return -Math.log(f);
}

/**
 * Recovery of the transmitter gate dy/dt = A(B - y) - S y: from its habituated level AB/(A + S), with the signal off it relaxes
 * to B at rate A, reaching frac·B after ln((B - y0)/(B - frac B))/A. Zero if it is already there.
 * @param {number} S habituating signal (>= 0) @param {number} frac target share of B in (0, 1)
 * @param {{ A?: number, B?: number }} [o] defaults 1, 1 @returns {number}
 */
export function recoveryTime(S, frac, { A = 1, B = 1 } = {}) {
  if (!(S >= 0)) throw new RangeError(`S must be >= 0, got ${S}`);
  if (!(frac > 0 && frac < 1)) throw new RangeError(`frac must lie in (0, 1), got ${frac}`);
  positive('A', A); positive('B', B);
  const y0 = (A * B) / (A + S);
  if (y0 >= frac * B) return 0;
  return Math.log((B - y0) / (B - frac * B)) / A;
}

/**
 * Peak of the Inverted U (dipole.invertedU, threshold signal [w - Γ]⁺): a grid scan over the range, then golden-section search
 * between the best point's neighbours.
 * @param {{ J: number, Γ?: number, G?: number, A: number, B: number }} p @param {[number, number]} [range] default [0, 4]
 * @returns {{ I: number, on: number }}
 */
export function invertedUPeak(p, range = [0, 4]) {
  const [lo, hi] = range;
  if (!(Number.isFinite(lo) && Number.isFinite(hi) && hi > lo && lo >= 0)) throw new RangeError('range must be [lo, hi] with 0 <= lo < hi');
  const on = (I) => invertedU(p, I);
  const h = (hi - lo) / SCAN;
  let best = 0;
  for (let k = 1; k <= SCAN; k++) if (on(lo + k * h) > on(lo + best * h)) best = k;
  let a = lo + Math.max(best - 1, 0) * h; let b = lo + Math.min(best + 1, SCAN) * h;
  for (let k = 0; k < 200 && b - a > 1e-13; k++) {
    const c = b - GOLDEN * (b - a); const d = a + GOLDEN * (b - a);
    if (on(c) >= on(d)) b = d; else a = c;
  }
  const I = (a + b) / 2;
  return { I, on: on(I) };
}
