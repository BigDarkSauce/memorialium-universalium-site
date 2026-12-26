/**
 * Conscious Mind, Resonant Brain (book `cmrb`), station c22 "A universal developmental code" (Chapter 17): the few computations
 * its films need that js/core/cmrb does not already hold. Everything here is a toy of ours, labelled so on screen.
 *
 *   shuttle({ way, trials, eta })      the shuttle box of ch17.E [ours]: each half of a box keeps a fear trace (learned while
 *                                      it is shocked) and a relief trace (learned while it is the place escaped to); the net
 *                                      motivation of a half is their opponent difference F - R. In a one-way box one half is
 *                                      always shocked and the other always safe, so the nets part (+, -); in a two-way box each
 *                                      half is both, its fear and relief grow together and the net shrinks toward 0: the
 *                                      animal has no reason left to cross (opponent cancellation, learned helplessness).
 *   shuttleClosed(way, n, eta, side)   the closed form of the same traces: F = 1 - (1 - eta)^(shocks there), likewise R.
 *   settleTime(deriv, x0, goal, dt)    the time an RK4 run of a one-variable law takes to cover 90% of its way to `goal`.
 *   cascade({ ... })                   one balance, three memories (ch17.M.1): a shunting STM cell, an MTM habituative gate and
 *                                      an LTM instar trace, each integrated by RK4 to 90% of its change, beside ln 10 / rate.
 *   primedChoice(x0, prime, o)         competitive choice as "collapse" (ch17.N.3) [ours]: a recurrent shunting network with a
 *                                      faster-than-linear signal f(w) = w^2 stores only its largest cell; a small prime added to
 *                                      another cell first decides which one that is.
 *
 * Pure: no DOM, no clock, no Math.random.
 */
import { rk4 } from './signal.js';
import { recurrent, SIGNALS } from './signal.js';

function positive(name, v) {
  if (!Number.isFinite(v) || v <= 0) throw new RangeError(`${name} must be a positive number (got ${v})`);
}

// --- the shuttle box (ch17.E) ---------------------------------------------------------------------------------------------

/**
 * Trial k (1-based) shocks half `s` and the animal escapes to the other half. One-way: s = 0 always. Two-way: s alternates
 * 0, 1, 0, ... Each half's fear trace learns F += eta (1 - F) on a trial that shocks it; its relief trace R += eta (1 - R) on a
 * trial that ends in it. Traces never decay between trials in this toy.
 * @param {{ way: 'one' | 'two', trials: number, eta?: number }} o
 * @returns {{ F: number[][], R: number[][], net: number[][] }} index [trial][half], trial 0 = before any trial
 */
export function shuttle({ way, trials, eta = 0.3 }) {
  if (way !== 'one' && way !== 'two') throw new RangeError(`way must be 'one' or 'two' (got ${way})`);
  if (!Number.isInteger(trials) || trials < 0) throw new RangeError(`trials must be a whole number (got ${trials})`);
  if (!(eta > 0 && eta <= 1)) throw new RangeError(`eta must lie in (0, 1] (got ${eta})`);
  let F = [0, 0]; let R = [0, 0];
  const out = { F: [F.slice()], R: [R.slice()], net: [[0, 0]] };
  for (let k = 1; k <= trials; k += 1) {
    const s = way === 'one' ? 0 : (k - 1) % 2; const o = 1 - s;
    F = F.map((v, h) => (h === s ? v + eta * (1 - v) : v));
    R = R.map((v, h) => (h === o ? v + eta * (1 - v) : v));
    out.F.push(F.slice()); out.R.push(R.slice()); out.net.push([F[0] - R[0], F[1] - R[1]]);
  }
  return Object.freeze(out);
}

/**
 * Closed form of shuttle: after n trials, half h has been shocked a times and escaped to b times; F = 1 - (1 - eta)^a,
 * R = 1 - (1 - eta)^b.
 * @param {'one' | 'two'} way @param {number} n @param {number} eta @param {0 | 1} h
 * @returns {{ F: number, R: number, net: number }}
 */
