/**
 * Station rf07 (book cmrbf): every number its films and dives show, computed from js/core/cmrbf/linalg.js and
 * js/core/cmrbf/rf07-film.js and the cmrb core shunting.js, then rounded half up for the screen (js/core/cmrb/round.js).
 * Nothing is typed by hand except the parameters (the plan's, section 4 rf07, or ours, labelled "our example" on screen).
 * Minus signs on screen are the true minus (−).
 */
import * as L from '../../../../core/cmrbf/linalg.js';
import * as R from '../../../../core/cmrbf/rf07-film.js';
import { equilibrium, hyperpolarizing, silencesUniform } from '../../../../core/cmrb/shunting.js';
import { fmt as fmt0 } from '../../../../core/cmrb/round.js';

export { L, R };
export const fmt = (x, d = 2) => fmt0(Math.abs(x) < 0.5 * 10 ** -d ? 0 : x, d).replace(/^-/, '−');
/** A vector as "(a, b, …)" with d decimals. */
export const vec = (v, d = 0) => `(${v.map((x) => fmt(x, d)).join(', ')})`;
/** A matrix as "[[a, b], [c, d]]" with d decimals. */
export const mat = (M, d = 0) => `[${M.map((r) => `[${r.map((x) => fmt(x, d)).join(', ')}]`).join(', ')}]`;
const DEG = 180 / Math.PI;

// ---- the three maps and the columns ---------------------------------------------------------------------------------------
export const I2 = [[1, 0], [0, 1]];
export const ROT = [[0, -1], [1, 0]]; // a quarter turn anticlockwise
export const SHEAR = R.shearX(1); // [[1, 1], [0, 1]]
export const SCALE = R.scaling(2, 0.5);
export const Q = [[2, 1], [1, 2]];
export const V34 = [3, 4];
export const SH34 = L.matVec(SHEAR, V34); // (7, 4)
export const COLS = { r1: L.matVec(ROT, [1, 0]), r2: L.matVec(ROT, [0, 1]), s1: L.matVec(SHEAR, [1, 0]), s2: L.matVec(SHEAR, [0, 1]) };
export const COLS_S = { r1: vec(COLS.r1), r2: vec(COLS.r2), s1: vec(COLS.s1), s2: vec(COLS.s2), sh34: vec(SH34) };
/** Translation by (1, 0): not linear. */
export const T = (p) => L.add(p, [1, 0]);
export const TRANS = { t2: vec(T([2, 0])), tt: vec(L.add(T([1, 0]), T([1, 0]))), t0: vec(T([0, 0])) }; // (3, 0) (4, 0) (1, 0)

// ---- rows: dot products, a layer of cells, a threshold ----------------------------------------------------------------------
export const ROWS = { r1: fmt(L.dot(SHEAR[0], V34), 0), r2: fmt(L.dot(SHEAR[1], V34), 0) }; // 7, 4
export const LAYER = [[1, 0.5, 0], [0.5, 1, 0.5], [0, 0.5, 1]]; export const LIN = [1, 2, 1];
export const LAYER_OUT = vec(L.matVec(LAYER, LIN)); // (2, 3, 2)
const thr = (x) => Math.max(0, x - 1);
export const THR = { a: fmt(thr(0.8), 1), b: fmt(thr(1.6), 1) }; // 0.8 → 0.0, doubled 1.6 → 0.6

// ---- shapes ------------------------------------------------------------------------------------------------------------
const colsOf = (M) => [[M[0][0], M[1][0]], [M[0][1], M[1][1]]];
export const SHAPES = {
  scaleArea: fmt(R.imageArea(SCALE), 0), shearArea: fmt(R.imageArea(SHEAR), 0),
  shearAngle: fmt(Math.acos(L.cosine(...colsOf(SHEAR))) * DEG, 0), // 45
  rotLens: colsOf(ROT).map((c) => fmt(L.norm(c), 0)), rotDot: fmt(L.dot(...colsOf(ROT)), 0), shearLen: fmt(L.norm(colsOf(SHEAR)[1]), 3), // 1 1 0 1.414
};

