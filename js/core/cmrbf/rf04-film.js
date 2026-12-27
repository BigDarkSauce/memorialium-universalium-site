/**
 * Station rf04 (CMRB foundations, `decay`): the few computations its films need that decay.js, gate.js, shunting.js,
 * learn.js and timing.js do not already give. Each is a second route to a value the films show (a closed form against an
 * RK4 run, a scan against a formula), so the station's proofs compare two routes. Pure: no DOM, no random source, no clock.
 * Tested by tests/cinema-rf04.test.mjs.
 *
 *   growth(a, x0, t)                  dx/dt = a x from x0 (a may be positive: self-excitation): x0 e^(a t)
 *   pulsePeaks({ A, width, period }, n)  peaks of a leaky cell given unit pulses: the "add, then leak" map iterated
 *   pulseLimit({ A, width, period })  the map's fixed point (1 − e^(−A w)) / (1 − e^(−A w) e^(−A (P − w)))
 *   rateFromTwo(x1, x2, t1, t2)       a decay rate read off two samples of a falling trace: ln(x1/x2)/(t2 − t1)
 *   fastSlow2({ Af, As }, t)          x′ = −Af (x − y), y′ = −As y from (0, 1): the exact pair { x, y }
 *   gsdBand({ m, half })              z′ = m (h − z) with h alternating 1 (for `half`) and 0 (for `half`): settled { lo, hi }
 *   diffExpPeak(r1, r2)               where e^(−r1 t) − e^(−r2 t) peaks: ln(r2/r1)/(r2 − r1)
 *   peakScan(f, t0, t1, dt)           the time of the largest value of f on a grid (an independent route to a peak)
 *   onePool({ A, B }, y0, t)          recovery of a single store after the signal stops: B − (B − y0) e^(−A t)
 *   twoPool(p, use, t, dt)            our two-pool store [ours]: ready y fed by a reserve r; returns { y, r } at t after `use` s
 *   halfRecovery(curve, y0, yInf)     the first time a recovery curve closes half its gap (bisection on a monotone curve)
 *   noFactor({ A, B, S }, y0, t)      production without the (B − y) factor: y′ = A B − S y (grows as A B t when S = 0)
 */
import { rk4 } from './ode.js';

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/** @param {number} a @param {number} x0 @param {number} t @returns {number} */
export const growth = (a, x0, t) => x0 * Math.exp(a * t);

/**
 * Peaks of x after each of n unit pulses (height 1, width w, every P), from rest: during a pulse the gap to 1/A shrinks by
 * e^(−A w); between pulses x shrinks by e^(−A (P − w)). @param {{ A: number, width: number, period: number }} p @param {number} n
 * @returns {number[]}
 */
export function pulsePeaks({ A, width, period }, n) {
  positive('A', A); positive('width', width);
  if (!(period > width)) throw new RangeError(`the period must exceed the width, got ${period} and ${width}`);
  const out = []; let x = 0;
  for (let k = 0; k < n; k += 1) {
    x = 1 / A + (x - 1 / A) * Math.exp(-A * width);
    out.push(x);
    x *= Math.exp(-A * (period - width));
  }
  return out;
}
/** The fixed point of the pulse map (for A = 1: (1 − e^(−w)) / (1 − e^(−w) e^(−(P − w)))). */
export function pulseLimit({ A, width, period }) {
  positive('A', A);
  const a = Math.exp(-A * width); const b = Math.exp(-A * (period - width));
  return ((1 - a) / A) / (1 - a * b);
}

/** @param {number} x1 @param {number} x2 @param {number} t1 @param {number} t2 @returns {number} */
export function rateFromTwo(x1, x2, t1, t2) {
  if (!(x1 > 0 && x2 > 0 && t2 > t1)) throw new RangeError('need two positive samples at increasing times');
  return Math.log(x1 / x2) / (t2 - t1);
}

/** @param {{ Af: number, As: number }} p @param {number} t @returns {{ x: number, y: number }} */
export function fastSlow2({ Af, As }, t) {
  positive('Af', Af); positive('As', As);
  if (Af === As) throw new RangeError('the rates must differ');
  const y = Math.exp(-As * t);
  return { x: (Af / (Af - As)) * (y - Math.exp(-Af * t)), y };
}

