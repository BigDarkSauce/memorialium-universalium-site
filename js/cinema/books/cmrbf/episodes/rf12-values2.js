/**
 * Station rf12 (book cmrbf), dives rf12d1 and rf12d2: every number they show (modes and their decay; Turing's instability),
 * computed from js/core/cmrbf/diffusion.js, linalg.js and the cmrb core morph.js and rounded half up; kept apart so the main
 * film does not pay for these runs.
 */
import { modeRates, modeVector, decayRun } from '../../../../core/cmrbf/diffusion.js';
import { symEigen } from '../../../../core/cmrbf/linalg.js';
import { gmSteady, gmJacobian, gmDet, gmCriticalDy, gmBand, gmSimulate } from '../../../../core/cmrb/morph.js';
import { fmt } from './rf07-values.js';

export { fmt, modeVector, gmDet };

// ---- dive 1: modes -----------------------------------------------------------------------------------------------------------
export const N = 20;
export const RATES = modeRates(N, 1);
export const KS = Object.freeze([1, 2, 5, 19]);
export const MODES = Object.freeze({
  rate: KS.map((k) => fmt(RATES[k], 4)), tau: KS.map((k) => fmt(1 / RATES[k], 2)),
  kept: fmt(decayRun(N, 1, 1, 10).fraction, 4), exp: fmt(Math.exp(-10 * RATES[1]), 4), ratio: fmt(RATES[19] / RATES[1], 1),
  total: fmt(decayRun(N, 1, 1, 10).total, 0), zero: fmt(RATES[0], 0),
}); // 0.0246 0.0979 0.5858 3.9754; 40.61 10.22 1.71 0.25; 0.7817 0.7817; 161.4; 0; 0
/** The continuous rod's rates (kπ/L)² with L = n against the cells' (Jacobi) rates. */
export const ROD = Object.freeze({ cont: KS.map((k) => (k * Math.PI / N) ** 2), cells: KS.map((k) => RATES[k]) });
export const RODV = Object.freeze({ c1: fmt(ROD.cont[0], 6), d1: fmt(ROD.cells[0], 6), c2: fmt(ROD.cont[1], 4), d2: fmt(ROD.cells[1], 4), c5: fmt(ROD.cont[2], 3), d5: fmt(ROD.cells[2], 3), c19: fmt(ROD.cont[3], 3), d19: fmt(ROD.cells[3], 3), cap: fmt(4, 0) }); // 0.024674 0.024623 0.0987 0.0979 0.617 0.586 8.907 3.975
/** A ring of 20 cells: the decay rates by Jacobi rotations of its (cyclic) matrix, ascending. */
const RING = symEigen(Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => (i === j ? 2 : (Math.abs(i - j) === 1 || Math.abs(i - j) === N - 1) ? -1 : 0)))).values.slice().reverse();
export const RINGV = Object.freeze({ k1: fmt(RING[1], 4), k2: fmt(RING[3], 3), top: fmt(RING[N - 1], 0) }); // 0.0979 0.382 4
/** The step edge (1 on cells 0..9, 0 beyond): its mode coefficients. */
export const EDGE = Object.freeze(Array.from({ length: N }, (_, k) => { const v = modeVector(N, k); const u = v.map((_, i) => (i < 10 ? 1 : 0)); return u.reduce((a, x, i) => a + x * v[i], 0) / v.reduce((a, x) => a + x * x, 0); }));
/** A profile built from mode coefficients a (a[0] the mean), each decayed to time t, at continuous cell position s in [0, n). */
export const profileAt = (a, t, s) => a.reduce((acc, c, k) => acc + (c ? c * Math.exp(-RATES[k] * t) * Math.cos((k * Math.PI * (s + 0.5)) / N) : 0), 0);

// ---- dive 2: Turing -------------------------------------------------------------------------------------------------------------
export const GM = Object.freeze({ Ax: 1, Ay: 2, Dx: 1 });
const ST = gmSteady(GM); const JAC = gmJacobian(GM); const BAND = gmBand({ ...GM, Dy: 20 });
export const TUR = Object.freeze({
  x: fmt(ST.x, 0), y: fmt(ST.y, 0), J: JAC.J.map((r) => r.map((v) => fmt(v, 0))), tr: fmt(JAC.trace, 0), det: fmt(JAC.det, 0),
  rho: fmt(3 + 2 * Math.SQRT2, 4), crit: fmt(gmCriticalDy(GM), 2), crit4: fmt(gmCriticalDy(GM), 4),
  qLo: fmt(BAND.qLo, 4), qHi: fmt(BAND.qHi, 4), short: fmt(BAND.lambdaShort, 2), long: fmt(BAND.lambdaLong, 2),
  atMin: fmt(BAND.lambdaAtMin, 2), detMin: fmt(BAND.detMin, 2), fast: fmt(BAND.fastest.lambda, 2), fastQ: fmt(BAND.fastest.q, 4), rate: fmt(BAND.fastest.rate, 3),
  none1: gmBand({ ...GM, Dy: 1 }) === null, none11: gmBand({ ...GM, Dy: 11 }) === null,
}); // 2 2 [[1,−1],[4,−2]] −1 2; 5.8284 11.66 11.6569; 0.1298 0.7702 7.16 17.44; 9.37 −2.05; 10.83 0.3364 0.216
export const LENS = Object.freeze([30, 60, 120]);
export const SPACED = LENS.map((n) => gmSimulate({ n, ...GM, Dy: 20, T: 600, dt: 0.01 }));
export const PEAKS = Object.freeze(SPACED.map((s) => String(s.count))); // 3 5 12
export const OTHER = Object.freeze(LENS.map((n) => String(gmSimulate({ n, ...GM, Dy: 20, T: 600, dt: 0.01, seed: 99 }).count))); // 4 6 12
export const RATIO = Object.freeze(LENS.map((n) => fmt(n / BAND.fastest.lambda, 1))); // 2.8 5.5 11.1
