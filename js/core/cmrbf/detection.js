/**
 * Bayes' rule and signal detection (CMRB foundations, station rf15 `detection`). Pure: no DOM, no random source, no clock.
 * Uses prob.js throughout. Criterion scale: c is measured from the noise mean (noise N(0, 1), signal N(d, sigmaS^2)); the
 * criterion index from the midpoint, -(z(H) + z(F))/2, is reported separately as `bias` (phase3/ch15 reading note).
 *
 *   posterior(prev, sens, fpr, results)  P(ill | results) for independent test results: 0.1538 after +, 0.7660 after + +, 0.001062 after -
 *   noisyOr({ leak, fail }, present)     P(effect | causes) = 1 - (1 - leak) prod fail_i over present causes
 *   explainAway(params)                  our burglar/quake model: P(burglar | alarm) 0.5654, | alarm and quake 0.0303
 *   sdt(d, c, sigmaS)                    { H, F } (prob.rocPoint)
 *   recover(H, F)                        { d, c, bias }: d' = z(H) - z(F), c = -z(F), bias = -(z(H) + z(F))/2
 *   rocCurve(d, n, sigmaS)               n criteria from +8 to -8, each { c, F, H }
 *   trapezoidArea(points)                area under a traced ROC by trapezoids
 *   optimalCriterion(d, prior, costs)    c* = d/2 + ln(beta)/d, beta = (1 - prior) cost_fa / (prior cost_miss): 1.8863 at prior 0.2
 *   accuracy(c, prior, d)                prior H + (1 - prior)(1 - F): 0.6915 (midpoint), 0.8138 (optimal), 0.8000 (always no)
 *   expectedCost(c, prior, d, costs)     prior (1 - H) cost_miss + (1 - prior) F cost_fa
 *   twoAfc(d)                            two-alternative forced choice: Phi(d/sqrt 2)
 *   twoAfcByInterval(d, bias)            the same with an interval bias: { first, second, pc }
 *   gaussianLR(x, d)                     f_S(x)/f_N(x) = exp(d x - d^2/2)
 *   loglinear(hits, nS, fas, nN)         rates with 0.5 added to counts and 1 to trials, so z stays finite
 */
import { bayes, cdfNormal, invNormal, rocPoint, pdfNormal } from './prob.js';

function unit(name, v) {
  if (!(Number.isFinite(v) && v >= 0 && v <= 1)) throw new RangeError(`${name} must be in [0, 1], got ${v}`);
}

/**
 * Posterior probability of the condition after a sequence of independent test results.
 * @param {number} prev prevalence @param {number} sens P(+ | ill) @param {number} fpr P(+ | healthy)
 * @param {Array<'positive' | 'negative'>} [results] @returns {number}
 */
export function posterior(prev, sens, fpr, results = ['positive']) {
  unit('prev', prev); unit('sens', sens); unit('fpr', fpr);
  return results.reduce((p, r) => {
    if (r !== 'positive' && r !== 'negative') throw new RangeError(`result must be 'positive' or 'negative', got ${r}`);
    const L = r === 'positive' ? [sens, fpr] : [1 - sens, 1 - fpr];
    return bayes([p, 1 - p], L).posterior[0];
  }, prev);
}

/**
 * Noisy-or: each present cause fails to trigger the effect with its own probability; a leak triggers it with none.
 * @param {{ leak: number, fail: number[] }} model @param {boolean[]} present @returns {number}
 */
export function noisyOr({ leak, fail }, present) {
  unit('leak', leak);
  if (present.length !== fail.length) throw new RangeError('present must list every cause');
  return 1 - present.reduce((q, on, i) => (on ? q * fail[i] : q), 1 - leak);
}

/** @typedef {{ priors: number[], fail: number[], leak: number }} CauseModel */
/** Our model (phase3/ch15): burglar 0.01, quake 0.02; a burglar fails 10 percent, a quake 70 percent; leak 0.001. */
export const ALARM = Object.freeze({ priors: Object.freeze([0.01, 0.02]), fail: Object.freeze([0.1, 0.7]), leak: 0.001 });

/**
 * P(cause i present | alarm and the stated causes), by enumerating every combination of causes.
 * @param {CauseModel} m @param {number} i @param {Array<boolean | null>} known per cause: true, false, or null (unknown)
 */
function causeGivenAlarm(m, i, known) {
  const n = m.priors.length;
  let num = 0; let den = 0;
  for (let mask = 0; mask < 2 ** n; mask++) {
    const present = Array.from({ length: n }, (_, j) => Boolean((mask >> j) & 1));
    if (known.some((k, j) => k !== null && k !== present[j])) continue;
    const prior = present.reduce((a, on, j) => a * (on ? m.priors[j] : 1 - m.priors[j]), 1);
    const joint = prior * noisyOr(m, present);
    den += joint;
    if (present[i]) num += joint;
  }
  return num / den;
}

/**
 * Explaining away with two causes. Defaults to ALARM: P(alarm) 0.015931, P(burglar | alarm) 0.5654, P(quake | alarm) 0.3854,
 * P(burglar | alarm, quake) 0.0303, P(burglar | alarm, no quake) 0.9009.
 * @param {CauseModel} [m]
 */
