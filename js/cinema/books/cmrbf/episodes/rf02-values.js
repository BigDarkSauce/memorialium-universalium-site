/**
 * Station rf02 (book cmrbf): every number its films and dives show, computed once from js/core/cmrbf/derivative.js,
 * js/core/cmrbf/rf02-film.js and the cmrb cores gwave.js, gate.js, motor.js and gauss.js, then rounded half up for the
 * screen (js/core/cmrb/round.js). Nothing is typed by hand except the parameters, which are the plan's (section 4, rf02).
 * Minus signs on screen are the true minus (−), put in by `sg`.
 */
import * as D from '../../../../core/cmrbf/derivative.js';
import * as R from '../../../../core/cmrbf/rf02-film.js';
import * as W from '../../../../core/cmrb/gwave.js';
import { steady } from '../../../../core/cmrb/gate.js';
import { toy } from '../../../../core/cmrb/motor.js';
import { midpointCurvature } from '../../../../core/cmrb/gauss.js';
import { fmt as fmt0 } from '../../../../core/cmrb/round.js';

/** Rounded half up, with a true minus sign. */
export const fmt = (x, d = 2) => fmt0(x, d).replace(/^-/, '−');
export const sq = (x) => x * x;
export { D, R, W };

// ---- chord and limit: x² at 3 ----------------------------------------------------------------------------------------
export const H4 = [1, 0.1, 0.01, 0.001];
export const Q_X2 = H4.map((h) => fmt(D.quotient(sq, 3, h), 4)); // 7.0000 6.1000 6.0100 6.0010
export const Q_X2_RAW = H4.map((h) => D.quotient(sq, 3, h));
export const EPS = 0.001; export const H_IN = 0.0009;
export const Q_IN = fmt(D.quotient(sq, 3, H_IN), 4); // 6.0009
export const DERIV3 = fmt(D.symmetric(sq, 3, 1e-6), 4); // 6.0000
// ---- the exponential is its own slope ----------------------------------------------------------------------------------
export const Q_EXP = H4.map((h) => fmt(D.quotient(Math.exp, 0, h), 4)); // 1.7183 1.0517 1.0050 1.0005
export const Q_EXP_RAW = H4.map((h) => D.quotient(Math.exp, 0, h));
export const TWO_X = fmt(D.symmetric((x) => 2 ** x, 1, 1e-5), 4); // 1.3863
export const TWO_LN2 = fmt(2 * Math.log(2), 4); // 1.3863
export const EXP_AT1 = { slope: fmt(D.symmetric(Math.exp, 1, 1e-5), 4), value: fmt(Math.E, 4) };
// ---- the ridge and the weir: corners -------------------------------------------------------------------------------------
export const RIDGE = D.oneSided((x) => 1 - Math.abs(x), 0, 1e-3); // left 1, right −1
export const RIDGE_SHOW = { left: fmt(RIDGE.left, 0), right: fmt(RIDGE.right, 0) };
export const ABS = D.oneSided(Math.abs, 0, 1e-3); // −1, 1
export const WEIR = D.oneSided((w) => Math.max(w - 0.5, 0), 0.5, 1e-3);
export const WEIR_SHOW = { left: fmt(WEIR.left, 0), right: fmt(WEIR.right, 0) };

