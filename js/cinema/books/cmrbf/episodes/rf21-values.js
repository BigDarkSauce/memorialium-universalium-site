/**
 * Station rf21 (book cmrbf): every number its main film shows, computed from js/core/cmrbf/learning.js, the station's own
 * js/core/cmrbf/rf21-film.js and the read-only cmrb learn.js, rounded half up for the screen. Each value comes from the meadow,
 * tablet, lantern and moulds, bowl, stones or balance its scene draws. Nothing is typed by hand but the inputs (the study's worked
 * examples, said on screen as our example).
 */
import * as L from '../../../../core/cmrbf/learning.js';
import * as F from '../../../../core/cmrbf/rf21-film.js';
import * as Lr from '../../../../core/cmrb/learn.js';
import { fmt } from './rf07-values.js';

export { L, F, Lr, fmt };
const f2 = (x) => fmt(x, 2); const f4 = (x) => fmt(x, 4);
/** (a, b, c) to four places. */
export const vec = (v, d = 4) => `(${v.map((x) => fmt(x, d)).join(', ')})`;

// ---- meadow, runaway, regrow: Hebb and its bounds ------------------------------------------------------------------------------
export const ETA = 0.1;
export const HEBB = Object.freeze({ t: [1, 10, 100], z: [1, 10, 100].map((t) => fmt(L.hebb(ETA, t), 1)) }); // 0.1 1.0 10.0
const CEIL = Lr.hebbBounded({ rate: ETA, max: 1 });
export const RUN = Object.freeze({
  fb: [10, 50, 100].map((t) => f2(L.hebbFeedback(0.1, ETA, t))), // 0.27 14.84 2202.65
  z5: f2(CEIL.at(5)), reach: fmt(CEIL.reachesMaxAt, 1), z20: f2(CEIL.at(20)), soft10: f4(F.softBound(ETA, 10)), soft30: f4(F.softBound(ETA, 30)),
});
export const ceilAt = (t) => CEIL.at(t);
export const REGROW = Object.freeze({ on5: f4(F.decayOn(5)), off3: f4(F.decayOff(F.decayOn(5), 3)) }); // 0.9933 0.0495

// ---- seal, stamps, prototype: the instar ----------------------------------------------------------------------------------------
export const GSD_T = Object.freeze([0, 0.5, 1, 2, 3]);
export const SEAL = Object.freeze({ z: GSD_T.map((t) => f4(Lr.gsd(0, 1, 1, 1, t))), half: f4(Math.LN2 / 1), kept: f4(Lr.gsd(0.3, 1, 1, 0, 10)) });
export const PAT = Object.freeze([0.6, 0.3, 0.1]);
const ALT40 = Lr.alternation({ cycles: 40 }); const ALT400 = Lr.alternation({ cycles: 400 }); const Q = Math.exp(-0.1);
export const STAMPS = Object.freeze({
  t1: vec(Lr.instar([0, 0, 0], PAT, 1, 1)), t3: vec(Lr.instar([0, 0, 0], PAT, 1, 3)),
  a40: vec(ALT40), a400: vec(ALT400), exact: [f4(Q / (1 + Q)), f4(1 / (1 + Q))],
  rec: [0, 1, 2, 3].map((s) => f4(F.recency(1, s))),
  scores: F.scores(PAT, [PAT, [1, 0, 0], [1, 1, 1], [0.1, 0.3, 0.6]]).map(f4),
}); // (0.3793, 0.1896, 0.0632) (0.5701, 0.2851, 0.0950) | 0.4749 0.5249 0.0001 | 1 0.3679 0.1353 0.0498 | 1 0.8847 0.8513 0.4565
export const AND = Object.freeze({ I: '11010', w: '10111', out: F.matchAnd('11010', '10111') }); // 10010
export const CLUSTERS = Object.freeze([[1, 0.1], [0.9, 0.2], [1.1, 0], [0.1, 1], [0, 0.9], [0.2, 1.1]]);
const COMP = L.competitive(CLUSTERS, [[0.6, 0.5], [0.5, 0.6]], { rate: 0.05, epochs: 200 });
const DEAD = L.competitive(CLUSTERS, [[5, 5], [0.6, 0.5]], { rate: 0.05, epochs: 200 });
export const PROTO = Object.freeze({ W: COMP.W.map((w) => vec(w, 3)), dead: vec(DEAD.W[0], 3), lone: vec(DEAD.W[1], 3), deadWins: DEAD.wins[0] });

