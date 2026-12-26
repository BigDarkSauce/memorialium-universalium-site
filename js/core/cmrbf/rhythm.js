/**
 * Oscillations, limit cycles and synchrony of the CMRB foundations book (station rf11 `rhythm`; used by rf19, rf20).
 * Pure: no DOM, no random source, no clock. Runs use ode.js stepRK4 with the step passed in; results are cached by argument.
 *
 *   oscillator(omega, zeta)          x'' + 2 zeta omega x' + omega^2 x = 0 as a system: eigenvalues, type, period, half-life
 *   vanDerPol(mu, { x0, dt, T, from })  x'' - mu (1 - x^2) x' + x = 0: late amplitude, period, returns to the section x = 0
 *   hopfNormal(mu)                   radius sqrt(mu) of the cycle of r' = mu r - r^3 (0 for mu <= 0)
 *   brusselator(a, b, { dt, T, from })  x' = a - (b + 1) x + x^2 y, y' = b x - x^2 y: onset b_c = 1 + a^2, late cycle
 *   mayLeonardEig(alpha, beta)       interior 1/(1 + alpha + beta) of May-Leonard and its eigenvalues (circulant Jacobian)
 *   lockPhase(dw, K), driftPeriod(dw, K)   phi' = dw - 2K sin(phi): locked phase if |dw| <= 2K, otherwise the slip period
 *   orderParameter(phases)           r = |mean of e^(i theta)|
 *
 * Crossing times are refined to rounding: a linear guess, then two Newton corrections by partial RK4 steps from the last
 * grid state, so periods and returns do not carry the grid's interpolation error.
 */
import { stepRK4 } from './ode.js';
import { eig2, classify2 } from './linalg.js';

/** @typedef {number[]} Vec */
/** @typedef {(t: number, x: Vec) => Vec} Law */

function finite(name, v) {
  if (!Number.isFinite(v)) throw new RangeError(`${name} must be a finite number, got ${v}`);
}
function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/**
 * The damped linear oscillator. Period 2 pi / omega_d with omega_d = omega sqrt(1 - zeta^2) (null unless 0 <= zeta < 1);
 * half-life ln 2 over the slowest decay rate (the envelope rate zeta omega when underdamped; null at zeta = 0).
 * omega = 1, zeta = 0.1: -0.10 ± 0.995i, period 6.3148, half-life 6.9315; zeta = 1: -1 twice; zeta = 1.5: -0.382, -2.618.
 * @param {number} omega (> 0) @param {number} zeta (>= 0)
 */
export function oscillator(omega, zeta) {
  positive('omega', omega);
  if (!(Number.isFinite(zeta) && zeta >= 0)) throw new RangeError(`zeta must be >= 0, got ${zeta}`);
  const M = [[0, 1], [-omega * omega, -2 * zeta * omega]];
  const eig = eig2(M);
  const period = zeta < 1 ? (2 * Math.PI) / (omega * Math.sqrt(1 - zeta * zeta)) : null;
  const slowest = eig.real ? Math.max(...eig.values) : eig.re;
  const halfLife = slowest < 0 ? Math.LN2 / -slowest : null;
  return { M, eig, type: classify2(M), period, halfLife };
}

/**
 * Integrates `law` by RK4 and records, after time `from`, the upward crossings of component i through `level` (refined)
 * and the range of every component.
 * @param {Law} law @param {Vec} x0 @param {{ dt: number, T: number, from: number, i?: number, level?: number }} o
 * @returns {{ times: number[], states: Vec[], max: number[], min: number[], end: Vec }}
 */
function track(law, x0, { dt, T, from, i = 0, level = 0 }) {
  positive('dt', dt); positive('T', T);
  const n = Math.round(T / dt);
  const times = [], states = [];
  const max = x0.map(() => -Infinity), min = x0.map(() => Infinity);
  let x = x0.slice();
  for (let s = 1; s <= n; s++) {
    const t0 = (s - 1) * dt;
    const next = stepRK4(law, t0, x, dt);
    if (t0 + dt > from) {
      next.forEach((v, j) => { if (v > max[j]) max[j] = v; if (v < min[j]) min[j] = v; });
      if (x[i] < level && next[i] >= level) {
        let h = (dt * (level - x[i])) / (next[i] - x[i]);
        let y = stepRK4(law, t0, x, h);
        for (let k = 0; k < 2; k++) {
          const rate = law(t0 + h, y)[i];
          if (rate === 0) break;
          h -= (y[i] - level) / rate;
          y = stepRK4(law, t0, x, h);
        }
        times.push(t0 + h); states.push(y);
      }
    }
    x = next;
  }
  return { times, states, max, min, end: x };
}

const meanGap = (ts) => (ts.length > 1 ? (ts.at(-1) - ts[0]) / (ts.length - 1) : null);

const vdpCache = new Map();

/**
 * Van der Pol's oscillator x' = y, y' = mu (1 - x^2) y - x, run by RK4 from x0 to T; after `from`: amplitude max x, period
 * the mean gap between upward crossings of x = 0, returns the values of y at those crossings (a closed orbit repeats them).
 * mu = 0.1, 1, 5: amplitudes 2.000, 2.009, 2.022, periods 6.287, 6.663, 11.612.
 * @param {number} mu (>= 0) @param {{ x0?: Vec, dt?: number, T?: number, from?: number }} [o]
 * @returns {{ amplitude: number, period: number | null, returns: number[] }}
 */
