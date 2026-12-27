/**
 * Station rf08 `phase` of the CMRB foundations book (book cmrbf): small pure helpers its films need on top of phase.js,
 * linalg.js and ode.js (which it imports and never changes). Pure: no DOM, no clock, no Math.random (a seeded generator).
 *
 *   rng(seed)                        a seeded generator in [0, 1) (mulberry32), for proof cases and grain scatter
 *   linear(M)                        the field x' = M x
 *   run(f, start, { dt, T })         an RK4 trajectory of an autonomous field: { dt, pts } with pts[k] the state at k dt
 *   eulerRun(f, start, { dt, T })    the same by Euler's method
 *   forcedRun(g, start, t0, o)       an RK4 trajectory of a time-varying field g(t, x) started at time t0
 *   pointAt(r, t), upTo(r, t, max)   the state at time t (linear between steps); the path drawn so far, thinned to max points
 *   timeToGap(a, push, gap, dt)      competition(a) from (1/3 + push, 1/3): the first time x − y exceeds gap
 *   turnRadius(dt)                   one turn of x' = −y, y' = x from radius 1: Euler's radius and RK4's after the same steps
 *   linearError(a, d, T, dt)         the coexistence point of competition(a) pushed by d along x: |nonlinear − linear| / |linear| at T
 *   gmField({ Ax, Ay })              the Gierer-Meinhardt reaction x' = x²/y − Ax x, y' = x² − Ay y (morph.js's steady state and Jacobian)
 *   integral(r, g, t)                ∫₀ᵗ g(x(s)) ds along a run (trapezoids): how far a wheel has turned at speed g
 *   decayRate(ts, vs)                the least-squares slope of −ln v against t: a rate read off a time course
 *   typeOf(values)                   the portrait named from two eigenvalues alone (real pairs or a complex pair), never from trace and det
 */
import { rk4, euler } from './ode.js';
import { competition } from './phase.js';
import { matVec } from './linalg.js';

/** @typedef {number[]} Vec */

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0; let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** @param {number[][]} M */
export const linear = (M) => (p) => matVec(M, p);

const pack = (samples, dt) => Object.freeze({ dt, pts: Object.freeze(samples.map((s) => Object.freeze(s.x))) });
/** @param {(x: Vec) => Vec} f @param {Vec} start @param {{ dt: number, T: number }} o */
export const run = (f, start, o) => pack(rk4((t, x) => f(x), start, o), o.dt);
/** @param {(x: Vec) => Vec} f @param {Vec} start @param {{ dt: number, T: number }} o */
export const eulerRun = (f, start, o) => pack(euler((t, x) => f(x), start, o), o.dt);
/** A time-varying field g(t, x) followed from time t0; pts[k] is the state at t0 + k dt. */
export const forcedRun = (g, start, t0, o) => pack(rk4((t, x) => g(t0 + t, x), start, o), o.dt);

/** The state at time t (clamped to the run), linear between steps. */
export function pointAt(r, t) {
  const n = r.pts.length - 1; const s = Math.min(n, Math.max(0, t / r.dt)); const i = Math.min(n - 1, Math.floor(s)); const u = s - i;
  if (n === 0) return r.pts[0].slice();
  return r.pts[i].map((v, d) => v + (r.pts[i + 1][d] - v) * u);
}
/** The path from the start to time t, thinned to at most max points (the last one exact). */
export function upTo(r, t, max = 80) {
  const n = r.pts.length - 1; const s = Math.min(n, Math.max(0, t / r.dt)); const k = Math.floor(s);
  const step = Math.max(1, Math.ceil(k / (max - 2)));
  const out = [];
  for (let i = 0; i <= k; i += step) out.push(r.pts[i]);
  out.push(pointAt(r, t));
  return out.length < 2 ? [r.pts[0], r.pts[0]] : out;
}

/** competition(a) from (1/3 + push, 1/3): the first time x − y exceeds gap (RK4 at dt). */
export function timeToGap(a, push, gap, dt = 0.01, Tmax = 400) {
  const f = competition(a); let x = [1 / 3 + push, 1 / 3]; let t = 0;
  while (x[0] - x[1] <= gap) {
    if (t > Tmax) throw new RangeError(`timeToGap: the gap did not reach ${gap} by t = ${Tmax}`);
    x = rk4((s, y) => f(y), x, { dt, T: dt })[1].x; t += dt;
  }
  return t;
}

