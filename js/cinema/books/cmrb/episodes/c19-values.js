/**
 * Film c19 (book cmrb), "How prefrontal cortex works": every number its captions, slates, hold and dives show, computed once by
 * js/core/cmrb (cogem, dipole, wm, laminar, c19-pfc) and printed half up by round.js fmt. Nothing is typed by hand except the
 * inputs the plan names (the ch14.D toy R and D, the ch14.H dipole A = 0.1, B = 1, I = 0.5, J = 1, I* = 1, the ch14.G meals)
 * and our toy settings, which the screens label.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import { polyvalent, MEALS, tasteValue, rewardFilter } from '../../../../core/cmrb/cogem.js';
import { steady, noveltyRebound, offsetRebound } from '../../../../core/cmrb/dipole.js';
import { maskingInputs, maskingField } from '../../../../core/cmrb/wm.js';
import { primeChain, onCenter } from '../../../../core/cmrb/laminar.js';
import {
  PROTOCOLS, loopLearns, satiationAt, historyNeeded, identifyBest, winStay, CHUNKS, SIZES, FIELD, fieldWith, reinforcedGain,
  gatedStore, searchSlope, cueing, vpa,
} from '../../../../core/cmrb/c19-pfc.js';

export const f0 = (x) => fmt(x, 0); export const f1 = (x) => fmt(x, 1); export const f2 = (x) => fmt(x, 2); export const f3 = (x) => fmt(x, 3); export const f4 = (x) => fmt(x, 4);
/** A shown minus sign is the typographic one. */
export const sgn = (s) => s.replace(/^-/, '−');

// ---- kitchen: the loop -----------------------------------------------------------------------------------------------------
export const LOOPS = Object.freeze(Object.fromEntries(Object.entries(PROTOCOLS).map(([k, p]) => [k, loopLearns(p)])));

// ---- lottery-lock: products against sums --------------------------------------------------------------------------------
export const POLY = polyvalent({ R: [1, 1], D: [0.2, 1] });
export const VIVID = polyvalent({ R: [2, 1], D: [0.2, 1] });

// ---- two-seesaws: the gated dipole with the ch14 parameters and the dopamine toy -----------------------------------------
export const DIP_P = Object.freeze({ A: 0.1, B: 1, I: 0.5, J: 1 });
export const DIP = steady(DIP_P);
export const NOV = Object.freeze([1, 0.5, 0].map((J) => noveltyRebound({ ...DIP_P, J, dI: 0.5 })));
export const NOV_WEAK = noveltyRebound({ ...DIP_P, dI: 0.05 });
export const HALF = Math.LN2 / DIP.decayRate;
export const AFTER1 = offsetRebound(1, DIP_P); export const AFTER5 = offsetRebound(5, DIP_P);
export const SNC = rewardFilter();

// ---- bead-strings: the Masking Field and a reinforced chunk --------------------------------------------------------------
export const HEARD = Object.freeze(['AB', 'ABC', 'ABCD']);
export const FIELDS = Object.freeze(Object.fromEntries(HEARD.map((h) => [h, maskingField(Object.values(maskingInputs(h, CHUNKS)), [...SIZES], FIELD)])));
export const IN_ABCD = Object.freeze(Object.values(maskingInputs('ABCD', CHUNKS)));
export const GAIN = reinforcedGain([...IN_ABCD], 0);
export const BOOSTED = fieldWith([...IN_ABCD], 0, GAIN);
export const HIST_EASY = historyNeeded(0.8, 0.2); export const HIST_HARD = historyNeeded(0.5, 0.4);

// ---- sluice-sieve ----------------------------------------------------------------------------------------------------------
export const STREAM = Object.freeze([
  { f: 'red' }, { f: 'blue' }, { f: 'red' }, { f: 'ochre' }, { f: 'blue' }, { f: 'red' }, { gate: 'reset' }, { f: 'red' },
].map(Object.freeze));
export const STORE_BEFORE = gatedStore(STREAM.slice(0, 6), { want: 'red' });
export const STORE_AFTER = gatedStore(STREAM, { want: 'red' });

// ---- the hold and dive 1 -------------------------------------------------------------------------------------------------
export const SAT = satiationAt({ fed: 1 });
export const SAT_OFC = satiationAt({ fed: 1, lesion: 'ofc' });
export const MAIN_HUNGRY = tasteValue(MEALS.main, MEALS.hungry);
export const MAIN_FED = tasteValue(MEALS.main, MEALS.fed);
export const MAIN_HAB = tasteValue(MEALS.main, MEALS.fed, MEALS.habituated);
export const DESSERT_FED = tasteValue(MEALS.dessert, MEALS.fed);
export const DESSERT_HUNGRY = tasteValue(MEALS.dessert, MEALS.hungry);
export const RATIO = DESSERT_FED / MAIN_HAB;
export const LESIONS = Object.freeze(['none', 'ofc', 'amygdala']);
export const LESION_NAMES = Object.freeze({ none: 'intact', ofc: 'OFC lesion', amygdala: 'amygdala lesion' });

// ---- dive 2 ------------------------------------------------------------------------------------------------------------------
export const EASY = Object.freeze([0.8, 0.2, 0.2]); export const HARD = Object.freeze([0.5, 0.4, 0.3]); export const SURE = Object.freeze([0.9, 0.1, 0.1]);
export const PICK = Object.freeze({ easy1: identifyBest([...EASY], 1), easy5: identifyBest([...EASY], 5), hard5: identifyBest([...HARD], 5), hard25: identifyBest([...HARD], 25) });
export const WS_SURE = winStay([...SURE]); export const WS_HARD = winStay([...HARD]);
export const SLOPES = Object.freeze({ pop: searchSlope({ td: 0.1, dd: 1 }), mid: searchSlope({ td: 0.5, dd: 0.5 }), hard: searchSlope({ td: 0.9, dd: 0 }) });
export const CUE = Object.freeze([0, 1, 2, 3, 4, 5, 6].map((e) => cueing(e)));

// ---- dive 3 ------------------------------------------------------------------------------------------------------------------
export const WINDOWS = Object.freeze([
  { Eb: 0.05, match: false }, { Eb: 0.05, match: true }, { Eb: 0.05, match: false }, { Eb: 0.05, match: false },
  { Eb: 0.05, match: false }, { Eb: 0.05, match: false }, { Eb: 0.05, match: false }, { Eb: 0.05, match: false },
].map(Object.freeze));
export const VPA8 = vpa([...WINDOWS]);
export const FLARE = vpa(WINDOWS.map((w, i) => (i === 5 ? { Eb: 4, match: false } : w)));
export const CHAIN = primeChain({ levels: 4, Et: 1, Jt: 0.9, theta: 0.1 }).levels;
export const CHAIN_IN = primeChain({ levels: 4, Et: 1, Jt: 0.9, theta: 0.1, input: { level: 1, Eb: 0.5 } }).levels;
export const DRIVING = onCenter({ A: 1, B: 1, C: 1, Eb: 0, Et: 1, Jt: 0 });
// DOG (D) and DOG EATS DOG (D E D) as word chunks of sizes 1 and 3
export const DOG_CHUNKS = Object.freeze({ DOG: 'D', DED: 'DED' });
export const DOG_ALONE = maskingField(Object.values(maskingInputs('D', DOG_CHUNKS)), [1, 3], FIELD);
export const DOG_WHOLE = maskingField(Object.values(maskingInputs('DED', DOG_CHUNKS)), [1, 3], FIELD);
