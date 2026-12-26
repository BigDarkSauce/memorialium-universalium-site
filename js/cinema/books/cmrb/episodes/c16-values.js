/**
 * Film c16 (book cmrb) and its dives: every number they show, computed once at import by js/core/cmrb (motor, audio and
 * c16-toys) and shown with fmt (half up on the decimal value). Our own parameters are named here and labelled on screen as
 * our models: alpha = 30 and the gains of the full VITE runs, the toy G = g t, the hold's tracks, the resonance toy of the
 * continuity illusion, the sieve's tolerance, the opponent ITD width, the DIRECT arm, the DIVA regions, the FLETE springs,
 * NormNet's plates and the list code's gradient.
 */
import * as M from '../../../../core/cmrb/motor.js';
import * as Au from '../../../../core/cmrb/audio.js';
import * as T from '../../../../core/cmrb/c16-toys.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { M, Au, T };
export const DEG = Math.PI / 180;
export const f0 = (x) => fmt(x, 0);
export const f1 = (x) => fmt(x, 1);
export const f2 = (x) => fmt(x, 2);
export const f3 = (x) => fmt(x, 3);
/** Half up to d decimals with trailing zeros dropped (1.15, 1.0375, 0.0188). */
export const fmtTrim = (x, d = 4) => fmt(x, d).replace(/\.?0+$/, '');
/** A number with a true minus sign. */
export const mn = (x, d = 2) => { const s = fmt(x, d); return s.startsWith('-') ? `−${s.slice(1)}` : s; };

// ---------------- bow: D = T - P and the population vector (ch12.C) -------------------------------------------------------
export const BOW_T = Object.freeze([1, 0.5, 0.2]);
export const BOW_P = Object.freeze([0.2, 0.5, 0.7]);
export const BOW_D = Object.freeze(M.difference(BOW_T, BOW_P));
export const POP3 = M.populationVector([1, 0.5, 0.5], [0, 120, 240]);
export const PREFS8 = Object.freeze([0, 45, 90, 135, 180, 225, 270, 315]);
export const MOVE8 = 60;
export const RATES8 = Object.freeze(M.cosineRates(MOVE8, PREFS8));
export const POP8 = M.populationVector(RATES8, PREFS8);

// ---------------- yoke: synergy, synchrony, speed (ch12.D) ---------------------------------------------------------------
export const SYNC = Object.freeze(M.synchrony([1, 3], M.goIntegral({ g: 1, p: 0 }, Math.LN2)));
export const LN2 = Math.LN2;
export const TRACKS = Object.freeze([1, 2, 3]);
/** The toy G = g t on the tracks: fraction left exp(-g t^2 / 2), the same for every track. */
export const YOKE_G = 4;
export const left = (g, t) => Math.exp(-M.goIntegral({ g, p: 1 }, t));
export const TOY4 = M.toy(YOKE_G);
export const TOY4_3 = M.toy(YOKE_G, 3);
export const E_HALF = Math.exp(-0.5);
/** Three joints of the full model (alpha 30, G = 20 t): their fractions at t = 0.2 agree. */
export const FULL3 = M.viteRun({ alpha: 30, g: 20, T: [1, 0.4, -0.6], P0: [0, 0, 0], dt: 1e-3, tEnd: 1 });
export const FULL3_AT = Object.freeze(M.viteAt(FULL3, 0.2).P.map((p, i) => p / [1, 0.4, -0.6][i]));

// ---------------- continuity (ch12.K): our resonance toy ------------------------------------------------------------------
export const RES = T.RES;
export const R_TONE = T.steady(RES.tone);
export const R_NOISE = T.steady(RES.noise);
export const BUILD = T.buildTime();
export const BUILD08 = T.buildTime(0.8);
export const HOLD_N = T.holdWindow(RES.noise);
export const HOLD_S = T.holdWindow(RES.silence);
export const MID = 0.3;
export const COND = Object.freeze([
  T.continuity({ middle: 'noise', second: true, mid: MID }),
  T.continuity({ middle: 'noise', second: false, mid: MID + 0.6, tail: 0.3 }),
  T.continuity({ middle: 'silence', second: true, mid: MID }),
]);
/** Condition 2 decided: with no second tone the resonance has fallen below threshold this long after the noise began. */
export const COND2_FALL = T.crossing(T.resonanceRun([[1, 1], [RES.noise, 2]]), RES.theta, 'down', 1) - 1;
/** After 0.3 of noise, the second tone lifts r back to 0.8 in REBOOST (against BUILD08 from scratch). */
export const REBOOST = T.crossing(COND[0].run, 0.8, 'up', 1 + MID) - (1 + MID);
export const LONG = T.continuity({ middle: 'noise', second: true, mid: 0.6 });

// ---------------- harmonic sieve (ch12.L) ----------------------------------------------------------------------------------
export const H220 = Au.harmonics(220, 4);
export const SIEVE_FULL = Au.sieve([220, 440, 660]);
export const SIEVE_MISS = Au.sieve([440, 660, 880]);
export const SHIFTED = Object.freeze(Au.shiftedComplex(100, 20, [10, 11, 12]));
export const DEBOER = Au.deBoerPitch(SHIFTED);
export const SIEVE_SHIFT = Au.sieve(SHIFTED, { lo: 60, hi: 200 });
export const CANDS = Object.freeze([110, 165, 220, 330, 440]);
const scoreAt = (comps, p) => Au.sieve(comps, { lo: p, hi: p }).score;
export const SCORES_FULL = Object.freeze(CANDS.map((p) => scoreAt([220, 440, 660], p)));
export const SCORES_MISS = Object.freeze(CANDS.map((p) => scoreAt([440, 660, 880], p)));

