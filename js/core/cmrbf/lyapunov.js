/**
 * Energy, Lyapunov functions and the Cohen-Grossberg theorem (station rf09 `lyapunov`; used by rf13 `competition`).
 * Pure: no DOM, no random source, no clock; integration by ode.js RK4 with the step passed in.
 *
 *   energyTrace(c, x0, { dt, T })        damped oscillator x'' + c x' + x = 0 with E = (x^2 + x'^2)/2 along the run
 *   gradientRun(V, x0, { dt, T, h })     x' = -grad V (gradient by central differences) with V along the run
 *   hopfield(patterns), hopfieldNet(W)   binary content-addressable memory: W, energy, recall, the exhaustive fixed points
 *   cohenGrossberg({ a, b, c, d })       x_i' = a_i(x_i) [b_i(x_i) - sum_k c_ik d_k(x_k)]
 *   cgV(spec, x, { N })                  V = -sum_i int_0^x_i b_i d_i' + (1/2) sum_jk c_jk d_j d_k (midpoint quadrature)
 *   cgRate(spec, x)                      -sum_i a_i d_i' [b_i - sum_k c_ik d_k]^2: dV/dt when c is symmetric
 *   vRises(run, V, { every, tol })       how often V rose between checks of a run (the measurement, not the proof)
 *
 * The functions measure; none asserts that V falls. A check that V never rises can therefore fail, and does for the
 * negative controls (anti-damping, an asymmetric c, a too-large Euler step).
 */
import { rk4 } from './ode.js';
import { jacobian } from './linalg.js';

/** @typedef {number[]} Vec */
/** @typedef {{ t: number, x: Vec }} Sample */
/** @typedef {(xi: number, i: number) => number} Scalar */

/**
 * Counts rises of V along a run: V is evaluated at samples 0, every, 2 every, ... and a rise is a value above the
 * previous checked one by more than tol.
 * @param {Sample[]} run @param {(x: Vec) => number} V @param {{ every?: number, tol?: number }} [o]
 * @returns {{ checks: number, rises: number, values: number[] }}
 */
export function vRises(run, V, { every = 1, tol = 1e-9 } = {}) {
  if (!(Number.isInteger(every) && every >= 1)) throw new RangeError(`vRises: every must be a positive integer, got ${every}`);
  const values = [V(run[0].x)];
  let rises = 0;
  for (let i = every; i < run.length; i += every) {
    const v = V(run[i].x);
    if (v > values.at(-1) + tol) rises++;
    values.push(v);
  }
  return { checks: values.length - 1, rises, values };
}

/**
 * The damped oscillator x' = v, v' = -c v - x and its energy E = (x^2 + v^2)/2 at every step (rf09:bowls).
 * c = 0.5 from (1, 0): E = 0.5000, 0.0437 (t = 5), 0.0038 (t = 10). rises counts steps where E went up (tol 1e-15).
 * @param {number} c @param {Vec} x0 [x, v] @param {{ dt: number, T: number }} o
 * @returns {{ run: (Sample & { E: number })[], rises: number }}
 */
export function energyTrace(c, x0, { dt, T }) {
  const E = (x) => (x[0] * x[0] + x[1] * x[1]) / 2;
  const run = rk4((t, x) => [x[1], -c * x[1] - x[0]], x0, { dt, T }).map((s) => ({ ...s, E: E(s.x) }));
  const { rises } = vRises(run, E, { tol: 1e-15 });
  return { run, rises };
}

/**
 * Gradient descent x' = -grad V, with the gradient taken by central differences of V (step h), and V along the run.
 * V = (x^2 + 4 y^2)/2 from (1, 1), t = 1: (0.3679, 0.0183), V 0.0683.
 * @param {(x: Vec) => number} V @param {Vec} x0 @param {{ dt: number, T: number, h?: number }} o
 * @returns {{ run: (Sample & { V: number })[], end: Vec, rises: number, field: (x: Vec) => Vec }}
 */
export function gradientRun(V, x0, { dt, T, h = 1e-5 }) {
  const field = (x) => x.map((_, j) => {
    const xp = x.slice(), xm = x.slice();
    xp[j] += h; xm[j] -= h;
    return -(V(xp) - V(xm)) / (2 * h);
  });
  const run = rk4((t, x) => field(x), x0, { dt, T }).map((s) => ({ ...s, V: V(s.x) }));
  return { run, end: run.at(-1).x, rises: vRises(run, V, { tol: 1e-12 }).rises, field };
}

// ---------------------------------------------------------------- Hopfield memory (rf09d1)

const MAX_SWEEPS = 100;
const MAX_EXHAUSTIVE_UNITS = 16;

/**
 * A binary network with weights W (states +1/-1), updated one unit at a time in index order: s_i takes the sign of
 * h_i = sum_j W_ij s_j and keeps its value when h_i = 0. energy(s) = -(1/2) s.W s. recall stops when a sweep changes
 * nothing or after 100 sweeps (cycled: true, possible only when W is not symmetric). The exhaustive results (every start
 * state, n <= 16 units) are computed once and cached.
 * @param {number[][]} W
 */
