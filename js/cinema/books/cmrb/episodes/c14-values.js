/**
 * Station c14 (book cmrb), "The laminar cortex": every number its film, dives and captions show, computed once from
 * js/core/cmrb (laminar, boundary, shunting, learn, c14-laminar). Chapter 10 prints no equation: the forms are the book's
 * printed shunting laws (ch02 Fig 2.23, 2.28) and their reconstruction (phase3/ch10.md), and every parameter is ours, so each
 * scene carries a model badge.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import { onCenter, attend, attentionCrossover, gainToy, groupingRace, groupingRaceIntegrated, bipole, bipoleCases, balance, foldedFeedback, primeChain, maskProtection, orientationContrast, flanker, flankerCrossover } from '../../../../core/cmrb/laminar.js';
import { equilibrium } from '../../../../core/cmrb/shunting.js';
import { tilt, reach, gapNet, selfPriming, rimLearning, LOOM } from '../../../../core/cmrb/c14-laminar.js';

export const f3 = (x) => fmt(x, 3).replace('-', '−');
export const f2 = (x) => fmt(x, 2).replace('-', '−');
export const f1 = (x) => fmt(x, 1).replace('-', '−');
export const f4 = (x) => fmt(x, 4).replace('-', '−');
export const f0 = (x) => fmt(x, 0);
export const pct = (x) => `${fmt(100 * x, 0)}%`;

export const OURS = 'our model: A = B = C = 1, thresholds 0.1 and 0.3 (the book prints no numbers here)';

// ---- the race in the trough (ch10.C.2): A = B = 1, G = 0.15 -------------------------------------------------------------
export const RACE_P = Object.freeze({ A: 1, B: 1, G: 0.15 });
export const NS = Object.freeze([1, 2, 3, 4, 8]);
export const RACE = Object.freeze(NS.map((n) => Object.freeze({ n, ...groupingRace(n, RACE_P) })));
export const RACE_RK4 = Object.freeze([1, 4].map((n) => groupingRaceIntegrated(n, { ...RACE_P, dt: 0.001, T: 2 }).time));
export const TILT_SHARES = Object.freeze([0.16, 0.14, 0.13, 0.12, 0.12, 0.11, 0.11, 0.11]);
export const TILT = tilt(TILT_SHARES, { ...RACE_P, cycles: 3 });
/** Normalization worked toy (ch10 toolkit): inputs 1:2:1 at intensity 1 and 10. */
export const NORM1 = Object.freeze(equilibrium([1, 2, 1], { A: 1, B: 1 }));
export const NORM10 = Object.freeze(equilibrium([10, 20, 10], { A: 1, B: 1 }));

// ---- the bipole (ch10.F.2): w = v = 1, a = 0.1, theta 0.3 ---------------------------------------------------------------
export const BP_P = Object.freeze({ w: 1, v: 1, a: 0.1, theta: 0.3 });
export const ONE = bipole(1, 0, BP_P);
export const TWO = bipole(1, 1, BP_P);
export const POST = bipole(0, 0, { ...BP_P, b: 0.5 });
export const CASES = bipoleCases();
export const BAL = Object.freeze([1, 2, 3].map((t) => balance(t, { w: 1, L: 1 })));

// ---- folded feedback (ch10.G.2) ------------------------------------------------------------------------------------------
export const FF = foldedFeedback([0.4, 0.35, 0.25], 3, { evidence: 0.5 });
export const FF_STRONG = foldedFeedback([0.4, 0.35, 0.25], 3, { evidence: 2 });

// ---- the modulatory on-centre and attention (ch10.E, I) ------------------------------------------------------------------
export const ATT_P = Object.freeze({ A: 1, B: 1, C: 1, Et: 1, Jt: 0.8 });
export const ALONE = onCenter({ ...ATT_P, Eb: 0 });
export const BALANCED = onCenter({ ...ATT_P, Eb: 0, Jt: 1 });
export const PRIMED = onCenter({ ...ATT_P, Eb: 0, Jt: 0.9 });
export const CROSS = attentionCrossover(ATT_P);
export const ATT_EB = Object.freeze([0.05, 0.25, 1, 4]);
export const ATT = Object.freeze(ATT_EB.map((Eb) => Object.freeze({ Eb, ...attend({ ...ATT_P, Eb }) })));
export const GAIN = Object.freeze([0.25, 4].map((E) => Object.freeze({ E, ...gainToy(E, { A: 1, B: 1, gT: 1 }) })));
export const GAIN0 = gainToy(0, { A: 1, B: 1, gT: 1 });
export const CHAIN = primeChain({ levels: 4, Et: 1, Jt: 0.9, theta: 0.1 });
export const CHAIN_IN = primeChain({ levels: 4, Et: 1, Jt: 0.9, theta: 0.1, input: { level: 3, Eb: 0.5 } });
export { LOOM };

// ---- self-priming (ch10.J) and the courtyard (ch10.L) --------------------------------------------------------------------
export const STONES_N = 7;
export const SP = selfPriming({ n: STONES_N });
export const SP_LIT = selfPriming({ n: STONES_N, lantern: 3 });
export const RIM_NIGHTS = Object.freeze([0, 5, 10, 20, 40]);
export const RIM = Object.freeze(RIM_NIGHTS.map((nights) => rimLearning({ coherence: 0.05, nights })));
export const RIM_IN = rimLearning({ coherence: 0.05, nights: 40, surround: 1.5 });

// ---- self-similar hierarchy (ch10.H.3) -----------------------------------------------------------------------------------
export const REACH1 = reach({ lambda: 1 });
export const REACH2 = reach({ lambda: 3 });
export const GAPS = Object.freeze([0.25, 0.5, 1, 1.5]);
export const GAP = Object.freeze(GAPS.map((d) => Object.freeze({ d, v1: gapNet(d, { lambda: 1 }), v2: gapNet(d, { lambda: 3 }) })));

// ---- one model, many data (ch10.K) ---------------------------------------------------------------------------------------
export const FL_P = Object.freeze({ e: 0.3, k: 0.6 });
export const FL_B = Object.freeze([0.1, 0.5, 3]);
export const FL = Object.freeze(FL_B.map((b) => Object.freeze({ b, ...flanker(b, FL_P) })));
export const FL_X = flankerCrossover(FL_P);
export const MASK = maskProtection();
export const ORI = orientationContrast();