export function explainAway(m = ALARM) {
  if (m.priors.length !== 2) throw new RangeError('explainAway reads a two-cause model');
  let pAlarm = 0;
  for (let mask = 0; mask < 4; mask++) {
    const present = [Boolean(mask & 1), Boolean(mask & 2)];
    pAlarm += present.reduce((a, on, j) => a * (on ? m.priors[j] : 1 - m.priors[j]), 1) * noisyOr(m, present);
  }
  return {
    pAlarm,
    first: causeGivenAlarm(m, 0, [null, null]),
    second: causeGivenAlarm(m, 1, [null, null]),
    firstGivenSecond: causeGivenAlarm(m, 0, [null, true]),
    firstGivenNotSecond: causeGivenAlarm(m, 0, [null, false]),
  };
}

/** Hit and false-alarm rates (prob.rocPoint). @param {number} d @param {number} c @param {number} [sigmaS] */
export function sdt(d, c, sigmaS = 1) {
  return rocPoint(d, c, sigmaS);
}

/**
 * Recover the equal-variance model from (H, F): d = z(H) - z(F), c = -z(F) (from the noise mean), bias = -(z(H) + z(F))/2.
 * (0.84, 0.16): d 1.9889, bias 0.0000.
 * @param {number} H @param {number} F @returns {{ d: number, c: number, bias: number }}
 */
export function recover(H, F) {
  const zH = invNormal(H); const zF = invNormal(F);
  return { d: zH - zF, c: -zF, bias: -(zH + zF) / 2 };
}

/**
 * The ROC traced by n criteria from +8 down to -8.
 * @param {number} d @param {number} n (>= 2) @param {number} [sigmaS] @returns {Array<{ c: number, F: number, H: number }>}
 */
export function rocCurve(d, n, sigmaS = 1) {
  if (!(Number.isInteger(n) && n >= 2)) throw new RangeError(`n must be an integer >= 2, got ${n}`);
  return Array.from({ length: n }, (_, i) => {
    const c = 8 - (16 * i) / (n - 1);
    const { H, F } = rocPoint(d, c, sigmaS);
    return { c, F, H };
  });
}

/** Trapezoid area under points sorted or not by F, closed to (0, 0) and (1, 1). @param {Array<{ F: number, H: number }>} points */
export function trapezoidArea(points) {
  const pts = [{ F: 0, H: 0 }, ...points, { F: 1, H: 1 }].sort((a, b) => a.F - b.F || a.H - b.H);
  let A = 0;
  for (let i = 1; i < pts.length; i++) A += (pts[i].F - pts[i - 1].F) * (pts[i].H + pts[i - 1].H) / 2;
  return A;
}

/** @param {number | { miss?: number, fa?: number }} costs */
function costPair(costs) {
  if (typeof costs === 'number') return { miss: costs, fa: 1 };
  return { miss: costs.miss ?? 1, fa: costs.fa ?? 1 };
}

/**
 * The criterion that maximises expected payoff (minimises expected cost) for equal-variance Gaussians:
 * c* = d/2 + ln(beta)/d with beta = (1 - prior) cost_fa / (prior cost_miss). costs: a number is the miss/false-alarm ratio.
 * d = 1: 0.5000 (prior 0.5), 1.8863 (prior 0.2), -0.4163 (prior 0.2, a miss costing ten false alarms).
 * @param {number} d (> 0) @param {number} prior P(signal) @param {number | { miss?: number, fa?: number }} [costs]
 */
export function optimalCriterion(d, prior, costs = 1) {
  if (!(d > 0)) throw new RangeError(`d must be positive, got ${d}`);
  if (!(prior > 0 && prior < 1)) throw new RangeError(`prior must be in (0, 1), got ${prior}`);
  const { miss, fa } = costPair(costs);
  const beta = ((1 - prior) * fa) / (prior * miss);
  return d / 2 + Math.log(beta) / d;
}

/** Proportion correct at criterion c. @param {number} c @param {number} prior @param {number} d */
export function accuracy(c, prior, d) {
  unit('prior', prior);
  const { H, F } = rocPoint(d, c);
  return prior * H + (1 - prior) * (1 - F);
}

/** Expected cost of errors at criterion c. @param {number} c @param {number} prior @param {number} d @param {number | { miss?: number, fa?: number }} [costs] */
export function expectedCost(c, prior, d, costs = 1) {
  const { miss, fa } = costPair(costs);
  const { H, F } = rocPoint(d, c);
  return prior * (1 - H) * miss + (1 - prior) * F * fa;
}

/** Two-interval forced choice: correct when S > N, S - N ~ N(d, 2), so Phi(d/sqrt 2). 75 percent at d' 0.9539. @param {number} d */
export function twoAfc(d) {
  return cdfNormal(d / Math.SQRT2);
}

/**
 * Forced choice with an interval bias b (the first interval gets +b): first Phi((d + b)/sqrt 2), second Phi((d - b)/sqrt 2).
 * d = 1, b = 0.5: 0.8556, 0.6382, mean 0.7469.
 * @param {number} d @param {number} [bias]
 */
export function twoAfcByInterval(d, bias = 0) {
  const first = cdfNormal((d + bias) / Math.SQRT2);
  const second = cdfNormal((d - bias) / Math.SQRT2);
  return { first, second, pc: (first + second) / 2 };
}

/** Likelihood ratio of the value x: f_S/f_N = exp(d x - d^2/2). d = 1: 0.6065, 1.6487, 4.4817 at x = 0, 1, 2. */
export function gaussianLR(x, d) {
  return pdfNormal(x, d) / pdfNormal(x, 0);
}

/** Log-linear corrected rates. 50/50 hits, 0/50 false alarms: d' 4.6675. @returns {{ H: number, F: number }} */
export function loglinear(hits, nS, fas, nN) {
  return { H: (hits + 0.5) / (nS + 1), F: (fas + 0.5) / (nN + 1) };
}