// ---- composition --------------------------------------------------------------------------------------------------------
export const RS = L.matMul(ROT, SHEAR); export const SR = L.matMul(SHEAR, ROT);
export const COMP = { rs: mat(RS), sr: mat(SR), rse2: vec(L.matVec(RS, [0, 1])), sre2: vec(L.matVec(SR, [0, 1])), se2: vec(L.matVec(SHEAR, [0, 1])), re2: vec(L.matVec(ROT, [0, 1])) };
export const ALPHA = 0.3; export const BETA = 1.1;
const RAB = L.matMul(R.rot(ALPHA), R.rot(BETA)); const RBA = L.matMul(R.rot(BETA), R.rot(ALPHA));
export const TURNS = { gap: fmt(Math.max(...RAB.flat().map((x, i) => Math.abs(x - RBA.flat()[i]))), 9), c14: fmt(RAB[0][0], 3), c14b: fmt(Math.cos(ALPHA + BETA), 3) }; // 0.000000000 0.170
export const SA = [[1, 1], [0, 1]]; export const SB = [[1, 0], [1, 1]];
export const AB = L.matMul(SA, SB); export const BA = L.matMul(SB, SA);
export const ORDER = { ab: mat(AB), ba: mat(BA), diff: mat(AB.map((r, i) => r.map((x, j) => x - BA[i][j]))) }; // [[2,1],[1,1]] [[1,1],[1,2]] [[1,0],[0,−1]]
export const PIPE = { na: vec(R.normThenAdd(LIN, 1), 2), an: vec(R.addThenNorm(LIN, 1), 3) }; // (1.25, 1.50, 1.25) (0.286, 0.429, 0.286)

// ---- the determinant ----------------------------------------------------------------------------------------------------
export const SWAP = [[0, 1], [1, 0]]; export const FLAT = [[1, 2], [2, 4]];
export const DET = { q: fmt(L.det2(Q), 0), s: fmt(L.det2(SHEAR), 0), rs: fmt(L.det2(RS), 0), swap: fmt(L.det2(SWAP), 0), flat: fmt(L.det2(FLAT), 0), qs: fmt(L.det2(L.matMul(Q, SHEAR)), 0), area: fmt(R.imageArea(Q), 0) };
const [qa, qb] = Q[0]; const [qc, qd] = Q[1];
export const BOX = { rect: fmt((qa + qb) * (qc + qd), 0), ac: fmt(qa * qc, 0), bd: fmt(qb * qd, 0), bc2: fmt(2 * qb * qc, 0), left: fmt((qa + qb) * (qc + qd) - qa * qc - qb * qd - 2 * qb * qc, 0) }; // 9 − 2 − 2 − 2 = 3
export const UNITS_Q = Math.round(R.imageArea(Q)); // 3 unit squares of leaf on the balance

// ---- systems ------------------------------------------------------------------------------------------------------------
export const SYS = [[2, 1], [1, 3]]; export const SYS_B = [5, 10];
export const SOL = L.solve2(SYS, SYS_B); // (1, 3)
export const SOLVE = { x: vec(SOL), det: fmt(L.det2(SYS), 0), lhs: fmt(SYS[0][1] - 2 * SYS[1][1], 0), rhs: fmt(SYS_B[0] - 2 * SYS_B[1], 0), x2: fmt((SYS_B[0] - 2 * SYS_B[1]) / (SYS[0][1] - 2 * SYS[1][1]), 0), x1: fmt(SYS_B[1] - SYS[1][1] * 3, 0) };
/** The two equations as lines [a, b, c]: a x + b y = c. */
export const LINES = [[...SYS[0], SYS_B[0]], [...SYS[1], SYS_B[1]]];
export const PAR_LINES = [[1, 2, 1], [2, 4, 0]]; // det 0: never cross
export const PARALLEL = (() => { try { R.cross(...PAR_LINES); return 'crossed'; } catch { return 'no crossing'; } })();
const s45 = Math.SQRT1_2;
export const DET_IOC = fmt(L.det2([[s45, s45], [s45, -s45]]), 0); // −1