export function hopfieldNet(W) {
  const n = W.length;
  const field = (s, i) => W[i].reduce((acc, w, j) => acc + w * s[j], 0);
  const energy = (s) => -0.5 * s.reduce((acc, si, i) => acc + si * field(s, i), 0);
  /** @param {number[]} s0 */
  const recall = (s0) => {
    const s = s0.slice();
    const trace = [energy(s)];
    for (let sweep = 0; sweep < MAX_SWEEPS; sweep++) {
      let changed = false;
      for (let i = 0; i < n; i++) {
        const h = field(s, i);
        const next = h > 0 ? 1 : h < 0 ? -1 : s[i];
        if (next !== s[i]) { s[i] = next; changed = true; trace.push(energy(s)); }
      }
      if (!changed) return { state: s, trace, cycled: false };
    }
    return { state: s, trace, cycled: true };
  };
  let cache = null;
  const exhaustive = () => {
    if (cache) return cache;
    if (n > MAX_EXHAUSTIVE_UNITS) throw new RangeError(`hopfield: exhaustive search limited to ${MAX_EXHAUSTIVE_UNITS} units`);
    let rises = 0, flips = 0, cycles = 0;
    const basins = new Map();
    const fixedPoints = [];
    for (let m = 0; m < 2 ** n; m++) {
      const s0 = Array.from({ length: n }, (_, i) => ((m >> i) & 1 ? 1 : -1));
      const r = recall(s0);
      flips += r.trace.length - 1;
      for (let k = 1; k < r.trace.length; k++) if (r.trace[k] > r.trace[k - 1] + 1e-12) rises++;
      if (r.cycled) cycles++;
      const key = r.state.join(',');
      basins.set(key, (basins.get(key) ?? 0) + 1);
      if (r.trace.length === 1) fixedPoints.push(s0);
    }
    cache = Object.freeze({ starts: 2 ** n, flips, rises, cycles, basins, fixedPoints });
    return cache;
  };
  return {
    W,
    field,
    energy,
    recall,
    /** Every start state run to rest: flips made, energy rises among them, cycles, basin sizes and fixed points. */
    get exhaustive() { return exhaustive(); },
    get fixedPoints() { return exhaustive().fixedPoints; },
  };
}

/**
 * Outer-product storage W = sum_p p p^T with a zero diagonal (rf09d1:seals). For p1 = (1,1,1,-1,-1,-1),
 * p2 = (1,-1,1,-1,1,-1): E(p1) = E(p2) = -14, the cue (-1,1,1,-1,-1,-1) at E = -2 is recalled as p1, 4 fixed points.
 * @param {number[][]} patterns
 */
export function hopfield(patterns) {
  const n = patterns[0].length;
  if (patterns.some((p) => p.length !== n || p.some((v) => v !== 1 && v !== -1))) throw new RangeError('hopfield: patterns are equal-length +1/-1 lists');
  const W = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : patterns.reduce((s, p) => s + p[i] * p[j], 0))));
  return hopfieldNet(W);
}

// ---------------------------------------------------------------- Cohen-Grossberg (rf09:siphons, derive, check)

/**
 * @typedef {{ a: Scalar, b: Scalar, c: number[][], d: Scalar, dp?: Scalar }} CGSpec
 * a amplification, b self-signal, c interaction matrix, d signal function and dp its derivative (taken by central
 * differences when omitted).
 */

/** The Cohen-Grossberg field x_i' = a_i(x_i) [b_i(x_i) - sum_k c_ik d_k(x_k)]. @param {CGSpec} spec @returns {(x: Vec) => Vec} */
export function cohenGrossberg({ a, b, c, d }) {
  return (x) => {
    const dk = x.map((xk, k) => d(xk, k));
    return x.map((xi, i) => a(xi, i) * (b(xi, i) - c[i].reduce((s, cik, k) => s + cik * dk[k], 0)));
  };
}

function derivativeOf(spec) {
  if (spec.dp) return spec.dp;
  const h = 1e-6;
  return (x, i) => (spec.d(x + h, i) - spec.d(x - h, i)) / (2 * h);
}

/**
 * The Cohen-Grossberg function V(x) = -sum_i int_0^{x_i} b_i(s) d_i'(s) ds + (1/2) sum_jk c_jk d_j(x_j) d_k(x_k), the
 * integrals by the midpoint rule with N panels (rf09d2:check: -0.4761 at (0.4, 0.5, 0.3)).
 * @param {CGSpec} spec @param {Vec} x @param {{ N?: number }} [o] @returns {number}
 */
export function cgV(spec, x, { N = 400 } = {}) {
  const { b, c, d } = spec;
  const dp = derivativeOf(spec);
  let integral = 0;
  x.forEach((xi, i) => {
    const w = xi / N;
    for (let k = 0; k < N; k++) {
      const s = (k + 0.5) * w;
      integral += b(s, i) * dp(s, i) * w;
    }
  });
  const dk = x.map((xk, k) => d(xk, k));
  let quad = 0;
  for (let j = 0; j < x.length; j++) for (let k = 0; k < x.length; k++) quad += c[j][k] * dk[j] * dk[k];
  return -integral + quad / 2;
}

/**
 * -sum_i a_i(x_i) d_i'(x_i) [b_i(x_i) - sum_k c_ik d_k(x_k)]^2, which the derivation (rf09:derive) shows equals dV/dt
 * when c is symmetric. With an asymmetric c the two differ; the tests measure the difference.
 * @param {CGSpec} spec @param {Vec} x @returns {number}
 */
export function cgRate(spec, x) {
  const { a, b, c, d } = spec;
  const dp = derivativeOf(spec);
  const dk = x.map((xk, k) => d(xk, k));
  return -x.reduce((s, xi, i) => {
    const bracket = b(xi, i) - c[i].reduce((t, cik, k) => t + cik * dk[k], 0);
    return s + a(xi, i) * dp(xi, i) * bracket * bracket;
  }, 0);
}

/** True when the field's Jacobian at x is symmetric to tol: the mark of a gradient system. @param {(x: Vec) => Vec} f @param {Vec} x */
export function symmetricJacobian(f, x, tol = 1e-6) {
  const J = jacobian(f, x);
  return J.every((row, i) => row.every((v, j) => Math.abs(v - J[j][i]) <= tol));
}
