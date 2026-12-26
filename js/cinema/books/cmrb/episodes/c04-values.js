/**
 * Station c04 (book cmrb): every number its film, dive and captions show, computed once from js/core/cmrb (gate, dipole,
 * gauss, c04-learning). Nothing here is typed by hand except the inputs (the parameters), which are the synthesis's
 * illustrative values (phase3/ch01.md, ch13.md) or ours, as each comment says. Shared by the screenplay (captions),
 * the sets (labels and the motion of the bodies) and the rigor file (which proves the same functions), so the film draws
 * with exactly what the proofs check.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import * as gate from '../../../../core/cmrb/gate.js';
import * as dipole from '../../../../core/cmrb/dipole.js';
import { peakShift, gaussian } from '../../../../core/cmrb/gauss.js';
import { surprise, dining, blocking, choose, shuttle } from '../../../../core/cmrb/c04-learning.js';

/** A number as the screen prints it: rounded half up by js/core/cmrb/round.js, with a true minus sign. */
export const f3 = (x) => fmt(x, 3).replace('-', '−');
export const f2 = (x) => fmt(x, 2).replace('-', '−');
export const f1 = (x) => fmt(x, 1).replace('-', '−');

// ---- the cistern: one habituative gate (A = B = 1, S stepping 1 -> 3 -> 1; the synthesis's illustration, ch13.N) ----
export const GATE = Object.freeze({ A: 1, B: 1 });
export const GATE_STEP = gate.step(1, 3, GATE);
export const GATE_LOW = gate.steady(1, GATE);
export const GATE_HIGH = gate.steady(3, GATE);
/** The step run the cistern scene plays: S = 1, then 3 from t = 2, then 1 from t = 6 (time units of the model). */
export const GATE_RUN = gate.trajectory([[0, 1], [2, 3], [6, 1]], { ...GATE, dt: 0.01, T: 10 });

// ---- the twin cisterns: the gated dipole (A = B = 1, I = 0.5, J = 1; ch01.M) ------------------------------------------
export const DIP = Object.freeze({ I: 0.5, J: 1, A: 1, B: 1 });
export const DIP_STEADY = dipole.steady(DIP);
/** The dipole run: J on from t = 1.5 to t = 10 (model time), I always on. */
export const DIP_RUN = dipole.simulate({ I: [[0, DIP.I]], J: [[0, 0], [1.5, DIP.J], [10, 0]] }, { A: 1, B: 1, dt: 0.01, T: 24 });
/** The rebound one and two time units after offset (exact). */
export const DIP_LATER = Object.freeze([1, 2].map((t) => dipole.offsetRebound(t, DIP)));

// ---- the arousal step (novelty rebound) and the slip of Figure 13.33 ---------------------------------------------------
export const NOVEL = Object.freeze({ I: 1, J: 2, A: 1, B: 1 });
export const NOVEL_BIG = dipole.noveltyRebound({ ...NOVEL, dI: 2 });
export const NOVEL_SMALL = dipole.noveltyRebound({ ...NOVEL, dI: 0.5 });
export const SLIP = Object.freeze({ A: 2, B: 1, I: 1, J: 2, dI: 3 });
export const SLIP_TRUE = dipole.arousalStep(SLIP);
export const SLIP_PRINTED = dipole.arousalStepPrinted(SLIP);
/** The arousal run the scene plays (A = B = 1, I = 1, J = 2; at t = 4 arousal jumps by 2, J kept). */
export const NOVEL_RUN = dipole.simulate({ I: [[0, 1], [4, 3]], J: [[0, 2]] }, { A: 1, B: 1, dt: 0.01, T: 12 });

// ---- the Inverted U (threshold inside each channel, before the gate: f(w) = [w - Γ]⁺; parameters ours) ------------------
export const IU = Object.freeze({ A: 1, B: 1, G: 0.5, J: 0.5 });
export const iuAt = (I) => dipole.invertedU(IU, I);
/** The steady ON response to a phasic input J at tonic arousal I (the key-force curves of the organ). */
export const iuCurve = (I, J) => dipole.steady({ I, J, f: dipole.threshold(IU.G), A: IU.A, B: IU.B }).on;
export const IU_LEVELS = Object.freeze([0.25, 0.5, 1].map((I) => Object.freeze({ I, on: iuAt(I), threshold: dipole.invertedUThreshold(IU, I), slope: dipole.invertedUSlope(IU, I) })));

// ---- conditioning and blocking (our toy: learning only from surprise) -------------------------------------------------
export const LEARN_RATE = 0.4;
export const MEALS = 16;
export const DINING = dining(MEALS, 1);
export const DINING_RUN = surprise(DINING, { rate: LEARN_RATE });
export const BLOCK = Object.freeze(Object.fromEntries([['same', 1], ['more', 2], ['less', 0.3]].map(([k, s]) => [k, blocking({ first: 1, second: s, rate: LEARN_RATE, n1: 14, n2: 14 })])));

// ---- drives and cues (illustrative inputs of the synthesis, ch01.N) -----------------------------------------------------
export const CHANNELS = Object.freeze([{ name: 'eat', drive: 0.4, cue: 0.5 }, { name: 'mate', drive: 0.7, cue: 0 }]);
export const DESSERT = Object.freeze([{ name: 'eat', drive: 0.1, cue: 0.9 }, { name: 'mate', drive: 0.7, cue: 0 }]);
export const HIER = choose(CHANNELS, { order: 'hierarchy' });
export const HETER = choose(CHANNELS, { order: 'heterarchy' });
export const DESSERT_HETER = choose(DESSERT, { order: 'heterarchy' });
export const MULT = choose(CHANNELS, { order: 'heterarchy', combine: 'multiply' });
export const ZERO_DRIVE = choose([{ name: 'eat', drive: 0, cue: 0.9 }, { name: 'mate', drive: 0.7, cue: 0 }], { order: 'heterarchy', combine: 'multiply' });

// ---- the deep dive: peak shift, partial reward and the shuttle box ------------------------------------------------------
export const SHIFT = peakShift();
export const PLUS = Object.freeze({ mu: 550, sigma: 20 });
export const MINUS = Object.freeze({ mu: 570, sigma: 20, amp: 0.8 });
export const gPlus = (w) => gaussian(w, PLUS.mu, PLUS.sigma);
export const gMinus = (w) => gaussian(w, MINUS.mu, MINUS.sigma, MINUS.amp);
export const gNet = (w) => Math.max(gPlus(w) - gMinus(w), 0);
export const PARTIAL = dipole.partialReward({ I: 0.5, J: 1, Jn: 1, A: 1, B: 1 });
export const SHUTTLE = shuttle(6, { ...DIP, rate: 0.3 });

export { gate, dipole };
