/**
 * Station rf22 (book cmrbf): every number its films show, computed from js/core/cmrbf/eye.js, the station's own
 * js/core/cmrbf/rf22-film.js, fourier.js and the read-only cmrb shunting.js, rounded half up for the screen. Each value comes
 * from the room, lens, mosaic, mound, funnels or window its scene draws. Nothing is typed by hand but the inputs (the study's
 * worked examples and the external anatomical figures, said on screen as such).
 */
import * as E from '../../../../core/cmrbf/eye.js';
import * as F from '../../../../core/cmrbf/rf22-film.js';
import * as Fo from '../../../../core/cmrbf/fourier.js';
import * as Sh from '../../../../core/cmrb/shunting.js';
import { fmt } from './rf07-values.js';

export { E, F, Fo, Sh, fmt };
const f1 = (x) => fmt(x, 1); const f2 = (x) => fmt(x, 2); const f3 = (x) => fmt(x, 3); const f4 = (x) => fmt(x, 4);
export const vec = (v, d = 3) => `(${v.map((x) => fmt(x, d)).join(', ')})`;

// ---- optics: the room and its lens ----------------------------------------------------------------------------------------------
export const FOCAL = 17; // mm, the reduced eye [ext]
export const DIST = Object.freeze([Infinity, 1000, 250]); // mm
export const LENS = Object.freeze({
  di: DIST.map((d) => f2(E.thinLens(FOCAL, d))), // 17.00 17.29 18.24
  shift: f2(E.thinLens(FOCAL, 250) - FOCAL), // 1.24
  virt: f2(E.thinLens(FOCAL, 10)), // −24.29
  adds: f1(40 + 20), // powers add: 60.0 (a 40 D and a 20 D lens)
});
/** The derivation's drawing in the room (our scale): focal length 0.55, the candle 0.85 before the lens, 0.5 tall. */
export const DRAW = Object.freeze({ f: 0.55, d: 0.85, h: 0.5, di: E.thinLens(0.55, 0.85), shown: f2(E.thinLens(0.55, 0.85)) }); // 1.56
export const EYE = Object.freeze({
  power: f2(E.power(FOCAL / 1000)), // 58.82
  near25: f2(F.focusPower(0.25) - F.focusPower(Infinity)), // 4.00
  total25: f2(F.focusPower(0.25)), // 62.82
  amps: [15, 10, 4, 1], nearCm: [15, 10, 4, 1].map((a) => f1(F.nearPoint(a))), // 6.7 10.0 25.0 100.0
  far18: f1(F.farPoint(18) / 10), // 30.6 cm
  glasses: f2(-1000 / F.farPoint(18)), // −3.27
  person: f2(Math.abs(F.imageHeight(1.8, 10))), // 3.06
});

// ---- angle, sampling, acuity --------------------------------------------------------------------------------------------------
export const MMDEG = E.retinalMmPerDeg();
export const ANGLE = Object.freeze({
  thumb: f3(E.visualAngle(2, 60)), moon: f4(E.visualAngle(3474.8, 384400)), mmdeg: f3(MMDEG),
  thumbMm: f3(E.visualAngle(2, 60) * MMDEG), moonMm: f3(E.visualAngle(3474.8, 384400) * MMDEG),
  ratio: f2(E.visualAngle(2, 60) / E.visualAngle(3474.8, 384400)),
  smallErr: fmt(((2 / 60) * (180 / Math.PI) - E.visualAngle(2, 60)) / E.visualAngle(2, 60) * 1e5, 2), // relative error × 10⁻⁵
}); // 1.910 0.5179 0.297 0.567 0.154 3.69
export const SPACING_MM = 0.0025; // 2.5 µm [ext]
export const ARCMIN = (SPACING_MM / MMDEG) * 60;
export const RATE = 60 / ARCMIN; // samples per degree
export const MOSAIC = Object.freeze({
  arcmin: f3(ARCMIN), rate: f2(RATE), nyq: f1(E.nyquist(SPACING_MM)), // 0.506 118.68 59.3
  a80: f1(Fo.alias(80, RATE)), a100: f1(Fo.alias(100, RATE)), // 38.7 18.7
  rf17: f1(Fo.nyquistCpd(0.5)), // 60.0 at rf17's round 0.5 arcmin
});
export const LETTER = Object.freeze({
  h: f2(F.snellen(6000, 5)), stroke: f3(F.snellen(6000, 1)), cpd: f1(60 / 2), half: f2(30 / E.nyquist(SPACING_MM)), // 8.73 1.745 30.0 0.51
  ecc: [2, 5, 10], res: [2, 5, 10].map((e) => f3(F.resolution(e))), // 0.273 0.130 0.070
});

