/**
 * Station rf12 of the CMRB foundations (book cmrbf), "Diffusion, filling-in and Turing patterns": the computations its films
 * need beyond js/core/cmrbf/diffusion.js and the cmrb cores filling.js and morph.js. Pure: no DOM, no clock, no Math.random
 * (seeded generators only).
 *
 *   biasedWalk(n, p)              exact end-point distribution of n steps that go +1 with probability p (convolution, step by
 *                                 step), its mean and variance (p = 0.6, n = 10: 2 and 9.6)
 *   spreadRows(steps)             the crowd's update u_i <- (u_{i-1} + u_{i+1})/2 from all walkers at 0: the rows after each step
 *   saltGrains(count, n, seed)    seeded walks of many grains: each grain's path of n steps (for the falling salt)
 *   cupsRun(u0, D, T, o)          RK4 of u' = D L u (closed ends; optional source X and leak A): samples every `every` steps
 *   eulerRipple(n, r, steps, o)   Euler from the alternating ripple 0.01 (-1)^i (plus seeded scatter): the ripple's size after
 *                                 each step (largest |u_i - mean|), on 'closed' or 'ring' ends
 *   eulerLimit(n)                 the largest stable r with closed ends: 2 / (largest eigenvalue of -L), 0.5031 for n = 20
 *   implicitFactor(r)             backward Euler's factor on (-1)^i: 1/(1 + 4r)
 *   gmLinear(n, Dy, o)            the Gierer-Meinhardt system linearised at its flat state on n closed-end cells, run by RK4
 *                                 from a seeded scatter: the measured late growth rate of the disturbance
 *   gmModeRate(n, Dy, o)          the predicted largest growth rate over the n discrete modes q_k = 4 sin^2(k pi / 2n)
 *   gmHold(Dy, o)                 the hold's run (morph.gmSimulate on 60 cells, T = 600, dt = 0.01): amplitude, peaks, profile
 */
import { stepRK4 } from './ode.js';
import { laplacian1d, modeRates } from './diffusion.js';
import { eig2 } from './linalg.js';
import { gmJacobian, gmSimulate } from '../cmrb/morph.js';

