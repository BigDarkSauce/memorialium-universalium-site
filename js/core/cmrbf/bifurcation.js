/**
 * Bifurcations, thresholds and hysteresis of the CMRB foundations book (station rf10 `bifurcation`; used by rf13).
 * Pure: no DOM, no random source, no clock. Flows on a line are x' = f(x) with f a function of the state only.
 *
 *   fixedPoints1d(f, [a, b], n)       zeros of f by sign changes on n cells, refined by bisection (a touching root is missed)
 *   slope(f, x, h)                    f'(x) by a central difference (error O(h^2))
 *   normalForm(kind, r)               'saddle-node' r + x^2, 'transcritical' r x - x^2, 'pitchfork' r x - x^3,
 *                                     'subcritical' r x + x^3: f, fixed points with slopes and stability (closed forms)
 *   hysteresis(w)                     the lamp x' = -x + S(w(x - 1/2) + I), S logistic: folds and switching inputs (null if w <= 4)
 *   sweep(w, Is, { dt, settle, x0 })  the lamp settled at each input in turn (RK4), with the jumps seen on the way
 *   passage(r, from, to, { dt })      time through the bottleneck x' = r + x^2 by RK4 (ode.js stepRK4)
 *   passageExact(r, X)                its closed form from -X to X: (2/sqrt r) arctan(X/sqrt r) -> pi/sqrt r
 *   returnTime(r)                     1/(2 sqrt(-r)): the relaxation time at the stable point of x' = r + x^2, r < 0
 *
 * The closed forms are checked in tests/cmrbf-core-bifurcation.test.mjs against simulated runs, never against themselves.
 */
import { stepRK4 } from './ode.js';

/** @typedef {(x: number) => number} Flow */
/** @typedef {{ x: number, slope: number, stability: 'stable' | 'unstable' | 'half-stable' }} FixedPoint */

const BISECTIONS = 200;
const JUMP = 0.3; // a change of the settled state larger than this between grid inputs is a jump

function finite(name, v) {
  if (!Number.isFinite(v)) throw new RangeError(`${name} must be a finite number, got ${v}`);
}
function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

function bisect(f, a, b) {
  let fa = f(a);
  for (let k = 0; k < BISECTIONS; k++) {
    const m = (a + b) / 2;
    if (m === a || m === b) break;
    const fm = f(m);
    if (fm === 0) return m;
    if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m;
  }
  return (a + b) / 2;
}

/**
 * Zeros of f on [a, b]: the interval is cut into n cells, each cell whose ends differ in sign is bisected, and exact zeros on
 * the grid are kept. A root where f touches zero without crossing (x^2 at 0) has no sign change and is not found.
 * @param {Flow} f @param {[number, number]} range @param {number} [n] @returns {number[]} ascending
 */
export function fixedPoints1d(f, [a, b], n = 20000) {
  finite('a', a); finite('b', b);
  if (!(b > a)) throw new RangeError(`fixedPoints1d: need a < b, got [${a}, ${b}]`);
  if (!(Number.isInteger(n) && n > 0)) throw new RangeError(`fixedPoints1d: n must be a positive integer, got ${n}`);
  const out = [];
  let x0 = a, f0 = f(a);
  if (f0 === 0) out.push(a);
  for (let i = 1; i <= n; i++) {
    const x1 = a + ((b - a) * i) / n, f1 = f(x1);
    if (f1 === 0) out.push(x1);
    else if (f0 !== 0 && f0 * f1 < 0) out.push(bisect(f, x0, x1));
    x0 = x1; f0 = f1;
  }
  return out;
}

/** f'(x) by (f(x + h) - f(x - h)) / 2h. @param {Flow} f @param {number} x @param {number} [h] */
export function slope(f, x, h = 1e-6) {
  positive('h', h);
  return (f(x + h) - f(x - h)) / (2 * h);
}

const stabilityOf = (s) => (s < 0 ? 'stable' : 'unstable');

/**
 * The normal forms with their fixed points in closed form, ascending in x. At r = 0 the slope is zero and stability is
 * decided by the next term: x^2 and -x^2 are half-stable, -x^3 stable, +x^3 unstable.
 *   saddle-node r = -0.25: -0.5 (slope -1, stable), 0.5 (slope 1, unstable); none for r > 0
 *   transcritical r = 0.5: 0 (slope 0.5), 0.5 (slope -0.5)
 *   pitchfork r = 1: -1 and 1 (slope -2), 0 (slope 1); subcritical r = -1: 0 stable, ±1 unstable
 * @param {'saddle-node' | 'transcritical' | 'pitchfork' | 'subcritical'} kind @param {number} r
 * @returns {{ kind: string, r: number, f: Flow, points: FixedPoint[] }}
 */
