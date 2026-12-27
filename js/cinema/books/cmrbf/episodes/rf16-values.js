/**
 * Station rf16 (book cmrbf): every number its films show, computed from js/core/cmrbf/psychophysics.js, prob.js, the
 * station's own rf16-film.js and the reused cmrb cores (shunting.js), then rounded half up for the screen. Nothing is typed
 * by hand except the examples (the plan's, section 4 rf16, or ours, labelled "our model" on screen) and the three external
 * Stevens exponents (0.33, 1 and 3.5, tabulated measurements, said so on screen). Seeded runs are computed once, at load.
 */
import * as P from '../../../../core/cmrbf/psychophysics.js';
import { cdfNormal, invNormal, pdfNormal } from '../../../../core/cmrbf/prob.js';
import * as F from '../../../../core/cmrbf/rf16-film.js';
import * as S from '../../../../core/cmrb/shunting.js';
import { fmt } from './rf07-values.js';

export { P, F, S, fmt, cdfNormal, invNormal };
const f4 = (x) => fmt(x, 4);
const f3 = (x) => fmt(x, 3);

// ---- tide: the psychometric function (the plan's observer: threshold 10, noise 2) ---------------------------------------------
export const OBS = Object.freeze({ mu: 10, sd: 2 });
export const psy = (x, o) => P.psychometric(x, OBS.mu, OBS.sd, o);
export const TIDE = Object.freeze({
  xs: [8, 10, 12, 14], ps: [8, 10, 12, 14].map((x) => f4(psy(x))), pv: [8, 10, 12, 14].map((x) => psy(x)),
  slope: f4(pdfNormal(0) / OBS.sd),
}); // 0.1587 0.5000 0.8413 0.9772 | 0.1995

// ---- noise: the criterion slides a yes/no curve; forced choice needs none ---------------------------------------------------
export const NOISE = Object.freeze({
  lax: 9, laxP: f4(P.psychometric(10, 9, OBS.sd)), // a laxer wall at 9: "yes" at 10 rises to 0.6915
  z75: f4(invNormal(0.75)), d75: f4(invNormal(0.75) * Math.SQRT2), afc10: f4(P.psychometric(10, 10, OBS.sd, { guess: 0.5 })),
}); // 0.6915 | 0.6745 0.9539 0.7500

// ---- stones: the staircase -----------------------------------------------------------------------------------------------------
const obs = (x) => cdfNormal(x, OBS.mu, OBS.sd);
const chain = [0.2, 0.05].map((step) => P.staircase({ down: 2, step, lo: 0, hi: 20 }, obs, { key: 'rf16-n10s2' }));
const three = P.staircase({ down: 3, step: 0.05, lo: 0, hi: 20 }, obs, { key: 'rf16-n10s2' });
export const RUN = F.stairRun({ down: 2, step: 0.5, lo: 0, hi: 20, start: 16 }, obs, { trials: 4000, seed: 1601 });
export const STAIR = Object.freeze({
  target2: f4(0.5 ** 0.5), target3: f4(0.5 ** (1 / 3)), at02: f4(chain[0].pAtMean), at005: f4(chain[1].pAtMean), three: f4(three.pAtMean),
  mean02: f3(chain[0].mean), revMean: fmt(RUN.reversalMean, 2), runMean: fmt(RUN.mean, 2), shown: 30,
}); // 0.7071 0.7937 0.7112 0.7081 0.7949 | 11.114 | 11.63 11.20

// ---- lapse: a bucket over the wall -----------------------------------------------------------------------------------------------
export const FIT_XS = Object.freeze(Array.from({ length: 25 }, (_, i) => 4 + i * 0.5));
/** The observer on screen: 2 percent of trials ignore the light, split evenly between yes and no. The fit reads this same curve. */
export const LAPSING = Object.freeze({ guess: 0.01, lapse: 0.01 });
const fit = F.lapseFit(FIT_XS, (x) => psy(x, LAPSING));
export const LAPSE = Object.freeze({
  topYN: f4(psy(1e6, LAPSING)), top2: f4(psy(1e6, { guess: 0.5, lapse: 0.01 })),
  fitSd: f3(fit.sd), fitSdV: fit.sd, fitMu: fmt(fit.mu, 2), under: fmt(100 * (1 - OBS.sd / fit.sd), 0),
}); // 0.9900 0.9900 | 2.083 10.00 4

// ---- candles: Weber's law (k = 0.02) ---------------------------------------------------------------------------------------------
export const K = 0.02;
export const CANDLES = Object.freeze({
  rooms: [10, 100, 1000], jnd: [10, 100, 1000].map((I) => f4(P.jnd(I, K))), jndV: [10, 100, 1000].map((I) => P.jnd(I, K)),
  tenth: f3(P.jndCount(10, 11, K)), tenth2: f3(P.jndCount(100, 110, K)), small: f3(P.jndCount(100, 101, K)),
}); // 0.2000 2.0000 20.0000 | 4.813 4.813 0.502