// ---- the rules, each at x = 1 against a symmetric quotient --------------------------------------------------------------
export const RULES = [
  { id: 'power', name: 'x⁵', f: (x) => x ** 5, d: (x) => 5 * x ** 4 },
  { id: 'product', name: 'x²eˣ', f: (x) => x * x * Math.exp(x), d: (x) => (2 * x + x * x) * Math.exp(x) },
  { id: 'quotient', name: 'x/(1 + x)', f: (x) => x / (1 + x), d: (x) => 1 / (1 + x) ** 2 },
  { id: 'chain', name: 'e^(−x²/2)', f: (x) => Math.exp(-x * x / 2), d: (x) => -x * Math.exp(-x * x / 2) },
];
export const RULE_AT1 = RULES.map((r) => ({ name: r.name, rule: fmt(r.d(1), 6), check: fmt(D.symmetric(r.f, 1, 1e-5), 6) }));
export const CHAIN_AT2 = fmt(RULES[3].d(2), 4); // −0.2707: the same chain at another point
export const CHAIN_AT1 = fmt(RULES[3].d(1), 4); // −0.6065
// The bed: side x = 1 grows by h; strips 2xh, corner h².
export const BED_X = 1; export const BED_H = [0.3, 0.1, 0.01];
export const BED = BED_H.map((h) => ({ h, strips: fmt(2 * BED_X * h, 4), corner: fmt(h * h, 4), quot: fmt(D.quotient(sq, BED_X, h), 4) }));
// The gear train: radii set the ratios; the product is read from the radii.
export const GEARS = [{ r: 0.84, teeth: 21 }, { r: 0.42, teeth: 11 }, { r: 0.28, teeth: 7 }];
export const RATIO = [GEARS[0].r / GEARS[1].r, GEARS[1].r / GEARS[2].r];
export const RATIO_SHOW = RATIO.map((r) => fmt(r, 1)); // 2.0 1.5
export const TRAIN = fmt(RATIO[0] * RATIO[1], 1); // 3.0

// ---- the shunting response and the gate (A = B = 1) -------------------------------------------------------------------
export const AB = { A: 1, B: 1 };
export const sat = (I) => (AB.B * I) / (AB.A + I);
export const SAT_D1 = fmt((AB.A * AB.B) / (AB.A + 1) ** 2, 4); // 0.2500
export const SAT_Q1 = fmt(D.quotient(sat, 1, 0.001), 4); // 0.2499
export const SAT_S1 = fmt(D.symmetric(sat, 1, 0.001), 4); // 0.2500
export const GATE_S = [0, 1, 3];
export const GATE = GATE_S.map((S) => { const st = steady(S, AB); return { S, y: st.y, T: st.T, dT: (AB.A ** 2 * AB.B) / (AB.A + S) ** 2 }; });
export const GATE_Y = GATE.map((g) => fmt(g.y, 4)); // 1.0000 0.5000 0.2500
export const GATE_T = GATE.map((g) => fmt(g.T, 4)); // 0.0000 0.5000 0.7500
export const GATE_DT = GATE.map((g) => fmt(g.dT, 4)); // 1.0000 0.2500 0.0625
/** dT* / dS by a quotient of gate.steady (from the right at S = 0, where S cannot be negative). */
export const GATE_DT_CHECK = GATE_S.map((S) => fmt(S === 0 ? D.symmetric((s) => steady(s, AB).T, 1e-4, 1e-4) : D.symmetric((s) => steady(s, AB).T, S, 1e-4), 4));

// ---- extremes: Fermat, the per-unit summit, x³ -------------------------------------------------------------------------
export const cubic = (x) => x ** 3 - 3 * x; // crest at −1, hollow at 1
export const CUBIC_D = [-1, 1].map((x) => fmt(D.symmetric(cubic, x, 1e-5), 4)); // 0.0000 0.0000
export const K = 0.2;
export const gPU = (w) => w / (K * K + w * w);
export const ARGMAX = fmt(D.argmaxPerUnit(K), 4); // 0.2000
export const G2K = fmt(R.secondDiff(gPU, K, 1e-4), 4); // −62.5000
export const G2K_RULE = fmt(-1 / (2 * K ** 3), 1); // −62.5
export const X3 = { slope: fmt(D.symmetric((x) => x ** 3, 0, 1e-5), 4), bend: fmt(R.secondDiff((x) => x ** 3, 0, 1e-3), 4) };
// ---- curvature: the Gaussian, two bumps, a saturating curve -------------------------------------------------------------
export const GX = [0, 0.5, 1, 1.5];
export const G2 = GX.map((x) => fmt(D.gaussianSecond(x, 1), 4)); // −1.0000 −0.6619 0.0000 0.4058
export const gauss = (x, s = 1) => Math.exp(-(x * x) / (2 * s * s));
export const gaussSlope = (x, s = 1) => -(x / (s * s)) * gauss(x, s);
export const MID_A = [0.4, 0.5, 0.75];
export const MID = MID_A.map((a) => fmt(midpointCurvature(a, 0.5), 4)); // −2.0913 0.0000 3.2465
export const SAT_F2 = [0, 1].map((I) => fmt(R.secondDiff(sat, I + 1e-3 * (I === 0 ? 1 : 0), 1e-3), 2)); // ≈ −2.00 −0.25
export const SAT_F2_RULE = [0, 1].map((I) => fmt((-2 * AB.A * AB.B) / (AB.A + I) ** 3, 4)); // −2.0000 −0.2500

