/**
 * Learning rules (CMRB foundations, Board 5, station rf21 `learning`; also rf26). Pure: no DOM, no random source, no clock.
 * Gated steepest descent, the instar and outstar closed forms, passive decay, alternation, the bounded Hebb ceiling and the
 * forgetting toy are reused from js/core/cmrb/learn.js, which stays read-only.
 *
 *   hebb(eta, t, { x, y })              dz/dt = eta x y from 0: 0.1, 1.0, 10.0 at t = 1, 10, 100 (eta 0.1)
 *   hebbFeedback(z0, k, t)              y = z x feeds back: z0 e^(k t): 0.27, 14.84, 2202.65 at t = 10, 50, 100
 *   competitive(points, W0, o)          online winner-take-all instar: prototypes (1.002, 0.098), (0.102, 1.002); dead units
 *   oja(data, w0, o)                    online Oja (Hebb plus normalisation): (0.7077, 0.7065), length 1; normalise: false is
 *                                       plain Hebb (length 12060.4 after 50 epochs)
 *   ojaFlow(C, w0, o)                   the averaged rule dw/dt = C w - (w.Cw) w by RK4, with the Rayleigh quotient and |w|
 *   runningAverage(xs)                  z += (x - z)/n: the mean 4.0000
 *   expAverage(xs, rate)                z += rate (x - z): 3.4954 at 0.25, weights (oldest 0.0334), memory time 1/rate
 *   lyapunovInstar(S, z, f)             V = sum (S - z)^2/2 and dV/dt = grad V . dz/dt along the instar law: 0.23, -0.46
 *   instarFlow(S, z0, gate, o)          the instar law dz/dt = f(t)(S(t) - z) by RK4, with V and dV/dt at each sample
 *   delta(data, o)                      the online delta (LMS) rule for one linear unit: (1, 1)
 */
import { rk4 } from './ode.js';
import { dot, norm } from './linalg.js';
import { instarRate } from '../cmrb/learn.js';

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}
function wholeEpochs(epochs) {
  if (!(Number.isInteger(epochs) && epochs >= 0)) throw new RangeError(`epochs must be a whole number, got ${epochs}`);
}
function vectors(name, list, dim) {
  if (!Array.isArray(list) || list.length === 0) throw new RangeError(`${name} must be a non-empty list`);
  for (const v of list) if (!Array.isArray(v) || v.length !== dim || !v.every(Number.isFinite)) throw new RangeError(`${name}: every vector needs ${dim} numbers`);
}

/**
 * Plain Hebb with constant activities: z(t) = eta x y t.
 * @param {number} eta learning rate (> 0) @param {number} t @param {{ x?: number, y?: number }} [o] @returns {number}
 */
export function hebb(eta, t, { x = 1, y = 1 } = {}) {
  positive('eta', eta);
  return eta * x * y * t;
}

/**
 * Hebb with the output fed back (y = z x): dz/dt = eta x^2 z = k z, so z = z0 e^(k t).
 * @param {number} z0 @param {number} k growth rate eta x^2 @param {number} t @returns {number}
 */
export function hebbFeedback(z0, k, t) {
  return z0 * Math.exp(k * t);
}

/**
 * Online competitive learning: for each point in turn the nearest prototype (squared distance, ties to the lower index) moves a
 * share `rate` of the way to it. A prototype that never wins stays where it started (a dead unit).
 * @param {number[][]} points @param {number[][]} W0 starting prototypes @param {{ rate?: number, epochs?: number }} [o]
 * @returns {{ W: number[][], wins: number[] }} final prototypes and how often each won
 */
export function competitive(points, W0, { rate = 0.05, epochs = 200 } = {}) {
  positive('rate', rate); wholeEpochs(epochs);
  const dim = W0?.[0]?.length;
  vectors('W0', W0, dim); vectors('points', points, dim);
  let W = W0.map((w) => w.slice());
  const wins = new Array(W.length).fill(0);
  for (let e = 0; e < epochs; e++) {
    for (const p of points) {
      let j = 0; let best = Infinity;
      W.forEach((w, i) => { const d = w.reduce((s, wi, k) => s + (wi - p[k]) ** 2, 0); if (d < best) { best = d; j = i; } });
      wins[j] += 1;
      W = W.map((w, i) => (i === j ? w.map((wi, k) => wi + rate * (p[k] - wi)) : w));
    }
  }
  return { W, wins };
}

/**
 * Online Oja's rule: y = w.x, w += rate y (x - y w). With normalise: false it is plain Hebb, w += rate y x.
 * @param {number[][]} data @param {number[]} w0 @param {{ rate?: number, epochs?: number, normalise?: boolean }} [o]
 * @returns {{ w: number[], norm: number }}
 */
export function oja(data, w0, { rate = 0.01, epochs = 2000, normalise = true } = {}) {
  positive('rate', rate); wholeEpochs(epochs);
  vectors('data', data, w0.length);
  let w = w0.slice();
  for (let e = 0; e < epochs; e++) {
    for (const x of data) {
      const y = dot(w, x);
      w = w.map((wi, i) => wi + rate * y * (normalise ? x[i] - y * wi : x[i]));
    }
  }
  return { w, norm: norm(w) };
}

