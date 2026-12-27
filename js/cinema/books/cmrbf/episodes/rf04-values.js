/**
 * Station rf04 (book cmrbf): every number its films and dives show, computed once from js/core/cmrbf/decay.js and
 * js/core/cmrbf/rf04-film.js and the cmrb cores gate.js, learn.js and timing.js, then rounded half up for the screen
 * (js/core/cmrb/round.js). Nothing is typed by hand except the parameters, which are the plan's (section 4, rf04) or ours
 * (labelled "our model" on screen). Minus signs on screen are the true minus (−).
 */
import * as D from '../../../../core/cmrbf/decay.js';
import * as R from '../../../../core/cmrbf/rf04-film.js';
import { steady, step, yAt } from '../../../../core/cmrb/gate.js';
import { gsd } from '../../../../core/cmrb/learn.js';
import { rates } from '../../../../core/cmrb/timing.js';
import { fmt as fmt0 } from '../../../../core/cmrb/round.js';

export const fmt = (x, d = 2) => fmt0(x, d).replace(/^-/, '−');
export { D, R };

// ---- cistern: dx/dt = −A x + I, A = 2, I = 4, from 0 -----------------------------------------------------------------------
export const LAW = Object.freeze({ A: 2, I: 4, x0: 0 });
export const EQ = LAW.I / LAW.A; // 2
export const EQ_SHOW = fmt(EQ, 0);
export const xLaw = (t, p = LAW) => D.linear(p, t);
export const X_HALF = fmt(xLaw(0.5), 4); // 1.2642
export const TAU = fmt(1 / LAW.A, 1); // 0.5
export const HALF = fmt(D.halfTime(LAW.A), 4); // 0.3466
export const THREE_TAU = fmt(xLaw(3 / LAW.A) / EQ, 4); // 0.9502
export const E1 = fmt(Math.exp(-1), 3); // 0.368
/** the gap ratio over three intervals of 0.25, read off the solution */
export const GAP_RATIO = [0, 0.25, 0.5].map((t) => fmt((EQ - xLaw(t + 0.25)) / (EQ - xLaw(t)), 6)); // 0.606531 ×3
export const GROW = fmt(R.growth(1, 0.01, 5), 4); // 1.4841 (A = −1)
export const FROM5 = fmt(xLaw(0.5, { A: 2, I: 4, x0: 5 }), 4); // from above: 3.1036
// the √|x| law: x = t²/4 and x = 0 both start at 0
export const TWIN = { t: 2, x: fmt(4 / 4, 0), slope: fmt(2 / 2, 0), root: fmt(Math.sqrt(4 / 4), 0) };

// ---- record: switching, A = 1, I = 1 on [0, 1) ------------------------------------------------------------------------------
export const SW = Object.freeze({ A: 1, I: 1, on: 0, off: 1, x0: 0 });
export const xSw = (t) => D.switched(SW, t);
export const SW_SHOW = [fmt(xSw(1), 4), fmt(xSw(2), 4)]; // 0.6321 0.2325
export const PULSE = Object.freeze({ A: 1, width: 0.1, period: 0.5 });
export const PEAKS = R.pulsePeaks(PULSE, 4).map((v) => fmt(v, 4)); // 0.0952 0.1529 0.1879 0.2091
export const PEAK_LIM = fmt(R.pulseLimit(PULSE), 4); // 0.2419
export const PEAK_SLOW = fmt(R.pulseLimit({ ...PULSE, period: 3 }), 4); // 0.1001
export const RATE_READ = fmt(R.rateFromTwo(xSw(1), xSw(1.5), 1, 1.5), 4); // 1.0000

// ---- theatre: shunting, A = B = 1 -------------------------------------------------------------------------------------------
export const SH = Object.freeze({ A: 1, B: 1 });
export const SHUNT = [1, 10, 100].map((I) => { const s = D.shunting({ ...SH, I }); return { I, x: fmt(s.x, 4), rate: fmt(s.rate, 0), half: fmt(D.halfTime(s.rate), 4), xv: s.x }; });
export const SUPER = D.superposes((I) => D.shunting({ ...SH, I }).x, 1, 1);
export const SUPER_SHOW = { sum: fmt(SUPER.sum, 4), joint: fmt(SUPER.joint, 4) }; // 1.0000 0.6667
export const LIN_SUPER = D.superposes((I) => I / 1, 1, 1); // the linear law's equilibria add
export const shuntAt = (t, I, x0 = 0) => D.linear({ A: SH.A + I, I: SH.B * I, x0 }, t);

