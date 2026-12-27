/**
 * Station rf06 (book cmrbf): every number its films and dives show, computed from js/core/cmrbf/linalg.js and
 * js/core/cmrbf/rf06-film.js and the cmrb cores shunting.js, art.js, motion.js and motor.js, then rounded half up for the
 * screen (js/core/cmrb/round.js). Nothing is typed by hand except the parameters (the plan's, section 4 rf06, or ours,
 * labelled "our example" on screen). Minus signs on screen are the true minus (−).
 */
import * as L from '../../../../core/cmrbf/linalg.js';
import * as R from '../../../../core/cmrbf/rf06-film.js';
import { equilibrium } from '../../../../core/cmrb/shunting.js';
import { choice, cosine as artCosine, vigilance } from '../../../../core/cmrb/art.js';
import { normalComponent, intersectionOfConstraints } from '../../../../core/cmrb/motion.js';
import { populationVector, cosineRates } from '../../../../core/cmrb/motor.js';
import { fmt as fmt0 } from '../../../../core/cmrb/round.js';

export { L, R };
export const fmt = (x, d = 2) => fmt0(Math.abs(x) < 0.5 * 10 ** -d ? 0 : x, d).replace(/^-/, '−');
/** A vector as "(a, b, …)" with d decimals. */
export const vec = (v, d = 0) => `(${v.map((x) => fmt(x, d)).join(', ')})`;
const DEG = 180 / Math.PI;

// ---- stones and scaling ------------------------------------------------------------------------------------------------------
export const U = [3, 4]; export const VV = [1, 2];
export const SUM = L.add(U, VV); // (4, 6)
export const WALK_UV = R.walk([U, VV]); export const WALK_VU = R.walk([VV, U]);
export const TWO_U = L.scale(2, U); // (6, 8)
export const NEG_U = L.scale(-1, U); // (−3, −4)
export const LEN_U = fmt(L.norm(U), 0); export const LEN_2U = fmt(L.norm(TWO_U), 0); // 5, 10
export const P121 = [1, 2, 1]; export const P10 = L.scale(10, P121); // (10, 20, 10)
export const COS_121_10 = fmt(L.cosine(P121, P10), 4); // 1.0000
const BG = L.add(P121, [5, 5, 5]); // (6, 7, 6)
export const BG_SHOW = { v: vec(BG), before: fmt(P121[0] / P121[1], 1), after: fmt(BG[0] / BG[1], 3) }; // 0.5 → 0.857
export const ONES4 = fmt(L.norm(Array(4).fill(1)), 0); export const ONES100 = fmt(L.norm(Array(100).fill(1)), 0); // 2, 10

// ---- lengths ---------------------------------------------------------------------------------------------------------------------
export const N3 = { l1: fmt(L.norm(U, 1), 0), l2: fmt(L.norm(U, 2), 0), mx: fmt(L.norm(U, Infinity), 0) }; // walk (3, 4): 7, 5, 4
export const N121 = { l1: fmt(L.norm(P121, 1), 0), l2: fmt(L.norm(P121, 2), 3), mx: fmt(L.norm(P121, Infinity), 0) }; // 4, 2.449, 2
export const N11 = { l1: fmt(L.norm([1, 1], 1), 0), l2: fmt(L.norm([1, 1], 2), 3), mx: fmt(L.norm([1, 1], Infinity), 0) }; // 2, 1.414, 1
export const L0 = { one: R.countNonZero([1, 0]), two: R.countNonZero(L.scale(2, [1, 0])) }; // 1, 1
export const TRI = { u: fmt(L.norm(U), 3), v: fmt(L.norm(VV), 3), sum: fmt(L.norm(SUM), 3), both: fmt(L.norm(U) + L.norm(VV), 3) }; // 5.000 2.236 7.211 7.236
/** The film's sample: 40 pairs of 3-component vectors in [−2, 2], our seed 2026. */
export const SAMPLE = R.pairs(40, 3, -2, 2, 2026);
export const TRI_FAILS = SAMPLE.filter(([u, v]) => R.triGap(u, v) < 0).length; // 0
export const CS_FAILS = SAMPLE.filter(([u, v]) => R.csGap(u, v) < 0).length; // 0
export const CS_MIN = fmt(Math.min(...SAMPLE.map(([u, v]) => R.csGap(u, v))), 4); // the smallest gap in our sample

