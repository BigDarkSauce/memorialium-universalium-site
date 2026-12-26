/**
 * Film c12 (book cmrb), "Object motion", and its dives: every number they show, computed once at import by js/core/cmrb
 * (gwave, motion, gauss, gate, dipole, signal, c12-motion) and printed with fmt (half up on the decimal value). Our own
 * parameters are named here and labelled on screen as our models: the toy weights (tau = 100 ms), the flash cell
 * (A = 10/s, T = 50 ms), the capture line, the scale widths, the transparency weights, the MODE inputs, the priors.
 */
import * as W from '../../../../core/cmrb/gwave.js';
import * as M from '../../../../core/cmrb/motion.js';
import * as Sg from '../../../../core/cmrb/signal.js';
import * as C from '../../../../core/cmrb/c12-motion.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { W, M, Sg, C };
export const f0 = (x) => fmt(x, 0);
export const f1 = (x) => fmt(x, 1);
export const f2 = (x) => fmt(x, 2);
export const f3 = (x) => fmt(x, 3);
/** A signed number with a true minus sign. */
export const sg = (x, d = 2) => { const s = fmt(x, d); return s.startsWith('-') ? `−${s.slice(1)}` : (Number(s) > 0 ? `+${s}` : s); };
export const vec = (v, d = 2) => `(${v.map((x) => { const s = fmt(Math.abs(x) < 1e-12 ? 0 : x, d); return s.startsWith('-') ? `−${s.slice(1)}` : s; }).join(', ')})`;
export const ms = (s, d = 1) => fmt(1000 * s, d);

// ---------------- two rivers: opponent directions through habituative gates (ch08.A) ------------------------------------
export const DIPOLE = Object.freeze({ A: 1, B: 1, J: 1, I: 2 });
export const MAE = M.transparencyDipole(DIPOLE);

// ---------------- barber pole: the normal component and the barberpole vote (ch08.C) -------------------------------------
export const LINE45 = M.normalComponent([1, 0], 45);
export const POLE = Object.freeze({ width: 1, height: 3, phiDeg: 45 });
export const POLE_VOTE = M.barberpole(POLE);
export const POLE_RATIO = POLE_VOTE.vertical / POLE_VOTE.horizontal;

// ---------------- regimes and the G-wave preview (ch08.D) ---------------------------------------------------------------
export const TAU = 0.1;
export const T_HALF = TAU * Math.LN2;
export const MID_L = Object.freeze([0.5, 1, 1.5, 1.9]);
export const MID_SPEED = MID_L.map((L) => W.toyMidSpeed(L, 1, TAU));

// ---------------- formotion (ch08.E) ------------------------------------------------------------------------------------
export const FRAME1 = Object.freeze(['disc', 'disc', 'disc', 'disc']);
export const FRAME2 = Object.freeze(['line', 'line', 'line', 'line', 'line', 'line', 'line', 'line']);
export const SHARED_ELEMENTS = FRAME1.filter((e) => FRAME2.includes(e)).length;
export const SQUARE_SHIFT = 1.5; // the illusory square's shift between frames, in kernel widths K = 1 [ours]

// ---------------- plaid and tilted lines (ch08.J) -----------------------------------------------------------------------
export const PLAID = M.intersectionOfConstraints([{ normalDeg: 45, speed: 1 }, { normalDeg: -45, speed: 1 }]);
export const PLAID_SPEED = Math.hypot(...PLAID);
export const TILTS = Object.freeze([15, 30, 45, 60]);
export const TILT_COS = TILTS.map((t) => Math.cos((t * Math.PI) / 180));
export const TILT_SPEED = TILTS.map((t) => M.tiltedLineSpeed(t));

// ---------------- capture (ch08.L) --------------------------------------------------------------------------------------
export const CAPTURE = M.capture({ n: 20, thetaDeg: 45 });

