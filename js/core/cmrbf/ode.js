/**
 * Shared fixed-step integrators of the CMRB foundations book (station rf05 `numerics`; imported by rf08 to rf26).
 * Pure: no DOM, no random source, no clock. A law is f(t, x) -> dx/dt with x an array of numbers; nothing is mutated.
 *
 *   stepEuler(f, t, x, dt), stepRK4(f, t, x, dt)   one step
 *   euler(f, x0, { dt, T }), rk4(f, x0, { dt, T })  trajectories [{ t, x }] with round(T/dt) steps
 *   globalError(method, f, exact, x0, { dt, T })   |x(T) - exact(T)| of the first component
 *   equalCost(f, exact, x0, { dt, T })             Euler at dt/4 against RK4 at dt (four evaluations each per dt)
 *   decays(step, A, dt), eulerStable(A, dt), rk4Stable(A, dt)   decided by iterating the method on dx/dt = -A x
 *   rk4Amplification(z), rk4Limit()                 the RK4 factor per step for dx/dt = λx, z = λ dt, and where |factor| = 1
 *   backwardEuler(A, dt, x0, steps)                 the implicit step on dx/dt = -A x
 *
 * Stability is measured, not restated: eulerStable iterates the step and never evaluates |1 - A dt| < 1 (plan section 7c).
 */

/** @typedef {(t: number, x: number[]) => number[]} Law */
/** @typedef {(f: Law, t: number, x: number[], dt: number) => number[]} Step */
/** @typedef {{ t: number, x: number[] }} Sample */

const ITERATIONS = 200; // steps used to decide whether a step decays

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/** x + dt f(t, x). @type {Step} */
export function stepEuler(f, t, x, dt) {
  const k = f(t, x);
  return x.map((v, i) => v + dt * k[i]);
}

/** Classical fourth-order Runge-Kutta: slopes k1..k4 weighted 1, 2, 2, 1. @type {Step} */
export function stepRK4(f, t, x, dt) {
  const h = dt / 2;
  const k1 = f(t, x);
  const k2 = f(t + h, x.map((v, i) => v + h * k1[i]));
  const k3 = f(t + h, x.map((v, i) => v + h * k2[i]));
  const k4 = f(t + dt, x.map((v, i) => v + dt * k3[i]));
  return x.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

/**
 * Number of steps covering [0, T] exactly; refuses a T that is not a whole number of steps (a silent last partial step
 * would change the error being measured).
 */
function stepsOf(dt, T) {
  positive('dt', dt);
  positive('T', T);
  const n = Math.round(T / dt);
  if (Math.abs(n * dt - T) > 1e-9 * Math.max(1, T)) throw new RangeError(`T = ${T} is not a whole number of steps dt = ${dt}`);
  return n;
}

/** @param {Step} step @param {Law} f @param {number[]} x0 @param {{ dt: number, T: number }} o @returns {Sample[]} */
function run(step, f, x0, { dt, T }) {
  const n = stepsOf(dt, T);
  const out = [{ t: 0, x: x0.slice() }];
  let x = x0.slice();
  for (let s = 1; s <= n; s++) {
    x = step(f, (s - 1) * dt, x, dt);
    out.push({ t: s * dt, x });
  }
  return out;
}

/** Euler trajectory. @param {Law} f @param {number[]} x0 @param {{ dt: number, T: number }} o @returns {Sample[]} */
export function euler(f, x0, o) { return run(stepEuler, f, x0, o); }

/** RK4 trajectory. @param {Law} f @param {number[]} x0 @param {{ dt: number, T: number }} o @returns {Sample[]} */
export function rk4(f, x0, o) { return run(stepRK4, f, x0, o); }

/**
 * Global error at the end of the run: |x_0(T) - exact(T)|.
 * @param {typeof euler} method euler or rk4 @param {Law} f @param {(t: number) => number} exact first component's solution
 * @param {number[]} x0 @param {{ dt: number, T: number }} o @returns {number}
 */
export function globalError(method, f, exact, x0, o) {
  const last = method(f, x0, o).at(-1);
  return Math.abs(last.x[0] - exact(last.t));
}

/**
 * Equal cost: RK4 spends four evaluations of f per step, so it is compared with Euler at a quarter of its step.
 * @param {Law} f @param {(t: number) => number} exact @param {number[]} x0 @param {{ dt: number, T: number }} o RK4's step
 * @returns {{ euler: number, rk4: number, gain: number }} the two errors and how many times smaller RK4's is
 */
export function equalCost(f, exact, x0, { dt, T }) {
  const e = globalError(euler, f, exact, x0, { dt: dt / 4, T });
  const r = globalError(rk4, f, exact, x0, { dt, T });
  return { euler: e, rk4: r, gain: e / r };
}

/**
 * Does the step decay on dx/dt = -A x? Iterates it ITERATIONS times from x = 1 and asks whether |x| ended below 1.
 * A neutral step (|factor| = 1, e.g. Euler at dt = 2/A) does not decay.
 * @param {Step} step @param {number} A @param {number} dt @returns {boolean}
 */
export function decays(step, A, dt) {
  positive('A', A);
  positive('dt', dt);
  const f = (t, x) => [-A * x[0]];
  let x = [1];
  for (let s = 0; s < ITERATIONS; s++) x = step(f, s * dt, x, dt);
  return Math.abs(x[0]) < 1;
}

/** Euler's step on dx/dt = -A x decays (found by iterating). @param {number} A @param {number} dt */
export function eulerStable(A, dt) { return decays(stepEuler, A, dt); }

/** RK4's step on dx/dt = -A x decays (found by iterating). @param {number} A @param {number} dt */
export function rk4Stable(A, dt) { return decays(stepRK4, A, dt); }

/** RK4's factor per step on dx/dt = λx with z = λ dt: 1 + z + z²/2 + z³/6 + z⁴/24. @param {number} z */
export function rk4Amplification(z) {
  return 1 + z + (z * z) / 2 + (z ** 3) / 6 + (z ** 4) / 24;
}

let limitCache = null;

/** The real stability limit of RK4: the z in [-3, -2] where |rk4Amplification(z)| = 1, by bisection (-2.7853). */
export function rk4Limit() {
  if (limitCache !== null) return limitCache;
  let a = -3; let b = -2; // |P(-3)| > 1, |P(-2)| < 1
  for (let k = 0; k < 200 && b - a > 1e-15; k++) {
    const m = (a + b) / 2;
    if (Math.abs(rk4Amplification(m)) > 1) a = m; else b = m;
  }
  limitCache = (a + b) / 2;
  return limitCache;
}

/**
 * Backward (implicit) Euler on dx/dt = -A x: each step solves x1 = x0 + dt (-A x1), i.e. x1 = x0/(1 + A dt).
 * @param {number} A decay rate (> 0) @param {number} dt @param {number} [x0] start (default 1) @param {number} [steps] (default 1)
 * @returns {number} x after the steps
 */
export function backwardEuler(A, dt, x0 = 1, steps = 1) {
  positive('A', A);
  positive('dt', dt);
  if (!Number.isInteger(steps) || steps < 0) throw new RangeError(`steps must be a whole number, got ${steps}`);
  let x = x0;
  for (let s = 0; s < steps; s++) x /= 1 + A * dt;
  return x;
}
