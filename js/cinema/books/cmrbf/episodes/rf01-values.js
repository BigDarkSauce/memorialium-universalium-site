/**
 * Station rf01 (book cmrbf): every number its films and dives show, computed once from js/core/cmrbf/functions.js,
 * js/core/cmrbf/rf01-film.js and the cmrb cores signal.js and gauss.js, then rounded half up for the screen
 * (js/core/cmrb/round.js). Nothing here is typed by hand except the parameters, which are the plan's (section 4, rf01).
 */
import * as F from '../../../../core/cmrbf/functions.js';
import * as R from '../../../../core/cmrbf/rf01-film.js';
import { recurrent, recurrentAt, power, sigmoid } from '../../../../core/cmrb/signal.js';
import { gaussian, peaksOf, midpointCurvature } from '../../../../core/cmrb/gauss.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { fmt, recurrentAt };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ---- canals: what a function is ------------------------------------------------------------------------------------
export const MAPS = F.countFunctions(3, 2); // { total 8, oneToOne 0, onto 6 }
/** The 8 maps {a, b, c} → {0, 1}, as base-2 numerals of length 3 (the order countFunctions walks). */
export const ALL_MAPS = Array.from({ length: MAPS.total }, (_, k) => [k & 1, (k >> 1) & 1, (k >> 2) & 1]);
export const BACK = F.countFunctions(2, 3); // 9 maps, 6 one-to-one

// ---- compose: order matters, and undoing ----------------------------------------------------------------------------
const sq = (x) => x * x; const inc = (x) => x + 1;
export const FG2 = F.compose(sq, inc)(2); // 9
export const GF2 = F.compose(inc, sq)(2); // 5
export const MID = { fg: inc(2), gf: sq(2) }; // 3 and 4
export const DIFFER = R.disagreements(sq, inc, range(-4, 5)).length; // 9 of 10
const inv = F.inverseLinear(2, 1);
export const INV = { at7: inv(7), back: inv(2 * 3 + 1) }; // (7 - 1)/2 = 3

// ---- reading the saturating curve B I/(A + I) ------------------------------------------------------------------------
export const SAT_A = 1; export const SAT_B = 1;
export const sat = (I) => R.saturating(I, SAT_A, SAT_B);
export const SAT_PTS = [0.1, 1, 9, 99].map((I) => ({ I, v: fmt(sat(I), 4) }));
export const SAT_SLOPE = fmt(sat(1e-6) / 1e-6, 4); // B/A

// ---- stones: e from compounding --------------------------------------------------------------------------------------
export const E_N = [1, 10, 100, 1000];
export const E_VALS = E_N.map((n) => F.eLimit(n));
export const E_SHOW = E_VALS.map((v) => fmt(v, 4));
export const E_LIMIT = fmt(F.eLimit(1e6), 4); // 2.7183
export const E_TWICE = fmt(F.eLimit(2), 4); // 2.2500

// ---- halves: half-life at rate 0.1 -------------------------------------------------------------------------------------
export const RATE = 0.1;
export const HALF = Math.log(2) / RATE;
export const HALF_SHOW = fmt(HALF, 4); // 6.9315
export const LN2 = fmt(Math.log(2), 4); // 0.6931
export const LN10 = fmt(Math.log(10), 4); // 2.3026
/** What is left of 1 after k half-lives, computed through the exponential (not by halving). */
export const LEFT = [0, 1, 2, 3, 4].map((k) => Math.exp(-RATE * HALF * k));

// ---- race: e^t against t^5 ---------------------------------------------------------------------------------------------
const et = (t) => Math.exp(t); const t5 = (t) => t ** 5;
export const CROSS = [F.crossing(et, t5, 1, 2), F.crossing(et, t5, 10, 14)];
export const CROSS_SHOW = CROSS.map((c) => fmt(c, 3)); // 1.296, 12.713
export const CROSS4 = CROSS.map((c) => fmt(c, 4));
export const DIPMIN = fmt(5 - 5 * Math.log(5), 4); // -3.0472 at t = 5
export const RACE_T = [2, 4, 6, 8, 10, 12, 14, 16];
/** Heaps on a log scale: their height is the natural log of the value. */
export const RACE = RACE_T.map((t) => ({ t, exp: Math.log(et(t)), pow: Math.log(t5(t)), ahead: et(t) > t5(t) }));
export const E10 = Math.round(et(10)); // 22026