export function normalForm(kind, r) {
  finite('r', r);
  /** @type {Flow} */ let f;
  /** @type {FixedPoint[]} */ let points;
  if (kind === 'saddle-node') {
    f = (x) => r + x * x;
    if (r < 0) { const s = Math.sqrt(-r); points = [{ x: -s, slope: -2 * s, stability: 'stable' }, { x: s, slope: 2 * s, stability: 'unstable' }]; }
    else points = r === 0 ? [{ x: 0, slope: 0, stability: 'half-stable' }] : [];
  } else if (kind === 'transcritical') {
    f = (x) => r * x - x * x;
    if (r === 0) points = [{ x: 0, slope: 0, stability: 'half-stable' }];
    else points = [{ x: 0, slope: r, stability: stabilityOf(r) }, { x: r, slope: -r, stability: stabilityOf(-r) }].sort((p, q) => p.x - q.x);
  } else if (kind === 'pitchfork' || kind === 'subcritical') {
    const c = kind === 'pitchfork' ? -1 : 1; // f = r x + c x^3
    f = (x) => r * x + c * x * x * x;
    const zero = { x: 0, slope: r, stability: r === 0 ? (c < 0 ? 'stable' : 'unstable') : stabilityOf(r) };
    if (r * c < 0) {
      const s = Math.sqrt(-r / c), sl = -2 * r; // f'(±s) = r + 3c s^2 = -2r
      points = [{ x: -s, slope: sl, stability: stabilityOf(sl) }, zero, { x: s, slope: sl, stability: stabilityOf(sl) }];
    } else points = [zero];
  } else throw new RangeError(`normalForm: unknown kind ${kind}`);
  return { kind, r, f, points };
}

/**
 * The self-exciting lamp x' = -x + S(w(x - 1/2) + I) with S(u) = 1/(1 + e^-u). Its fixed points satisfy
 * I = ln(x/(1 - x)) - w(x - 1/2); turning points need x(1 - x) = 1/w, so a loop exists iff w > 4.
 * w = 6: folds at x = 0.2113 and 0.7887, switching inputs up = 0.4151 (the low state is lost), down = -0.4151; w = 8: ±1.0657.
 * @param {number} w gain @returns {null | { x: number, xHigh: number, up: number, down: number }}
 */
export function hysteresis(w) {
  finite('w', w);
  if (w <= 4) return null;
  const x = (1 - Math.sqrt(1 - 4 / w)) / 2;
  const up = Math.log(x / (1 - x)) - w * (x - 0.5);
  return { x, xHigh: 1 - x, up, down: -up };
}

const sweepCache = new Map();

/**
 * Sweep the lamp through the inputs Is in order: at each input it settles for `settle` time units by RK4 from where the last
 * input left it. A jump is a change of more than 0.3 between neighbouring inputs.
 * w = 6, steps of 0.05 from -1.5 to 1.5 and back: jumps at 0.45 and -0.45; at I = 0 it holds 0.0707 rising, 0.9293 falling.
 * @param {number} w @param {number[]} Is
 * @param {{ dt?: number, settle?: number, x0?: number }} [o]
 * @returns {{ states: { I: number, x: number }[], jumps: { I: number, from: number, to: number }[], end: number }}
 */
export function sweep(w, Is, { dt = 0.01, settle = 40, x0 = 0 } = {}) {
  finite('w', w); positive('dt', dt); positive('settle', settle); finite('x0', x0);
  const key = `${w}|${Is.join(',')}|${dt}|${settle}|${x0}`;
  const hit = sweepCache.get(key);
  if (hit) return hit;
  const steps = Math.round(settle / dt);
  const states = [], jumps = [];
  let x = [x0];
  for (const I of Is) {
    finite('I', I);
    const law = (_t, y) => [-y[0] + 1 / (1 + Math.exp(-(w * (y[0] - 0.5) + I)))];
    for (let s = 0; s < steps; s++) x = stepRK4(law, 0, x, dt);
    const prev = states.at(-1);
    if (prev && Math.abs(x[0] - prev.x) > JUMP) jumps.push({ I, from: prev.x, to: x[0] });
    states.push({ I, x: x[0] });
  }
  const out = Object.freeze({ states, jumps, end: x[0] });
  sweepCache.set(key, out);
  return out;
}

/**
 * Time for x' = r + x^2 to carry the state from `from` to `to` (RK4; the last step is cut by linear interpolation).
 * r = 0.01, 0.04, 0.16 from -10 to 10: 31.216, 15.508, 7.654.
 * @param {number} r (> 0) @param {number} [from] @param {number} [to] @param {{ dt?: number }} [o] @returns {number}
 */
export function passage(r, from = -10, to = 10, { dt = 1e-3 } = {}) {
  positive('r', r); positive('dt', dt);
  if (!(to > from)) throw new RangeError(`passage: need from < to, got ${from}, ${to}`);
  const law = (_t, y) => [r + y[0] * y[0]];
  let x = from, t = 0;
  const cap = 1e8;
  for (let s = 0; s < cap; s++) {
    const next = stepRK4(law, t, [x], dt)[0];
    if (next >= to) return t + (dt * (to - x)) / (next - x);
    x = next; t += dt;
  }
  throw new RangeError('passage: did not arrive');
}

/**
 * Exact passage time of x' = r + x^2 from -X to X: (2/sqrt r) arctan(X/sqrt r), which tends to pi/sqrt r as X grows.
 * @param {number} r (> 0) @param {number} [X] @returns {number}
 */
export function passageExact(r, X = 10) {
  positive('r', r); positive('X', X);
  const s = Math.sqrt(r);
  return (2 / s) * Math.atan(X / s);
}

/**
 * Relaxation time at the stable point -sqrt(-r) of x' = r + x^2: the slope there is -2 sqrt(-r), so a disturbance shrinks by
 * e in 1/(2 sqrt(-r)) (0.5 at r = -1, 5 at r = -0.01: critical slowing). Null for r >= 0 (no stable point).
 * @param {number} r @returns {number | null}
 */
export function returnTime(r) {
  finite('r', r);
  return r < 0 ? 1 / (2 * Math.sqrt(-r)) : null;
}