// ---- lantern, flicker, fade: the outstar --------------------------------------------------------------------------------------
export const TARGETS = Object.freeze([1, 0.6, 0.4]);
const OUT = Lr.outstar([0, 0, 0], TARGETS, 1, 0.5, 4); const OS = OUT.reduce((a, b) => a + b, 0);
export const LANTERN = Object.freeze({ z: vec(OUT), ratios: OUT.map((v) => fmt(v / OS, 1)), ratios4: OUT.map((v) => f4(v / OS)) }); // (0.8647, 0.5188, 0.3459) 0.5 0.3 0.2
export const THETA = Object.freeze([0.5, 0.3, 0.2]);
export const FLICK_RUN = F.outstarRun(THETA, { M: 1, T: 7, dt: 0.001 });
export const FLICKER = Object.freeze({
  z: vec(FLICK_RUN.z), ratios: FLICK_RUN.ratios.map((v) => fmt(v, 6)),
  wrong: vec(F.sampleSequence([0.5, 0.3, 0.2], [0.2, 0.3, 0.5]).ratios),
}); // (0.2828, 0.1697, 0.1131) 0.500000 … | (0.2358, 0.3000, 0.4642)
export const FADE = Object.freeze({ z: [0, 1, 5].map((t) => f4(Lr.passiveDecay([0.8], 0, [0], 0.2, t)[0])), kept: f4(Lr.gsd(0.8, 0, 0.2, 0, 5)) }); // 0.8000 0.6550 0.2943 | 0.8000

// ---- tally, bowl, balance: rates, Lyapunov, the delta rule -------------------------------------------------------------------------
export const SAMPLES = Object.freeze([3, 5, 4, 6, 2, 4, 5, 3]);
const EXP = L.expAverage(SAMPLES, 0.25);
export const NOISE = F.averageNoise();
export const TALLY = Object.freeze({
  mean: f4(L.runningAverage(SAMPLES)), exp: f4(EXP.z), newest: f2(EXP.weights.at(-1)), oldest: f4(EXP.weights[0]), start: f4(0.75 ** SAMPLES.length), memory: fmt(EXP.memory, 1),
  rms: [f4(NOISE.mean), f4(NOISE.constant), f4(NOISE.fast)], theory: [f4(NOISE.theoryMean), f4(NOISE.theoryConstant)],
}); // 4.0000 3.4954 0.25 0.0334 0.1001 4.0 | 0.0222 0.3814 0.5546 | 0.0224 0.3780
/** The running estimates after each sample: rate 1/n and rate 0.25. */
export const TALLY_RUNS = Object.freeze((() => { const a = [0]; const b = [0]; SAMPLES.forEach((x, i) => { a.push(a[i] + (x - a[i]) / (i + 1)); b.push(b[i] + 0.25 * (x - b[i])); }); return { mean: a, exp: b }; })());
const LY = L.lyapunovInstar(PAT, [0, 0, 0], 1);
export const BOWL_RUN = F.instarRun(PAT, [0, 0, 0], 1, { dt: 0.01, T: 3 });
/** A gate that closes too fast, f = e^(−t) (its total open time is 1): the RK4 run stops short of S. */
export const SHORT_RUN = F.instarRun(PAT, [0, 0, 0], (t) => Math.exp(-t), { dt: 0.01, T: 30 });
export const BOWL = Object.freeze({ V0: f4(LY.V), dV: f4(LY.dV), V1exact: f4(LY.V * Math.exp(-2)), V1rk: f4(BOWL_RUN[100].V), short: vec(SHORT_RUN.at(-1).z), shortExact: vec(PAT.map((s) => s * (1 - Math.exp(-1)))) }); // 0.2300 −0.4600 0.0311 0.0311 | (0.3793, 0.1896, 0.0632)
export const DELTA_DATA = Object.freeze([[[1, 0], 1], [[0, 1], 1], [[1, 1], 2]]);
export const DELTA = Object.freeze({ e3: vec(L.delta(DELTA_DATA, { rate: 0.1, epochs: 3 })), e200: vec(L.delta(DELTA_DATA, { rate: 0.1, epochs: 200 })) }); // (0.6268, 0.6268) (1.0000, 1.0000)
/** The delta rule's weights after each single example presented (k presentations). */
export const deltaAfter = (k) => { const ep = Math.floor(k / 3); const rest = k % 3; let w = ep ? L.delta(DELTA_DATA, { rate: 0.1, epochs: ep }) : [0, 0]; for (let i = 0; i < rest; i += 1) { const [x, t] = DELTA_DATA[i]; const err = t - (w[0] * x[0] + w[1] * x[1]); w = w.map((wi, j) => wi + 0.1 * err * x[j]); } return w; };
const FG = Lr.forgetting();
export const FORGET = Object.freeze({ bpA: String(FG.backprop.afterA.A), bpA2: String(FG.backprop.afterB.A), bpB: String(FG.backprop.afterB.B), artA: String(FG.art.afterB.A), artB: String(FG.art.afterB.B), c1: String(FG.art.categoriesAfterA), c2: String(FG.art.categoriesAfterB) }); // 100 2 100 | 100 100 5 9

// ---- the hold -------------------------------------------------------------------------------------------------------------------
export const HOLDV = Object.freeze({ right: F.teach({ rule: 1, M: 0.5 }), slow: F.teach({ rule: 1, M: 0.2 }), always: F.teach({ rule: 3, M: 1 }) });