// ---- dive 1: decay, logs and speed --------------------------------------------------------------------------------------
export const DECAY = { exact: fmt(-2 * Math.exp(-1), 4), check: fmt(D.symmetric((t) => Math.exp(-2 * t), 0.5, 1e-5), 4) }; // −0.7358
export const LOGT = [1, 2, 4, 8];
export const LN_EXP = LOGT.map((t) => fmt(Math.log(Math.exp(-0.5 * t)), 4)); // −0.5 −1 −2 −4
export const LN_POW = LOGT.map((t) => fmt(Math.log(1 / t), 4)); // 0 −0.6931 −1.3863 −2.0794
export const LN_EXP1 = LOGT.map((t) => fmt(Math.log(Math.exp(-0.5 * t)), 1));
export const LN_POW2 = LOGT.map((t) => fmt(Math.log(1 / t), 2));
export const RELPOW3 = LOGT.map((t) => fmt(D.symmetric((s) => Math.log(1 / s), t, 1e-5), 3));
export const RELRATE = LOGT.map((t) => fmt(D.symmetric((s) => Math.log(Math.exp(-0.5 * s)), t, 1e-5), 4)); // −0.5 each
export const RELPOW = LOGT.map((t) => fmt(D.symmetric((s) => Math.log(1 / s), t, 1e-5), 4)); // −1/t
export const LN11 = { low: fmt(Math.log(1.1) - Math.log(1), 4), high: fmt(Math.log(110) - Math.log(100), 4) }; // 0.0953 both
export const LN_SLOPE = [0.5, 1, 2, 10].map((x) => ({ x, slope: fmt(D.symmetric(Math.log, x, 1e-6), 4), inv: fmt(1 / x, 4) }));
export const VITE = [1, 4].map((g) => { const t = toy(g); const s = R.speedScan(g); return { g, tPeak: fmt(t.tPeak, 4), peak: fmt(t.peak, 4), scanT: fmt(s.t, 4), scanV: fmt(s.v, 4) }; });
export const viteP = (t, g = 1) => 1 - Math.exp(-0.5 * g * t * t);
export const viteV = (t, g = 1) => g * t * Math.exp(-0.5 * g * t * t);
export const EXPREACH0 = fmt(D.symmetric((t) => 1 - Math.exp(-t), 1e-6, 1e-7), 4); // 1.0000: full speed at once

