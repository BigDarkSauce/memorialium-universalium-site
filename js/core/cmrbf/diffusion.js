/**
 * Diffusion of the CMRB foundations book (station rf12 `diffusion`; used by rf14). Filling-in and Turing patterns are reused
 * from js/core/cmrb/filling.js and morph.js. Pure: no DOM, no random source, no clock.
 *
 *   walkDistribution(n)            exact end-point counts of the 2^n paths of n unit steps (Pascal's rule), mean, variance
 *   laplacian1d(u, { ends })       second difference u[i-1] - 2u[i] + u[i+1]; ends 'closed' (no flux), 'ring' or 'fixed' (zero outside)
 *   gaussWidth(D, t)               sqrt(2 D t), the spread of du/dt = D u_xx (and of the discrete equation on a lattice)
 *   eulerAmplification(r)          1 - 4r: Euler's factor per step on the alternating pattern, r = D dt / dx^2
 *   modeVector(n, k)               cos(k pi (i + 1/2) / n), the k-th mode of the closed-end line
 *   modeRates(n, D)                decay rates of the closed-end line: eigenvalues of -D L by Jacobi rotations (linalg.symEigen)
 *   decayRun(n, k, D, T, { dt })   RK4 of du/dt = D L u from mode k: the fraction of the mode left at T, and the total
 */
import { stepRK4 } from './ode.js';
import { symEigen } from './linalg.js';

/** @typedef {number[]} Vec */

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}
function count(name, v, min) {
  if (!(Number.isInteger(v) && v >= min)) throw new RangeError(`${name} must be an integer >= ${min}, got ${v}`);
}

/**
 * End points of all 2^n walks of n steps of ±1, counted by Pascal's rule (each count is the sum of the two it can come from),
 * not by the binomial formula. n = 10: 252 of 1024 end at 0, variance 10.
 * @param {number} n @returns {{ positions: number[], counts: number[], total: number, mean: number, variance: number }}
 */
export function walkDistribution(n) {
  count('n', n, 0);
  let row = [1];
  for (let s = 0; s < n; s++) row = Array.from({ length: row.length + 1 }, (_, i) => (row[i - 1] ?? 0) + (row[i] ?? 0));
  const positions = row.map((_, i) => 2 * i - n);
  const total = row.reduce((a, b) => a + b, 0);
  const mean = positions.reduce((a, x, i) => a + x * row[i], 0) / total;
  const variance = positions.reduce((a, x, i) => a + (x - mean) ** 2 * row[i], 0) / total;
  return { positions, counts: row, total, mean, variance };
}

/**
 * The discrete Laplacian (spacing 1). 'closed' mirrors the end cell (no flux: the sum of the result is 0); 'ring' joins
 * the ends; 'fixed' holds zero beyond the ends (ink leaks out).
 * @param {ArrayLike<number>} u @param {{ ends?: 'closed' | 'ring' | 'fixed' }} [o] @returns {Vec}
 */
export function laplacian1d(u, { ends = 'closed' } = {}) {
  if (!['closed', 'ring', 'fixed'].includes(ends)) throw new RangeError(`laplacian1d: unknown ends ${ends}`);
  const n = u.length;
  const at = (i) => {
    if (i >= 0 && i < n) return u[i];
    if (ends === 'ring') return u[(i + n) % n];
    if (ends === 'fixed') return 0;
    return u[i < 0 ? 0 : n - 1];
  };
  return Array.from({ length: n }, (_, i) => at(i - 1) - 2 * u[i] + at(i + 1));
}

/** Standard deviation sqrt(2 D t) of a spike spread by diffusion: 1.414, 2.828, 5.657 at t = 1, 4, 16 (D = 1). */
export function gaussWidth(D, t) {
  positive('D', D);
  if (!(Number.isFinite(t) && t >= 0)) throw new RangeError(`t must be >= 0, got ${t}`);
  return Math.sqrt(2 * D * t);
}

/**
 * Euler's factor on the alternating pattern (-1)^i, whose Laplacian is -4 times itself: u + r L u = (1 - 4r) u.
 * 0, -1, -1.4 at r = 0.25, 0.5, 0.6: stable iff r <= 1/2.
 * @param {number} r @returns {number}
 */
export function eulerAmplification(r) {
  if (!Number.isFinite(r)) throw new RangeError(`r must be finite, got ${r}`);
  return 1 - 4 * r;
}

/** The k-th closed-end mode cos(k pi (i + 1/2) / n), i = 0..n-1 (k = 0 is the constant). @returns {Vec} */
export function modeVector(n, k) {
  count('n', n, 1); count('k', k, 0);
  if (k >= n) throw new RangeError(`modeVector: k must be < n, got ${k}`);
  return Array.from({ length: n }, (_, i) => Math.cos((k * Math.PI * (i + 0.5)) / n));
}

const rateCache = new Map();

/**
 * Decay rates of du/dt = D L u on n cells with closed ends, ascending (index k): the eigenvalues of the symmetric matrix -D L,
 * computed by Jacobi rotations (linalg.symEigen), never from the closed form 4 D sin^2(k pi / 2n) that the tests compare with.
 * n = 20, D = 1: 0, 0.02462, 0.09789, ..., 0.58579 (k = 5), ..., 3.97538 (k = 19).
 * @param {number} n @param {number} D @returns {number[]}
 */
export function modeRates(n, D) {
  count('n', n, 2); positive('D', D);
  const key = `${n}|${D}`;
  const hit = rateCache.get(key);
  if (hit) return hit;
  const M = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => {
    if (i === j) return D * ((i > 0 ? 1 : 0) + (i < n - 1 ? 1 : 0));
    return Math.abs(i - j) === 1 ? -D : 0;
  }));
  const rates = Object.freeze(symEigen(M).values.slice().reverse().map((v) => (Math.abs(v) < 1e-14 ? 0 : v)));
  rateCache.set(key, rates);
  return rates;
}

const runCache = new Map();

/**
 * Runs du/dt = D L u (closed ends) by RK4 from mode k for time T (the step is shrunk to fit T exactly): fraction the projection
 * of u(T) on the mode over that of the start, total the sum of u(T) (conserved). n = 20, k = 1, D = 1, T = 10: 0.7817.
 * @param {number} n @param {number} k @param {number} D @param {number} T @param {{ dt?: number }} [o]
 * @returns {{ fraction: number, total: number, u: Vec }}
 */
export function decayRun(n, k, D, T, { dt = 0.01 } = {}) {
  positive('D', D); positive('T', T); positive('dt', dt);
  const key = `${n}|${k}|${D}|${T}|${dt}`;
  const hit = runCache.get(key);
  if (hit) return hit;
  const v = modeVector(n, k);
  const steps = Math.max(1, Math.round(T / dt)), h = T / steps;
  const law = (_t, u) => laplacian1d(u).map((y) => D * y);
  let u = v.slice();
  for (let s = 0; s < steps; s++) u = stepRK4(law, s * h, u, h);
  const dot = (a, b) => a.reduce((acc, x, i) => acc + x * b[i], 0);
  const out = Object.freeze({ fraction: dot(u, v) / dot(v, v), total: u.reduce((a, b) => a + b, 0), u });
  runCache.set(key, out);
  return out;
}
