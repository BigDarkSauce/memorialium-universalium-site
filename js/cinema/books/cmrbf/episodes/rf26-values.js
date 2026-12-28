/**
 * Station rf26 (book cmrbf): every number its main film shows, computed from js/core/cmrbf/brainmap.js, the station's own
 * js/core/cmrbf/rf26-film.js and the read-only cmrb cores (dipole, timing's SNc toy, cogem, grid), rounded half up for the screen
 * with true minus signs. Typed by hand are only the inputs and the measured counts, each labelled where it is shown: 86, 69 and
 * 16 billion neurons (Herculano-Houzel 2009, from Azevedo et al. 2009, adult male human brains); the toys' parameters are ours
 * and say so on screen. The dives' timing values (heavier to compute) live in ./rf26-dvalues.js.
 */
import * as BM from '../../../../core/cmrbf/brainmap.js';
import * as F from '../../../../core/cmrbf/rf26-film.js';
import * as D from '../../../../core/cmrb/dipole.js';
import * as G from '../../../../core/cmrb/grid.js';
import { blockingShares } from '../../../../core/cmrb/cogem.js';
import { sncFilter } from '../../../../core/cmrb/timing.js';
import { fmt as fmt0 } from '../../../../core/cmrb/round.js';

export { BM, F, D, G };
/** Half up on the decimal value, with a true minus sign. */
export const fmt = (x, d = 2) => fmt0(x, d).replace('-', '−');
const f2 = (x) => fmt(x, 2); const f3 = (x) => fmt(x, 3); const f4 = (x) => fmt(x, 4);

// ---- where the neurons are (Herculano-Houzel 2009, from Azevedo et al. 2009) ------------------------------------------------
export const COUNTS = Object.freeze({ cerebellum: 69, cortex: 16, rest: 86 - 69 - 16 }); // billions; rest is our subtraction
export const TOTAL = 86;
export const SHARE = Object.freeze(F.shareTenths(COUNTS)); // 80.2, 18.6, 1.2
export const SHARES = BM.neuronShares(COUNTS);

// ---- the gated dipole: fear and relief (our toy, as c18 and rf20: I = 1, J = 2, A = B = 1) ---------------------------------
export const DIP_P = Object.freeze({ I: 1, J: 2, A: 1, B: 1 });
export const DIPS = F.dipoleStores(DIP_P);
export const DIP_STEADY = D.steady(DIP_P);
export const DIP = Object.freeze({
  y1: f2(DIPS.y1), y2: f2(DIPS.y2), // 0.25, 0.50
  onFear: f2(DIPS.on.fear), onRelief: f2(DIPS.on.relief), onNet: f2(DIPS.on.net), // 0.75, 0.50, 0.25
  offFear: f2(DIPS.off.fear), offRelief: f2(DIPS.off.relief), reb: f2(-DIPS.off.net), // 0.25, 0.50, 0.25
  decay: fmt(DIPS.decay, 0), later: [0.5, 1].map((t) => f3(D.offsetRebound(t, DIP_P))), // 2; 0.092, 0.034
});

// ---- temporal-difference learning on a chain (our toy of Schultz's finding: five steps, gamma 1) -----------------------------
export const ALPHA = 0.2; export const STEPS = 5;
export const RUN = BM.td({ steps: STEPS, alpha: ALPHA, trials: 201, omit: [201] });
/** Errors (cue, s1..s5) and values after trial n of the toy at alpha 0.2 (n from 1). */
export const trialOf = (n) => RUN.trials[n - 1];
const errs = (n, d = 2) => trialOf(n).errors.map((e) => (Math.abs(e) < 5e-13 ? '0' : fmt(e, d)));
export const TD = Object.freeze({
  t1: errs(1), t2: errs(2), t3: errs(3), // 0,0,0,0,0,1 · 0,0,0,0,0.20,0.80 · 0,0,0,0.04,0.32,0.64
  c12: f3(trialOf(12).errors[0]), r12: f3(trialOf(12).errors[STEPS]), c13: f3(trialOf(13).errors[0]), r13: f3(trialOf(13).errors[STEPS]),
  transfer: BM.transferTrial(ALPHA), // 13
  v200: trialOf(200).values.map((v) => f2(v)), cue200: f2(trialOf(200).errors[0]), rew200: f2(trialOf(200).errors[STEPS]),
  omit: f2(trialOf(201).errors[STEPS]), // −1.00
});
export const RATES = Object.freeze([0.05, 0.1, 0.2, 0.3, 0.5, 0.8, 1]);
export const TRANSFER = Object.freeze(RATES.map((a) => BM.transferTrial(a))); // 49, 25, 13, 9, 7, 6, 6

// ---- the timed dopamine toy (cmrb timing.sncFilter, our parameters) and blocking (cmrb cogem) --------------------------------
const SNC = sncFilter([{ trials: 12, mag: 1 }, { trials: 1, mag: 0, us: false, learn: false }]);
export const SNCV = Object.freeze({ bursts: SNC[0].map((r) => r.burst), b1: f3(SNC[0][0].burst), b12: f3(SNC[0][11].burst), dip: f3(SNC[1][0].dip), dipV: SNC[1][0].dip }); // 0.999, 0.773, −0.296
export const BLOCK = Object.freeze(blockingShares([3, 1]).map((x) => f2(x))); // 0.75, 0.25

// ---- the basal ganglia gate (brainmap.gate: g = [1 − s]⁺, thalamus = [E − 2g]⁺, weights ours) --------------------------------
export const CASES = Object.freeze([[0, 0], [0, 1], [1, 0], [1, 1]]);
export const GATE = Object.freeze(CASES.map(([E, s]) => BM.gate(E, s).thalamus)); // 0, 0, 0, 1
export const GRADED = Object.freeze([0.5, 0.75].map((s) => f2(BM.gate(1, s).thalamus))); // 0.00, 0.50
export const DIRECT = Object.freeze(['−', '−']); export const INDIRECT = Object.freeze(['−', '−', '+', '−']);
export const SIGN = Object.freeze({ direct: BM.pathwaySign(DIRECT.map((s) => (s === '+' ? 1 : -1))), indirect: BM.pathwaySign(INDIRECT.map((s) => (s === '+' ? 1 : -1))) });
/** Two failures of one gate (our toy): the output nucleus's tonic drive g₀ raised (too shut) or lowered (too open). */
export const STUCK = Object.freeze({ pd: { g0: 1.5, s: 1 }, hd: { g0: 0.4, s: 0 } });
export const STUCKV = Object.freeze({ pd: f2(BM.gate(1, 1, { g0: 1.5 }).thalamus), hd: f2(BM.gate(1, 0, { g0: 0.4 }).thalamus), pdG: f2(BM.gate(1, 1, { g0: 1.5 }).g), hdG: f2(BM.gate(1, 0, { g0: 0.4 }).g) }); // 0.00 (g 0.50), 0.20 (g 0.40)

// ---- the bridges to the dives ---------------------------------------------------------------------------------------------------
export const GEARS = Object.freeze([41, 53, 59]);
export const LCM = Object.freeze({ big: G.lcm(...GEARS), small: G.lcm(40, 50, 60), km: fmt(G.lcm(...GEARS) / 100000, 2) }); // 128207, 600, 1.28
export const HEX20 = f2(G.hexSpacing(20)); // 23.09
export { f2, f3, f4 };