/** One turn of the circling field from radius 1, by Euler and by RK4 with the same step count round(2π/dt). */
export function turnRadius(dt) {
  const steps = Math.round((2 * Math.PI) / dt); const f = linear([[0, -1], [1, 0]]); const o = { dt, T: steps * dt };
  return { steps, euler: Math.hypot(...eulerRun(f, [1, 0], o).pts.at(-1)), rk4: Math.hypot(...run(f, [1, 0], o).pts.at(-1)) };
}

/**
 * The coexistence point x* = (1/(1+a), 1/(1+a)) of competition(a), pushed by d along x: the nonlinear state and the
 * linearised state u' = J u (J exact: [[1 − 2x − a y, −a x], [−a y, 1 − 2y − a x]]) compared at T, relative to the linear offset.
 */
export function linearError(a, d, T = 2, dt = 0.01) {
  const s = 1 / (1 + a); const J = [[1 - 2 * s - a * s, -a * s], [-a * s, 1 - 2 * s - a * s]];
  const nl = run(competition(a), [s + d, s], { dt, T }).pts.at(-1); const li = run(linear(J), [d, 0], { dt, T }).pts.at(-1);
  const un = [nl[0] - s, nl[1] - s];
  return Math.hypot(un[0] - li[0], un[1] - li[1]) / Math.hypot(...li);
}

/** The Gierer-Meinhardt reaction without diffusion (activator x, inhibitor y). */
export function gmField({ Ax, Ay }) {
  if (!(Ax > 0 && Ay > 0)) throw new RangeError('gmField: Ax and Ay must be positive');
  return (p) => [(p[0] * p[0]) / p[1] - Ax * p[0], p[0] * p[0] - Ay * p[1]];
}

/** ∫₀ᵗ g(x(s)) ds along the run r, by trapezoids on its steps. */
export function integral(r, g, t) {
  const n = r.pts.length - 1; const s = Math.min(n, Math.max(0, t / r.dt)); const k = Math.floor(s); let sum = 0;
  for (let i = 0; i < k; i += 1) sum += 0.5 * (g(r.pts[i]) + g(r.pts[i + 1])) * r.dt;
  if (k < n && s > k) sum += 0.5 * (g(r.pts[k]) + g(pointAt(r, t))) * (s - k) * r.dt;
  return sum;
}

/** The least-squares slope of −ln v against t (every v must be positive). */
export function decayRate(ts, vs) {
  if (ts.length !== vs.length || ts.length < 2) throw new RangeError('decayRate: two or more matched samples');
  const ys = vs.map((v) => { if (!(v > 0)) throw new RangeError(`decayRate: values must be positive (${v})`); return -Math.log(v); });
  const mt = ts.reduce((a, b) => a + b, 0) / ts.length; const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let num = 0; let den = 0; ts.forEach((t, i) => { num += (t - mt) * (ys[i] - my); den += (t - mt) ** 2; });
  return num / den;
}

/**
 * The portrait named from two eigenvalues: [l1, l2] real, or { re, im } for a complex pair. Labels as classify2 gives them,
 * but read from the eigenvalues' signs and kinds only (so a check against classify2, which uses trace and det, can fail).
 * A repeated real eigenvalue is 'repeated' (star or degenerate depends on the eigenvectors, not on the values).
 */
export function typeOf(values) {
  if (!Array.isArray(values)) {
    const { re, im } = values; if (!(im > 0)) throw new RangeError('typeOf: a complex pair needs im > 0');
    if (re === 0) return 'centre'; return `${re < 0 ? 'stable' : 'unstable'} focus`;
  }
  const [a, b] = values;
  if (a === 0 || b === 0) return 'degenerate';
  if (a * b < 0) return 'saddle';
  if (a === b) return 'repeated';
  return `${a < 0 ? 'stable' : 'unstable'} node`;
}
