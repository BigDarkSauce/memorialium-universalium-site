/**
 * Station rf10 (book cmrbf): the numbers its two dives show, computed from js/core/cmrbf/bifurcation.js and ode.js, the seeded
 * generator of rf08-film.js and the cmrb cores signal.js and gwave.js, rounded half up for the screen. Parameters are the plan's
 * or ours, labelled "our example" on screen.
 */
import * as B from '../../../../core/cmrbf/bifurcation.js';
import { rk4 } from '../../../../core/cmrbf/ode.js';
import { rng } from '../../../../core/cmrbf/rf08-film.js';
import { survivorLevel, sigmoid } from '../../../../core/cmrb/signal.js';
import * as GW from '../../../../core/cmrb/gwave.js';
import { fmt, PASS, RS, RET, SWEEP, SWEEPV, HYS, settle } from './rf10-values.js';

export { fmt, PASS, RS, RET, SWEEP, SWEEPV, HYS, B, GW };

// ---- hourglass: the bottleneck, drawn as each run's progress ------------------------------------------------------------------
/** x(t) of x′ = r + x² from −10, by RK4 to its passage time (the dive draws the fraction of the way from −10 to 10). */
export const CRAWL = RS.map((r) => rk4((t, x) => [r + x[0] * x[0]], [-10], { dt: 0.01, T: Math.floor(B.passage(r) * 100) / 100 }).filter((_, k) => k % 10 === 0));
export const CRAWL_DT = 0.1;
export const PASSN = RS.map((r) => B.passage(r));

// ---- warning: critical slowing measured from a noisy run --------------------------------------------------------------------
/**
 * The flow x′ = r + x² kicked by small seeded noise (Euler-Maruyama, dt 0.01, strength s), started in its hollow: the variance
 * of the deviation and its lag-one autocorrelation at a sampling interval of 1 time unit.
 */
export function noisy(r, { s = 0.003, T = 4000, seed = 103 } = {}) {
  const g = rng(seed); const x0 = -Math.sqrt(-r); let x = x0; const dt = 0.01; const out = [];
  const gauss = () => Math.sqrt(-2 * Math.log(1 - g())) * Math.cos(2 * Math.PI * g());
  for (let k = 0; k < T / dt; k += 1) { x += (r + x * x) * dt + s * Math.sqrt(dt) * gauss(); if (k % 100 === 0) out.push(x - x0); }
  const m = out.reduce((a, v) => a + v, 0) / out.length; const d = out.map((v) => v - m);
  const varc = d.reduce((a, v) => a + v * v, 0) / d.length; const ac = d.slice(1).reduce((a, v, k) => a + v * d[k], 0) / d.slice(1).reduce((a, _, k) => a + d[k] * d[k], 0);
  return { variance: varc, ac, escaped: out.some((v) => Math.abs(v) > Math.sqrt(-r)), samples: out };
}
const NA = noisy(-1); const NB = noisy(-0.01);
export const NOISE = { varA: fmt(NA.variance * 1e6, 1), varB: fmt(NB.variance * 1e6, 1), acA: fmt(NA.ac, 2), acB: fmt(NB.ac, 2), escaped: NA.escaped || NB.escaped };
export const NOISE_RUNS = { a: NA.samples.slice(0, 300), b: NB.samples.slice(0, 300) };
/** The two nudged hollows: u = x + √(−r) from a nudge of 0.05 (r = −1) and 0.05 (r = −0.01, a quarter of the way to the crest). */
export const RETURN = [-1, -0.01].map((r) => rk4((t, x) => [r + x[0] * x[0]], [-Math.sqrt(-r) + 0.05], { dt: 0.01, T: 16 }).filter((_, k) => k % 10 === 0).map((q) => ({ t: q.t, u: q.x[0] + Math.sqrt(-r) })));

// ---- grid: a coarse and a fine sweep near the upper fold ---------------------------------------------------------------------
const FINE_IS = Array.from({ length: 41 }, (_, k) => Math.round((0.3 + 0.005 * k) * 1000) / 1000);
export const FINE = B.sweep(6, FINE_IS, { x0: settle(6, 0.3, 0) });
export const GRID = { coarse: SWEEPV.up, fine: fmt(FINE.jumps[0].I, 3), firstPast: fmt(FINE_IS.find((I) => I > B.hysteresis(6).up), 3), fold: HYS.up6 }; // 0.45 0.425 0.420 0.415

// ---- jars: the quenching threshold ----------------------------------------------------------------------------------------------
export const QA = Object.freeze({ A: 0.1, B: 1, K: 0.2 });
const LV = [1, 2, 3, 4].map((m) => survivorLevel(m, QA));
export const STORE = { stored: LV.map((s) => fmt(s.stored, 3)), thr: LV.map((s) => fmt(s.threshold, 4)) }; // 0.905 0.472 0.319 0.240; 0.0040 0.0040 0.0041 0.0041
export const kCrit = (m, A = QA.A, Bv = QA.B) => Bv / (2 * Math.sqrt(A * (A + m)));
export const KC = [1, 2, 3].map((m) => fmt(kCrit(m), 3)); // 1.508 1.091 0.898
export const MEET = fmt(QA.B / (2 * (QA.A + 1)), 3); // 0.455
/** The full Jacobian's eigenvalues at m equal survivors (the others silent) of n populations, by central differences. */
export function equalEig(m, K, n = m) {
  const s = survivorLevel(m, { ...QA, K }); const f = sigmoid(K); const x = Array.from({ length: n }, (_, i) => (i < m ? s.stored : 0));
  const F = (y) => { const fx = y.map(f); const S = fx.reduce((a, v) => a + v, 0); return y.map((v, i) => -QA.A * v + (QA.B - v) * fx[i] - v * (S - fx[i])); };
  const h = 1e-6; const J = x.map((_, j) => { const p = [...x]; const q = [...x]; p[j] += h; q[j] -= h; const a = F(p); const b = F(q); return a.map((v, i) => (v - b[i]) / (2 * h)); });
  // J is stored by columns; for m equal survivors it is a + b(11ᵀ − I) on the survivors: eigenvalues a + (m − 1)b and a − b
  const a = J[0][0]; const b = m > 1 ? J[1][0] : 0;
  return { stored: s.stored, threshold: s.threshold, along: a + (m - 1) * b, across: m > 1 ? a - b : null };
}
const E3 = equalEig(3, 0.5);
export const SEVEN_D = { stored: fmt(E3.stored, 4), thr: fmt(E3.threshold, 4), eig: fmt(E3.across, 2) }; // 0.2953 0.0273 0.42
/** A lone survivor's stored level and threshold as K rises (m = 1): they meet at K = 1.508. */
export const levelsAtK = (K, m = 1) => survivorLevel(m, { ...QA, K });

// ---- heaps: the G-wave's summit ------------------------------------------------------------------------------------------------
export const HEAP = { glide: fmt(GW.hPrimeMid(1.5, 1), 3), leap: fmt(GW.hPrimeMid(2.5, 1), 3), crit: fmt(GW.hPrimeMid(2, 1), 3) }; // 1.167 −0.900 0.000
const LP = GW.leap(2.5, 1);
export const LEAP = { ratio: fmt(LP.ratio, 2), from: fmt(LP.from, 2), to: fmt(LP.to, 2), height: fmt(LP.height, 3) }; // 1.00 0.15 2.35 1.052
