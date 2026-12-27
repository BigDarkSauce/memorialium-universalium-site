/**
 * Station rf16 of the CMRB foundations (psychophysics): the few computations its films need beyond psychophysics.js,
 * prob.js and the reused cmrb shunting.js. Pure: no DOM, no clock; seeded draws come from rf14-film.js's rng (read only).
 *
 *   seededYes(N, seed, x, mu, sd)          share of N seeded trials in which x plus Gaussian noise (sd) tops the criterion mu
 *   stairRun(rule, observer, o)            a seeded k-down 1-up staircase: its levels trial by trial, the reversals, the mean
 *                                          level after a burn-in, and the mean of the last reversals
 *   lapseFit(xs, truth)                    least-squares fit of a lapse-free Φ((x − m)/s) to the true curve at xs (our fit)
 *   stepsByMultiplying(Ia, Ib, k, I0)      whole JND steps from Ia to Ib, counted by multiplying (I + I0) by (1 + k)
 *   logBySum(I0, I, n)                     ∫ dI/I from I0 to I by n trapezoids on a geometric grid of the integrand 1/I
 *   shuntRun(I, p, o)                      the shunting network integrated by RK4 from rest: feedforward (inhibition to 0) or,
 *                                          with p.C, hyperpolarising (inhibition down to −C); returns the final activities
 */
import { cdfNormal } from './prob.js';
import { rng, normal } from './rf14-film.js';