/**
 * The settled band of z′ = m (h − z) when h is 1 for `half` time units, then 0 for `half`, forever: the periodic orbit's
 * low (at the end of a 0 stretch) and high (at the end of a 1 stretch). @param {{ m: number, half: number }} p
 * @returns {{ lo: number, hi: number }}
 */
export function gsdBand({ m, half }) {
  positive('m', m); positive('half', half);
  const q = Math.exp(-m * half); // hi = 1 + (lo − 1) q, lo = hi q
  const hi = (1 - q) / (1 - q * q);
  return { lo: hi * q, hi };
}

/** @param {number} r1 @param {number} r2 @returns {number} */
export function diffExpPeak(r1, r2) {
  positive('r1', r1); positive('r2', r2);
  if (r1 === r2) throw new RangeError('the rates must differ (equal rates: the cascade t e^(−r t) peaks at 1/r)');
  return Math.log(r2 / r1) / (r2 - r1);
}

/** The grid time of f's largest value on [t0, t1]. @param {(t: number) => number} f @returns {number} */
export function peakScan(f, t0, t1, dt) {
  positive('dt', dt);
  let best = t0; let v = f(t0);
  for (let t = t0 + dt; t <= t1 + 1e-12; t += dt) { const w = f(t); if (w > v) { v = w; best = t; } }
  return best;
}

/** @param {{ A: number, B: number }} p @param {number} y0 @param {number} t @returns {number} */
export function onePool({ A, B }, y0, t) {
  positive('A', A); positive('B', B);
  return B - (B - y0) * Math.exp(-A * t);
}

/**
 * Our two-pool store [ours]: a ready pool y (full at 1) refilled from a reserve r at rate a (r − y), the reserve refilled by
 * slow production b (1 − r), the signal S drawing on the ready pool: y′ = a (r − y) − S y, r′ = b (1 − r) − c a (r − y).
 * From full stores, the signal S runs for `use` time units, then stops; returns { y, r } at time t after it stops.
 * @param {{ a: number, b: number, c: number, S: number }} p @param {number} use @param {number} t @param {number} [dt]
 * @returns {{ y: number, r: number }}
 */
export function twoPool({ a, b, c, S }, use, t, dt = 0.005) {
  positive('a', a); positive('b', b); positive('c', c);
  const law = (sig) => (_, [y, r]) => [a * (r - y) - sig * y, b * (1 - r) - c * a * (r - y)];
  const steps = (T) => Math.max(1, Math.round(T / dt));
  let x = [1, 1];
  if (use > 0) { const n = steps(use); const tr = rk4(law(S), x, { dt: use / n, T: use }); x = tr.at(-1).x; }
  if (t > 0) { const n = steps(t); const tr = rk4(law(0), x, { dt: t / n, T: t }); x = tr.at(-1).x; }
  return { y: x[0], r: x[1] };
}

/**
 * The first time a rising recovery curve covers half the gap from y0 to yInf (bisection; the curve must be monotone).
 * @param {(t: number) => number} curve @param {number} y0 @param {number} yInf @param {number} [tMax] @returns {number}
 */
export function halfRecovery(curve, y0, yInf, tMax = 200) {
  const want = y0 + (yInf - y0) / 2; let lo = 0; let hi = tMax;
  if (curve(hi) < want) throw new RangeError('the curve does not close half its gap within tMax');
  for (let i = 0; i < 60; i += 1) { const m = (lo + hi) / 2; if (curve(m) < want) lo = m; else hi = m; }
  return hi;
}

/** @param {{ A: number, B: number, S: number }} p @param {number} y0 @param {number} t @returns {number} */
export function noFactor({ A, B, S }, y0, t) {
  positive('A', A); positive('B', B);
  if (S === 0) return y0 + A * B * t;
  const eq = (A * B) / S;
  return eq + (y0 - eq) * Math.exp(-S * t);
}