// ---- count: JNDs from 1 to 1000 ---------------------------------------------------------------------------------------------------
export const COUNT = Object.freeze({
  n01: f4(P.jndCount(1, 1000, 0.1)), n002: f4(P.jndCount(1, 1000, 0.02)), w01: F.stepsByMultiplying(1, 1000, 0.1), w002: F.stepsByMultiplying(1, 1000, 0.02),
  a01: f4(Math.log(1000) / 0.1), a002: f4(Math.log(1000) / 0.02), ln11: f4(Math.log(1.1)),
}); // 72.4766 348.8302 72 348 69.0776 345.3878 0.0953

// ---- dim: the dark light, the square-root region, a saturating cell -------------------------------------------------------------
export const DARK = 5;
const sat = (I) => I / (1 + I);
export const DIM = Object.freeze({
  at: [0, 1, 10, 100, 1000], jnd: [0, 1, 10, 100, 1000].map((I) => f4(P.jnd(I, K, DARK))),
  frac: [1, 10, 100, 1000].map((I) => f4(P.jnd(I, K, DARK) / I)),
  rose: [1, 100, 10000].map((I) => f4((0.2 * Math.sqrt(I)) / I)),
  cell: sat(1000.2) - sat(1000), cellS: `${fmt((sat(1000.2) - sat(1000)) * 1e7, 3)} × 10⁻⁷`,
}); // 0.1000 0.1200 0.3000 2.1000 20.1000 | 0.1200 0.0300 0.0210 0.0201 | 0.2000 0.0200 0.0020 | 1.996 × 10⁻⁷

// ---- papers: contrast and reflectance ----------------------------------------------------------------------------------------------
export const CONTRAST = Object.freeze({
  weber: f4(P.weberContrast(120, 80)), mich: f4(P.michelson(120, 80)), weber10: f4(P.weberContrast(1200, 800)), mich10: f4(P.michelson(1200, 800)),
}); // 0.5000 0.2000 0.5000 0.2000
export const SHARE = Object.freeze({
  grey: f3(S.reflectanceShare({ Rd: 0.5, Ra: 0.4 })), dark: f3(S.reflectanceShare({ Rd: 0.5, Ra: 0.2 })),
  lit: f3(S.reflectanceShare({ Rd: 0.5, Ra: 0.4, Ld: 10, La: 10 })), alone: f3(S.reflectanceShare({ Rd: 0.5, Ra: 0.4, Ld: 10 })),
  greyV: S.reflectanceShare({ Rd: 0.5, Ra: 0.4 }), darkV: S.reflectanceShare({ Rd: 0.5, Ra: 0.2 }), aloneV: S.reflectanceShare({ Rd: 0.5, Ra: 0.4, Ld: 10 }),
}); // 0.556 0.714 0.556 0.926

// ---- mach: the DOG over SOG network (cmrb's toy: centre width 1, surround width 4, A = B = 1, D = 0.25, 100 cells) -------------------
export const KC = Object.freeze({ amp: 1, sigma: 1 }); export const KE = Object.freeze({ amp: 1, sigma: 4 }); export const KP = Object.freeze({ A: 1, B: 1, D: 0.25 });
export const kn = (I) => S.kernelNetwork(I, KC, KE, KP);
export const STEP = kn(S.stepInput(100, 50, 1, 3)); export const STEP10 = kn(S.stepInput(100, 50, 10, 30)); export const RAMP = kn(S.rampInput(100, 30, 40, 1, 3));
const e1 = S.extremes(STEP); const e10 = S.extremes(STEP10); const er = S.extremes(RAMP);
const ksum = (sigma, amp = 1) => { let s = 0; for (let d = -60; d <= 60; d += 1) s += amp * Math.exp(-(d * d) / (2 * sigma * sigma)); return s; };
export const MACH = Object.freeze({
  trough: f3(e1.min), crest: f3(e1.max), at: [e1.argmin, e1.argmax], plateau: f4(STEP[10]), plateau2: f4(STEP[90]),
  sumC: fmt(ksum(1), 6), sumE: fmt(0.25 * ksum(4), 6),
  trough10: f3(e10.min), crest10: f3(e10.max), rampLo: f4(er.min), rampHi: f4(er.max), rampAt: [er.argmin, er.argmax],
  weakLo: fmt(e1.min / er.min, 1), weakHi: fmt(e1.max / er.max, 1),
}); // −0.071 0.047 [48 51] 0.0000 | 2.506628 2.506628 | −0.074 0.049 | −0.0107 0.0041 [30 70] | 6.6 11.7