// ---- dive 2: the gliding summit (K = 1) -----------------------------------------------------------------------------
export const GW_L = 1.5; export const GW_K = 1;
export const SUMMIT_R = [0.5, 1, 2];
export const SUMMIT = SUMMIT_R.map((r) => ({ r, w: fmt(W.peak(GW_L, GW_K, r).w, 4), h: fmt(W.h(W.peak(GW_L, GW_K, r).w, GW_L, GW_K), 4), ln: fmt(Math.log(r), 4) }));
export const LS = [1.5, 2, 2.5];
export const HMID = LS.map((L) => fmt(W.hPrimeMid(L, GW_K), 4)); // 1.1667 0.0000 −0.9000
export const REGIME = LS.map((L) => W.regime(L, GW_K)); // travels critical leaps
export const TRACK_R = [0.01, 0.1, 0.5, 1, 2, 10, 100];
export const TRACK = TRACK_R.map((r) => fmt(W.peak(GW_L, GW_K, r).w, 4));
export const LEAP = W.leap(2.5, GW_K);
export const LEAP_SHOW = { from: fmt(LEAP.from, 3), to: fmt(LEAP.to, 3) }; // 0.150 → 2.350
export const WPM = { lo: fmt(2.5 / 2 - Math.sqrt(2.5 * 2.5 / 4 - 1), 1), hi: fmt(2.5 / 2 + Math.sqrt(2.5 * 2.5 / 4 - 1), 1) }; // 0.5, 2.0
const half = W.toyWeights(0.1 * Math.LN2); // equal weights, 0.5 each
export const EQUAL = { x: fmt(half.x0, 2), near: [fmt(W.Gw(0, half.x0, half.xL, 1.5, 1), 3), fmt(W.Gw(0.75, half.x0, half.xL, 1.5, 1), 3)], far: [fmt(W.Gw(0, half.x0, half.xL, 2.5, 1), 3), fmt(W.Gw(1.25, half.x0, half.xL, 2.5, 1), 3)] };
export const UNEQUAL_R = R.ratiosLog(0.01, 100, 401);
const jump = (K1) => R.largestStep(R.summitTrack(1.5, 1, K1, UNEQUAL_R, 1e-3));
export const UNEQUAL = { wide: fmt(jump(0.7).size, 3), narrow: fmt(jump(0.5).size, 2), equal: fmt(jump(1).size, 3) }; // 0.069, 1.18, 0.020

// ---- dive 3: tangents that solve -----------------------------------------------------------------------------------
export const E01 = fmt(Math.exp(0.1), 6); // 1.105171
export const ERR = [0.1, 0.05, 0.025].map((h) => ({ h, lin: Math.exp(h) - D.taylorExp(h, 1), quad: Math.exp(h) - D.taylorExp(h, 2) }));
export const ERR_LIN = ERR.map((e) => fmt(e.lin * 1e3, 3)); // ×10⁻³: 5.171 1.271 0.315
export const ERR_QUAD = ERR.map((e) => fmt(e.quad * 1e5, 2)); // ×10⁻⁵: 17.09 2.11 0.26
export const ERR1 = { lin: fmt(ERR[0].lin, 6), quad: fmt(ERR[0].quad, 6) }; // 0.005171 0.000171
export const FLAT05 = fmt(Math.exp(-4), 4); // e^(−1/0.25) = 0.0183
export const flat = (x) => (x === 0 ? 0 : Math.exp(-1 / (x * x)));
export const SENS = { slope: fmt(1 / 4, 4), est: fmt(0.25 * 0.1, 4), exact: fmt(1.1 / 2.1 - 0.5, 4), bend: fmt(-2 / 8, 4), fixed: fmt(0.25 * 0.1 + 0.5 * (-2 / 8) * 0.01, 4) };
export const NEWTON = D.newton((x) => x * x - 2, (x) => 2 * x, 1, 4);
export const NEWTON_SHOW = NEWTON.slice(0, 4).map((x) => fmt(x, 6)); // 1.000000 1.500000 1.416667 1.414216
export const NEWTON_ERR = NEWTON.slice(0, 5).map((x) => Math.abs(x - Math.SQRT2));
export const ATAN_OUT = D.newton(Math.atan, (x) => 1 / (1 + x * x), 1.5, 4).map((x) => fmt(x, 3));
export const ATAN_IN = D.newton(Math.atan, (x) => 1 / (1 + x * x), 1.3, 4).map((x) => fmt(x, 3));
export const CYCLE = D.newton((x) => x ** 3 - 2 * x + 2, (x) => 3 * x * x - 2, 0, 4).map((x) => fmt(x, 0));
export const REFUSED = (() => { try { D.newton((x) => x * x - 2, (x) => 2 * x, 0, 1); return false; } catch { return true; } })();