export function shuttleClosed(way, n, eta, h) {
  const shocks = way === 'one' ? (h === 0 ? n : 0) : (h === 0 ? Math.ceil(n / 2) : Math.floor(n / 2));
  const escapes = n - shocks;
  const F = 1 - (1 - eta) ** shocks; const R = 1 - (1 - eta) ** escapes;
  return { F, R, net: F - R };
}

// --- one balance, three memories (ch17.M.1) -----------------------------------------------------------------------------

/**
 * Time for an RK4 run of dx/dt = deriv(x) from x0 to cover 90% of the way to goal (linear interpolation inside the step).
 * @param {(x: number) => number} deriv @param {number} x0 @param {number} goal @param {number} dt
 * @returns {number}
 */
export function settleTime(deriv, x0, goal, dt) {
  positive('dt', dt);
  const target = x0 + 0.9 * (goal - x0); const up = goal > x0;
  let x = x0; let t = 0;
  for (let k = 0; k < 1e7; k += 1) {
    const s = rk4((y, out) => { out[0] = deriv(y[0]); }, [x], dt, 1)[0];
    if (up ? s >= target : s <= target) return t + dt * ((target - x) / (s - x));
    x = s; t += dt;
  }
  throw new RangeError('the law never settles');
}

/**
 * Three memories of one cell, each from its own law [ours: rates chosen to sit decades apart]:
 *   STM  dx/dt = -A x + (B - x) I        (shunting cell, rate A + I)
 *   MTM  dy/dt = Ag (1 - y) - S y        (habituative gate, from y = 1, rate Ag + S)
 *   LTM  dz/dt = eps f (1 - z)           (instar trace, rate eps f)
 * @param {{ A?: number, B?: number, I?: number, Ag?: number, S?: number, eps?: number, f?: number, dt?: number }} [o]
 * @returns {{ stm: { t: number, rate: number }, mtm: { t: number, rate: number }, ltm: { t: number, rate: number } }}
 */
export function cascade({ A = 1, B = 1, I = 9, Ag = 0.1, S = 0.4, eps = 0.02, f = 1, dt } = {}) {
  [['A', A], ['B', B], ['I', I], ['Ag', Ag], ['S', S], ['eps', eps], ['f', f]].forEach(([k, v]) => positive(k, v));
  const stmRate = A + I; const mtmRate = Ag + S; const ltmRate = eps * f;
  const step = (rate) => dt ?? Math.min(0.01, 0.01 / rate);
  return Object.freeze({
    stm: { rate: stmRate, t: settleTime((x) => -A * x + (B - x) * I, 0, (B * I) / (A + I), step(stmRate)) },
    mtm: { rate: mtmRate, t: settleTime((y) => Ag * (1 - y) - S * y, 1, Ag / (Ag + S), step(mtmRate) * 10) },
    ltm: { rate: ltmRate, t: settleTime((z) => eps * f * (1 - z), 0, 1, step(ltmRate) * 100) },
  });
}

// --- choice as collapse, tipped by a prime (ch17.N.3) ---------------------------------------------------------------------

/**
 * A recurrent shunting on-centre off-surround network with f(w) = w^2 (dx_i/dt = -A x_i + (B - x_i) f(x_i) - x_i Σ_{k≠i} f(x_k))
 * from x0 plus a prime added to one cell; the winner is the one cell left above 1% of the total.
 * @param {number[]} x0 @param {{ cell: number, size: number } | null} prime
 * @param {{ A?: number, B?: number, dt?: number, T?: number }} [o]
 * @returns {{ x: number[], winner: number, survivors: number, start: number[] }}
 */
export function primedChoice(x0, prime, { A = 0.1, B = 1, dt = 0.02, T = 120 } = {}) {
  const start = x0.map((v, i) => (prime && i === prime.cell ? v + prime.size : v));
  const run = recurrent(start, SIGNALS.faster, { A, B, dt, T, sampleDt: T });
  const total = run.total;
  const alive = run.x.map((v) => v > 0.01 * total);
  return Object.freeze({ x: run.x, winner: alive.filter(Boolean).length === 1 ? alive.indexOf(true) : -1, survivors: alive.filter(Boolean).length, start });
}