// ---- the hold: five jars on one tray, a hyperpolarising surround -----------------------------------------------------------------
export const HOLD_N = 5;
/** The inputs to the five jars: uniform (edge 0) or a step whose bright side holds the last `edge` jars (1 unit against 3). */
export const holdInputs = (edge) => Array.from({ length: HOLD_N }, (_, i) => (edge > 0 && i >= HOLD_N - edge ? 3 : 1));
export const holdX = (B, C, edge) => S.hyperpolarizing(holdInputs(edge), { A: 1, B, C }).x;
export const SILENCE = Object.freeze({
  at4: holdX(4, 1, 0).map(f4), at3: holdX(3, 1, 0).map(f4), at5: holdX(5, 1, 0).map(f4), edge: holdX(4, 1, 2).map(f4), level: fmt(1 / 5, 1),
}); // 0.0000 … | −0.1667 … | 0.1667 … | edge jars

// ---- dive 1: Fechner and Stevens -----------------------------------------------------------------------------------------------------
export const FECH = Object.freeze({
  S: [1, 10, 100, 1000].map((I) => f4(P.fechner(I))), dec: f4(Math.log(10)), million: f4(P.fechner(1e6)), pair: f4(P.fechner(20) - P.fechner(10)), pair2: f4(P.fechner(200) - P.fechner(100)),
  bySum: f4(F.logBySum(1, 1000)), jndK: 0.001, byJnd: f4(F.stepsByMultiplying(1, 1000, 0.001) * Math.log1p(0.001)),
}); // 0.0000 2.3026 4.6052 6.9078 | 2.3026 13.8155 0.6931 0.6931 | 6.9078 6.9068
export const EXPO = Object.freeze({ bright: 0.33, length: 1, shock: 3.5 });
export const STEV = Object.freeze({
  b2: f4(P.stevens(2, EXPO.bright)), b8: f4(P.stevens(8, EXPO.bright)), s2: f4(P.stevens(2, EXPO.shock)), l2: f4(P.stevens(2, EXPO.length)),
  r1: f4(P.stevens(20, EXPO.bright) / P.stevens(10, EXPO.bright)), r2: f4(P.stevens(200, EXPO.bright) / P.stevens(100, EXPO.bright)),
}); // 1.2570 1.9862 11.3137 2.0000 | 1.2570 1.2570

// ---- dive 2: Weber from a shared tray --------------------------------------------------------------------------------------------------
const AB = { A: 1, B: 1 };
const eq = (I) => S.equilibrium(I, AB);
export const SCALES = Object.freeze([1, 10, 100]);
export const TRAY = Object.freeze({
  x: SCALES.map((s) => eq([s, 2 * s, s]).x), xs: SCALES.map((s) => eq([s, 2 * s, s]).x.map(f4)), tot: SCALES.map((s) => f4(eq([s, 2 * s, s]).total)),
  sep: SCALES.map((s) => S.uncoupled([s, 2 * s, s], AB)), seps: SCALES.map((s) => S.uncoupled([s, 2 * s, s], AB).map(f4)),
  lead: SCALES.map((s) => { const u = S.uncoupled([s, 2 * s, s], AB); return f4(u[1] / u[0]); }),
}); // (0.2000 0.4000 0.2000) 0.8000 | (0.2439 0.4878 0.2439) 0.9756 | (0.2494 0.4988 0.2494) 0.9975 | leads 1.3333 1.0476 1.0050
const ws = S.weberShift({ A: 1, J1: 1, J2: 9 });
export const SHIFT = Object.freeze({
  S: f3(ws.shift), Sv: ws.shift, book: f3(ws.bookShift), factor: f3(ws.factor),
  x0: fmt(S.shiftCurve(0, 1, AB), 6), x1: fmt(S.shiftCurve(ws.shift, 9, AB), 6), slope: fmt(1 / 4, 2),
}); // 1.609 −1.609 5.000 | 0.333333 0.333333 | 0.25
/** Number told by ratio (c17's model: ln n with noise 0.2). d′ is the distance in noise widths, ln(b/a)/0.2; a forced choice scores Φ(d′/√2). */
const num = (a, b) => { const sep = Math.abs(Math.log(b / a)); const d = sep / 0.2; return { sep, d, pc: cdfNormal(d / Math.SQRT2) }; };
export const NUMBER = Object.freeze({
  sep: f4(num(8, 9).sep), d: f4(num(8, 9).d), pc: f4(num(8, 9).pc), d80: f4(num(80, 90).d), d12: f4(num(1, 2).d), pc12: f4(num(1, 2).pc),
}); // 0.1178 0.5889 0.6615 0.5889 3.4657 0.9929
export { num as numberD };
