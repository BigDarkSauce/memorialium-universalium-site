/**
 * Station rf15 (book cmrbf): every number its films show, computed from js/core/cmrbf/detection.js, prob.js, the station's
 * own rf15-film.js and the reused cmrb cores (motion.bayes, audio.numberDiscrimination, art.vigilance), then rounded half
 * up for the screen. Nothing is typed by hand except the examples (the plan's, section 4 rf15, or ours, labelled "our model"
 * on screen). Seeded runs are computed once, at load, and only read by time in the sets.
 */
import * as D from '../../../../core/cmrbf/detection.js';
import { cdfNormal, invNormal, pdfNormal, rocArea, likelihoodRatio } from '../../../../core/cmrbf/prob.js';
import * as F from '../../../../core/cmrbf/rf15-film.js';
import { rng, normal } from '../../../../core/cmrbf/rf14-film.js';
import { bayes as motionBayes } from '../../../../core/cmrb/motion.js';
import { numberDiscrimination } from '../../../../core/cmrb/audio.js';
import { vigilance } from '../../../../core/cmrb/art.js';
import { fmt } from './rf07-values.js';

export { D, F, fmt, cdfNormal, invNormal, pdfNormal, rocArea };
const f4 = (x) => fmt(x, 4);

// ---- the sieve: Bayes' rule and base rates (the plan's test) --------------------------------------------------------------
export const TEST = Object.freeze({ prev: 0.01, sens: 0.9, fpr: 0.05, N: 10000 });
const crowd = F.people(TEST.N, TEST.prev, TEST.sens, TEST.fpr);
const clinic = F.people(TEST.N, 0.5, TEST.sens, TEST.fpr);
export const SIEVE = Object.freeze({
  post: f4(D.posterior(TEST.prev, TEST.sens, TEST.fpr)), postV: D.posterior(TEST.prev, TEST.sens, TEST.fpr),
  evidence: f4(TEST.sens * TEST.prev + TEST.fpr * (1 - TEST.prev)),
  ill: Math.round(crowd.ill), caught: Math.round(crowd.caught), healthy: Math.round(crowd.healthy), falsePos: Math.round(crowd.falsePos), positives: Math.round(crowd.positives),
  clinic: f4(D.posterior(0.5, TEST.sens, TEST.fpr)), clinicCaught: Math.round(clinic.caught), clinicFalse: Math.round(clinic.falsePos),
}); // 0.1538 0.0585 | 100 90 9900 495 585 | 0.9474 4500 250

// ---- odds and likelihood ratios ---------------------------------------------------------------------------------------------
const odds = (p) => p / (1 - p);
export const ODDS = Object.freeze({
  lrPos: f4(likelihoodRatio(TEST.sens, TEST.fpr)), lrNeg: f4(likelihoodRatio(TEST.sens, TEST.fpr, 'negative')),
  prior: fmt(odds(TEST.prev), 6), after: fmt(odds(TEST.prev) * likelihoodRatio(TEST.sens, TEST.fpr), 6),
  neg: fmt(D.posterior(TEST.prev, TEST.sens, TEST.fpr, ['negative']), 6),
  logs: [odds(TEST.prev), odds(TEST.prev) * likelihoodRatio(TEST.sens, TEST.fpr), odds(D.posterior(TEST.prev, TEST.sens, TEST.fpr, ['negative'])), odds(D.posterior(TEST.prev, TEST.sens, TEST.fpr, ['positive', 'positive']))].map(Math.log10),
}); // 18.0000 0.1053 0.010101 0.181818 0.001062

// ---- a second test, and the same sieve again ------------------------------------------------------------------------------
const twice = D.posterior(TEST.prev, TEST.sens, TEST.fpr, ['positive', 'positive']);
export const TWICE = Object.freeze({
  post2: f4(twice), post2V: twice, odds2: fmt(odds(TEST.prev) * likelihoodRatio(TEST.sens, TEST.fpr) ** 2, 6),
  pn: fmt(D.posterior(TEST.prev, TEST.sens, TEST.fpr, ['positive', 'negative']), 6), np: fmt(D.posterior(TEST.prev, TEST.sens, TEST.fpr, ['negative', 'positive']), 6),
  dark2: crowd.caught * TEST.sens, pale2: crowd.falsePos * TEST.fpr, pale2s: fmt(crowd.falsePos * TEST.fpr, 2),
  same: f4(F.repeatPosterior(TEST.prev, TEST.sens, TEST.fpr, 1)), half: f4(F.repeatPosterior(TEST.prev, TEST.sens, TEST.fpr, 0.5)),
}); // 0.7660 3.272727 0.018779 0.018779 | 81 24.75 | 0.1538 0.2476

