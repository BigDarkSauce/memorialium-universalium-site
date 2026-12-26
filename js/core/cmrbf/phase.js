/**
 * The phase plane of the CMRB foundations book (station rf08 `phase`; used by rf10 `bifurcation`).
 * Pure: no DOM, no random source, no clock. Fields are autonomous, f(x) -> dx/dt; portrait wraps them for ode.js.
 *
 *   competition(a)                   x' = x(1 - x - a y), y' = y(1 - y - a x): two mill wheels on one river
 *   equilibria(a)                    the rest points from the nullclines, each with its numerical Jacobian and type
 *   portrait(f, starts, { dt, T })   RK4 trajectories from each start (ode.js rk4)
 *   polarField(mu), polarRadius(mu, r0, t)   x' = -y + mu x r^2, y' = x + mu y r^2 and the exact r of r' = mu r^3
 */
import { rk4 } from './ode.js';
import { jacobian, classify2, solve2 } from './linalg.js';

/** @typedef {number[]} Vec */
/** @typedef {(x: Vec) => Vec} Field */

/**
 * The competition field with mutual inhibition a >= 0 (rf08:wheels; a < 1 shares, a > 1 chooses).
 * @param {number} a @returns {Field}
 */
export function competition(a) {
  if (!(Number.isFinite(a) && a >= 0)) throw new RangeError(`competition: inhibition must be >= 0, got ${a}`);
  return (p) => [p[0] * (1 - p[0] - a * p[1]), p[1] * (1 - p[1] - a * p[0])];
}

/**
 * Rest points of competition(a), found by intersecting the nullclines (x = 0 or x + a y = 1; y = 0 or y + a x = 1):
 * (0,0), (1,0), (0,1) and, unless a = 1, the coexistence point solved from the two lines (1/(1 + a) each).
 * Each carries the Jacobian by central differences and its classify2 type. At a = 1 the two lines coincide: the
 * returned list has the three boundary points and line = true.
 * @param {number} a @returns {{ x: Vec, J: number[][], type: string }[] & { line: boolean }}
 */
export function equilibria(a) {
  const f = competition(a);
  const points = [[0, 0], [1, 0], [0, 1]];
  let line = false;
  try {
    points.push(solve2([[1, a], [a, 1]], [1, 1]));
  } catch {
    line = true; // det 1 - a^2 = 0
  }
  const out = points.map((x) => {
    const J = jacobian(f, x);
    return { x, J, type: classify2(J) };
  });
  return Object.assign(out, { line });
}

/**
 * Trajectories of an autonomous field by RK4: for each start { start, end, path } with path the states every `every`
 * steps (all of them by default, path[0] = start).
 * @param {Field} f @param {Vec[]} starts @param {{ dt: number, T: number, every?: number }} o
 * @returns {{ start: Vec, end: Vec, path: Vec[] }[]}
 */
export function portrait(f, starts, { dt, T, every = 1 }) {
  if (!(Number.isInteger(every) && every >= 1)) throw new RangeError(`portrait: every must be a positive integer, got ${every}`);
  const law = (t, x) => f(x);
  return starts.map((start) => {
    const run = rk4(law, start, { dt, T });
    const path = run.filter((_, i) => i % every === 0 || i === run.length - 1).map((s) => s.x);
    return { start: start.slice(), end: run.at(-1).x, path };
  });
}

/**
 * x' = -y + mu x r^2, y' = x + mu y r^2: a centre to the linearisation at 0, yet r' = mu r^3 (rf08:lens).
 * @param {number} mu @returns {Field}
 */
export function polarField(mu) {
  return (p) => {
    const r2 = p[0] * p[0] + p[1] * p[1];
    return [-p[1] + mu * p[0] * r2, p[0] + mu * p[1] * r2];
  };
}

/**
 * Exact radius of r' = mu r^3: r(t) = 1/sqrt(r0^-2 - 2 mu t) (0.577 for mu = -1, r0 = 1, t = 1; 0.707 for mu = 1, r0 = 0.5).
 * For mu > 0 the radius blows up at t = 1/(2 mu r0^2); a time at or past it throws.
 * @param {number} mu @param {number} r0 @param {number} t @returns {number}
 */
export function polarRadius(mu, r0, t) {
  if (!(r0 > 0)) throw new RangeError(`polarRadius: r0 must be positive, got ${r0}`);
  const q = 1 / (r0 * r0) - 2 * mu * t;
  if (!(q > 0)) throw new RangeError(`polarRadius: the radius has blown up by t = ${t}`);
  return 1 / Math.sqrt(q);
}