/**
 * Oja's averaged rule dw/dt = sign (C w - (w.Cw) w) by RK4 (sign -1 is a test's control).
 * @param {number[][]} C symmetric correlation matrix @param {number[]} w0
 * @param {{ dt?: number, T?: number, sign?: 1 | -1 }} [o] defaults 0.01, 100, 1
 * @returns {Array<{ t: number, w: number[], rayleigh: number, norm: number }>}
 */
export function ojaFlow(C, w0, { dt = 0.01, T = 100, sign = 1 } = {}) {
  vectors('C', C, w0.length);
  const Cw = (w) => C.map((row) => dot(row, w));
  const law = (t, w) => { const c = Cw(w); const q = dot(w, c); return w.map((wi, i) => sign * (c[i] - q * wi)); };
  return rk4(law, w0, { dt, T }).map(({ t, x }) => {
    const n = norm(x);
    return { t, w: x, rayleigh: dot(x, Cw(x)) / (n * n), norm: n };
  });
}

/**
 * Running average with rate 1/n: z_n = z_(n-1) + (x_n - z_(n-1))/n, which equals the sample mean.
 * @param {number[]} xs @returns {number}
 */
export function runningAverage(xs) {
  if (!Array.isArray(xs) || xs.length === 0) throw new RangeError('need a non-empty list');
  return xs.reduce((z, x, i) => z + (x - z) / (i + 1), 0);
}

/**
 * Exponential average with a constant rate: z += rate (x - z) from z0. The result equals sum_i weights[i] x_i + (1 - rate)^n z0
 * with weights[i] = rate (1 - rate)^(n - 1 - i); memory is the time constant 1/rate in samples.
 * @param {number[]} xs @param {number} rate in (0, 1] @param {{ z0?: number }} [o]
 * @returns {{ z: number, weights: number[], memory: number }}
 */
export function expAverage(xs, rate, { z0 = 0 } = {}) {
  if (!(rate > 0 && rate <= 1)) throw new RangeError(`rate must lie in (0, 1], got ${rate}`);
  if (!Array.isArray(xs) || xs.length === 0) throw new RangeError('need a non-empty list');
  const z = xs.reduce((acc, x) => acc + rate * (x - acc), z0);
  const n = xs.length;
  return { z, weights: xs.map((_, i) => rate * (1 - rate) ** (n - 1 - i)), memory: 1 / rate };
}

/**
 * The instar's Lyapunov function V = sum (S_i - z_i)^2/2 and its rate along the instar law: dV/dt = sum (dV/dz_i)(dz_i/dt) with
 * dz_i/dt = f (S_i - z_i) (cmrb instarRate).
 * @param {number[]} S target @param {number[]} z weights @param {number} f gate @returns {{ V: number, dV: number }}
 */
export function lyapunovInstar(S, z, f) {
  if (!Array.isArray(S) || !Array.isArray(z) || S.length !== z.length || S.length === 0) throw new RangeError('S and z must be lists of one length');
  let V = 0; let dV = 0;
  S.forEach((s, i) => {
    V += (s - z[i]) ** 2 / 2;
    dV += -(s - z[i]) * instarRate(z[i], s, f); // dV/dz_i = -(S_i - z_i)
  });
  return { V, dV };
}

/**
 * The instar law dz/dt = f(t) (S(t) - z) integrated by RK4, with V and dV/dt (for the current target and gate) at each sample.
 * @param {number[] | ((t: number) => number[])} S target, fixed or moving @param {number[]} z0
 * @param {number | ((t: number) => number)} gate @param {{ dt?: number, T?: number }} [o] defaults 0.001, 1
 * @returns {Array<{ t: number, z: number[], V: number, dV: number }>}
 */
export function instarFlow(S, z0, gate, { dt = 0.001, T = 1 } = {}) {
  const target = typeof S === 'function' ? S : () => S;
  const f = typeof gate === 'function' ? gate : () => gate;
  if (target(0).length !== z0.length) throw new RangeError('S and z0 must have one length');
  const law = (t, z) => { const s = target(t); const g = f(t); return z.map((zi, i) => instarRate(zi, s[i], g)); };
  return rk4(law, z0, { dt, T }).map(({ t, x }) => ({ t, z: x, ...lyapunovInstar(target(t), x, f(t)) }));
}

/**
 * Online delta (LMS) rule for one linear unit: y = w.x, w += rate (target - y) x.
 * @param {Array<[number[], number]>} data input and target pairs @param {{ rate?: number, epochs?: number, w0?: number[] }} [o]
 * @returns {number[]}
 */
export function delta(data, { rate = 0.1, epochs = 200, w0 } = {}) {
  positive('rate', rate); wholeEpochs(epochs);
  if (!Array.isArray(data) || data.length === 0) throw new RangeError('need training pairs');
  let w = w0 ? w0.slice() : new Array(data[0][0].length).fill(0);
  for (let e = 0; e < epochs; e++) for (const [x, t] of data) { const err = t - dot(w, x); w = w.map((wi, i) => wi + rate * err * x[i]); }
  return w;
}