// ---- the bell with two ropes: explaining away (our noisy-or model) -------------------------------------------------------------
const ea = D.explainAway();
export const BELL = Object.freeze({
  pAlarm: fmt(ea.pAlarm, 6), burglar: f4(ea.first), quake: f4(ea.second), given: f4(ea.firstGivenSecond), givenNot: f4(ea.firstGivenNotSecond),
  both: fmt(D.noisyOr(D.ALARM, [true, true]), 5), bOnly: fmt(D.noisyOr(D.ALARM, [true, false]), 5), qOnly: fmt(D.noisyOr(D.ALARM, [false, true]), 5),
  stages: [[D.ALARM.priors[0], D.ALARM.priors[1]], [ea.first, ea.second], [ea.firstGivenSecond, 1], [ea.firstGivenNotSecond, 0]],
}); // 0.015931 0.5654 0.3854 0.0303 0.9009 | 0.93007 0.90010 0.30070

// ---- the heaps: the detection model ---------------------------------------------------------------------------------------------
const pt = (d, c, s = 1) => D.sdt(d, c, s);
export const HEAP = Object.freeze({
  mid: pt(1, 0.5), lib: pt(1, 0), str: pt(1, 1),
  midS: [f4(pt(1, 0.5).H), f4(pt(1, 0.5).F)], libS: [f4(pt(1, 0).H), f4(pt(1, 0).F)], strS: [f4(pt(1, 1).H), f4(pt(1, 1).F)],
  z84: f4(invNormal(0.84)),
}); // (0.6915, 0.3085) (0.8413, 0.5000) (0.5000, 0.1587) 0.9945

// ---- recovering d' and c -----------------------------------------------------------------------------------------------------------
const r1 = D.recover(0.84, 0.16); const r2 = D.recover(0.6915, 0.3085); const r3 = D.recover(0.99, 0.01);
const ll = D.loglinear(50, 50, 0, 50); const r4 = D.recover(ll.H, ll.F);
export const REC = Object.freeze({
  d1: f4(r1.d), c1: f4(r1.c), b1: f4(r1.bias), d1v: r1.d, c1v: r1.c, d2: f4(r2.d), d3: f4(r3.d), z99: f4(invNormal(0.99)), d4: f4(r4.d),
  pcMid: f4(D.accuracy(0.5, 0.5, 1)), pcStrict: f4(D.accuracy(1.5, 0.5, 1)),
}); // 1.9889 0.9945 0.0000 | 1.0002 4.6527 2.3263 4.6675 | 0.6915 0.6209

// ---- unequal variances ---------------------------------------------------------------------------------------------------------------
const w0 = pt(1, 0, 2); const w1 = pt(1, 1.5, 2);
export const WIDE = Object.freeze({
  F0: f4(w0.F), H0: f4(w0.H), d0: f4(D.recover(w0.H, w0.F).d), F1: f4(w1.F), H1: f4(w1.H), d1: f4(D.recover(w1.H, w1.F).d), slope: fmt(1 / 2, 1),
}); // 0.5000 0.6915 0.5000 | 0.0668 0.4013 1.2500 | 0.5

// ---- the thread: the ROC ---------------------------------------------------------------------------------------------------------------
const slopeAt = (d, c, h = 1e-5) => { const a = pt(d, c - h); const b = pt(d, c + h); return (a.H - b.H) / (a.F - b.F); };
export const ROC = Object.freeze({
  slope: f4(slopeAt(1, 0.5)), lr: [0, 1, 2].map((x) => f4(D.gaussianLR(x, 1))),
  areas: [0, 0.5, 1, 2, 3].map((d) => f4(rocArea(d))), areaV: [0, 0.5, 1, 2, 3].map((d) => rocArea(d)), ds: [0, 0.5, 1, 2, 3],
  trap: f4(D.trapezoidArea(D.rocCurve(1, 4000))),
}); // 1.0000 [0.6065 1.6487 4.4817] [0.5000 0.6382 0.7602 0.9214 0.9831] 0.7602
/** The marble race: twelve seeded pairs (signal, noise) at d = 1 to draw, and the share over 2000 pairs (our run). */
const rr = rng(1515);
export const RACE = Object.freeze({
  pairs: Object.freeze(Array.from({ length: 12 }, () => { const s = 1 + normal(rr); const n = normal(rr); return Object.freeze([s, n]); })),
  share: f4(F.race(1, 2000, 1515)), n: 2000,
});

