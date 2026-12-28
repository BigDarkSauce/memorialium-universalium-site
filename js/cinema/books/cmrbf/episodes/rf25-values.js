/**
 * Station rf25 (book cmrbf): every number its films show, computed from js/core/cmrbf/hearing.js, the station's own
 * js/core/cmrbf/rf25-film.js and the read-only cmrb core audio.js, rounded half up for the screen. Typed by hand are only the
 * inputs and the measured constants, each labelled where it is shown: c = 343 m/s (dry air at 20 °C), p₀ = 20 µPa, Greenwood's
 * human constants (Sridhar, Stakhovskaya and Leake 2006), the human organ of Corti's mean length 33.31 mm (seven cochleae, the
 * same paper), the ERB formula of Glasberg and Moore (1990, moderate levels), the head radius 8.75 cm (Woodworth's, as Hartmann
 * and Macaulay 2014 use), the formants of Peterson and Barney (1952, men), and our own model choices (the sieve's tolerance 0.03
 * octave, the claim 0.02 octave, the toy's delays).
 */
import * as H from '../../../../core/cmrbf/hearing.js';
import * as F from '../../../../core/cmrbf/rf25-film.js';
import * as A from '../../../../core/cmrb/audio.js';
import { fmt } from './rf07-values.js';

export { H, F, A, fmt };
const f1 = (x) => fmt(x, 1); const f2 = (x) => fmt(x, 2); const f3 = (x) => fmt(x, 3); const f4 = (x) => fmt(x, 4);
export const C = H.SPEED_OF_SOUND; // 343 m/s, dry air at 20 °C

// ---- waves ------------------------------------------------------------------------------------------------------------------------
export const WAVE = Object.freeze({
  c20: f1(F.speedOfSound(20)), // 343.2
  lam: [20, 1000, 20000].map((f) => H.wavelength(f)), // m
  lamTxt: [f2(H.wavelength(20)), f3(H.wavelength(1000)), f1(100 * H.wavelength(20000))], // 17.15 m, 0.343 m, 1.7 cm
  shown: [500, 1000].map((f) => f3(H.wavelength(f))), // 0.686, 0.343
});
export const HEAD = Object.freeze({ cm: 18, f: fmt(C / 0.18, 0), l500: f3(H.wavelength(500)), l5k: f2(100 * H.wavelength(5000)) }); // 1906 Hz; 0.686 m; 6.86 cm

// ---- decibels -----------------------------------------------------------------------------------------------------------------------
export const DB = Object.freeze({
  dbl: f2(H.dbRatio(2, 'pressure')), // 6.02
  ten: f2(H.dbRatio(10, 'intensity')), // 10.00
  two: f2(H.dbRatio(2, 'intensity')), // 3.01
  pa: f2(H.dbSpl(1)), // 93.98
  rungs: [0, 1, 2, 3, 4, 5, 6].map((k) => H.P0 * 10 ** k), // 20 µPa … 20 Pa
  rungDb: [0, 1, 2, 3, 4, 5, 6].map((k) => fmt(H.dbSpl(H.P0 * 10 ** k), 0)), // 0 … 120
});
export const RANGE = Object.freeze({
  far: f2(F.distanceLevel(1, 2)), // −6.02
  half: f2(H.dbRatio(0.5, 'pressure')), // −6.02
  p: fmt(10 ** (120 / 20), 0), i: '10¹²', // 1000000 (a million) and a million million
  oct: f2(Math.log2(20000 / 20)), // 9.97
  beads: [16, 4], // 16 grains in the near window become 4 in the far one: the area 4πr² is four times larger
});

// ---- the cochlea ----------------------------------------------------------------------------------------------------------------------
export const GW = H.GREENWOOD_HUMAN;
export const XS = Object.freeze([0, 0.25, 0.5, 0.75, 1]);
export const MAP = Object.freeze({
  f: XS.map((x) => f1(H.greenwood(x))), // 19.8 408.5 1710.3 6070.8 20677.1
  k1: f3(H.greenwoodInverse(1000)), // 0.400
  oct: f4(Math.log10(2) / GW.a), // 0.1433
  mm: f2((33.31 * Math.log10(2)) / GW.a), // 4.77 mm of a 33.31 mm organ of Corti
  len: '33.31',
});
export const ERB_F = Object.freeze([100, 1000, 4000]);
export const BAND = Object.freeze({
  erb: ERB_F.map((f) => f1(F.erb(f))), // 35.5 132.6 456.5
  upTo: String(F.resolvedUpTo(200)), // 8
  mm: f2(33.31 * F.erbPlaceWidth(1000)), // ~0.80 mm of membrane a band at 1 kHz
  e8: f1(F.erb(1600)), e9: f1(F.erb(1800)), // 197.4 < 200; 221.0 > 200
});
const RECT = F.rectified(100000);
export const RECTV = Object.freeze({ mean: f4(RECT.mean), first: f4(RECT.first), second: f4(RECT.second), pi: f4(1 / Math.PI), two: f4(2 / (3 * Math.PI)) }); // 0.3183 0.5000 0.2122

