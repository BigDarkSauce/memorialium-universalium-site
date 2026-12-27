/**
 * Station rf03 (CMRB foundations, `integral`): the few computations its films need that integral.js, motor.js, gwave.js
 * and shunting.js do not already give. Each is an independent route to a value the films show (a closed form against a
 * scan, a sum against a formula), so the station's proofs compare two routes. Pure: no DOM, no random source, no clock.
 * Tested by tests/cinema-rf03.test.mjs.
 *
 *   irwinHall(n, x)            density of a sum of n uniform numbers on [0, 1]: the n-fold convolution of the unit box
 *   normalPdf(x, m, v)         the Gaussian density with mean m and variance v
 *   bellGap(n, step)           the largest gap between irwinHall(n) and the Gaussian of mean n/2, variance n/12 (a scan)
 *   boxPower(n, x, dx)         the n-fold box convolution computed numerically (repeated Riemann sums of overlaps)
 *   pathLength(v, a, b, n)     ∫ |v| by a midpoint sum (distance walked, whatever the direction)
 *   fractionsCovered(gs, t)    each joint's covered fraction 1 − e^(−g t²/2) when joint i has its own GO gain g_i
 *   crossScan(p, dt, tEnd)     the first time after flash 2's onset where the two leaky traces meet, found by scanning
 *   weightShare(A, span)       the share of a leaky cell's total weight carried by the last `span` seconds: 1 − e^(−A span)
 */
import { riemann } from './integral.js';

const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
const choose = (n, k) => fact(n) / (fact(k) * fact(n - k));

/** @param {number} n whole, >= 1 @param {number} x @returns {number} */
export function irwinHall(n, x) {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`n must be a whole number >= 1, got ${n}`);
  if (x < 0 || x > n) return 0;
  if (n === 1) return x <= 1 ? 1 : 0;
  let s = 0;
  for (let k = 0; k <= n; k += 1) { const d = x - k; s += (k % 2 ? -1 : 1) * choose(n, k) * Math.sign(d) * d ** (n - 1); }
  return s / (2 * fact(n - 1));
}

export const normalPdf = (x, m, v) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);

/** @param {number} n @param {number} [step] @returns {number} */
export function bellGap(n, step = 1e-3) {
  if (!(step > 0)) throw new RangeError(`step must be positive, got ${step}`);
  let g = 0; const k = Math.round(n / step);
  for (let i = 0; i <= k; i += 1) { const x = i * step; g = Math.max(g, Math.abs(irwinHall(n, x) - normalPdf(x, n / 2, n / 12))); }
  return g;
}

const BOX_CACHE = new Map();
/**
 * The n-fold convolution of the unit box, by numerical convolution on a grid of step dx (no closed form used): each
 * fold is a Riemann sum of the overlap of the previous shape with a box. Returns its value at x (linear interpolation).
 */
export function boxPower(n, x, dx = 1e-3) {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`n must be a whole number >= 1, got ${n}`);
  const key = `${n}|${dx}`;
  let g = BOX_CACHE.get(key);
  if (!g) {
    const m = Math.round(1 / dx);
    g = new Float64Array(m).fill(1);
    for (let f = 2; f <= n; f += 1) {
      const out = new Float64Array(g.length + m);
      // (g * box)(x) = ∫_{x-1}^{x} g: a running sum over a window of m cells (each cell holds its value at the cell's middle)
      let run = 0;
      for (let i = 0; i < out.length; i += 1) { run += i < g.length ? g[i] : 0; if (i - m >= 0 && i - m < g.length) run -= g[i - m]; out[i] = run * dx; }
      g = out;
    }
    BOX_CACHE.set(key, g);
  }
  const u = x / dx - 0.5; if (u < -0.5 || u > g.length - 0.5) return 0;
  const i = Math.max(0, Math.min(g.length - 1, Math.floor(u))); const j = Math.min(g.length - 1, i + 1); const w = Math.min(1, Math.max(0, u - i));
  return g[i] * (1 - w) + g[j] * w;
}

/** @param {(t: number) => number} v @returns {number} */
export const pathLength = (v, a, b, n = 2000) => riemann((t) => Math.abs(v(t)), a, b, n, 0.5);

/** @param {number[]} gs gains @param {number} t @returns {number[]} */
export const fractionsCovered = (gs, t) => gs.map((g) => 1 - Math.exp(-0.5 * g * t * t));

/**
 * Two leaky cells, flash 1 on [0, T], flash 2 on [T + ISI, 2T + ISI] (same A, J), traced in closed form and scanned for the
 * first moment after flash 2's onset where trace 2 reaches trace 1 (refined by bisection); null if they never meet before tEnd.
 * A = 0 is allowed (a perfect integrator, x grows as J t while on).
 */
export function crossScan({ A, J, T, ISI }, dt = 1e-4, tEnd = 1) {
  const trace = (t, on) => {
    const s = t - on; if (s <= 0) return 0;
    if (A === 0) return J * Math.min(s, T);
    const top = (J / A) * (1 - Math.exp(-A * Math.min(s, T)));
    return s <= T ? top : top * Math.exp(-A * (s - T));
  };
  const d = (t) => trace(t, T + ISI) - trace(t, 0);
  let a = T + ISI;
  for (let t = a + dt; t <= tEnd + 1e-12; t += dt) {
    if (d(t) >= 0) { let lo = t - dt; let hi = t; for (let k = 0; k < 60; k += 1) { const m = (lo + hi) / 2; if (d(m) >= 0) hi = m; else lo = m; } return { t: hi, level: trace(hi, 0) }; }
    a = t;
  }
  return null;
}

export const weightShare = (A, span) => -Math.expm1(-A * span);