// ---- the dot product, the angle, Cauchy-Schwarz -----------------------------------------------------------------------------------
export const DOT = fmt(L.dot(U, VV), 0); // 11
export const NV = fmt(L.norm(VV), 3); // 2.236
export const COS = fmt(L.cosine(U, VV), 4); // 0.9839
export const ANGLE = Math.acos(L.cosine(U, VV)) * DEG; export const ANGLE_S = fmt(ANGLE, 2); // 10.30
export const SHADOW = fmt(L.dot(U, VV) / L.norm(VV), 3); // the rod's shadow |u| cos θ = 4.919
export const ORTH = fmt(L.dot([1, 1], [1, -1]), 0); // 0
export const PAR = R.parabola(U, VV); // 5t² − 22t + 25, lowest 0.8 at t = 2.2
export const PAR_SHOW = { a: fmt(PAR.a, 0), b: fmt(-PAR.b, 0), c: fmt(PAR.c, 0), disc: fmt(PAR.disc, 0), t: fmt(PAR.tMin, 1), f: fmt(PAR.fMin, 1), b2: fmt(PAR.b * PAR.b, 0), ac4: fmt(4 * PAR.a * PAR.c, 0) }; // 484 − 500 = −16
export const EQ_U = [1, 2, 3]; export const EQ_V = L.scale(2, EQ_U);
const PEQ = R.parabola(EQ_U, EQ_V);
export const EQ_SHOW = { dot: fmt(L.dot(EQ_U, EQ_V), 0), prod: fmt(L.norm(EQ_U) * L.norm(EQ_V), 0), gap: fmt(R.csGap(EQ_U, EQ_V), 6), t: fmt(PEQ.tMin, 1) }; // 28 28 0.000000 0.5
export const PEQ_ = PEQ;

// ---- ART: dot product against cosine ---------------------------------------------------------------------------------------------------
export const S = [1, 1, 0, 0]; export const Z1 = [1, 1, 0, 0]; export const Z2 = [2, 2, 2, 2];
const CH = choice(S, [Z1, Z2]);
export const ART = { t1: fmt(CH.T[0], 0), t2: fmt(CH.T[1], 0), winner: CH.winner + 1, c1: fmt(artCosine(S, Z1), 3), c2: fmt(artCosine(S, Z2), 3), lz1: fmt(L.norm(Z1), 3), lz2: fmt(L.norm(Z2), 0) };
export const SH1 = L.dot(Z1, S) / L.norm(S); export const SH2 = L.dot(Z2, S) / L.norm(S); // shadows on the S ruler: 1.414, 2.828
export const COS_10 = fmt(L.cosine(P121, P10), 3); // 1.000
const DIM = [0.1, 0.2, 0.1]; const BRIGHT = [10, 0, 10];
export const DIMBR = { cd: fmt(L.cosine(P121, DIM), 3), cb: fmt(L.cosine(P121, BRIGHT), 3), dd: fmt(L.dot(P121, DIM), 1), db: fmt(L.dot(P121, BRIGHT), 0) }; // 1.000 0.577 0.6 20

// ---- normalisation and the shunting network ------------------------------------------------------------------------------------------
export const SUM1 = L.normalize(P121, 1); export const LEN1 = L.normalize(P121, 2);
export const SUM1_S = vec(SUM1, 2); export const LEN1_S = vec(LEN1, 3); // (0.25, 0.50, 0.25) (0.408, 0.816, 0.408)
export const AB = Object.freeze({ A: 1, B: 1 });
export const EQ1 = equilibrium(P121, AB); export const EQ10 = equilibrium(P10, AB);
export const SHUNT = { x: vec(EQ1.x, 1), total: fmt(EQ1.total, 1), factor: fmt(EQ1.factor, 1), x10: vec(EQ10.x, 3), f10: fmt(EQ10.factor, 4), big: fmt(equilibrium(P121.map((x) => 1e6 * x), AB).total, 7) };
// (0.2, 0.4, 0.2) 0.8 0.8 | (0.244, 0.488, 0.244) 0.9756 | 0.9999998 at I = 4 000 000

// ---- the hold: keep the pattern, change the light ----------------------------------------------------------------------------------------
export const TARGET = Object.freeze([2, 1, 3]);
export const holdState = (I, k) => { const e = equilibrium(I.map((x) => k * x), AB); const live = I.some((x) => x > 0); return { e, cos: live ? L.cosine(e.x, TARGET) : 0 }; };