// ---- wheel: the gate, A = B = 1, S: 1 → 3 → 1 --------------------------------------------------------------------------------
export const GP = Object.freeze({ A: 1, B: 1 });
export const STEADY1 = steady(1, GP);
export const STEADY_SHOW = { y: fmt(STEADY1.y, 4), T: fmt(STEADY1.T, 4) }; // 0.5000 0.5000
export const STEP = step(1, 3, GP);
export const STEP_SHOW = ['before', 'overshoot', 'habituated', 'undershoot', 'recovered'].map((k) => fmt(STEP[k], 4)); // 0.5 1.5 0.75 0.25 0.5
export const RATES = [fmt(STEP.rateUp, 4), fmt(STEP.rateDown, 4)]; // 4.0000 2.0000
export const HALF_UP = fmt(D.halfTime(STEP.rateUp), 3); // 0.173
export const HALF_DOWN = fmt(D.halfTime(STEP.rateDown), 3); // 0.347
export const AFTER_HALF = fmt(3 * yAt(0.5, 3, STEADY1.y, GP), 4); // 0.8515
/** The gate schedule the wheel scenes play: S = 1, then 3 from TU to TD, then 1 (model time). */
export const TU = 1; export const TD = 3;
export function gateAt(tm, S0 = 1, S1 = 3) {
  const y1 = steady(S0, GP).y;
  if (tm < TU) return { S: S0, y: y1 };
  const yHi = yAt(Math.min(tm, TD) - TU, S1, y1, GP);
  if (tm < TD) return { S: S1, y: yHi };
  return { S: S0, y: yAt(tm - TD, S0, yHi, GP) };
}
/** The wheel's turn: ∫ S y dt from 0 (a midpoint sum over model time). */
export function turnAt(tm, S0 = 1, S1 = 3) { const n = Math.max(1, Math.ceil(tm * 40)); let s = 0; for (let k = 0; k < n; k += 1) { const u = ((k + 0.5) / n) * tm; const g = gateAt(u, S0, S1); s += g.S * g.y; } return (s * tm) / n; }
export const HOLD_GOAL = 0.8;

// ---- dive 1: three vessels and a sieve -----------------------------------------------------------------------------------------
export const FS = D.fastSlow(10, 0.1, 1);
export const FS_SHOW = { gap: fmt(FS.fastGap, 6), prog: fmt(FS.slowProgress, 4) }; // 0.000045 0.0952
export const PAIR = R.fastSlow2({ Af: 10, As: 0.1 }, 1);
export const PAIR_SHOW = { x: fmt(PAIR.x, 5), y: fmt(PAIR.y, 5), lag: fmt(PAIR.x - PAIR.y, 4), est: fmt((0.1 / 10) * PAIR.y, 4) }; // 0.91393 0.90484 0.0091 0.0090
export const PAIR2 = R.fastSlow2({ Af: 2, As: 1 }, 1); // rates only twice apart
export const PAIR2_SHOW = { x: fmt(PAIR2.x, 4), y: fmt(PAIR2.y, 4) };
export const GSD = [0, 1, 2].map((t) => fmt(gsd(0, 1, 1, 0.5, t), 4)); // 0.0000 0.3935 0.6321
export const SHUT = fmt(gsd(0.3, 1, 1, 0, 5), 4); // 0.3000
export const BAND = R.gsdBand({ m: 0.2, half: 0.5 });
export const BAND_SHOW = [fmt(BAND.lo, 3), fmt(BAND.hi, 3)]; // 0.475 0.525
export const RATES60 = rates();
export const R60_SHOW = { lo: fmt(RATES60[0], 3), hi: fmt(RATES60[59], 3), step: fmt(RATES60[1] / RATES60[0], 5), n: String(RATES60.length) }; // 0.080 6.000 1.07592 60
export const CASCADE = { slow: fmt(1 / RATES60[59], 3), fast: fmt(1 / RATES60[0], 1) }; // 0.167 12.5
export const DIFF = [[1, 2], [0.1, 0.2]].map(([a, b]) => fmt(R.diffExpPeak(a, b), 4)); // 0.6931 6.9315

// ---- dive 2: where the transmitter model stops ---------------------------------------------------------------------------------
export const REC = fmt(R.onePool(GP, 0.25, 1), 4); // 0.7241
export const REC_HALF = [0.25, 0.6].map((y0) => fmt(R.halfRecovery((t) => R.onePool(GP, y0, t), y0, 1), 4)); // 0.6931 both
export const POOL = Object.freeze({ a: 4, b: 0.25, c: 0.3, S: 3 });
export const USES = [1, 20];
export const POOL_REST = USES.map((u) => R.twoPool(POOL, u, 0));
export const POOL_HALF = USES.map((u, i) => fmt(R.halfRecovery((t) => R.twoPool(POOL, u, t, 0.01).y, POOL_REST[i].y, 1, 60), 2)); // 1.47 3.10
export const POOL_ONE = USES.map((u) => fmt(R.twoPool(POOL, u, 1).y, 2));
/** The two-pool recovery after `use` s, tabulated once (RK4 per sample, 0.05 apart over 0 … 6) and read by linear interpolation. */
const POOL_TAB = {}; // built on first use, so the main film never pays for it
export function poolAt(use, t) {
  const tab = (POOL_TAB[use] ??= Array.from({ length: 121 }, (_, k) => R.twoPool(POOL, use, k * 0.05, 0.01))); const u = Math.min(120, Math.max(0, t / 0.05)); const i = Math.min(119, Math.floor(u)); const f = u - i;
  return { y: tab[i].y + (tab[i + 1].y - tab[i].y) * f, r: tab[i].r + (tab[i + 1].r - tab[i].r) * f };
}
export const NOF = { with: fmt(steady(0.1, GP).y, 4), without: fmt((GP.A * GP.B) / 0.1, 0), grow: fmt(R.noFactor({ ...GP, S: 0 }, 0, 3), 0) }; // 0.9091 10 3
