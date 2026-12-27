/**
 * Station rf13 of the CMRB foundations (book cmrbf), "Competition: shunting, normalisation and winner-take-all": the
 * computations its films need beyond js/core/cmrbf/competition.js and the cmrb cores shunting.js and signal.js. Pure: no DOM,
 * no clock, no Math.random (seeded generators only).
 *
 *   rng(seed)                      a seeded generator in [0, 1)
 *   recField(f, { A, B })          the recurrent shunting field x_i' = -A x_i + (B - x_i) f(x_i) - x_i Σ_{k≠i} f(x_k)
 *   feedField(I, { A, B })         the feedforward field x_i' = -A x_i + (B - x_i) I_i - x_i Σ_{k≠i} I_k
 *   feedAt(I, { A, B }, t)         the feedforward time course from rest, read from the closed form x_i (1 - e^{-(A + I) t})
 *   bandTime(I, { A, B }, o)       the time an RK4 run from rest first comes within 1 percent of equilibrium (cell of the largest
 *                                  input), beside the prediction ln 100 / (A + I)
 *   equalStability(m, K, p)        the largest eigenvalue of the field's Jacobian at m equal stored cells (sigmoid K): its sign
 *                                  predicts whether equal storage survives unequal pushes
 *   pushedReturn(m, K, p, seed)    measured: the stored level pushed unequally by up to 5 percent and run; the largest distance
 *                                  from the equal level at the end
 *   survivors(x0, K, p)            the number of cells above 1e-3 after a run with the sigmoid of half-saturation K
 *   gOf(K, w)                      the sigmoid's signal per unit activity, g(w) = w/(K^2 + w^2)
 *   loserTail(x0, f, p)            the winner-take-all run's smallest final loser and the losers' late decay rate A + f(x_winner)
 *   machEdge(o)                    a step edge 1 -> 3 through a shunting network with unit-area Gaussian kernels [ours]: far dim
 *                                  side, the dip, the peak, far bright side
 */
import { stepRK4 } from './ode.js';
import { jacobian, symEigen } from './linalg.js';
import { recurrent, sigmoid, survivorLevel } from '../cmrb/signal.js';
import { equilibrium, kernelNetwork, stepInput } from '../cmrb/shunting.js';

function positive(name, v) { if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`); }

/** A seeded generator in [0, 1). */
export function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

/** The recurrent shunting field with signal f. */
export function recField(f, { A, B }) {
  positive('A', A); positive('B', B);
  return (x) => { const fx = x.map(f); const s = fx.reduce((a, b) => a + b, 0); return x.map((v, i) => -A * v + (B - v) * fx[i] - v * (s - fx[i])); };
}

/** The feedforward shunting field with inputs I. */
export function feedField(I, { A, B }) {
  positive('A', A); positive('B', B);
  const tot = I.reduce((a, b) => a + b, 0);
  return (x) => x.map((v, i) => -A * v + (B - v) * I[i] - v * (tot - I[i]));
}

/** The feedforward network from rest at time t: each cell approaches its equilibrium at the rate A + I. */
export function feedAt(I, p, t) {
  const eq = equilibrium(I, p); const u = 1 - Math.exp(-eq.rate * Math.max(0, t));
  return { x: eq.x.map((v) => v * u), total: eq.total * u, rate: eq.rate };
}

/**
 * The time to come within 1 percent of equilibrium, measured on an RK4 run from rest (step dt) and predicted as ln 100/(A + I).
 * (1, 2, 1) with A = B = 1: measured 0.922 (first step past the band), predicted 0.921.
 */
export function bandTime(I, p, { dt = 0.001 } = {}) {
  const eq = equilibrium(I, p); const k = I.indexOf(Math.max(...I)); const F = feedField(I, p);
  let x = I.map(() => 0); let t = 0;
  while (Math.abs(x[k] - eq.x[k]) > 0.01 * eq.x[k] && t < 1e4) { x = stepRK4((_, y) => F(y), t, x, dt); t += dt; }
  return { measured: t, predicted: Math.log(100) / eq.rate };
}

/** The largest eigenvalue of the (symmetrised) Jacobian at m equal stored cells; null when nothing can be stored. */
export function equalStability(m, K, p) {
  const lv = survivorLevel(m, { ...p, K }); if (!lv) return null;
  const J = jacobian(recField(sigmoid(K), p), Array(m).fill(lv.stored));
  const S = J.map((r, i) => r.map((v, j) => (v + J[j][i]) / 2));
  return { level: lv.stored, threshold: lv.threshold, top: symEigen(S).values[0] };
}

/** Equal storage pushed unequally (each cell by a seeded factor in [0.95, 1.05]) and run to T: the largest end distance. */
export function pushedReturn(m, K, p, seed = 1313) {
  const lv = survivorLevel(m, { ...p, K }); if (!lv) return null;
  const r = rng(seed + 31 * m + Math.round(100 * K));
  const push = Array.from({ length: m }, () => lv.stored * (1 + 0.1 * (r() - 0.5)));
  const end = recurrent(push, sigmoid(K), { A: p.A, B: p.B, dt: p.dt ?? 0.05, T: p.T ?? 400 }).x;
  return { dev: Math.max(...end.map((v) => Math.abs(v - lv.stored))), end };
}

/** Cells left above 1e-3 after the sigmoid run. */
export function survivors(x0, K, p) {
  const run = recurrent(x0, sigmoid(K), p);
  return { count: run.x.filter((v) => v > 1e-3).length, x: run.x, run };
}

/** The sigmoid's signal per unit activity. */
export function gOf(K, w) { positive('K', K); return w / (K * K + w * w); }

/** The winner's run: smallest final loser and the losers' late decay rate. */
export function loserTail(x0, f, p) {
  const run = recurrent(x0, f, p); const top = Math.max(...run.x);
  const losers = run.x.filter((v) => v !== top);
  // recurrent() rounds |v| < 1e-300 to 0; at T = 400 the losers are about 1e-150, kept
  return { smallest: Math.min(...losers.filter((v) => v > 0)), largest: Math.max(...losers), winner: top, rate: p.A + f(top), run };
}

/** A step edge from 1 to 3 on 40 cells through unit-area Gaussian kernels (centre width 0.5, surround 3) [ours]. */
export function machEdge({ n = 40, at = 20, lo = 1, hi = 3, cs = 0.5, ss = 3, A = 1, B = 1, D = 1 } = {}) {
  const amp = (s) => 1 / (s * Math.sqrt(2 * Math.PI));
  const x = kernelNetwork(stepInput(n, at, lo, hi), { amp: amp(cs), sigma: cs }, { amp: amp(ss), sigma: ss }, { A, B, D });
  return { x, farDim: x[2], dip: Math.min(...x.slice(0, at)), peak: Math.max(...x.slice(at)), farBright: x[n - 3] };
}