export function vanDerPol(mu, { x0 = [0.5, 0], dt = 0.001, T = 200, from = 150 } = {}) {
  if (!(Number.isFinite(mu) && mu >= 0)) throw new RangeError(`mu must be >= 0, got ${mu}`);
  const key = `${mu}|${x0}|${dt}|${T}|${from}`;
  const hit = vdpCache.get(key);
  if (hit) return hit;
  const law = (_t, [x, y]) => [y, mu * (1 - x * x) * y - x];
  const tr = track(law, x0, { dt, T, from });
  const out = Object.freeze({ amplitude: tr.max[0], period: meanGap(tr.times), returns: tr.states.map((s) => s[1]) });
  vdpCache.set(key, out);
  return out;
}

/** Radius of the stable cycle of r' = mu r - r^3 (the supercritical Hopf normal form): sqrt(mu), or 0 when mu <= 0. */
export function hopfNormal(mu) {
  finite('mu', mu);
  return mu > 0 ? Math.sqrt(mu) : 0;
}

const brusCache = new Map();

/**
 * The Brusselator with rest point (a, b/a) and Jacobian J = [[b - 1, a^2], [-b, -a^2]] (trace b - 1 - a^2, det a^2): a Hopf
 * onset at b_c = 1 + a^2. Run by RK4 from (a + 0.1, b/a); late window [from, T]: amplitude half the range of x, period the
 * mean gap between upward crossings of x = a; trend the late half-range over that of the window just before (near 1 on a
 * cycle, below 1 when the motion dies). a = 1: b = 1.8 decays, b = 2.1 amplitude 0.382 period 6.32, b = 3: 1.691, 7.16.
 * @param {number} a (> 0) @param {number} b (> 0) @param {{ dt?: number, T?: number, from?: number }} [o]
 */
export function brusselator(a, b, { dt = 0.002, T = 300, from = 200 } = {}) {
  positive('a', a); positive('b', b);
  const key = `${a}|${b}|${dt}|${T}|${from}`;
  const hit = brusCache.get(key);
  if (hit) return hit;
  const J = [[b - 1, a * a], [-b, -a * a]];
  const law = (_t, [x, y]) => [a - (b + 1) * x + x * x * y, b * x - x * x * y];
  const x0 = [a + 0.1, b / a];
  const late = track(law, x0, { dt, T, from, level: a });
  const early = track(law, x0, { dt, T: from, from: 2 * from - T, level: a });
  const amplitude = (late.max[0] - late.min[0]) / 2;
  const before = (early.max[0] - early.min[0]) / 2;
  const out = Object.freeze({
    bc: 1 + a * a, J, eig: eig2(J), type: classify2(J),
    amplitude, trend: before > 0 ? amplitude / before : 0, period: meanGap(late.times),
  });
  brusCache.set(key, out);
  return out;
}

/**
 * May and Leonard's x_i' = x_i (1 - x_i - alpha x_{i+1} - beta x_{i+2}) at its interior point c = 1/(1 + alpha + beta). The
 * Jacobian there is -c times the circulant with first row (1, alpha, beta); its eigenvalues are -c (1 + alpha w + beta w^2)
 * for the cube roots of unity w: -1 along (1,1,1) and a complex pair across it.
 * alpha = 0.8, beta = 1.3: c = 0.3226, eigenvalues -1 and 0.0161 ± 0.1397i (an unstable spiral: the cycle that never settles).
 * @param {number} alpha @param {number} beta
 * @returns {{ interior: number, values: { re: number, im: number }[] }}
 */
export function mayLeonardEig(alpha, beta) {
  finite('alpha', alpha); finite('beta', beta);
  const c = 1 / (1 + alpha + beta);
  const values = [0, 1, 2].map((k) => {
    const th = (2 * Math.PI * k) / 3;
    const re = -c * (1 + alpha * Math.cos(th) + beta * Math.cos(2 * th));
    const im = -c * (alpha * Math.sin(th) + beta * Math.sin(2 * th));
    return { re, im: Math.abs(im) < 1e-15 ? 0 : im };
  });
  // the pair is listed with the positive imaginary part first
  if (values[1].im < 0) [values[1], values[2]] = [values[2], values[1]];
  return { interior: c, values };
}

/**
 * Locked phase difference of phi' = dw - 2K sin(phi) (two oscillators with frequency gap dw, coupling K): the stable root
 * asin(dw / 2K) when |dw| <= 2K, else null. dw = 1, K = 1: pi/6.
 * @param {number} dw @param {number} K (> 0) @returns {number | null}
 */
export function lockPhase(dw, K) {
  finite('dw', dw); positive('K', K);
  return Math.abs(dw) <= 2 * K ? Math.asin(dw / (2 * K)) : null;
}

/**
 * Time for phi to slip by 2 pi when |dw| > 2K: the integral of dphi / (dw - 2K sin phi) over a turn, 2 pi / sqrt(dw^2 - 4K^2);
 * null when locked. dw = 3, K = 1: 2.8099.
 * @param {number} dw @param {number} K (> 0) @returns {number | null}
 */
export function driftPeriod(dw, K) {
  finite('dw', dw); positive('K', K);
  return Math.abs(dw) > 2 * K ? (2 * Math.PI) / Math.sqrt(dw * dw - 4 * K * K) : null;
}

/**
 * Kuramoto's order parameter r = |(1/N) sum e^(i theta_j)|: 1 for one phase, 0 for phases spread evenly.
 * @param {number[]} phases @returns {number}
 */
export function orderParameter(phases) {
  if (!Array.isArray(phases) || phases.length === 0) throw new RangeError('orderParameter: needs at least one phase');
  let c = 0, s = 0;
  for (const p of phases) { finite('phase', p); c += Math.cos(p); s += Math.sin(p); }
  return Math.hypot(c, s) / phases.length;
}
