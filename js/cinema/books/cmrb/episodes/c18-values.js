/**
 * Station c18 (book cmrb), "From knowing to feeling": every number its film, dives and captions show, computed once from
 * js/core/cmrb (cogem, gate, dipole, c18-feeling) and shown half up (round.js). The book prints the outstar, transmitter and
 * dipole laws (Figs 5.14, 13.26-13.34) and its worked cases; every circuit toy (pairing, blocking loop, ISI, hysteresis,
 * reconsolidation, the hold) is ours, and the scenes that use one carry a model badge.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import { pairing, blockingRun, blockingShares, outstar, outstarSampling, gedanken, avalanche, polyvalent, readTeach, readCycle, extinction } from '../../../../core/cmrb/cogem.js';
import { steady as gSteady, step as gStep, outputAt, trajectory } from '../../../../core/cmrb/gate.js';
import { steady, offsetRebound, jump, noveltyRebound, arousalStep, arousalStepPrinted, invertedU, thresholdSquare, simulate } from '../../../../core/cmrb/dipole.js';
import { blockingEquilibrium, isiRun, isiCurve, unblocking, saturation, hysteresis, reconsolidate } from '../../../../core/cmrb/c18-feeling.js';

const minus = (s) => s.replace('-', '−');
export const f3 = (x) => minus(fmt(x, 3));
export const f2 = (x) => minus(fmt(x, 2));
export const f1 = (x) => minus(fmt(x, 1));
export const f0 = (x) => fmt(x, 0);

// ---- CogEM learning (ch13.B): cogem.js pairing, our thresholds 1.2, rate 0.5, initial incentive 0.3 --------------------
export const PAIR0 = pairing({ trials: 0 });
export const PAIR = pairing({ trials: 6 });
export const PAIR_SATED = pairing({ trials: 6, D: 0 });
export const PAIR_STEPS = Object.freeze([0, 1, 2, 3, 4, 5, 6].map((t) => pairing({ trials: t })));
export const PAIR_MODEL = 'our toy: threshold 1.2, learning rate 0.5, initial incentive 0.3 (cogem.js pairing)';

// ---- blocking by limited capacity plus feedback (ch13.C, G): (1 + sqrt 17)/8 ---------------------------------------------
export const BLOCK = blockingEquilibrium({ c: 4, w: 1 });
export const BLOCK0 = blockingEquilibrium({ c: 0 });
export const BLOCK_RUN = blockingRun();
export const BLOCK_RUN0 = blockingRun({ c: 0 });
export const BLOCK_THETA = 0.25;
export const SHARES = blockingShares([3, 1]);
export const BLOCK_MODEL = 'our toy: A = B = 1, inputs 1, w = 1, incentive gain c = 4, sampling threshold 0.25';

// ---- unblocking: novelty against sign (ch13.F.1) -------------------------------------------------------------------------
export const UNBLOCK = unblocking({ I: 2, J: 2, dJ: 1 });

// ---- fear, relief and the heterarchy (ch13.M) ----------------------------------------------------------------------------
export const DIP = Object.freeze({ I: 1, J: 2, A: 1, B: 1 });
export const DIP_STEADY = steady(DIP);
export const DIP_LATER = Object.freeze([0.5, 1, 2].map((t) => offsetRebound(t, DIP)));
export const SHOCK_RUN = simulate({ I: [[0, 1]], J: [[0, 0], [0.4, 2], [4, 0]] }, { A: 1, B: 1, dt: 0.01, T: 14 });
export const HETER = polyvalent({ R: [0, 1], D: [1, 0.6] }); // hunger with no food in view, thirst with water

// ---- the inverted U (ch13.Q): f(w) = [w - 1]^+, A = B = 1 ----------------------------------------------------------------
export const IU_P = Object.freeze({ J: 1, G: 1, A: 1, B: 1 });
export const IU_I = Object.freeze([0.5, 1, 1.5, 2, 4]);
export const IU = Object.freeze(IU_I.map((I) => invertedU(IU_P, I)));
export const IU_J = Object.freeze([0.25, 0.5, 1, 2, 4]);
export const IU_ROWS = Object.freeze([0.5, 1.5, 3].map((I) => Object.freeze({ I, on: IU_J.map((J) => invertedU({ ...IU_P, J }, I)) })));
export const IU_CURVE = (I, J = 1) => invertedU({ ...IU_P, J }, I);

// ---- the outstar and the gedanken experiment (ch13.J-K) ------------------------------------------------------------------
export const OUT1 = outstar(0, 0.8, 1, 1);
export const OUT3 = outstar(0, 0.8, 1, 3);
export const SAMPLING = outstarSampling();
export const CIRC = Object.freeze(Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map((k) => [k, Object.freeze({ delay: gedanken(k, 'delay'), trace: gedanken(k, 'trace') })])));
export const VETO = polyvalent({ R: [2, 1], D: [0.2, 1] }); // a vivid cue whose drive is sated against a plain one
export const AVA = Object.freeze({ go: avalanche({ arousal: 1 }), fast: avalanche({ arousal: 2 }), none: avalanche({ arousal: 0 }), stop: avalanche({ arousal: 1, stopAt: 3 }), pure: avalanche({ theta: 0.5 }) });

// ---- the transmitter and the dipole derived (ch13.N-P) ------------------------------------------------------------------
export const G1 = Object.freeze({ A: 1, B: 1 });
export const GATE_S = Object.freeze([0.1, 1, 3, 1000]);
export const GATE_T = Object.freeze(GATE_S.map((S) => gSteady(S, G1)));
export const GATE_STEP = gStep(1, 3, G1);
export const GATE_MID = Object.freeze({ up025: outputAt(0.25, 3, 0.5, G1), up1: outputAt(1, 3, 0.5, G1), down05: outputAt(0.5, 1, 0.25, G1) });
export const GATE_RUN = trajectory([[0, 1], [2, 3], [7, 1]], { A: 1, B: 1, dt: 0.01, T: 12 });
export const DIP3 = steady({ I: 3, J: 2, A: 1, B: 1 });
export const CONTRAST = Object.freeze({ drop: jump({ before: { I: 2, J: 3 }, after: { I: 2, J: 1 }, A: 1, B: 1 }), settle: steady({ I: 2, J: 1, A: 1, B: 1 }).on, before: steady({ I: 2, J: 3, A: 1, B: 1 }).on });
export const REYNOLDS = Object.freeze({ low: steady({ I: 2, J: 1, A: 1, B: 1 }), high: steady({ I: 2, J: 3, A: 1, B: 1 }) });
export const NO_AROUSAL = steady({ I: 0, J: 2, A: 1, B: 1 });
export const NOVEL = Object.freeze({ big: noveltyRebound({ I: 1, J: 2, dI: 2, A: 1, B: 1 }), edge: noveltyRebound({ I: 1, J: 2, dI: 1, A: 1, B: 1 }), small: noveltyRebound({ I: 1, J: 2, dI: 0.5, A: 1, B: 1 }), bigJ: noveltyRebound({ I: 1, J: 4, dI: 2, A: 1, B: 1 }), C2: noveltyRebound({ I: 1, J: 2, dI: 1, A: 1, B: 1, C: 2 }) });
export const SLIP = Object.freeze({ truth: arousalStep({ I: 1, J: 2, dI: 3, A: 2, B: 1 }), printed: arousalStepPrinted({ I: 1, J: 2, dI: 3, A: 2, B: 1 }) });
export const NOVEL_RUN = simulate({ I: [[0, 1], [4, 3]], J: [[0, 2]] }, { A: 1, B: 1, dt: 0.01, T: 9 });
export const SQ = thresholdSquare(1);
export const UNBLOCK_J = Object.freeze([0.1, 0.3, 1, 2, 4]);
export const UNBLOCK_SQ = Object.freeze(UNBLOCK_J.map((J) => Object.freeze({ J, before: steady({ I: 1, J, f: SQ, A: 1, B: 1 }).on, after: jump({ before: { I: 1, J }, after: { I: 3, J }, f: SQ, A: 1, B: 1 }) })));

// ---- conditioning data (ch13.D, E, G, H) --------------------------------------------------------------------------------
export const ISI_X = Object.freeze([0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6]);
export const ISI_Y = Object.freeze(isiCurve(ISI_X));
export const ISI_PEAK = ISI_X[ISI_Y.indexOf(Math.max(...ISI_Y))];
export const ISI_RUNS = Object.freeze({ zero: isiRun(0), best: isiRun(1), late: isiRun(4) });
export const ISI_MODEL = 'our toy: faster-than-linear competition (16x²), US drive gain 4, sampling threshold 0.2, rate 100';
export const LOCK_CASES = Object.freeze({ object: PAIR.after.ov[0] - PAIR.z[0] * PAIR.after.v, both: PAIR.after.ov[0] });

// ---- persistence, READ and lifelong learning (ch13.I, R, S) --------------------------------------------------------------
export const SAT = saturation({ eta: 0.3, fear: 10, relief: 10 });
export const READ_NET = readCycle({ wOn: 0.8, wOff: 0.3, trials: 6 });
export const READ_EQ = readTeach(0.6, 0.6);
export const HYST_SMALL = hysteresis({ delta: 0.25 });
export const HYST_BIG = hysteresis({ delta: 2 });
export const HYST_MODEL = 'our toy: self-excitation 3x²/(0.09 + x²), cross-inhibition 8, tonic 0.1';

// ---- reconsolidation and extinction (ch13.T, U) --------------------------------------------------------------------------
export const RECON = Object.freeze({
  opened: reconsolidate({ at: 1, event: 'extinction' }),
  drug: reconsolidate({ at: 1, event: 'anisomycin' }),
  late: reconsolidate({ at: 6, event: 'anisomycin' }),
  shut: reconsolidate({ reactivated: false, event: 'anisomycin' }),
  recall: reconsolidate({ at: 1, event: 'none' }),
});
export const RECON_MODEL = 'our toy: window 4 h, read-in rate 0.5, six cycles (READ teaching, cogem.js readTeach)';
export const TRAUMA = Object.freeze([4, 8].map((c) => blockingEquilibrium({ c })));
export const TRAUMA_EXT = blockingEquilibrium({ c: 8, w: 0.1 });
export const EXT = extinction({ kind: 'excitor' });
export const INH = extinction({ kind: 'inhibitor' });
export const EXT_MODEL = 'our toy: I = 0.5, A = 0.1, rebound gain 12, rates 0.5 and 0.3 (cogem.js extinction)';

// ---- dive 2 runs: the dipole equilibrated to J = 2, then J shut off at model time 6 ---------------------------------------
export const DIP_RUN = simulate({ I: [[0, 1]], J: [[0, 2], [6, 0]] }, { A: 1, B: 1, dt: 0.01, T: 12 });
