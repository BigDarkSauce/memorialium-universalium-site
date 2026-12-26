/**
 * Station c17 (book cmrb), "Working memory, numbers and chunks": every number its film, dives and captions show, computed once
 * from js/core/cmrb (wm, audio, gate, c17-wm). The equations are the book's (Figs 12.36-12.40, corrected) and the shunting law of
 * ch01/ch02; every parameter is ours (phase3/ch12.md worked cases), so each computing scene carries a model badge.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import {
  algebraic, primacyPair, minimumAt, attention, thetaPath, general, neighbours, primacySpan, storeList, readout, chunkInput,
  maskingInputs, maskingField, artwordRace, artwordWindow, phonet, habituation, microstim, rankStore, decelerationGate,
} from '../../../../core/cmrb/wm.js';
import { numberDiscrimination, espan, zeno } from '../../../../core/cmrb/audio.js';
import { printedRow4, fig1240, recallOrder, heard, cartword, perform, primeTarget, leakyPair } from '../../../../core/cmrb/c17-wm.js';

const dash = (s) => s.replace('-', '−');
export const f1 = (x) => dash(fmt(x, 1));
export const f2 = (x) => dash(fmt(x, 2));
export const f3 = (x) => dash(fmt(x, 3));
export const f4 = (x) => dash(fmt(x, 4));
export const f5 = (x) => dash(fmt(x, 5));
export const f6 = (x) => dash(fmt(x, 6));
export const f0 = (x) => fmt(x, 0);
export const pct = (x) => `${fmt(100 * x, 1)}%`;
export const list = (xs, f = f3) => xs.map(f).join(', ');

// ---- candles: the shunting store and its read-out (ch12.T.3) ------------------------------------------------------------
export const STORE_P = Object.freeze({ A: 0.1, B: 1, on: 0.5, off: 0.5, dt: 1e-3 });
export const STRONG = storeList({ c: 2, J: Array(6).fill(1), dt: 1e-3 });
export const WEAK = storeList({ c: 1, J: Array(6).fill(1), dt: 1e-3 });
export const STRONG_TOTAL = STRONG[5].reduce((s, v) => s + v, 0);
export const REST_TOTAL = STORE_P.B - STORE_P.A / 2; // B - A/c for c = 2: the input-free total
export const RATIOS = Object.freeze([1, 2, 3].map((k) => STRONG[k][0] / STRONG[k][1]));
export const RO_STORED = Object.freeze([0.53, 0.196, 0.147, 0.102]);
export const RO = readout(RO_STORED, { c: 4, dt: 1e-3 });
const FALL_J = Array.from({ length: 7 }, (_, i) => 0.1 + 0.9 * 0.4 ** i);
export const FALL = storeList({ c: 4, J: FALL_J, dt: 1e-3 });

// ---- jars: LTM invariance (ch12.U) ----------------------------------------------------------------------------------------
export const Z_A = Object.freeze([0.7, 0.3]); export const Z_B = Object.freeze([0.2, 0.8]);
export const PAIR = Object.freeze([0.6, 0.4]); export const HALF = Object.freeze([0.3, 0.2]);
export const TA = chunkInput(PAIR, Z_A); export const TB = chunkInput(PAIR, Z_B);
export const TA2 = chunkInput(HALF, Z_A); export const TB2 = chunkInput(HALF, Z_B);
export const CH_W = Object.freeze({ MY: [0.5, 0.5, 0, 0, 0, 0], SELF: [0, 0, 0.25, 0.25, 0.25, 0.25], MYSELF: Array(6).fill(1 / 6) });
export const MY_BEFORE = Object.freeze([0.6, 0.4, 0, 0, 0, 0]);
export const MY_AFTER = Object.freeze([0.3, 0.2, 0.125, 0.125, 0.125, 0.125]);
export const T_BEFORE = Object.freeze(Object.fromEntries(Object.entries(CH_W).map(([k, z]) => [k, chunkInput(MY_BEFORE, z)])));
export const T_AFTER = Object.freeze(Object.fromEntries(Object.entries(CH_W).map(([k, z]) => [k, chunkInput(MY_AFTER, z)])));

// ---- cake: the algebraic and general gradients (ch12.V) -------------------------------------------------------------------
export const W = 0.6; export const N = 5;
export const ROWS = Object.freeze([1, 2, 3, 4, 5].map((n) => algebraic(n, W)));
export const CAKE = ROWS[4];
export const CAKE_ORDER = recallOrder(CAKE);
export const ROW4 = printedRow4(W);
export const RECENCY = algebraic(5, 0.4);
export const TIE = algebraic(5, 0.5);
export { primacyPair, minimumAt };
export const U_ATT = attention({ u1: 1, uInf: 0.2, phi: 0.8 }, 12);
export const THETA = thetaPath(0.6, 12);
export const NB = neighbours(U_ATT, THETA, 3, 5);
export const G4 = general(U_ATT, THETA, 3, 4);
export const G5 = general(U_ATT, THETA, 3, 5);
export const G9 = general(U_ATT, THETA, 3, 9);
export const F40 = fig1240(U_ATT, THETA, 3, 5);
export const F40_PRINTED = fig1240(U_ATT, THETA, 3, 5, { printed: true });

// ---- spans (ch12.X) ---------------------------------------------------------------------------------------------------------
export const TD = Object.freeze({ gamma: 0.25, cover: 7 });
export const TMS = primacySpan(U_ATT, THETA, 3);
export const IMS = primacySpan(U_ATT, THETA, 3, TD);
export const G7_TD = general(U_ATT, THETA, 3, 7, TD);
export const G8_TD = general(U_ATT, THETA, 3, 8, TD);
export const TOT_TD = G7_TD.reduce((s, v) => s + v, 0);
export const TOT_BU = general(U_ATT, THETA, 3, 7).reduce((s, v) => s + v, 0);
export const RESTORFF_U = Object.freeze(U_ATT.map((v, i) => (i === 4 ? v * 1.5 : v)));
export const RESTORFF = general(RESTORFF_U, THETA, 3, 9);

// ---- bowls: masking fields (ch12.Y) ---------------------------------------------------------------------------------------
export const CHUNKS = Object.freeze({ MY: 'MY', SELF: 'SELF', MYSELF: 'MYSELF', ELF: 'ELF' });
export const IN_MY = maskingInputs('MY', CHUNKS);
export const IN_MYSE = maskingInputs('MYSE', CHUNKS);
export const IN_ALL = maskingInputs('MYSELF', CHUNKS);
export const MF_P = Object.freeze({ dt: 0.01, T: 50 });
export const MF_FULL = maskingField([1, 1, 1], [2, 4, 6], MF_P);
export const MF_BLIND = maskingField([1, 1, 1], [2, 2, 2], MF_P);
export const MF_MY = maskingField([1, 0, 1 / 3], [2, 4, 6], MF_P);

// ---- stencil: restoration (ch12.Z, ch01.R) ---------------------------------------------------------------------------------
export const BANDS = 10;
export const S_EXPECT = Object.freeze([4, 5, 6, 7, 8]);
export const ALL_BANDS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
export const HEARD_NOISE = heard(BANDS, { noise: ALL_BANDS, expected: S_EXPECT });
export const HEARD_THIN = heard(BANDS, { noise: [1, 2, 3, 4, 5, 6], expected: S_EXPECT });
export const HEARD_SILENT = heard(BANDS, { noise: [], expected: S_EXPECT });
export const HEARD_RAW = heard(BANDS, { noise: ALL_BANDS, expected: null });

// ---- runner: cARTWORD (ch12.AB) -----------------------------------------------------------------------------------------------
export const LISTS = Object.freeze(['123', '145']);
export const CW = Object.freeze({
  full: cartword(['1', '2', '3'], LISTS),
  silence: cartword(['1', 'silence', '3'], LISTS),
  noise3: cartword(['1', 'noise', '3'], LISTS),
  noise5: cartword(['1', 'noise', '5'], LISTS),
});
export const heardText = (h) => h.map((x) => (x === null ? '_' : `/${x}/`)).join(' ');

// ---- the hold: the cake you slice ---------------------------------------------------------------------------------------------
export { algebraic, recallOrder };

// ---- dive 1: numbers (ch12.R, S) -------------------------------------------------------------------------------------------
export const PAIRS = Object.freeze([[2, 3], [8, 9], [2, 9]].map(([a, b]) => Object.freeze({ a, b, ...numberDiscrimination(a, b) })));
export const CHIMP = Object.freeze({ left: [5, 6], right: [1, 8], sumL: 5 + 6, sumR: 1 + 8, maxL: Math.max(5, 6), maxR: Math.max(1, 8) });
export const SEVENTY = espan(['seven', 'ty']);
export const PLACES = Object.freeze([['three'], ['three', 'ty'], ['three', 'hundred'], ['three', 'thousand']].map((w) => Object.freeze({ words: w.join(' '), ...espan(w) })));
export const QUATRE = 4 * 20;
export const SUMER = 60 * 60;
export const ZENO_N = Object.freeze([1, 2, 3, 10, 20]);
export const ZENO = Object.freeze(ZENO_N.map((n) => zeno(n)));

// ---- dive 2: evidence, ranks, eye movements (ch12.W, AC, AD) ----------------------------------------------------------------
export const ABAC = rankStore(['A', 'B', 'A', 'C']);
export const ABACBD = rankStore(['A', 'B', 'A', 'C', 'B', 'D']);
export const DOG = rankStore(['DOG', 'EATS', 'DOG']);
export const MS_STORED = Object.freeze([0.5, 0.3, 0.2]);
export const MS_GATES = Object.freeze([0.3, 0.7, 0.9]);
export const MS = microstim(MS_STORED, MS_GATES);
export const MS_PLAIN = microstim(MS_STORED, [1, 1, 1]);

// ---- dive 3: gray chip, PHONET, ARTPHONE (ch12.AA, AE, AF) ------------------------------------------------------------------
export const SILENCES = Object.freeze([0, 40, 100, 250]);
export const RACE = Object.freeze(SILENCES.map((s) => Object.freeze({ s, ...artwordRace(s) })));
export const WINDOW = artwordWindow();
export const DURS = Object.freeze([50, 100, 200]);
export const PH = Object.freeze(DURS.map((d) => Object.freeze({ d, ...phonet({ k: 2, I: 0.5, d }) })));
export const PH_FIXED = Object.freeze(DURS.map((d) => Object.freeze({ d, ...phonet({ I: 0.5, d, fixedGain: 0.01, T: 1 }) })));
export const HAB_S = Object.freeze([0, 1, 4, 9]);
export const HAB = Object.freeze(HAB_S.map((S) => Object.freeze({ S, ...habituation(S) })));

// ---- dive 4: lexical decision, LIST PARSE, factorization (ch12.AG, AH, AI) ---------------------------------------------------
export const PRIME_P = 0.8;
export const PRIMES = Object.freeze(Object.fromEntries(['R', 'N', 'U'].map((k) => [k, primeTarget(k, PRIME_P)])));
export const GATE_P = Object.freeze({ a: 10, b: 2, dt: 1e-4 });
export const GATE_T = Object.freeze([1, 2, 4, 8]);
export const GATES = Object.freeze(GATE_T.map((T) => Object.freeze({ T, openAt: decelerationGate(T, GATE_P).openAt })));
const SLOW = decelerationGate(8, GATE_P); const FAST = decelerationGate(1, GATE_P);
export const SLOW_DIFF = SLOW.diffAt(0.75); export const SLOW_FIRST = SLOW.firstOrderAt(0.75);
export const FAST_DIFF = FAST.diffAt(0.75); export const FAST_FIRST = FAST.firstOrderAt(0.75);
export const FACTOR = 1 / GATE_P.b - 1 / GATE_P.a;
export const PAIR8 = leakyPair(8, { a: GATE_P.a, b: GATE_P.b, dt: 1e-3, every: 20 });
export const SONG_LEVELS = Object.freeze([0.4, 0.3, 0.2, 0.1]);
export const RHYTHM_A = Object.freeze([1, 2, 1, 2]); // How ARE you TODAY: weak, strong, weak, strong
export const RHYTHM_B = Object.freeze([2, 1, 2, 1]); // HOW are YOU today
export const SONG_A = perform(SONG_LEVELS, RHYTHM_A, 2);
export const SONG_B = perform(SONG_LEVELS, RHYTHM_B, 2);
export const SONG_FAST = perform(SONG_LEVELS, RHYTHM_A, 4);
export const WORDS = Object.freeze(['How', 'are', 'you', 'today']);

// ---- dive 5: conscious present and item chunks (ch01.R, S) -----------------------------------------------------------------
export const XY = maskingInputs('xy', { xy: 'xy', xyz: 'xyz' });
export const XYZ = maskingInputs('xyz', { xy: 'xy', xyz: 'xyz' });
export const MF_XY = maskingField([XY.xy, XY.xyz], [2, 3], MF_P);
export const MF_XYZ = maskingField([XYZ.xy, XYZ.xyz], [2, 3], MF_P);
export const SPECTRUM_THIN = heard(BANDS, { noise: [1, 2, 3, 4, 5, 6], expected: S_EXPECT });
