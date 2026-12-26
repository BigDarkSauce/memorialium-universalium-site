/**
 * Film c09 (book cmrb) and its dives: every number they show, computed once at import by js/core/cmrb (art, learn, shunting,
 * signal, dipole, gate, c09-art) and shown with fmt (half up on the decimal value). Our own parameters are named here and
 * labelled on screen as our models: the letters, the signal-function toy, the dipole rates, the time constants.
 */
import * as A from '../../../../core/cmrb/art.js';
import * as L from '../../../../core/cmrb/learn.js';
import * as Sh from '../../../../core/cmrb/shunting.js';
import * as Sg from '../../../../core/cmrb/signal.js';
import * as D from '../../../../core/cmrb/dipole.js';
import * as G from '../../../../core/cmrb/gate.js';
import * as C from '../../../../core/cmrb/c09-art.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { A, L, Sh, Sg, D, G, C };
export const f1 = (x) => fmt(x, 1);
export const f2 = (x) => fmt(x, 2);
export const f3 = (x) => fmt(x, 3);
/** A signed number with a true minus sign. */
export const sg = (x, d = 2) => { const s = fmt(x, d); return s.startsWith('-') ? `−${s.slice(1)}` : (Number(s) > 0 ? `+${s}` : s); };
export const pc = (x) => fmt(100 * x, 0);
export const vec = (v, d = 2) => `(${v.map((x) => fmt(x, d)).join(', ')})`;

// ---------------- seals: instar, passive decay, outstar, Hebb (ch05.K) --------------------------------------------------
export const H = Object.freeze([0.8, 0.6, 0]);
export const Z0 = Object.freeze([0.2, 0.2, 0.2]);
export const LIT = 3; // model time units the candle burns
/** The instar trace at model time t: gate 1 until LIT, then shut. */
export const instarAt = (t) => L.instar(Z0, H, 1, Math.min(t, LIT));
/** The passive-decay trace: the same while lit, then decaying (M = 1) while the category is idle. */
export const decayAt = (t) => (t <= LIT ? L.passiveDecay(Z0, 1, H, 1, t) : L.passiveDecay(L.passiveDecay(Z0, 1, H, 1, LIT), 0, H, 1, t - LIT));
export const Z_LIT = instarAt(LIT);
export const Z_DECAY = decayAt(2 * LIT);
export const HEBB = L.hebbBounded({ rate: [...H], start: 0.2 }).at(10);
export const ALTERNATE = L.alternation();

// ---------------- dot product (ch05.L) -------------------------------------------------------------------------------
export const S = Object.freeze([0.8, 0.6, 0]);
export const ZV = Object.freeze([[0.6, 0.8, 0], [0, 0.6, 0.8], [0.8, 0, 0.6]]);
export const CHOICE = A.choice(S, ZV);
export const TUNE = A.tune(S, ZV[0], 0.5, 4);

// ---------------- mercury cups (ch05.M) ------------------------------------------------------------------------------
export const FF = Sh.equilibrium([1, 2, 3, 4], { A: 1, B: 1 });
export const FF10 = Sh.equilibrium([10, 20, 30, 40], { A: 1, B: 1 });
export const X0 = Object.freeze([0.3, 0.25, 0.2, 0.05]);
export const PUMPS = Object.freeze([
  Object.freeze({ id: 'linear', name: 'linear', f: Sg.power(1) }),
  Object.freeze({ id: 'slower', name: 'slower', f: Sg.power(0.5) }),
  Object.freeze({ id: 'faster', name: 'faster', f: Sg.power(2) }),
  Object.freeze({ id: 'sigmoid', name: 'sigmoid', f: Sg.sigmoid(0.2) }),
]);
export const RUN_T = 60;
export const RUNS = Object.freeze(PUMPS.map((p) => Sg.recurrent([...X0], p.f, { A: 0.1, B: 1, dt: 0.01, T: RUN_T })));
export const runAt = (k, t) => Sg.recurrentAt(RUNS[k], t);

// ---------------- letters and ART 1 (ch05.O, P, V, X) ----------------------------------------------------------------
export const LETTER_IDS = Object.freeze(Object.keys(A.LETTERS));
export const LETTERS = Object.freeze(LETTER_IDS.map((id) => Object.freeze({ id, v: Object.freeze(A.grid(A.LETTERS[id])) })));
export const letter = (id) => LETTERS.find((l) => l.id === id).v;
export const RUN05 = A.art1(LETTERS, { rho: 0.5 });
export const RUN08 = A.art1(LETTERS, { rho: 0.8 });
export const RUN1 = A.art1(LETTERS, { rho: 1 });
export const RUN0 = A.art1(LETTERS, { rho: 0 });
/** ART 1 on the first n letters at vigilance rho (the hold). */
export const artRun = (rho, n) => A.art1(LETTERS.slice(0, n), { rho });
// reseal: C meets the prototype A ∧ B at ρ 0.5
export const PROTO_AB = Object.freeze(A.and(letter('A'), letter('B')));
export const C_STAR = Object.freeze(A.and(letter('C'), PROTO_AB));
export const C_MATCH = A.size(C_STAR) / A.size(letter('C'));
export const RESET_SHARE = A.resonanceShare(0.1, 0.02);
export const RESON_SHARE = A.resonanceShare(0.1, 0.3);
// cycle: D at ρ 0.8 after A, B, C
export const D_STEP = RUN08.trace.find((s) => s.id === 'D');
// vigilance worked numbers
export const VIG = Object.freeze([0.65, 0.7, 0.75].map((rho) => Object.freeze({ rho, ...A.vigilance(rho, 10, 7) })));
export const EF = Object.freeze({ E: Object.freeze(A.grid(A.EF.E)), F: Object.freeze(A.grid(A.EF.F)) });
export const EF_MATCH = A.size(A.and(EF.E, EF.F)) / A.size(EF.E);
export const EF_LOW = A.vigilance(0.8, EF.E, A.and(EF.E, EF.F));
export const EF_HIGH = A.vigilance(0.85, EF.E, A.and(EF.E, EF.F));