// ---- logs ------------------------------------------------------------------------------------------------------------
export const LOG_STEPS = [1, 2, 4, 8, 16].map((y) => ({ y, ln: fmt(Math.log(y), 4) }));

// ---- powers and the per-unit signal g = f/w ---------------------------------------------------------------------------
export const W3 = [0.25, 1, 4];
export const G_SLOW = W3.map((w) => fmt(F.perUnit(power(0.5), w), 3)); // 2.000 1.000 0.500
export const G_FAST = W3.map((w) => fmt(F.perUnit(power(2), w), 3)); // 0.250 1.000 4.000
export const G_LIN = W3.map((w) => fmt(F.perUnit(power(1), w), 3));

// ---- weir: the threshold ----------------------------------------------------------------------------------------------
export const GAMMA = 0.5;
export const WEIR_W = [0.4, 0.5, 0.6, 0.9];
export const WEIR = WEIR_W.map((w) => ({ w, out: fmt(F.rectify(w, GAMMA), 1) }));

// ---- fates: the recurrent shunting loop of c03 ------------------------------------------------------------------------
export const X0 = Object.freeze([0.30, 0.25, 0.20, 0.05, 0.02]);
export const LOOP = Object.freeze({ A: 0.1, B: 1, dt: 0.01, T: 400 });
export const SIGNALS = Object.freeze([
  { id: 'lin', name: 'linear  w', f: power(1) },
  { id: 'slow', name: 'slower  √w', f: power(0.5) },
  { id: 'fast', name: 'faster  w²', f: power(2) },
  { id: 'sig', name: 'sigmoid  K = 0.2', f: sigmoid(0.2) },
]);
/** The run for a signal (signal.recurrent caches it by signal and start: 40 000 RK4 steps the first time only). */
export const runOf = (f, x0 = X0) => recurrent([...x0], f, LOOP);
export const fateOf = (s) => runOf(s.f).x;
export const FATE_SHOW = (s) => fateOf(s).map((v) => fmt(v, 3));
export const TOTAL = (s) => fmt(runOf(s.f).total, 3);
export const LIN_SHARES = () => runOf(power(1)).ratios.map((v) => fmt(v, 4));
export const X0_SHARES = X0.map((v) => fmt(v / X0.reduce((a, b) => a + b, 0), 4));

// ---- the hold: dials for p and K ---------------------------------------------------------------------------------------
const powers = new Map(); const sigmoids = new Map();
export const powerOf = (p) => { const k = Math.round(p * 100); if (!powers.has(k)) powers.set(k, power(k / 100)); return powers.get(k); };
export const sigmoidOf = (K) => { const k = Math.round(K * 100); if (!sigmoids.has(k)) sigmoids.set(k, sigmoid(k / 100)); return sigmoids.get(k); };

// ---- gate: the sigmoid --------------------------------------------------------------------------------------------------
export const K = 0.2; export const N = 2;
export const HILL_W = [0.1, 0.2, 0.4];
export const HILL = HILL_W.map((w) => fmt(F.hill(w, K, N), 3)); // 0.200 0.500 0.800
export const LOGI_X = [-2, 0, 2];
export const LOGI = LOGI_X.map((x) => fmt(F.logistic(x), 4)); // 0.1192 0.5000 0.8808
export const LOGI_SUM = fmt(F.logistic(-2) + F.logistic(2), 4);
export const g = (w) => F.perUnit((v) => F.hill(v, K, N), w);
export const G_PEAK = fmt(g(K), 3); // 2.500
export const G_ROW_W = [0.1, 0.15, 0.2, 0.25, 0.4];
export const G_ROW = G_ROW_W.map((w) => fmt(g(w), 3));
export const SLOPE = fmt(F.hillSlope(K, N), 3); // 2.500
export const STEEP_N = [1, 2, 4, 8];
export const STEEP_SLOPE = STEEP_N.map((n) => fmt(F.hillSlope(1, n), 2)); // K = 1: 0.25 0.50 1.00 2.00