// ---------------- tuning forks: capture and priming (ch08.M) ------------------------------------------------------------
export const FORK = Object.freeze({ g: 0.5, k: 1 });
export const TRUTH = Object.freeze([
  { row: 'bottom-up only', a: C.primeMatch({ b: 1, ...FORK }) },
  { row: 'top-down only', a: C.primeMatch({ b: 0, t: 1, ...FORK }) },
  { row: 'both, matching', a: C.primeMatch({ b: 1, t: 1, ...FORK }) },
  { row: 'both, conflicting', a: C.primeMatch({ b: 1, c: 1, ...FORK }) },
]);

// ---------------- c12d1: the G-wave step by step (ch08.F-G) -------------------------------------------------------------
export const FLASH = Object.freeze({ A: 10, J: 1, T: 0.05 });
export const X_T = C.flashCell(FLASH.T, FLASH);
export const PEAK_TIMES = Object.freeze([0.01, 0.03, 0.05, T_HALF, 0.09, 0.12, 0.2]);
export const PEAKS_15 = PEAK_TIMES.map((t) => { const { x0, xL } = W.toyWeights(t, TAU); return W.peak(1.5, 1, xL / x0).w; });
export const G25 = Object.freeze({ end: W.Gw(0, 1, 1, 2.5, 1), mid: W.Gw(1.25, 1, 1, 2.5, 1) });
export const G15 = Object.freeze({ end: W.Gw(0, 1, 1, 1.5, 1), mid: W.Gw(0.75, 1, 1, 1.5, 1) });
export const G20 = Object.freeze({ end: W.Gw(0, 1, 1, 2, 1), mid: W.Gw(1, 1, 1, 2, 1) });
export const LEAP = W.leap(2.5, 1);
export const SLOPE_L = Object.freeze([1, 1.5, 2, 2.5]);
export const SLOPE_MID = SLOPE_L.map((L) => W.hPrimeMid(L, 1));
export const HALF50 = W.halfTime({ T: FLASH.T, ISI: 0.05, A: FLASH.A });
export const HALF100 = W.halfTime({ T: FLASH.T, ISI: 0.1, A: FLASH.A });
export const HALF_ONSET = W.halfTimeOnset({ T: FLASH.T, onset: 0.05, A: FLASH.A });
export const RUN50 = W.integrateFlashes({ A: FLASH.A, J: FLASH.J, T: FLASH.T, ISI: 0.05, dt: 0.0005, tEnd: 0.3 });
export const SCALES = Object.freeze([0.75, 1, 1.5]);
export const SCALE_L = 1.4;
export const SCALE_TIMES = Object.freeze([0.02, T_HALF, 0.12]);
export const SCALE_ROWS = W.multiScale(SCALE_L, SCALES, SCALE_TIMES, TAU);

// ---------------- c12d2: feature tracking, Korte, Ternus (ch08.B, H, I) -------------------------------------------------
export const ACC = Object.freeze({ A: 10, I: 1, s: 1, d: 0.2, v: 5 });
export const ACC_ALIGNED = C.accumulationPeak({ A: ACC.A, I: ACC.I, dwell: C.dwell({ ...ACC, alphaDeg: 0 }) });
export const ACC_CROSS = C.accumulationPeak({ A: ACC.A, I: ACC.I, dwell: C.dwell({ ...ACC, alphaDeg: 90 }) });
export const EDGE = M.edgeDirection({ polarity: 1, velocity: -1 });
export const EDGE_REV = M.edgeDirection({ polarity: -1, velocity: -1 });
export const L5 = M.level5Channels(6);
export const TERNUS_SHORT = M.ternus({ ISI: 0.01 });
export const TERNUS_LONG = M.ternus({ ISI: 0.2 });
export const TERNUS_REV = M.ternus({ ISI: 0.01, reverse: true });
export const TERNUS_PROFILE = M.ternusProfile(1, [0, 0.5, 1, 1.5, 2]);

