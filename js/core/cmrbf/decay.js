/**
 * First-order laws: approach and decay (CMRB foundations, station rf04 `decay`; also rf18). Pure: no DOM, no random source,
 * no clock.
 *
 *   linear({ A, I, x0 }, t)               x = I/A + (x0 - I/A) e^(-At), the solution of dx/dt = -A x + I
 *   halfTime(A)                           ln 2 / A
 *   switched({ A, I, on, off, x0 }, t)    the linear law with input I during [on, off) and 0 otherwise
 *   measuredRate(f, x0, { h, dt })        a relaxation rate read off an RK4 trajectory: -ln((x2 - x1)/(x1 - x0))/h
 *   shunting({ A, B, I })                 dx/dt = -A x + (B - x) I: { x: B I/(A + I), rate } with the rate MEASURED (plan 7c)
 *   superposes(law, I1, I2)               does law(I1 + I2) equal law(I1) + law(I2)?
 *   fastSlow(Afast, Aslow, t)             gap left by a fast relaxation and progress of a slow one after t
 */
import { rk4 } from './ode.js';

/** @typedef {(t: number, x: number[]) => number[]} Law */

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/** @param {{ A: number, I: number, x0: number }} p @param {number} t @returns {number} */
export function linear({ A, I, x0 }, t) {
  positive('A', A);
  const eq = I / A;
  return eq + (x0 - eq) * Math.exp(-A * t);
}

/** Time to close half the gap to equilibrium. @param {number} A @returns {number} */
export function halfTime(A) {
  positive('A', A);
  return Math.LN2 / A;
}

/**
 * Linear law with a switched input, solved segment by segment from t = 0 (each segment is the closed form above).
 * @param {{ A: number, I: number, on: number, off: number, x0: number }} p input I during [on, off) @param {number} t (>= 0)
 * @returns {number}
 */
export function switched({ A, I, on, off, x0 }, t) {
  positive('A', A);
  if (!(off >= on && on >= 0)) throw new RangeError(`need 0 <= on <= off, got on ${on}, off ${off}`);
  const cuts = [0, Math.min(on, t), Math.min(off, t), t];
  let x = x0;
  for (let i = 0; i < 3; i++) {
    const span = cuts[i + 1] - cuts[i];
    if (span > 0) x = linear({ A, I: i === 1 ? I : 0, x0: x }, span);
  }
  return x;
}

/**
 * The rate of an exponential approach, measured: three samples x0, x1, x2 a time h apart on an RK4 trajectory; for
 * x = x* + c e^(-rt) the successive differences shrink by e^(-rh), so r = -ln((x2 - x1)/(x1 - x0))/h. Neither the
 * equilibrium nor any formula for r is used.
 * @param {Law} f @param {number[]} x0 start (first component is read)
 * @param {{ h?: number, dt?: number }} [o] spacing (default 0.01) and RK4 step (default h/20)
 * @returns {number}
 */
export function measuredRate(f, x0, { h = 0.01, dt = h / 20 } = {}) {
  const tr = rk4(f, x0, { dt, T: 2 * h });
  const n = tr.length - 1;
  const a = tr[0].x[0]; const b = tr[n / 2].x[0]; const c = tr[n].x[0];
  return -Math.log((c - b) / (b - a)) / h;
}

const shuntCache = new Map();

/**
 * Equilibrium and relaxation rate of the shunting cell dx/dt = -A x + (B - x) I. The rate is measured on the simulated
 * trajectory from rest (measuredRate), so a test comparing it with A + I can fail.
 * @param {{ A: number, B: number, I: number }} p @returns {{ x: number, rate: number }}
 */
export function shunting({ A, B, I }) {
  positive('A', A);
  positive('B', B);
  if (!(Number.isFinite(I) && I >= 0)) throw new RangeError(`input I must be >= 0, got ${I}`);
  const key = `${A}|${B}|${I}`;
  let r = shuntCache.get(key);
  if (!r) {
    r = Object.freeze({ x: (B * I) / (A + I), rate: measuredRate((t, x) => [-A * x[0] + (B - x[0]) * I], [0]) });
    shuntCache.set(key, r);
  }
  return r;
}

/**
 * Superposition test on a response law (input -> equilibrium or response).
 * @param {(I: number) => number} law @param {number} I1 @param {number} I2
 * @returns {{ sum: number, joint: number, superposes: boolean }}
 */
export function superposes(law, I1, I2) {
  const sum = law(I1) + law(I2);
  const joint = law(I1 + I2);
  return { sum, joint, superposes: Math.abs(sum - joint) <= 1e-12 * Math.max(1, Math.abs(joint)) };
}

/**
 * Two relaxations toward 1 from 0 at different rates: the fast one's remaining gap and the slow one's progress at t.
 * @param {number} Afast @param {number} Aslow @param {number} t @returns {{ fastGap: number, slowProgress: number }}
 */
export function fastSlow(Afast, Aslow, t) {
  positive('Afast', Afast);
  positive('Aslow', Aslow);
  return { fastGap: Math.exp(-Afast * t), slowProgress: -Math.expm1(-Aslow * t) };
}