// ---------------- tug of war (ch12.O) -------------------------------------------------------------------------------------
export const ITD_MS = Au.itd(0.2) * 1000;
export const PHASE_HZ = Au.phaseLimit(Au.itd(0.2));
export const WOOD90 = Au.woodworth(Math.PI / 2) * 1000;
export const WAVE1500 = 343 / 1500;
export const ITD_S = 0.15; // ms, our opponent width
/** Source azimuth (deg, right positive) -> Woodworth ITD (ms) -> opponent balance. */
export const knotFor = (deg, o = {}) => T.opponentITD(Au.woodworth(deg * DEG) * 1000, { s: ITD_S, ...o }).balance;
export const AZ = Object.freeze([-60, -20, 0, 30, 70]);
export const KNOTS = Object.freeze(AZ.map((a) => knotFor(a)));

// ---------------- dive 1: velocity profiles, VAM, FLETE (ch12.E-G) --------------------------------------------------------
export const ALPHA = 30;
export const GAINS = Object.freeze([5, 20, 80, 320]);
export const SR_RUNS = Object.freeze(GAINS.map((g) => M.viteRun({ alpha: ALPHA, g, p: 1, T: [1], P0: [0], dt: 1e-4, tEnd: 6 })));
export const SIZE1 = M.viteRun({ alpha: ALPHA, g: 20, T: [1], P0: [0], dt: 1e-4, tEnd: 3 });
export const SIZE2 = M.viteRun({ alpha: ALPHA, g: 20, T: [2], P0: [0], dt: 1e-4, tEnd: 3 });
export const TOY_SR = M.toy(20).SR;
export const ONSETS = Object.freeze([0.1, 0.2, 0.3, 0.5]);
export const SWITCH = Object.freeze(ONSETS.map((onset) => M.switchGain({ alpha: ALPHA, g: 20, onset, dt: 1e-4 })));
export const BOOK_SWITCH = M.switchGain({ alpha: ALPHA, g: 20, target: 2.3, dt: 1e-4 });
/** Drawn curves (coarser runs, the same law): speed against time. */
export const curveRun = (o) => M.viteRun({ alpha: ALPHA, p: 1, T: [1], P0: [0], dt: 1e-3, tEnd: 2, sampleDt: 0.01, ...o });
export const VAM1 = M.vamTrials({ z0: 1.3, k: 1, eps: 0.5, postures: [1], trials: 6 });
export const VAM5 = M.vamTrials({ z0: 1.3, k: 0.8, eps: 0.5, postures: [0.2, 0.5, 0.9, 0.4, 0.7], trials: 200 });
export const FLETE_X = 0.4;
export const FLETE_SOFT = T.fleteCommands(FLETE_X, 2);
export const FLETE_STIFF = T.fleteCommands(FLETE_X, 6);
export const LOAD = 1.2;
export const SAG_SOFT = T.fleteUnderLoad(FLETE_SOFT.a, FLETE_SOFT.b, -LOAD) - FLETE_X;
export const SAG_STIFF = T.fleteUnderLoad(FLETE_STIFF.a, FLETE_STIFF.b, -LOAD) - FLETE_X;

// ---------------- dive 2: DIRECT, DIVA, neglect (ch12.H-J) ----------------------------------------------------------------
export const ARM = Object.freeze({ l1: 0.3, l2: 0.3, theta0: [0.6, 1.2], target: [0.05, 0.55], step: 0.0005 });
export const REACH_TOOL = M.directReach({ ...ARM, tool: 0.15 });
export const REACH_BARE = M.directReach({ ...ARM, tool: 0, target: [0.05, 0.4] });
export const PHASE3_MISDIRECTION = 10.8; // phase3's figure, from a setup it did not record (02-POLISH)
export const REGIONS = Object.freeze([[0.2, 0.5], [0.4, 0.9], [0.1, 0.3]]);
export const DIVA_LOW = Object.freeze(M.divaReach(REGIONS, 0));
export const DIVA_HIGH = Object.freeze(M.divaReach(REGIONS, 1));
export const NEGLECT_G = 0.5;
export const NEG_AZ = Object.freeze([-60, -20, 0, 20, 60]);
export const NEG_HEALTHY = Object.freeze(NEG_AZ.map((a) => knotFor(a)));
export const NEG_LESION = Object.freeze(NEG_AZ.map((a) => knotFor(a, { gainL: NEGLECT_G })));

// ---------------- dive 3: strips, chunks, normalisation (ch12.M, N, P, Q) ------------------------------------------------
export const MIX = Object.freeze([200, 400, 600, 800, 310, 620, 930]);
export const STREAMS = Au.streams(MIX, { strips: 3 });
export const ORDER_W = Object.freeze([0.4, 0.3, 0.2, 0.1]); // our primacy gradient
export const ORDER_A = T.orderCodes([0, 1, 2, 3], 4, ORDER_W);
export const ORDER_B = T.orderCodes([3, 1, 2, 0], 4, ORDER_W);
export const PB_F1 = Object.freeze([730, 850, 1030]);
export const PB_F2 = Object.freeze([1090, 1220, 1370]);
export const PB_RAW = Au.spread(PB_F2.map(Math.log2));
export const PB_REL = Object.freeze(Au.normalizeToAnchor(PB_F2, PB_F1));
export const PB_NORM = Au.spread(PB_REL);
export const PLATES = Object.freeze(PB_F1.map((a) => T.plateFor(a)));
export const PLATE_F2 = Object.freeze(PB_F1.map((a, i) => T.plateNormalize([PB_F2[i]], a)[0]));
export const PLATE_SPREAD = Au.spread(PLATE_F2);
