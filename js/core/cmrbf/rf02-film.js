/**
 * Station rf02 (CMRB foundations, `derivative`): the few computations its films need that derivative.js, gwave.js, gate.js
 * and motor.js do not already give. Each is an independent route to a value the films show (a scan, a second difference, a
 * grid search), so the station's proofs can compare a module's closed form with something that was not derived from it.
 * Pure: no DOM, no random source, no clock. Tested by tests/cinema-rf02.test.mjs.
 *
 *   secondDiff(f, x, h)                 (f(x + h) - 2 f(x) + f(x - h))/h², the second difference quotient
 *   gridArgmax(fn, lo, hi, step)        where fn is largest on a grid (the global summit, found by scanning)
 *   twoFlash(w, ratio, L, K0, K1)       g(w; K0) + ratio · g(w - L; K1): two flashes whose kernels may differ in width
 *   summitTrack(L, K0, K1, ratios, s)   the global summit of twoFlash for each weight ratio, found on a grid of step s
 *   largestStep(xs)                     the largest jump between neighbours of a list (how far a summit leaps)
 *   speedScan(g, D0, tMax, step)        the VITE toy's speed g t D0 e^(-g t²/2) scanned for its peak: { t, v }
 *   ratiosLog(lo, hi, n)                n weight ratios spaced evenly on a log scale from lo to hi
 */

/** @param {(x: number) => number} f @param {number} x @param {number} h (> 0) @returns {number} */
export function secondDiff(f, x, h) {
  if (!(h > 0)) throw new RangeError(`h must be positive, got ${h}`);
  return (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
}

/** The grid point where fn is largest (the first one, if several tie). @returns {number} */
export function gridArgmax(fn, lo, hi, step) {
  if (!(hi > lo) || !(step > 0)) throw new RangeError(`need lo < hi and step > 0, got ${lo}, ${hi}, ${step}`);
  const n = Math.round((hi - lo) / step); let best = lo; let top = fn(lo);
  for (let i = 1; i <= n; i += 1) { const x = lo + i * step; const v = fn(x); if (v > top) { top = v; best = x; } }
  return best;
}

const g = (w, K) => Math.exp(-0.5 * (w / K) * (w / K));

/** Two flashes at 0 and L, weights 1 and ratio, kernel widths K0 and K1. */
export function twoFlash(w, ratio, L, K0, K1) {
  return g(w, K0) + ratio * g(w - L, K1);
}

/** The global summit of twoFlash for each ratio, by scanning [0, L] on a grid of step s. @returns {number[]} */
export function summitTrack(L, K0, K1, ratios, s = 1e-3) {
  return ratios.map((q) => gridArgmax((w) => twoFlash(w, q, L, K0, K1), 0, L, s));
}

/** @param {number[]} xs @returns {{ size: number, at: number }} the largest |x[i+1] - x[i]| and its index i */
export function largestStep(xs) {
  let size = 0; let at = -1;
  for (let i = 0; i + 1 < xs.length; i += 1) { const d = Math.abs(xs[i + 1] - xs[i]); if (d > size) { size = d; at = i; } }
  return { size, at };
}

/** The toy reach's speed, scanned (never from the closed form of its peak). @returns {{ t: number, v: number }} */
export function speedScan(gain, D0 = 1, tMax = 5, step = 1e-4) {
  if (!(gain > 0)) throw new RangeError(`gain must be positive, got ${gain}`);
  const v = (t) => gain * t * D0 * Math.exp(-0.5 * gain * t * t);
  const t = gridArgmax(v, 0, tMax, step);
  return { t, v: v(t) };
}

/** n ratios from lo to hi, evenly spaced in ln. */
export function ratiosLog(lo, hi, n) {
  if (!(lo > 0 && hi > lo && n >= 2)) throw new RangeError('need 0 < lo < hi and n >= 2');
  return Array.from({ length: n }, (_, i) => Math.exp(Math.log(lo) + ((Math.log(hi) - Math.log(lo)) * i) / (n - 1)));
}