// ---------------- c12d3: scales, line motion, slow capture (ch08.K, N, O) -----------------------------------------------
export const WIDTHS = Object.freeze([1, 2, 4, 8]);
export const TRAIL = 1;
export const SPEEDS = Object.freeze([0.5, 1, 2, 4, 8]);
export const SCALE_RUNS = SPEEDS.map((v) => C.scaleResponses({ widths: WIDTHS, p: TRAIL, v }));
export const LINE = M.lineMotion();
export const LINE_X = Object.freeze([0, 0.5, 1, 1.5]);
export const LINE_T = LINE_X.map((x) => LINE.time(x));
export const INDUCED = Object.freeze([M.modulate(1.5, 0), M.modulate(1.5, 0.4)]);
export const FRONT = Object.freeze({ r: 1, tau: 0.02, t: 0.167 });
export const FRONTS = Object.freeze([8, 14, 20].map((L) => ({ L, ...M.captureFront({ L, ...FRONT }) })));

// ---------------- c12d4: barberpoles, transparency, chopsticks (ch08.P, Q, R) -------------------------------------------
export const PHIS = Object.freeze([30, 40, 45, 50, 60]);
export const CORNER_AVG = PHIS.map((p) => C.averagingCorner(p));
export const CORNER_CANCEL = PHIS.map((p) => M.cornerDirection(p, 3));
export const LAYERS = M.transparencyScales({ w: 0.8, v: 0.5, boost: 0.05 });
export const CHOP = Object.freeze({
  visible: C.chopsticks({ termWeight: 0.2, bias: 0.05 }),
  tie: C.chopsticks({ termWeight: 1, bias: 0 }),
  onA: C.chopsticks({ termWeight: 1, bias: 0.05 }),
  onB: C.chopsticks({ termWeight: 1, bias: -0.05 }),
});

// ---------------- c12d5: frames, Johansson, Duncker, MODE, Bayes (ch08.S, T, U) -----------------------------------------
export const SHIFTS = Object.freeze([
  { A: 1, sigmaE: 30, B: 0.6, sigmaI: 30 },
  { A: 1, sigmaE: 45, B: 1, sigmaI: 45 },
  { A: 1, sigmaE: 60, B: 1, sigmaI: 40 },
].map((p) => ({ ...p, ...M.directionalPeakShift({ thetaP: 180, thetaC: 225, ...p }) })));
export const CAR = Object.freeze([5, 0]);
export const HAND = M.frameSubtract([5, 3], CAR);
export const JOHANSSON = M.johansson(0, { a: 1, omega: 1 }).splitVelocity([-1, 0]);
export const DUNCKER = M.duncker(Math.PI / 2);
export const ACCUM = Object.freeze({ a: 1, k: 10, theta: 0.5 });
export const COHERENCES = Object.freeze([0.512, 0.256, 0.128, 0.064, 0.032]);
export const RT = COHERENCES.map((c) => M.accumulatorTime({ ...ACCUM, c }));
export const MODE = Object.freeze({ A: 0.1, B: 1, K: 0.3, base: 0.05, dt: 0.01, T: 6, inputUntil: 2, n: 8 });
const modeInputs = (c) => Array.from({ length: MODE.n }, (_, i) => MODE.base + (i === 0 ? c : 0));
/** The LIP field for coherence c (cached by motion.js modeRun). */
export const modeRun = (c) => M.modeRun({ I: modeInputs(c), A: MODE.A, B: MODE.B, f: Sg.sigmoid(MODE.K), dt: MODE.dt, T: MODE.T, inputUntil: MODE.inputUntil });
/** The field's activities at model time t. */
export function modeAt(c, t) {
  const r = modeRun(c); const k = Math.max(0, Math.min(r.times.length - 1, Math.round(t / MODE.dt)));
  return Array.from(r.frames.slice(k * MODE.n, k * MODE.n + MODE.n));
}
export const MODE_C = Object.freeze([0.512, 0.128, 0.032, 0]);
export const MODE_END = MODE_C.map((c) => modeAt(c, MODE.inputUntil));
export const MODE_STORED = MODE_C.map((c) => modeAt(c, MODE.T));
export const BAYES = M.bayes([0.7, 0.3], [0.4, 0.6]);
