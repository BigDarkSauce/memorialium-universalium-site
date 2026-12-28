/**
 * Station rf23 (book cmrbf): every number its films show, computed from js/core/cmrbf/cortex.js, the station's own
 * js/core/cmrbf/rf23-film.js, eye.js (rf22's reduced eye) and the read-only cmrb cores attention.js, heading.js, boundary.js and
 * laminar.js, rounded half up for the screen. Nothing is typed by hand but the inputs: the cmrb map (M0 = 8 mm a degree,
 * E2 = 0.75°, crowding at 3 mm), our tuning exponents, our layer 4 cell (A = B = C = 1, E_t = 1, J_t = 0.8) and the external
 * anatomical figures, said on screen as such.
 */
import * as C from '../../../../core/cmrbf/cortex.js';
import * as F from '../../../../core/cmrbf/rf23-film.js';
import * as A from '../../../../core/cmrb/attention.js';
import * as H from '../../../../core/cmrb/heading.js';
import * as Bd from '../../../../core/cmrb/boundary.js';
import * as L from '../../../../core/cmrb/laminar.js';
import { retinalMmPerDeg } from '../../../../core/cmrbf/eye.js';
import { fmt } from './rf07-values.js';

export { C, F, A, H, Bd, L, fmt };
const f1 = (x) => fmt(x, 1); const f2 = (x) => fmt(x, 2); const f3 = (x) => fmt(x, 3); const f4 = (x) => fmt(x, 4);

// ---- the pathways and the crossing rule -----------------------------------------------------------------------------------------
export const ROUTES = F.routes();
export const CROSS = Object.freeze({
  n: String(ROUTES.length), // 8
  crossing: String(ROUTES.filter((r) => r.crosses).length), // 4
  opposite: String(ROUTES.filter((r) => r.hemisphere !== r.quadrant.split('-')[1] && r.bank !== r.quadrant.split('-')[0]).length), // 8
});
export const CUTS = Object.freeze(Object.fromEntries(['left nerve', 'chiasm', 'right tract'].map((w) => { const lost = F.cut(w); return [w, { lost, n: String(lost.length), sees: F.sees(lost) }]; })));

// ---- magnification, the integral, the log-polar map --------------------------------------------------------------------------
export const ECC = Object.freeze([0, 1, 5, 10, 40]);
export const MAG = Object.freeze({
  M: ECC.map((e) => f3(A.magnification(e))), // 8.000 3.429 1.043 0.558 0.147
  ratio40: f1(A.magnification(0) / A.magnification(40)), // 54.3
  retina: f3(retinalMmPerDeg()), retinaFine: f4(retinalMmPerDeg()), // 0.297, 0.2967 (rf22's human reduced eye)
  fovea: f2(F.foveaRatio()), // 26.96, our map's M₀ over the human retina's mm a degree
  human: f1(1 / 0.054), macaque: f1(8.72 / 0.72), // 18.5 (Duncan and Boynton 2003, human fMRI: 1/M = 0.065E + 0.054), 12.1 (Polimeni et al. 2006, macaque: k/a)
  crowdLog: [0, 10].map((e) => f3(A.criticalSpacingLogPolar(e))), // 0.487 6.974: the same 3 mm by the integral, outward from E
  pelliScale: f1(F.mapScaleFor(6, 0.5)), ourScale: f1(8 * 0.75), // 14.8 against our 6.0: Pelli's 6 mm is Bouma's half on a map that size
  crowd: [0, 5, 10].map((e) => f3(A.criticalSpacing(e))), // 0.375 2.875 5.375
  bouma: [5, 10, 40].map((e) => f3(A.criticalSpacing(e) / e)), // 0.575 0.538 0.509
  boumaLimit: f1(3 / (8 * 0.75)), // 0.5
});
export const DIST_E = Object.freeze([1, 5, 10, 40]);
export const DIST = Object.freeze({
  u: DIST_E.map((e) => f2(C.corticalDistance(e))), // 5.08 12.22 15.98 23.97
  k: f1(8 * 0.75), // 6.0 (M0 E2)
  trap: f2(C.trapezoid((e) => A.magnification(e), 0, 10, 10000)), // 15.98
  trapFine: fmt(C.trapezoid((e) => A.magnification(e), 0, 10, 10000), 6), // 15.975528
  closedFine: fmt(C.corticalDistance(10), 6), // 15.975527
  steps: [5, 10, 20].map((e) => f3(F.doubling(e))), // 3.754 3.946 4.049
  limit: f2(F.DOUBLING_LIMIT), limit3: f3(F.DOUBLING_LIMIT), // 4.16 4.159
  linear40: fmt(8 * 40, 0), // 320 mm for a map at the foveal 8 mm a degree
  share10: f1(100 * F.radialShare(10)), share1: f1(100 * F.radialShare(1)), // 66.6 21.2
});
const LP = [[2, 0], [4, 0], [0, 2]].map(([x, y]) => H.logPolar(x, y));
export const LOGP = Object.freeze({
  pts: LP.map((p) => `(${f3(p.rho)}, ${f3(p.theta)})`), rho: LP.map((p) => f3(p.rho)), theta: LP.map((p) => f3(p.theta)), // 0.693 1.386 0.693; 0 0 1.571
  ln2: f3(Math.LN2), half: f3(Math.PI / 2),
  flow: [[1, 0], [0, 2], [-3, 1]].map((z) => H.toCortex(z, [0.5 * z[0], 0.5 * z[1]])).map((w) => `(${f3(w[0])}, ${f3(w[1])})`), // (0.500, 0.000) x3
  near: [0.1, 0.01].map((r) => f3(Math.log(r))), // −2.303 −4.605
});