// ---- bucket: saturating is not sigmoid ----------------------------------------------------------------------------------
export const BUCKET_I = [0.1, 1, 10];
export const BUCKET_G = BUCKET_I.map((I) => fmt(R.saturating(I, 1, 1) / I, 4)); // 0.9091 0.5000 0.0909

// ---- dive 1: bumps and hats -----------------------------------------------------------------------------------------------
export const GF = F.gaussianFacts(1);
export const FWHM = fmt(GF.fwhm, 4); export const INFL = fmt(GF.inflectionHeight, 4); export const AREA = fmt(GF.area, 4);
export const SIGMA = 0.5;
const peakPair = (D) => peaksOf([{ mu: -D / 2, sigma: SIGMA }, { mu: D / 2, sigma: SIGMA }], { lo: -2, hi: 2, step: 0.001 });
export const FAR = peakPair(1.5); // two peaks ±0.732
export const FAR_X = fmt(FAR[1].x, 3); export const FAR_H = fmt(FAR[1].y, 3);
export const FAR_MID = fmt(R.twoBumps(0, 1.5, SIGMA), 3); // 0.649
export const NEAR = peakPair(0.8); export const NEAR_H = fmt(NEAR[0].y, 3); // one peak, 1.452
/** A shown number with the minus sign (−), not a hyphen: the value is unchanged. */
export const minus = (s) => String(s).replace(/^-/, '−');
export const CURV_NEAR = fmt(midpointCurvature(0.4, SIGMA), 3); // -2.091
export const CURV_EDGE = fmt(midpointCurvature(0.5, SIGMA), 4); // 0.0000
/** Peaks counted on a grid for D = 0.1 .. 2.0 (an independent count, not the rule). */
export const SEPS = range(1, 20).map((k) => k / 10);
export const COUNTS = SEPS.map((D) => R.gridMaxima((x) => R.twoBumps(x, D, SIGMA), -3, 3, 1e-4).length);
export const dogAt = (x) => F.dog(x, 1, 3, 1 / 3);
export const DOG_AREA = fmt(R.riemann(dogAt, -40, 40, 1e-3), 4); // 0.0000
export const DOG_ZERO = fmt(R.bisect(dogAt, 0.5, 2.5), 4); // 1.5722
export const DOG_CENTRE = fmt(dogAt(0), 4); // 0.6667
const trough = R.bisect((x) => (dogAt(x + 1e-6) - dogAt(x - 1e-6)), 2, 4);
export const DOG_TROUGH = { x: fmt(trough, 4), y: fmt(dogAt(trough), 4) }; // 2.7232, -0.1962
export const FLOOD = fmt(R.riemann((y) => dogAt(y) * 5, -40, 40, 1e-3), 4); // a flood of level 5: 0.0000
/** The response of the hat to a step (1 on the left, 2 on the right): the running sum of the kernel. */
export const stepResp = (x) => R.riemann((y) => dogAt(y) * (x - y > 0 ? 2 : 1), -40, 40, 2e-3);
export const gauss = (x, s = 1) => gaussian(x, 0, s);

// ---- dive 2: which curve may be a signal ----------------------------------------------------------------------------------
export const X0_BG = Object.freeze(X0.map((v) => v + 0.1));
export const bgRun = () => runOf(power(1), X0_BG);
export const TINY = Object.freeze(X0.map((v) => v / 30));
export const tinyRun = () => runOf(power(1), TINY);
export const thrLin = (w) => F.rectify(w, 0.1);
export const falling = (w) => 1 / (1 + 10 * w);
export const UNBOUNDED_W = [1, 10, 100];
export const UNBOUNDED = UNBOUNDED_W.map((w) => fmt(F.rectify(w, GAMMA), 1)); // 0.5 9.5 99.5
export const BOUNDED = UNBOUNDED_W.map((w) => fmt(F.hill(F.rectify(w, GAMMA), K, N), 4)); // threshold-sigmoid
export const SHARED = { slow: fmt(R.sharedLevel(5, power(0.5)), 4), fast: fmt(R.sharedLevel(1, power(2)), 4), sig: fmt(R.sharedLevel(3, sigmoid(0.2)), 4) };