// ---- the inverse ---------------------------------------------------------------------------------------------------------
export const QINV = R.inverse2(Q);
export const INV = { q: mat(QINV, 4), back: fmt(Math.max(...L.matMul(Q, QINV).flat().map((x, i) => Math.abs(x - I2.flat()[i]))), 9), qinv3: mat(L.matMul([[3, 0], [0, 3]], QINV), 0) }; // [[2, −1], [−1, 2]] = 3 Q⁻¹
export const NEAR = [[1, 1], [1, 1.0001]];
export const NEAR_S = { det: fmt(L.det2(NEAR), 4), a: vec(L.solve2(NEAR, [2, 2.0001]), 0), b: vec(L.solve2(NEAR, [2, 2.0002]), 0) }; // 0.0001 (1, 1) (0, 2)
export const NEAR_LINES = (c) => [[1, 1, 2], [1, 1.0001, c]];
export const AB1 = Object.freeze({ A: 1, B: 1 });
const EQ = equilibrium(LIN, AB1); const ITOT = R.recoverTotal(EQ.total, AB1.A, AB1.B);
export const RECOVER = { X: fmt(EQ.total, 1), I: fmt(ITOT, 0), back: vec(EQ.x.map((x) => (x / EQ.total) * ITOT)) }; // 0.8 4 (1, 2, 1)

// ---- eigenvalues -------------------------------------------------------------------------------------------------------
const EQ_Q = L.eig2(Q);
export const EIG = { tr: fmt(L.trace2(Q), 0), det: fmt(L.det2(Q), 0), l1: fmt(EQ_Q.values[0], 0), l2: fmt(EQ_Q.values[1], 0), q11: vec(L.matVec(Q, [1, 1])), q1m: vec(L.matVec(Q, [1, -1])) }; // 4 3 3 1 (3, 3) (1, −1)
/** Twelve needles at 15° steps, pointing out from the knot (radial: their images stay radial lines). */
export const NEEDLES = Array.from({ length: 12 }, (_, k) => 15 * k);
const ER = L.eig2(ROT); export const EROT = { re: fmt(ER.re, 0), im: fmt(ER.im, 0), disc: fmt(L.trace2(ROT) ** 2 - 4 * L.det2(ROT), 0) }; // 0 1 −4
export const SPIRAL = L.matMul([[0.9, 0], [0, 0.9]], R.rot(Math.PI / 6));
const ES = L.eig2(SPIRAL); export const ESP = { re: fmt(ES.re, 4), im: fmt(ES.im, 2), size: fmt(Math.hypot(ES.re, ES.im), 1), ang: fmt(Math.atan2(ES.im, ES.re) * DEG, 2) }; // 0.7794 0.45 0.9 30.00
const ESH = L.eig2(SHEAR); export const ESHEAR = { l: fmt(ESH.values[0], 0), one: ESH.vectors[1] === null, v: vec(ESH.vectors[0]) }; // 1, one direction (1, 0)

// ---- the hold: silence the even pour ------------------------------------------------------------------------------------
/** The pattern (1, 2, 1, 2, …) on n jars. */
export const patternOf = (n) => Array.from({ length: n }, (_, i) => (i % 2 ? 2 : 1));
export function pour(n, a, b) {
  const W = R.surround(n, a, b); const even = L.matVec(W, Array(n).fill(1)); const p = patternOf(n); const out = L.matVec(W, p);
  return { W, even, p, out, uni: a - (n - 1) * b, gain: a + b, spreadIn: Math.max(...p) - Math.min(...p), spreadOut: Math.max(...out) - Math.min(...out) };
}
export const POUR3 = pour(3, 1, 0.5);