const pos = (name, v) => { if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`); };
const int = (name, v, lo = 1) => { if (!(Number.isInteger(v) && v >= lo)) throw new RangeError(`${name} must be an integer >= ${lo}, got ${v}`); };

/** Seeded yes/no trials: the response is x + sd·noise, "yes" when it exceeds mu. Its share tends to Φ((x − mu)/sd). */
export function seededYes(N, seed, x, mu, sd) {
  int('N', N); pos('sd', sd);
  const r = rng(seed); let yes = 0;
  for (let i = 0; i < N; i += 1) if (x + sd * normal(r) > mu) yes += 1;
  return yes / N;
}

/**
 * A seeded k-down 1-up staircase on levels lo + i·step (i = 0..n − 1), starting at `start`: one uniform draw a trial
 * against observer(level). Returns the levels visited (trial by trial), the trials at which the direction reverses, the
 * mean level over trials after `burn`, and the mean level at the last `last` reversals (an even number, as practice asks).
 * @param {{ down?: number, step: number, lo: number, hi: number, start?: number }} rule
 * @param {(x: number) => number} observer
 * @param {{ trials?: number, seed?: number, burn?: number, last?: number }} [o]
 */
export function stairRun(rule, observer, { trials = 2000, seed = 16, burn = 200, last = 8 } = {}) {
  const { down = 2, step, lo, hi, start = hi } = rule;
  int('down', down); pos('step', step); int('trials', trials);
  if (!(hi > lo)) throw new RangeError('need hi > lo');
  const n = Math.round((hi - lo) / step) + 1; const r = rng(seed);
  let i = Math.min(n - 1, Math.max(0, Math.round((start - lo) / step))); let run = 0; let dir = 0;
  const levels = []; const reversals = []; let sum = 0; let cnt = 0;
  for (let t = 0; t < trials; t += 1) {
    const x = lo + i * step; levels.push(x);
    if (t >= burn) { sum += x; cnt += 1; }
    let move = 0;
    if (r() < observer(x)) { run += 1; if (run === down) { move = -1; run = 0; } } else { move = 1; run = 0; }
    if (move !== 0) { if (dir !== 0 && move !== dir) reversals.push(t); dir = move; i = Math.min(n - 1, Math.max(0, i + move)); }
  }
  const lastRev = reversals.slice(-last).map((t) => levels[t]);
  return Object.freeze({ levels, reversals, mean: cnt ? sum / cnt : NaN, reversalMean: lastRev.length ? lastRev.reduce((a, b) => a + b, 0) / lastRev.length : NaN });
}

/**
 * Our fit: the lapse-free curve Φ((x − m)/s) closest in squared error to `truth` at the points xs (a coarse grid, then
 * shrinking pattern search). A curve with lapses that tops out below 1 pulls the fitted s up: the slope looks shallower.
 * @param {number[]} xs @param {(x: number) => number} truth @returns {{ mu: number, sd: number, err: number }}
 */
export function lapseFit(xs, truth) {
  if (!(Array.isArray(xs) && xs.length >= 3)) throw new RangeError('need at least three points');
  const ys = xs.map(truth);
  const err = (m, s) => xs.reduce((a, x, k) => a + (cdfNormal((x - m) / s) - ys[k]) ** 2, 0);
  let best = { m: xs[0], s: 1, e: Infinity };
  const x0 = Math.min(...xs); const x1 = Math.max(...xs);
  for (let a = 0; a <= 40; a += 1) for (let b = 1; b <= 40; b += 1) { const m = x0 + ((x1 - x0) * a) / 40; const s = (b * (x1 - x0)) / 80; const e = err(m, s); if (e < best.e) best = { m, s, e }; }
  let dm = (x1 - x0) / 40; let ds = (x1 - x0) / 80;
  while (dm > 1e-10 || ds > 1e-10) {
    let moved = false;
    for (const [a, b] of [[dm, 0], [-dm, 0], [0, ds], [0, -ds]]) { const m = best.m + a; const s = best.s + b; if (s <= 0) continue; const e = err(m, s); if (e < best.e - 1e-18) { best = { m, s, e }; moved = true; } }
    if (!moved) { dm /= 2; ds /= 2; }
  }
  return Object.freeze({ mu: best.m, sd: best.s, err: best.e });
}

/** Whole JND steps from Ia up to Ib: multiply (I + I0) by (1 + k) while it stays at or below Ib + I0, and count. */
export function stepsByMultiplying(Ia, Ib, k, I0 = 0) {
  pos('Ia + I0', Ia + I0); pos('k', k); if (!(Ib >= Ia)) throw new RangeError('need Ib >= Ia');
  let v = Ia + I0; let n = 0; const top = Ib + I0;
  while (v * (1 + k) <= top * (1 + 1e-12)) { v *= 1 + k; n += 1; }
  return n;
}

/** ∫ dI/I from I0 to I by n trapezoids on a geometric grid (no logarithm is called). */
export function logBySum(I0, I, n = 2000) {
  pos('I0', I0); pos('I', I); int('n', n);
  const q = (I / I0) ** (1 / n); let a = I0; let s = 0;
  for (let k = 0; k < n; k += 1) { const b = a * q; s += ((b - a) * (1 / a + 1 / b)) / 2; a = b; }
  return s;
}

/**
 * The shunting on-centre off-surround network, integrated by RK4 from rest x = 0 until t = T:
 *   dx_i/dt = −A x_i + (B − x_i) I_i − (x_i + C) Σ_{k≠i} I_k   (C = 0: feedforward, inhibition only toward 0).
 * @param {number[]} I @param {{ A: number, B: number, C?: number }} p @param {{ dt?: number, T?: number }} [o]
 */
export function shuntRun(I, { A, B, C = 0 }, { dt, T } = {}) {
  pos('A', A); if (!(Array.isArray(I) && I.length >= 1 && I.every((v) => v >= 0))) throw new RangeError('inputs must be >= 0');
  const total = I.reduce((a, b) => a + b, 0); const rate = A + total;
  const h = dt ?? Math.min(0.05, 0.2 / rate); const end = T ?? 30 / rate;
  const f = (x) => x.map((v, i) => -A * v + (B - v) * I[i] - (v + C) * (total - I[i]));
  let x = I.map(() => 0);
  for (let t = 0; t < end; t += h) {
    const k1 = f(x); const k2 = f(x.map((v, i) => v + (h / 2) * k1[i])); const k3 = f(x.map((v, i) => v + (h / 2) * k2[i])); const k4 = f(x.map((v, i) => v + h * k3[i]));
    x = x.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  return x;
}