// ---- the receptive field: the mound and its balance ------------------------------------------------------------------------------
export const SC = 1; export const SS = 3;
export const BEST = E.dogBestRadius(SC, SS);
export const DOG = Object.freeze({
  r2: f4(BEST * BEST), best: f4(BEST), best3: f3(BEST), peak: f3(E.dogDisk(BEST, SC, SS)), // 4.9438 2.2235 2.223 0.675
  at: [1, 6, 10].map((r) => f4(E.dogDisk(r, SC, SS))), // 0.3394 0.1353 0.0039
  scan: f4(F.diskScan(SC, SS).r), // 2.2235
  k17: f4(Fo.dogPeak(SC, SS)), g17: f3(Fo.dogResponse(Fo.dogPeak(SC, SS), SC, SS)), three: f4(3 * Fo.dogPeak(SC, SS)), // 0.7412 0.675 2.2235
  weak: f3(E.dogBestRadius(SC, SS, 0.8)), weakPeak: f3(E.dogDisk(E.dogBestRadius(SC, SS, 0.8), SC, SS, 0.8)), weakFlat: f3(E.dogDisk(Infinity, SC, SS, 0.8)), // 2.334 0.725 0.200
});
const SH = [1, 10, 100].map((k) => Sh.equilibrium([1, 2, 1].map((x) => x * k), { A: 1, B: 1 }).x);
export const CONTRAST = Object.freeze({ x: SH.map((x) => vec(x, 3)), mid: SH.map((x) => f3(x[1])) }); // (0.200, 0.400, 0.200) …

// ---- dive 1: photoreceptors ----------------------------------------------------------------------------------------------------------
const MET = F.metamer(570, 530, 600);
export const PHOTO = Object.freeze({
  u600: f3(E.univariance(600)), u530: f3(E.univariance(530)), u528: f3(E.univariance(528)), // 1.296 1.260 1.296
  lm: [530, 600].map((l) => { const c = F.cones(l); return f3(c[0] / c[1]); }), // 0.796 1.844
  met: MET.amounts.map(f3), metL: f4(MET.catches[0]), metM: f4(MET.catches[1]), // 0.412 0.863 0.9928 0.7717
  decades: fmt(Math.log10(1e6 / 1e-6), 0), // 12 (luminances 10⁻⁶ to 10⁶ [ext])
  nr: [[1, 1], [10, 1], [100, 1], [100, 100], [1000, 100]].map(([i, s]) => f3(E.nakaRushton(i, s))), // 0.500 0.909 0.990 0.500 0.909
  factor: fmt(F.usefulRange().factor, 0), dec: f2(F.usefulRange().decades), // 81 1.91
  weber: f2(100 * F.weberStep()), // 4.08
  shunt: f3(Sh.equilibrium([10], { A: 1, B: 1 }).x[0]), // 0.909
  rodsCones: fmt(120 / 6, 0), curcio: fmt(92 / 4.6, 0), perFibre: fmt((120 + 6) / 1.2, 0), // 20 20 105
  pool: fmt(F.pooled(100).snr, 0), // 10
});

// ---- dive 2: the broken image ---------------------------------------------------------------------------------------------------------
const SAC = F.saccades(3, 0.04, 16);
export const BROKEN = Object.freeze({
  w: f2(E.blindWidth(5.5, 100)), h: f2(E.blindWidth(7.5, 100)), w2: f1(E.blindWidth(5.5, 200)), h2: f1(E.blindWidth(7.5, 200)), disc: f2(1.76 / MMDEG), // 9.61 13.11 5.93
  flight: fmt(100 * SAC.flight, 0), fix: fmt(1000 * SAC.fixation, 0), day: String(SAC.perDay), // 12 293 172800
});