// ---------------- crier: selective reset by rebound (ch05.Q, R) --------------------------------------------------------
export const DIP = Object.freeze({ I: 1, J: 1, dI: 2, A: 1, B: 1 });
export const REBOUND_ACTIVE = D.arousalStep(DIP);
export const REBOUND_IDLE = D.arousalStep({ ...DIP, J: 0 });

// ---------------- c09d1 --------------------------------------------------------------------------------------------
export const T_F = A.size(A.and(EF.F, EF.F)) / (0.5 + A.size(EF.F));
export const T_E = A.size(A.and(EF.E, EF.F)) / (0.5 + A.size(EF.F));
export const FRESH_E = A.size(EF.E) / (0.5 + EF.E.length);
export const GATE_ON = G.steady(2, { A: 1, B: 1 }); // tonic 1 + input 1
export const GATE_OFF = G.steady(1, { A: 1, B: 1 });
export const REALLOC = C.reallocate([...CHOICE.T], [0], { A: 0.4, B: 1 });
export const PASSES = C.passes(LETTERS, 0.8, 4);
export const ENDO = C.arousalNet({ mode: 'endogenous', I: 0, X: 0, e: 1 });
export const EXO = C.arousalNet({ mode: 'exogenous', rho: 0.8, I: 0, X: 0 });
export const EXO_IN = C.arousalNet({ mode: 'exogenous', rho: 0.8, I: 11, X: 11 });

// ---------------- c09d2 --------------------------------------------------------------------------------------------
export const DRIFT = C.drift();
export const SUPER_OFF = A.supersetRecoding({ match: false });
export const SUPER_ON = A.supersetRecoding({ match: true });

// ---------------- c09d3 --------------------------------------------------------------------------------------------
export const CASES = A.matchCases({ A: 1, B: 1, C: 1 });
export const TRACK = A.matchTracking({ prototypes: [[...EF.F]], labels: ['eff'], input: [...EF.E], target: 'ee', rho0: 0.5 });
export const TRACKED = TRACK.steps[0];
export const TRACK_NET = A.vigilance(TRACKED.rhoAfter, EF.E, A.and(EF.E, EF.F)).net;
export const TEST_ITEM = Object.freeze([1, 1, 1, 0]);
export const GCM_C = Object.freeze([2, 1, 0.3, 0]);
export const GCM = Object.freeze(GCM_C.map((c) => A.gcm(TEST_ITEM, A.FIVE_FOUR.A, A.FIVE_FOUR.B, c)));
export const SHARE_A = Object.freeze([1, 0.1, 0.001].map((a) => A.shuntingShare(2, 1, a)));
export const RATIO_SELF = A.structuralRatio({ selfPairs: true });
export const RATIO_PAIRS = A.structuralRatio({ selfPairs: false });
/** Old items' chance of their own answer at sensitivity c (GCM): below 1 for any finite c. */
export const OLD_C = 1;
export const OLD = Object.freeze([
  ...['A1', 'A2', 'A3', 'A4', 'A5'].map((k) => ({ k, p: A.gcm(A.FIVE_FOUR.items[k], A.FIVE_FOUR.A, A.FIVE_FOUR.B, OLD_C) })),
  ...['B1', 'B2', 'B3', 'B4'].map((k) => ({ k, p: 1 - A.gcm(A.FIVE_FOUR.items[k], A.FIVE_FOUR.A, A.FIVE_FOUR.B, OLD_C) })),
]);

// ---------------- c09d4 --------------------------------------------------------------------------------------------
export const SHARES = Object.freeze(CHOICE.T.map((t) => t / CHOICE.T.reduce((a, b) => a + b, 0)));
export const COND = C.conditional(SHARES, 0);
export const RHYTHMS = Object.freeze([40, 70, 10, 4].map((hz) => Object.freeze({ hz, ms: C.periodMs(hz) })));
export const ACH = Object.freeze({ rho0: 0.8, burst: 0.03 });
export const RHO_ACH = C.achVigilance(ACH.rho0, ACH.burst);
export const EF_ACH = A.vigilance(RHO_ACH, EF.E, A.and(EF.E, EF.F));
export const EF_TONIC = A.vigilance(ACH.rho0, EF.E, A.and(EF.E, EF.F));

// ---------------- c09d5 --------------------------------------------------------------------------------------------
export const SURVIVE = 0.25; // our toy: a quarter of the cholinergic drive left
export const RHO_AD = 0.8 * SURVIVE;
export const RUN_AD = A.art1(LETTERS, { rho: RHO_AD });
export const IND = Object.freeze([1, 2, 3].map((n) => C.inducers(n)));