// ---- dive 1: powers ----------------------------------------------------------------------------------------------------
export const E1 = [1, 0];
export const QPOW = R.powers(Q, E1, 8);
export const POW = { list: QPOW.slice(1, 6).map((v) => vec(v)), ang: QPOW.slice(1, 6).map((v) => fmt(R.polarDeg(v), 1)), len5: fmt(L.norm(QPOW[5]), 1), len8: fmt(L.norm(QPOW[8]), 1), ratio: fmt(L.norm(QPOW[8]) / L.norm(QPOW[7]), 3) };
export const P11 = [[1, 1], [1, -1]]; export const CO = L.solve2(P11, E1); // (0.5, 0.5)
export const EIGEN5 = L.add(L.scale(CO[0] * 3 ** 5, [1, 1]), L.scale(CO[1] * 1 ** 5, [1, -1]));
export const BYEIG = { c: vec(CO, 1), big: fmt(CO[0] * 3 ** 5, 1), small: fmt(CO[1], 1), r: vec(EIGEN5), check: vec(R.powerByEigen(Q, E1, 5).result) }; // 0.5 121.5 0.5 (122, 121)
export const NTRI = [[1, 1], [0, 2]];
const EN = L.eig2(NTRI); export const NT = { l1: fmt(EN.values[0], 0), l2: fmt(EN.values[1], 0), v1: vec(EN.vectors[0], 3), v2: vec(EN.vectors[1], 0), ang: fmt(Math.acos(Math.abs(L.dot(EN.vectors[0], EN.vectors[1]))) * DEG, 1), n11: vec(L.matVec(NTRI, [1, 1])) }; // 2 1 (0.707, 0.707) (1, 0) 45.0 (2, 2)
let S5 = I2; for (let k = 0; k < 5; k += 1) S5 = L.matMul(S5, SHEAR);
export const SHEAR5 = mat(S5); // [[1, 5], [0, 1]]
export const SHEAR_POW = R.powers(SHEAR, [0, 1], 5);
/** Three linear networks from (1, 0): the same weights scaled so the largest eigenvalue is 1.5, 0.75 and exactly 1. */
const BASE = [[0.5, 0.25], [0.25, 0.5]];
export const FATES = [2, 1, 4 / 3].map((c) => { const M = BASE.map((r) => r.map((x) => c * x)); const e = L.eig2(M); const run = R.powers(M, E1, 20); const end = run.at(-1); return { c, M, top: e.values[0], run, len: L.norm(end), ang: R.polarDeg(end) }; });
export const FATE_S = FATES.map((f) => ({ top: fmt(f.top, 2), len: fmt(f.len, f.len > 100 ? 0 : 3), ang: fmt(f.ang, 1) }));

// ---- dive 2: symmetric matrices and the on-centre off-surround matrix --------------------------------------------------------
export const SYM = [[1, 2], [2, 1]];
const ESY = L.eig2(SYM); export const SYMS = { l1: fmt(ESY.values[0], 0), l2: fmt(ESY.values[1], 0), dot: fmt(L.dot(ESY.vectors[0], ESY.vectors[1]), 0), disc: fmt((SYM[0][0] - SYM[1][1]) ** 2 + 4 * SYM[0][1] ** 2, 0), v1: vec(L.matVec(SYM, [1, 1])), v2: vec(L.matVec(SYM, [1, -1])) }; // 3 −1 0 16 (3, 3) (−1, 1)
const W3 = R.surround(3, 1, 0.5);
export const MODES = { uni: vec(L.matVec(W3, [1, 1, 1])), zs: vec(L.matVec(W3, [1, -1, 0]), 1), p121: vec(L.matVec(W3, LIN), 1), mean: fmt(4 / 3, 3), rest: vec(LIN.map((x) => x - 4 / 3), 3), l0: fmt(1 - 2 * 0.5, 0), l1: fmt(1 + 0.5, 1) };
export const N5 = { s: vec(L.matVec(R.surround(5, 1, 0.25), Array(5).fill(1))), n: vec(L.matVec(R.surround(5, 1, 0.2), Array(5).fill(1)), 1) }; // (0, …) (0.2, …)
export const HYP = Object.freeze({ A: 1, B: 1, C: 0.5 });
export const SHUNT = { sil: silencesUniform(3, { B: HYP.B, C: HYP.C }), even: vec(hyperpolarizing([5, 5, 5], HYP).x), bright: vec(hyperpolarizing([1000, 2000, 1000], HYP).x, 3), lin: vec(L.matVec(W3, [1000, 2000, 1000])) }; // true (0, 0, 0) (−0.125, 0.250, −0.125) (−500, 1000, −500)
export const W3M = W3;
