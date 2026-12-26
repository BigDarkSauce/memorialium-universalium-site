/**
 * Psychophysics (CMRB foundations, station rf16 `psychophysics`; also rf22, rf25). Pure: no DOM, no random source, no clock.
 * Uses prob.js; the shunting values (Weber from a shared tray, the shift property, Mach bands) are reused from
 * js/core/cmrb/shunting.js, which stays read-only.
 *
 *   psychometric(x, mu, sd, { lapse, guess })  guess + (1 - guess - lapse) Phi((x - mu)/sd)
 *   staircase(rule, observer, o)               a k-down 1-up staircase run as an exact Markov chain (no random draws): the
 *                                              stationary distribution of levels, its mean, and p at the mean (0.7071 for 2-down)
 *   jnd(I, k, I0)                              k (I + I0)
 *   jndCount(I0, I, k)                         ln(I/I0)/ln(1 + k): 72.4766 (k 0.1) and 348.8302 (k 0.02) from 1 to 1000
 *   fechner(I, I0, k)                          k ln(I/I0)
 *   stevens(I, a, c)                           c I^a
 *   weberContrast(target, background)          (T - B)/B
 *   michelson(max, min)                        (max - min)/(max + min)
 */
import { cdfNormal } from './prob.js';

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/**
 * Probability of a "yes" (or correct) response. mu 10, sd 2: 0.1587, 0.5000, 0.8413, 0.9772 at 8, 10, 12, 14.
 * @param {number} x @param {number} mu @param {number} sd @param {{ lapse?: number, guess?: number }} [o]
 */
export function psychometric(x, mu, sd, { lapse = 0, guess = 0 } = {}) {
  positive('sd', sd);
  if (!(lapse >= 0 && guess >= 0 && lapse + guess < 1)) throw new RangeError('lapse and guess must be >= 0 with sum < 1');
  return guess + (1 - guess - lapse) * cdfNormal(x, mu, sd);
}

const stairCache = new Map();
/**
 * A k-down 1-up staircase on levels lo, lo + step, ..., hi, run as an exact Markov chain over (level, run of correct answers):
 * the distribution is pushed forward trial by trial until it stops changing. The level falls one step after k correct in a
 * row and rises after any error; it settles where p^k = 1/2 (0.7071 for k = 2, 0.7937 for k = 3).
 * @param {{ down?: number, step?: number, lo: number, hi: number, start?: number, trials?: number }} rule
 * @param {(x: number) => number} observer P(correct) at level x (increasing)
 * @returns {{ levels: number[], weights: number[], mean: number, pAtMean: number, target: number, trials: number }}
 */
export function staircase(rule, observer, { key } = {}) {
  const { down = 2, step = 0.05, lo, hi, start = hi, trials = 200000 } = rule;
  if (!(Number.isInteger(down) && down >= 1)) throw new RangeError(`down must be an integer >= 1, got ${down}`);
  positive('step', step);
  if (!(hi > lo)) throw new RangeError('need hi > lo');
  const run = () => {
    const n = Math.round((hi - lo) / step) + 1;
    const levels = Array.from({ length: n }, (_, i) => lo + i * step);
    const p = levels.map(observer);
    // state (level i, run r) lives at i * down + r; two buffers are swapped each trial (local scratch, never exposed)
    let dist = new Float64Array(n * down);
    let next = new Float64Array(n * down);
    dist[Math.min(n - 1, Math.max(0, Math.round((start - lo) / step))) * down] = 1;
    let t = 0;
    for (; t < trials; t++) {
      next.fill(0);
      for (let i = 0; i < n; i++) {
        for (let r = 0; r < down; r++) {
          const m = dist[i * down + r]; if (m === 0) continue;
          next[Math.min(n - 1, i + 1) * down] += m * (1 - p[i]);
          if (r + 1 === down) next[Math.max(0, i - 1) * down] += m * p[i];
          else next[i * down + r + 1] += m * p[i];
        }
      }
      let change = 0;
      for (let j = 0; j < n * down; j++) change += Math.abs(next[j] - dist[j]);
      [dist, next] = [next, dist];
      if (change < 1e-13) break;
    }
    const weights = levels.map((_, i) => { let s = 0; for (let r = 0; r < down; r++) s += dist[i * down + r]; return s; });
    const mean = weights.reduce((a, w, i) => a + w * levels[i], 0);
    return Object.freeze({ levels, weights, mean, pAtMean: observer(mean), target: 0.5 ** (1 / down), trials: t });
  };
  if (key === undefined) return run();
  const k = `${key}|${down}|${step}|${lo}|${hi}|${start}|${trials}`;
  if (!stairCache.has(k)) stairCache.set(k, run());
  return stairCache.get(k);
}

/** Just noticeable difference by Weber's law, with an optional dark light I0. k 0.02: 0.2, 2, 20 at 10, 100, 1000. */
export function jnd(I, k, I0 = 0) {
  positive('k', k);
  if (!(I >= 0 && I0 >= 0)) throw new RangeError('intensities must be >= 0');
  return k * (I + I0);
}

/** Number of JND steps from I0 to I (real-valued; its integer part is the whole steps that fit). */
export function jndCount(I0, I, k) {
  positive('I0', I0); positive('I', I); positive('k', k);
  return Math.log(I / I0) / Math.log1p(k);
}

/** Fechner's law S = k ln(I/I0): 0, 2.3026, 4.6052, 6.9078 at I = 1, 10, 100, 1000 (I0 = 1, k = 1). */
export function fechner(I, I0 = 1, k = 1) {
  positive('I', I); positive('I0', I0);
  return k * Math.log(I / I0);
}

/** Stevens' power law S = c I^a. Brightness a = 0.33: x2 gives 1.2570; shock a = 3.5: x2 gives 11.3137. */
export function stevens(I, a, c = 1) {
  if (!(I >= 0)) throw new RangeError(`I must be >= 0, got ${I}`);
  return c * I ** a;
}

/** Weber contrast (T - B)/B: 120 on 80 gives 0.5. */
export function weberContrast(target, background) {
  positive('background', background);
  return (target - background) / background;
}

/** Michelson contrast (max - min)/(max + min): 120 and 80 give 0.2. */
export function michelson(max, min) {
  if (!(max + min > 0)) throw new RangeError('need max + min > 0');
  return (max - min) / (max + min);
}