// ---- crossing threads, costs, vigilance -----------------------------------------------------------------------------------------------
const A = { d: 1, s: 1 }; const B = { d: 0.6, s: 2 };
export const CROSS = Object.freeze({
  A, B, at: f4(F.crossing(A, B)), areaA: f4(rocArea(1)), areaB: f4(rocArea(0.6, 2)),
  lowA: f4(F.hitAt(0.01, 1)), lowB: f4(F.hitAt(0.01, 0.6, 2)), midA: f4(F.hitAt(0.5, 1)), midB: f4(F.hitAt(0.5, 0.6, 2)),
}); // 0.0808 0.7602 0.6058 | 0.0924 0.1940 | 0.8413 0.6179

// ---- the hold and the ideal observer ------------------------------------------------------------------------------------------------------
export const OPT = Object.freeze({
  equal: f4(D.optimalCriterion(1, 0.5)), rare: f4(D.optimalCriterion(1, 0.2)), costly: f4(D.optimalCriterion(1, 0.2, 10)),
  rareV: D.optimalCriterion(1, 0.2), costlyV: D.optimalCriterion(1, 0.2, 10), ln4: f4(Math.log(4)), ln10: f4(Math.log(10)),
  accMid: f4(D.accuracy(0.5, 0.2, 1)), accOpt: f4(D.accuracy(D.optimalCriterion(1, 0.2), 0.2, 1)), accNo: f4(D.accuracy(40, 0.2, 1)),
}); // 0.5000 1.8863 −0.4163 | 1.3863 2.3026 | 0.6915 0.8138 0.8000

// ---- dive 1: forced choice and number by ratio -----------------------------------------------------------------------------------------
const nd8 = numberDiscrimination(8, 10); const nd16 = numberDiscrimination(16, 20); const ib = D.twoAfcByInterval(1, 0.5);
export const AFC = Object.freeze({
  pc: [0.5, 1, 2].map((d) => f4(D.twoAfc(d))), z75: f4(invNormal(0.75)), d75: f4(invNormal(0.75) * Math.SQRT2),
  first: f4(ib.first), second: f4(ib.second), mean: f4(ib.pc), plain: f4(D.twoAfc(1)),
  // d′ keeps one meaning in this dive: the distance between the two heaps in widths, ln(b/a)/0.2; forced choice then scores
  // Φ(d′/√2), which is audio.numberDiscrimination's pc (its own index already divides by √2).
  sep: f4(nd8.separation), d8: f4(nd8.separation / 0.2), pc8: f4(D.twoAfc(nd8.separation / 0.2)), d16: f4(nd16.separation / 0.2), pc16: f4(D.twoAfc(nd16.separation / 0.2)),
}); // [0.6382 0.7602 0.9214] 0.6745 0.9539 | 0.8556 0.6382 0.7469 0.7602 | 0.2231 1.1157 0.7849 1.1157 0.7849

// ---- dive 2: attention, vigilance, where likelihoods come from --------------------------------------------------------------------------
const vg6 = vigilance(0.6, 10, 7); const vg8 = vigilance(0.8, 10, 7); const mb = motionBayes([0.5, 0.5], [0.8, 0.2]);
export const BRAIN = Object.freeze({
  shift: [HEAP.libS, HEAP.strS], dShift: [f4(D.recover(HEAP.lib.H, HEAP.lib.F).d), f4(D.recover(HEAP.str.H, HEAP.str.F).d)],
  gain2: fmt(F.gainD(2, 1, 1), 1), gainAll: fmt(F.gainD(2, 1, 1, true), 1), gainH: f4(pt(2, 1).H), gainF: f4(pt(2, 1).F),
  ratio: fmt(vg6.ratio, 2), res6: vg6.resonance, res8: vg8.resonance,
  post: mb.posterior.map(f4),
}); // [(0.8413, 0.5000) (0.5000, 0.1587)] [1.0000 1.0000] | 2.0 1.0 | 0.8413 0.1587 | 0.70 true false | [0.8000 0.2000]

// ---- the hold "Place the wall" ----------------------------------------------------------------------------------------------------------
export const HOLD_D = 1;
/** What the dials give: the optimum, the score at the wall, at the midpoint, and of always saying no. */
export function holdAt(prior, cost, wall) {
  const opt = D.optimalCriterion(HOLD_D, prior, cost); const eq = cost === 1;
  const score = (c) => (eq ? D.accuracy(c, prior, HOLD_D) : D.expectedCost(c, prior, HOLD_D, cost));
  return Object.freeze({ prior, cost, wall, opt, eq, at: score(wall), best: score(opt), mid: score(HOLD_D / 2), no: score(40), score });
}