function positive(name, v) { if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`); }
function count(name, v, min) { if (!(Number.isInteger(v) && v >= min)) throw new RangeError(`${name} must be an integer >= ${min}, got ${v}`); }

/** A seeded generator in [0, 1). */
export function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

/**
 * Exact distribution of n steps of +1 (probability p) or -1, built one step at a time; mean and variance read off it.
 * @param {number} n @param {number} p @returns {{ positions: number[], probs: number[], mean: number, variance: number }}
 */
export function biasedWalk(n, p) {
  count('n', n, 0); if (!(p >= 0 && p <= 1)) throw new RangeError(`p must lie in [0, 1], got ${p}`);
  let row = [1];
  for (let s = 0; s < n; s++) row = Array.from({ length: row.length + 1 }, (_, i) => (row[i - 1] ?? 0) * p + (row[i] ?? 0) * (1 - p));
  const positions = row.map((_, i) => 2 * i - n);
  const mean = positions.reduce((a, x, i) => a + x * row[i], 0);
  const variance = positions.reduce((a, x, i) => a + (x - mean) ** 2 * row[i], 0);
  return { positions, probs: row, mean, variance };
}

/**
 * The crowd's update from all walkers at site 0: each step, every site gets half of each neighbour's share. Returns the rows
 * (site -steps..steps) after 0..steps steps.
 * @param {number} steps @returns {number[][]}
 */
export function spreadRows(steps) {
  count('steps', steps, 0);
  const W = 2 * steps + 1; let u = Array(W).fill(0); u[steps] = 1; const rows = [u];
  for (let s = 0; s < steps; s++) { u = u.map((_, i) => ((u[i - 1] ?? 0) + (u[i + 1] ?? 0)) / 2); rows.push(u); }
  return rows;
}

/**
 * Seeded walks: `grains` paths of n steps of ±1. Each path lists its positions after 0..n steps.
 * @param {number} grains @param {number} n @param {number} [seed] @returns {number[][]}
 */
export function saltGrains(grains, n, seed = 1201) {
  count('grains', grains, 1); count('n', n, 1);
  const r = rng(seed);
  return Array.from({ length: grains }, () => { let x = 0; const path = [0]; for (let s = 0; s < n; s++) { x += r() < 0.5 ? -1 : 1; path.push(x); } return path; });
}

/**
 * RK4 of u' = D L u + X - A u with closed ends, from u0: samples [{ t, u, total }] every `every` steps.
 * @param {number[]} u0 @param {number} D @param {number} T
 * @param {{ dt?: number, every?: number, X?: number[], A?: number }} [o]
 */
export function cupsRun(u0, D, T, { dt = 0.01, every = 10, X = null, A = 0 } = {}) {
  positive('D', D); positive('T', T); positive('dt', dt);
  const law = (_t, u) => laplacian1d(u).map((y, i) => D * y + (X ? X[i] : 0) - A * u[i]);
  const steps = Math.round(T / dt); let u = u0.slice(); const out = [];
  const keep = (s) => out.push(Object.freeze({ t: s * dt, u: u.slice(), total: u.reduce((a, b) => a + b, 0) }));
  keep(0);
  for (let s = 1; s <= steps; s++) { u = stepRK4(law, (s - 1) * dt, u, dt); if (s % every === 0 || s === steps) keep(s); }
  return out;
}

const spread = (u) => { const m = u.reduce((a, b) => a + b, 0) / u.length; return Math.max(...u.map((v) => Math.abs(v - m))); };

/**
 * Euler's update u_i <- u_i + r (u_{i-1} - 2u_i + u_{i+1}) from the alternating ripple 0.01 (-1)^i plus a seeded scatter of
 * size `scatter`. Returns the ripple size after each step (index 0 the start) and the last state.
 * @param {number} n @param {number} r @param {number} steps @param {{ ends?: 'closed' | 'ring', scatter?: number, seed?: number }} [o]
 */
export function eulerRipple(n, r, steps, { ends = 'closed', scatter = 0, seed = 1202 } = {}) {
  count('n', n, 2); count('steps', steps, 1); if (!Number.isFinite(r) || r < 0) throw new RangeError(`r must be >= 0, got ${r}`);
  const g = rng(seed);
  let u = Array.from({ length: n }, (_, i) => 0.01 * (i % 2 ? -1 : 1) + scatter * (g() - 0.5));
  const sizes = [spread(u)]; const states = [u.slice()];
  for (let s = 0; s < steps; s++) { const L = laplacian1d(u, { ends }); u = u.map((v, i) => v + r * L[i]); sizes.push(spread(u)); states.push(u.slice()); }
  return { sizes, states, last: u };
}

/** The largest stable Euler step ratio with closed ends on n cells: 2 / (largest decay rate of L at D = 1). n = 20: 0.5031. */
export function eulerLimit(n) { const r = modeRates(n, 1); return 2 / r[r.length - 1]; }

/** Backward Euler's factor on the alternating pattern: 1/(1 + 4r). */
export function implicitFactor(r) { if (!(r >= 0)) throw new RangeError(`r must be >= 0, got ${r}`); return 1 / (1 + 4 * r); }

const GM = Object.freeze({ Ax: 1, Ay: 2, Dx: 1 });

/**
 * The Gierer-Meinhardt system (corrected inhibitor decay) linearised at its flat state on n cells with closed ends:
 * ξ' = J₁₁ξ + J₁₂η + Dx L ξ,  η' = J₂₁ξ + J₂₂η + Dy L η, run by RK4 from a seeded scatter of size 1e-6. Returns the measured
 * growth rate over the late window (log of the norm ratio over its time) and the final norm.
 * @param {number} n @param {number} Dy @param {{ T?: number, dt?: number, seed?: number, Ax?: number, Ay?: number, Dx?: number }} [o]
 */
export function gmLinear(n, Dy, { T = 300, dt = 0.02, seed = 1203, Ax = GM.Ax, Ay = GM.Ay, Dx = GM.Dx } = {}) {
  count('n', n, 2); positive('Dy', Dy);
  const { J } = gmJacobian({ Ax, Ay }); const g = rng(seed);
  let s = Array.from({ length: 2 * n }, () => 1e-6 * (g() - 0.5));
  const law = (_t, v) => {
    const xi = v.slice(0, n); const et = v.slice(n); const Lx = laplacian1d(xi); const Ly = laplacian1d(et);
    return [...xi.map((x, i) => J[0][0] * x + J[0][1] * et[i] + Dx * Lx[i]), ...et.map((y, i) => J[1][0] * xi[i] + J[1][1] * y + Dy * Ly[i])];
  };
  const nrm = (v) => Math.hypot(...v);
  const steps = Math.round(T / dt); const mark = Math.round(steps / 2); let a = 0;
  for (let k = 1; k <= steps; k++) { s = stepRK4(law, (k - 1) * dt, s, dt); if (k === mark) a = nrm(s); }
  const b = nrm(s);
  return { rate: Math.log(b / a) / (T - mark * dt), norm: b };
}

/**
 * The predicted largest growth rate: over the discrete modes q_k = 4 sin²(kπ/2n), k = 0..n−1 (closed ends), the largest real
 * part of the eigenvalues of J − q_k diag(Dx, Dy).
 * @param {number} n @param {number} Dy @param {{ Ax?: number, Ay?: number, Dx?: number }} [o] @returns {{ rate: number, k: number }}
 */
export function gmModeRate(n, Dy, { Ax = GM.Ax, Ay = GM.Ay, Dx = GM.Dx } = {}) {
  const { J } = gmJacobian({ Ax, Ay }); let best = { rate: -Infinity, k: 0 };
  for (let k = 0; k < n; k++) {
    const q = 4 * Math.sin((k * Math.PI) / (2 * n)) ** 2;
    const e = eig2([[J[0][0] - Dx * q, J[0][1]], [J[1][0], J[1][1] - Dy * q]]);
    const re = e.values ? Math.max(...e.values) : e.re;
    if (re > best.rate) best = { rate: re, k };
  }
  return best;
}

/**
 * The hold's run "Space the fires": Gierer-Meinhardt on 60 cells, Ax = 1, Ay = 2, Dx = 1, T = 600, dt = 0.01 (our seeded 2%
 * scatter): the activator profile, its amplitude (max − min) and, only where the amplitude shows a pattern (> 0.01), its peaks.
 * @param {number} Dy @param {{ n?: number }} [o]
 */
export function gmHold(Dy, { n = 60 } = {}) {
  positive('Dy', Dy);
  const s = gmSimulate({ n, ...GM, Dy, T: 600, dt: 0.01 });
  const amplitude = s.max - s.min; const pattern = amplitude > 0.01;
  return Object.freeze({ x: s.x, y: s.y, amplitude, pattern, peaks: pattern ? s.peaks : [], count: pattern ? s.count : 0 });
}
