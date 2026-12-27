/**
 * Station rf20 (book cmrbf): every number its main film shows, computed from js/core/cmrbf/synapse.js, the read-only cmrb gate.js
 * and dipole.js, and the station's own js/core/cmrbf/rf20-film.js, rounded half up for the screen with true minus signs. Each value
 * comes from the same pods, store, wheels or dipole its scene draws. Nothing is typed by hand but the inputs (the parameters of
 * the study's worked examples, said on screen as our example).
 */
import * as Sy from '../../../../core/cmrbf/synapse.js';
import * as F from '../../../../core/cmrbf/rf20-film.js';
import * as Gt from '../../../../core/cmrb/gate.js';
import * as D from '../../../../core/cmrb/dipole.js';
import { fmt } from './rf07-values.js';

export { Sy, F, Gt, D, fmt };
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** 4.0 × 10⁻¹⁰: one digit after the point, a true superscript exponent. */
export const sci = (x) => { const [m, e] = x.toExponential(1).split('e'); return `${m} × 10${[...String(Number(e))].map((c) => SUP[c]).join('')}`; };
const f2 = (x) => fmt(x, 2); const f4 = (x) => fmt(x, 4);
export const P = Object.freeze({ A: 1, B: 1 });

// ---- pods: quantal release ------------------------------------------------------------------------------------------------------
export const N_SITES = 10; export const P_REL = 0.3;
const REL = Sy.release(N_SITES, P_REL);
const UNEVEN = F.releaseSites([0.1, 0.1, 0.1, 0.1, 0.1, 0.5, 0.5, 0.5, 0.5, 0.5]);
/** Our gusts: a fixed draw (a linear congruential sequence, seed 2026) of which of ten pods drop at each of 40 gusts, p = 0.3. */
export const GUSTS = Object.freeze((() => {
  let s = 2026; const next = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  return Array.from({ length: 40 }, () => Object.freeze(Array.from({ length: N_SITES }, () => next() < P_REL)));
})());
export const COUNTS = Object.freeze(GUSTS.map((g) => g.filter(Boolean).length));
/** Share of the first n gusts that dropped k seeds, for k = 0..10. */
export const tally = (n) => Array.from({ length: N_SITES + 1 }, (_, k) => COUNTS.slice(0, n).filter((c) => c === k).length / Math.max(1, n));
const meanOf = (n) => COUNTS.slice(0, n).reduce((a, b) => a + b, 0) / n;
export const RELEASE = Object.freeze({
  raw: REL, mean: fmt(REL.mean, 1), variance: f2(REL.variance), sd: f4(REL.sd), p0: f4(REL.shares[0]), p3: f4(REL.shares[3]), cv: f4(REL.cv),
  shares: REL.shares.slice(0, 6).map(f4),
  failures: f4(Sy.quantaFromFailures(0.1)), back: f4(Math.exp(-Sy.quantaFromFailures(0.1))),
  uneven: { mean: fmt(UNEVEN.mean, 1), variance: f2(UNEVEN.variance), p0: f4(UNEVEN.shares[0]) },
  mean40: f2(meanOf(40)), fails40: String(COUNTS.filter((c) => c === 0).length),
}); // 3.0 2.10 1.4491 0.0282 0.2668 0.4830 | 2.3026 0.1000 | uneven 3.0 1.70

// ---- average: many synapses, and the mean law ----------------------------------------------------------------------------------------
export const MANY = Object.freeze([1, 10, 100, 1000]);
export const CVS = Object.freeze(MANY.map((N) => F.cvOfMany(REL.cv, N)));
export const PULSED = Object.freeze([[0.1, 30], [0.05, 60]].map(([f, r]) => ({ f, r, ...F.pulsedStore({ f, r, ...P }) })));
export const AVERAGE = Object.freeze({
  cv: CVS.map(f4), smooth: f2(PULSED[0].smooth), avg1: f4(PULSED[0].average), avg2: f4(PULSED[1].average), smooth4: f4(PULSED[0].smooth),
}); // 0.4830 0.1528 0.0483 0.0153 | 0.25 | 0.2406 0.2453

// ---- wheel: the transmitter law and its steady state -------------------------------------------------------------------------------
export const SIGNALS = Object.freeze([0, 0.5, 1, 3, 9, 99]);
export const STEADY = Object.freeze({ y: SIGNALS.map((S) => Gt.steady(S, P).y), T: SIGNALS.map((S) => Gt.steady(S, P).T) });
export const WHEEL = Object.freeze({
  y: STEADY.y.map(f4), T: STEADY.T.map(f4), T6: f4(Gt.steady(6, P).T),
}); // y 1 0.6667 0.5 0.25 0.1 0.01 | T 0 0.3333 0.5 0.75 0.9 0.99 | 0.8571