// ---- harmonics and the sieve -------------------------------------------------------------------------------------------------------
const HM = A.harmonics(220, 3);
export const HARM = Object.freeze({ f: HM.freqs, log2: HM.log2.map(f3), gaps: A.harmonics(220, 4).gaps.map(f3) }); // 0 1 1.585; 1 0.585 0.415
export const MISS = Object.freeze([400, 600, 800, 1000]);
export const SIEVE = Object.freeze({
  full: f2(A.sieve([220, 440, 660]).pitch), // 220.00
  miss: f2(A.sieve(MISS).pitch), // 200.00
  s100: f3(F.sieveScoreAt(MISS, 100)), s200: f3(F.sieveScoreAt(MISS, 200)), s400: f3(F.sieveScoreAt(MISS, 400)), // 1.578 2.232 1.707
});
export const SHIFT = Object.freeze({ comps: A.shiftedComplex(200, 30, [4, 5, 6]), deBoer: f1(A.deBoerPitch(A.shiftedComplex(200, 30, [4, 5, 6])).pitch), ratio: f2(1030 / 200), sieve: f2(A.sieve(A.shiftedComplex(200, 30, [4, 5, 6])).pitch) }); // 830 1030 1230; 206.0; 5.15; 206.24
/** The twenty test fundamentals of the sieve's claim (100 to 290 Hz) and how many it recovers from harmonics 2 to 5 within 0.5 %. */
export const F0S = Object.freeze(Array.from({ length: 20 }, (_, k) => 100 + 10 * k));
export const SWEEP = Object.freeze({ ok: String(F0S.filter((f0) => Math.abs(A.sieve([2, 3, 4, 5].map((n) => n * f0)).pitch / f0 - 1) < 0.005).length) });

// ---- where (dive 1) -------------------------------------------------------------------------------------------------------------------
export const ITD = Object.freeze({
  path: f3(1000 * A.itd(0.2)), // 0.583 ms
  w30: f3(1000 * A.woodworth(Math.PI / 6)), w90: f3(1000 * A.woodworth(Math.PI / 2)), // 0.261 0.656
  straight: f3((1000 * 2 * F.HEAD_R) / C), // 0.510
  low90: f3(1000 * F.woodworthLow(Math.PI / 2)), // 0.765
  lim: f1(A.phaseLimit(A.itd(0.2))), lim90: f1(A.phaseLimit(A.woodworth(Math.PI / 2))), // 857.5 762.4
});
export const JEF = Object.freeze({ toy: F.jeffress(0.2, 7, 0.1), gaps: F.jeffress(0.2, 7, 0.1).gaps.map(f2), and: [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => f1(F.coincide(a, b))) });

// ---- tunes (dive 2) -------------------------------------------------------------------------------------------------------------------
export const MIX = Object.freeze([200, 310, 400, 600, 620, 800, 930]);
const ST = A.streams([...MIX]);
export const STREAMS = Object.freeze({ s: ST, p1: f1(ST[0].pitch), p2: f1(ST[1].pitch), m1: ST[0].members, m2: ST[1].members, alone: f2(A.sieve([200, 400, 600, 800]).pitch) });
/** A at 1000 Hz, B a few semitones up: the frequency ratio and the separation in ERB-numbers (Cams). */
export const SEMI = Object.freeze([3, 12]);
export const ABA = Object.freeze({ B: SEMI.map((s) => f1(1000 * 2 ** (s / 12))), cams: SEMI.map((s) => f2(F.erbNumber(1000 * 2 ** (s / 12)) - F.erbNumber(1000))) });
export const VOWEL = Object.freeze({ heed: [270, 2290], hod: [730, 1090] });
export const FORM = Object.freeze({
  h100: F.nearestHarmonics(100, VOWEL.hod), h200: F.nearestHarmonics(200, VOWEL.hod), // 700 1100; 800 1000
  rHeed: f3(Math.log2(2290 / 270)), rHod: f3(Math.log2(1090 / 730)), // 3.084 0.578
  scaled: f3(Math.log2((1.2 * 2290) / (1.2 * 270))), // 3.084
});
void f4;