// ---- dive 1: projection, the population vector, apertures -------------------------------------------------------------------------------
export const PX = L.project(U, [1, 0]); export const P11 = L.project(U, [1, 1]); export const REST = L.add(U, L.scale(-1, P11));
export const PROJ = { px: vec(PX), p11: vec(P11, 2), rest: vec(REST, 2), check: fmt(L.dot(REST, [1, 1]), 0), t: fmt(L.dot(U, [1, 1]) / L.dot([1, 1], [1, 1]), 1), lp: fmt(L.norm(P11), 3) }; // 3.5, |p| 4.950 ≤ 5
export const PV3 = populationVector([1, 0.5, 0.5], [0, 120, 240]);
export const PV3_S = { v: vec([PV3.x, PV3.y], 1), a: fmt(PV3.angleDeg, 1) }; // (0.5, 0.0), 0.0
export const PREFS8 = Array.from({ length: 8 }, (_, i) => 45 * i);
export const RATES8 = cosineRates(30, PREFS8);
export const PV8 = populationVector(RATES8, PREFS8);
export const PV8_S = { rates: RATES8.map((r) => fmt(r, 3)), v: vec([PV8.x, PV8.y], 4), a: fmt(PV8.angleDeg, 2), len: fmt(PV8.length, 3) }; // 30.00, 2.000
export const CLUSTER = [0, 20, 40, 60, 80, 180];
export const PVC = populationVector(cosineRates(120, CLUSTER), CLUSTER); export const PVC_S = fmt(PVC.angleDeg, 2); // 89.29
export const ODD = { a10: fmt(populationVector(cosineRates(10, [0, 120, 240]), [0, 120, 240]).angleDeg, 1), a50: fmt(populationVector(cosineRates(50, [0, 120, 240]), [0, 120, 240]).angleDeg, 2) }; // 0.0 32.12
export const NC = normalComponent([1, 0], 45);
export const NC_S = { vec: vec(NC.vec, 1), speed: fmt(NC.speed, 3) }; // (0.5, 0.5) 0.707
export const SLIDE = L.add([1, 0], L.scale(0.6, [-Math.SQRT1_2, Math.SQRT1_2])); // a velocity on the same constraint line
export const SLIDE_S = { v: vec(SLIDE, 3), speed: fmt(normalComponent(SLIDE, 45).speed, 3) };
export const IOC = intersectionOfConstraints([{ normalDeg: 45, speed: 1 }, { normalDeg: -45, speed: 1 }]);
export const IOC_S = vec(IOC, 3); // (1.414, 0.000)
export const PARALLEL = (() => { try { intersectionOfConstraints([{ normalDeg: 45, speed: 1 }, { normalDeg: 45, speed: 0.5 }]); return 'solved'; } catch { return 'no single crossing'; } })();
export const DET_PAR = fmt(L.det2([[Math.SQRT1_2, Math.SQRT1_2], [Math.SQRT1_2, Math.SQRT1_2]]), 0); // 0

// ---- dive 2: the fuzzy AND and ART's two tests --------------------------------------------------------------------------------------
export const IN = [1, 1, 0, 0]; export const W1 = [1, 0, 0, 0]; export const W2 = [1, 1, 1, 1];
export const ALPHA = 0.5;
const sz = (v) => L.norm(v, 1);
export const fuzzyChoice = (I, w, a = ALPHA) => sz(L.fuzzyAnd(I, w)) / (a + sz(w));
export const fuzzyMatch = (I, w) => sz(L.fuzzyAnd(I, w)) / sz(I);
export const AND1 = L.fuzzyAnd(IN, W1); export const AND2 = L.fuzzyAnd(IN, W2);
export const FZ = {
  o1: fmt(sz(AND1), 0), o2: fmt(sz(AND2), 0), and1: vec(AND1), and2: vec(AND2),
  t1: fmt(fuzzyChoice(IN, W1), 3), t2: fmt(fuzzyChoice(IN, W2), 3), m1: fmt(fuzzyMatch(IN, W1), 3), m2: fmt(fuzzyMatch(IN, W2), 3),
  s1: fmt(1 / (ALPHA + 1), 3), // 1/1.5
  a0: { t1: fmt(fuzzyChoice(IN, W1, 0.001), 3), t2: fmt(fuzzyChoice(IN, W2, 0.001), 3) }, // 0.999 0.500
};
export const GRADED = { u: [0.9, 0.4, 0.7, 0.1], v: [0.5, 0.8, 0.7, 0.3] };
export const GR_AND = L.fuzzyAnd(GRADED.u, GRADED.v); export const GR_S = { u: vec(GRADED.u, 1), v: vec(GRADED.v, 1), and: vec(GR_AND, 1), size: fmt(sz(GR_AND), 1) }; // (0.5, 0.4, 0.7, 0.1) 1.7
/** ART's search at vigilance rho: the choice ranking, then each winner's match tested (art.js vigilance). */
export function search(rho) {
  const order = [W1, W2].map((w, j) => ({ j, T: fuzzyChoice(IN, w) })).sort((a, b) => b.T - a.T);
  const tried = [];
  for (const c of order) { const w = [W1, W2][c.j]; const v = vigilance(rho, sz(IN), sz(L.fuzzyAnd(IN, w))); tried.push({ j: c.j + 1, match: v.ratio, ok: v.resonance }); if (v.resonance) return { tried, chosen: c.j + 1 }; }
  return { tried, chosen: null };
}
export const RHO_HI = search(0.8); export const RHO_LO = search(0.4); // w1 reset, w2 resonates | w1 accepted