// ---- orientation, polarity, hypercolumns ------------------------------------------------------------------------------------------
export const KS = Object.freeze([2, 4, 8, 16]);
export const TUNE = Object.freeze({
  h: KS.map((k) => f1(C.tuningHalfWidth(k))), // 45.0 32.8 23.5 16.7
  cells: KS.map((k) => String(F.coverCells(k).cells)), // 2 3 4 6
  exact: KS.map((k) => f2(F.coverCells(k).exact)), // 2.00 2.75 3.83 5.38
  at40: f3(Math.cos((40 * Math.PI) / 180) ** 8), // our k = 8 at 40°: 0.118
});
export const GAMMA = 0.1;
export const POL = Object.freeze({
  on: f2(Bd.simple(1, GAMMA)), off: f2(Bd.simple(-1, GAMMA)), // 0.90 0.00
  cPos: f2(Bd.complex(1, GAMMA)), cNeg: f2(Bd.complex(-1, GAMMA)), cWeak: f2(Bd.complex(0.05, GAMMA)), // 0.90 0.90 0.00
});
export const HYPER = Object.freeze({ E: [0, 10, 40], deg: [0, 10, 40].map((e) => f3(F.hypercolumnDeg(e))), out: [0, 10, 40].map((e) => f3(F.spanOutward(e, 1))) }); // local 0.125 1.792 6.792; by the integral outward 0.136 1.950 7.385

// ---- dive 1: the layer 4 cell (our parameters) ----------------------------------------------------------------------------------
export const CELL = F.CELL;
const P = { A: 1, B: 1, C: 1 };
export const PRIME = Object.freeze({
  J: [0.8, 0.9, 1], x: [0.8, 0.9, 1].map((Jt) => f3(L.onCenter({ ...P, Eb: 0, Et: 1, Jt }))), // 0.071 0.034 0.000
  driven: f3(L.onCenter({ ...P, Eb: 1, Et: 0, Jt: 0 })), // 0.500
});
export const EB = Object.freeze([0.05, 0.25, 1, 4]);
const AT = EB.map((Eb) => L.attend({ ...P, Eb, Et: 1, Jt: 0.8 }));
export const ATTEND = Object.freeze({
  x0: AT.map((a) => f3(a.x0)), x1: AT.map((a) => f3(a.x1)), // 0.048 0.200 0.500 0.800 ; 0.088 0.148 0.316 0.618
  pct: AT.map((a) => fmt(100 * a.change, 0)), // 84 −26 −37 −23
});
const XO = L.attentionCrossover({ ...P, Et: 1, Jt: 0.8 });
export const CROSSOVER = Object.freeze({ bias: f1(XO.bias), x0: f3(XO.x0), Eb: f3(XO.Eb), both: f4(L.onCenter({ ...P, Eb: XO.Eb, Et: 1, Jt: 0.8 })), EbV: XO.Eb }); // 0.2 0.111 0.125 0.1111
export const RIVAL = Object.freeze({
  hall: f3(F.excite(0)), weak: f3(F.excite(0.05)), strong: f3(F.excite(4)), // 0.500 0.512 0.833
  sub: f3(F.subtract(0.05, 0.05)), // 0.000
});

// ---- dive 2: growing fields, motion, gain fields -------------------------------------------------------------------------------
export const POOL = Object.freeze({
  w: [1, 2, 3, 4].map((n) => f3(Array.from({ length: n - 1 }).reduce((w) => H.pooledWidth(w, 1), 1))), // 1.000 1.414 1.732 2.000: each stage pools with width 1
  conv: f4(F.convolvedWidth(1, 2)), // 2.2361
  dbl: [1, 2, 3].map((n) => fmt(2 ** n, 0)), // 2 4 8
  q20: fmt(F.stagesFor(20).quadrature, 0), d20: f2(F.stagesFor(20).doubling), d20w: String(F.stagesFor(20).doublingWhole), // 400 4.32 5
  // receptive-field diameter over eccentricity measured in V1, V2, V4 (external: 0.21, 0.46, 0.84) at 10°
  ext: [0.21, 0.46, 0.84], at10: [0.21, 0.46, 0.84].map((s) => f1(10 * s)), grow: [0.46 / 0.21, 0.84 / 0.46].map(f2), // 2.1 4.6 8.4; 2.19 1.83
});
export const MOTION = Object.freeze({ mt: fmt(H.MT_SIGMA, 0), spread: f1(47.7), mst: f1(H.pooledWidth(H.MT_SIGMA, 47.7)) }); // 38 47.7 61.0
const g1 = (retinal, eye) => Math.exp(-((retinal ** 2) + (eye ** 2)) / (2 * 3 * 3));
export const GAIN = Object.freeze({
  unit: [0, 3, 6].map((e) => f3(g1(0, e))), // 1.000 0.607 0.135
  head: [[8, -3], [0, 0], [-10, 6]].map(([r, e]) => f2(A.gainField(r, e).head)), // 5.00 0.00 −4.00
});