// ---- step: overshoot and undershoot --------------------------------------------------------------------------------------------------
const ST1 = Gt.step(1, 3, P); const ST01 = Gt.step(1, 3, { A: 0.1, B: 1 });
const five = (s) => [s.before, s.overshoot, s.habituated, s.undershoot, s.recovered].map(f4);
export const STEP = Object.freeze({ raw: ST1, v: five(ST1), slow: five(ST01), up: f4(ST1.rateUp), down: f4(ST1.rateDown), up01: f4(ST01.rateUp), down01: f4(ST01.rateDown) });
/** The signal of the step scene at model time s: 1, then 3 from 2, then 1 from 6. */
export const STEP_AT = Object.freeze([[0, 1], [2, 3], [6, 1]]);
export const STEP_RUN = Gt.trajectory(STEP_AT.map(([t, S]) => [t, S]), { A: 1, B: 1, dt: 0.01, T: 10 });
export const STEP_RUN01 = Gt.trajectory(STEP_AT.map(([t, S]) => [t * 10, S]), { A: 0.1, B: 1, dt: 0.05, T: 100 });

// ---- closed form, RK4 and recovery ----------------------------------------------------------------------------------------------------
const RK = Gt.trajectory([[0, 3]], { A: 1, B: 1, dt: 0.01, T: 1, y0: 0.5 });
export const CLOSED = Object.freeze({
  y: [0, 0.5, 1, 2].map((t) => f4(Gt.yAt(t, 3, 0.5, P))), rk4: fmt(RK.y[100], 6), exact: fmt(Gt.yAt(1, 3, 0.5, P), 6),
  diff: sci(Math.abs(RK.y[100] - Gt.yAt(1, 3, 0.5, P))),
  rec: f4(Sy.recoveryTime(3, 0.9, P)), rec01: f2(Sy.recoveryTime(3, 0.9, { A: 0.1, B: 1 })),
}); // 0.5 0.2838 0.2546 0.2501 | 0.254579 | 2.0149 22.70

// ---- twins: the dipole --------------------------------------------------------------------------------------------------------------
export const PAIRS = Object.freeze([[0.5, 1], [1, 2], [3, 2]]);
const DIP = PAIRS.map(([I, J]) => D.steady({ I, J, ...P }));
const SIMS = PAIRS.map(([I, J]) => F.simulatedRebound({ I, J, ...P }));
export const TWINS = Object.freeze({
  raw: DIP, sims: SIMS,
  on: DIP.map((d) => f4(d.on)), y1: DIP.map((d) => f4(d.y1)), y2: DIP.map((d) => f4(d.y2)), rebound: DIP.map((d) => f4(d.rebound)),
  ratio: DIP.map((d) => f4(d.ratio)), decay: DIP.map((d) => f4(d.decayRate)),
  simOn: SIMS.map((s) => f4(s.on)), simReb: SIMS.map((s) => f4(s.rebound)), simDecay: SIMS.map((s) => f2(s.decay)), peak: SIMS.map((s) => f4(s.peak)),
  later: f4(-Gt.sampleAt(SIMS[1].sim, 'net', SIMS[1].off + 1)), e2: f4(0.25 * Math.exp(-2)),
  noArousal: f4(Math.max(0, F.simulatedRebound({ I: 0, J: 2, ...P }).rebound)),
}); // on 0.2667 0.25 0.0833 | rebound 0.1333 0.25 0.25 | ratio 0.5 1 3 | decay 1.5 2 4 | later 0.0338

// ---- flood: novelty rebound -------------------------------------------------------------------------------------------------------------
export const NOVELTY = Object.freeze([2, 0.5, 1].map((dI) => ({ dI, formula: D.noveltyRebound({ I: 1, J: 2, dI, ...P, C: 1 }), sim: -F.simulatedJump({ I: 1, J: 2, dI, ...P }) })));
export const FLOOD = Object.freeze({ v: NOVELTY.map((n) => f4(n.formula)), sim: NOVELTY.map((n) => f4(n.sim)) }); // 0.25 −0.125 0

// ---- weirs: the Inverted U ---------------------------------------------------------------------------------------------------------------
export const GAMMA = 1; export const UJ = 1;
export const U_I = Object.freeze([0.5, 1, 1.5, 2, 4]);
const UP = { J: UJ, G: GAMMA, ...P };
const PEAK = Sy.invertedUPeak(UP);
export const WEIRS = Object.freeze({
  on: U_I.map((I) => f4(D.invertedU(UP, I))), onV: U_I.map((I) => D.invertedU(UP, I)), peakI: fmt(PEAK.I, 3), peakOn: f4(PEAK.on), peakIV: PEAK.I,
  thr: f2(D.invertedUThreshold(UP, 0.5)), big: [0.5, 2].map((I) => f4(D.invertedU({ ...UP, J: 3 }, I))),
}); // 0.3333 0.5 0.2667 0.1667 0.05 | 1.000 0.5000 | 0.50 | 0.7143 0.3000
export const curveU = (I) => D.invertedU(UP, I);

// ---- the hold -----------------------------------------------------------------------------------------------------------------------------
export const HOLDV = Object.freeze({ ex: D.steady({ I: 3, J: 2, ...P }), on: f4(D.steady({ I: 3, J: 2, ...P }).on), reb: f4(D.steady({ I: 3, J: 2, ...P }).rebound) }); // 0.0833 0.2500
