/**
 * Station rf05 of the CMRB foundations (book cmrbf), "Simulating change": the computations its films need beyond the shared
 * integrators of ode.js. Pure: no DOM, no random source, no clock; nothing is mutated.
 *
 *   iterates(step, A, dt, n, x0)          the first n steps of a method on dx/dt = −A x (x₀ … xₙ)
 *   largestDecaying(step, A, grid)        the largest step on a grid whose iterates decay (decided by iterating)
 *   halving(method, f, exact, x0, dts, T) global errors at each step and the ratios between neighbours
 *   localError(dt)                        one Euler step on dx/dt = −x from 1: e^(−dt) − (1 − dt)
 *   radiusAfter(method, dt, T)            the radius of the oscillator x′ = v, v′ = −x after time T from (1, 0)
 *   stiff(method, dt, T, fast)            the stiff pair x′ = −x, y′ = −fast (y − x) from (1, 0) (fast 1000 by default)
 *   stiffBackward(dt, T, fast)                the same pair by backward Euler (each step solved exactly: it is linear)
 *   reduced(dt, T)                        the pair with y replaced by its balance level x (only x′ = −x is stepped)
 *   interpError(h, T)                     the largest gap between e^(−t) and its straight-line interpolation through samples h apart
 */
import { euler, rk4, stepEuler, decays } from './ode.js';

const STIFF = 1000; // the fast rate of the stiff pair

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/** x₀ … xₙ of a one-step method on dx/dt = −A x. */
export function iterates(step, A, dt, n, x0 = 1) {
  positive('A', A); positive('dt', dt);
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`n must be a whole number, got ${n}`);
  const f = (t, x) => [-A * x[0]];
  const out = [x0]; let x = [x0];
  for (let k = 0; k < n; k += 1) { x = step(f, k * dt, x, dt); out.push(x[0]); }
  return out;
}

/** The largest dt of the grid for which the method's iterates on dx/dt = −A x decay (ode.decays iterates 200 steps). */
export function largestDecaying(step, A, grid) {
  const ok = grid.filter((dt) => decays(step, A, dt));
  if (!ok.length) throw new RangeError('no step of the grid decays');
  return Math.max(...ok);
}

/** Global errors at T for each step and the ratio of each error to the next (halving the step). */
export function halving(method, f, exact, x0, dts, T) {
  const errors = dts.map((dt) => Math.abs(method(f, x0, { dt, T }).at(-1).x[0] - exact(T)));
  return { errors, ratios: errors.slice(1).map((e, i) => errors[i] / e) };
}

/** The local error of one Euler step on dx/dt = −x from x = 1. */
export function localError(dt) {
  positive('dt', dt);
  return Math.exp(-dt) - stepEuler((t, x) => [-x[0]], 0, [1], dt)[0];
}

/** The oscillator's radius √(x² + v²) after time T from (1, 0). */
export function radiusAfter(method, dt, T) {
  const end = method((t, [x, v]) => [v, -x], [1, 0], { dt, T }).at(-1).x;
  return Math.hypot(end[0], end[1]);
}

/** The stiff pair stepped by an explicit method: { x, y } at T. */
export function stiff(method, dt, T, fast = STIFF) {
  const [x, y] = method((t, [a, b]) => [-a, -fast * (b - a)], [1, 0], { dt, T }).at(-1).x;
  return { x, y };
}

/**
 * Backward Euler on the stiff pair: x₁ = x₀/(1 + dt), then y₁ = (y₀ + 1000 dt x₁)/(1 + 1000 dt), the slope taken at the end.
 * @returns {{ x: number, y: number }}
 */
export function stiffBackward(dt, T, fast = STIFF) {
  positive('dt', dt); positive('T', T);
  const n = Math.round(T / dt);
  if (Math.abs(n * dt - T) > 1e-9 * Math.max(1, T)) throw new RangeError(`T = ${T} is not a whole number of steps dt = ${dt}`);
  let x = 1; let y = 0;
  for (let k = 0; k < n; k += 1) { x /= 1 + dt; y = (y + fast * dt * x) / (1 + fast * dt); }
  return { x, y };
}

/** The reduced pair: only x′ = −x is stepped (RK4), y is its balance level x. */
export function reduced(dt, T) {
  const x = rk4((t, [a]) => [-a], [1], { dt, T }).at(-1).x[0];
  return { x, y: x };
}

/** max over [0, T] of |e^(−t) − linear interpolation through samples h apart|, read on a grid 400 points per sample. */
export function interpError(h, T) {
  positive('h', h); positive('T', T);
  const n = Math.round(T / h); let worst = 0;
  for (let k = 0; k < n; k += 1) {
    const a = Math.exp(-k * h); const b = Math.exp(-(k + 1) * h);
    for (let j = 1; j < 400; j += 1) { const u = j / 400; worst = Math.max(worst, Math.abs(Math.exp(-(k + u) * h) - (a + (b - a) * u))); }
  }
  return worst;
}

export { euler, rk4 };
