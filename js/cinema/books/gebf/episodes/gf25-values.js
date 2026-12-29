/**
 * Station gf25 (book gebf): every value its films show, computed once from js/core/gebf/info.js and gf25-cinema.js. Only inputs are
 * typed here (which room, which codes, which probabilities, which errors); each shown value is computed from the object its scene
 * draws. Shown decimals round half up (js/core/cmrb/round.js).
 */
import * as I from '../../../../core/gebf/info.js';
import * as C from '../../../../core/gebf/gf25-cinema.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { I, C, fmt };

// ---- gates ---------------------------------------------------------------------------------------------------------------------------
export const ROOMS = 64; export const TARGET = 45;
export const ANSWERS = Object.freeze(C.gateBits(TARGET));
export const LEFT = Object.freeze([0, 1, 2, 3, 4, 5, 6].map((k) => C.roomsLeft(TARGET, k).length));
export const BITS64 = I.bits(ROOMS); export const BITS21 = fmt(I.bits(21), 3); export const Q21 = I.questions(21);
export const BOTH = 64 * 21; export const BITS_BOTH = fmt(I.bits(BOTH), 3);
// ---- codes ---------------------------------------------------------------------------------------------------------------------------
export const SUFFIX = Object.freeze({ A: '0', B: '01', C: '11' }); export const AMBIG = Object.freeze({ A: '0', B: '01', C: '10' });
export const S1 = '0111'; export const S2 = '010';
export const PARSE1 = Object.freeze(C.parseSpans(SUFFIX, S1)); export const PARSE2 = Object.freeze(C.parseSpans(AMBIG, S2));
export const PREFIX1 = I.isPrefix(SUFFIX); export const SUFFIXFREE1 = I.isSuffixFree(SUFFIX);
export const UD1 = I.isUniquelyDecodable(SUFFIX); export const UD2 = I.isUniquelyDecodable(AMBIG);
export const AMB_N = 14; export const AMB1 = I.ambiguousUpTo(SUFFIX, AMB_N).count; export const AMB2 = I.ambiguousUpTo(AMBIG, AMB_N).count;
export const showCode = (code) => Object.entries(code).map(([k, w]) => `${k}=${w}`).join('  ');
// ---- meaning ---------------------------------------------------------------------------------------------------------------------------
export const BYTE = '01000001'; export const BYTE_NUM = parseInt(BYTE, 2); export const BYTE_CHAR = String.fromCharCode(BYTE_NUM);
// ---- the chute, Kraft and Huffman ----------------------------------------------------------------------------------------------------------
export const P = Object.freeze([0.4, 0.2, 0.2, 0.1, 0.1]); export const NAMES = Object.freeze(['A', 'B', 'C', 'D', 'E']);
export const HUFF = I.huffman(P); export const STEPS = C.huffmanSteps(P);
export const LENGTHS = Object.freeze(HUFF.lengths); export const AVG = fmt(HUFF.average, 1);
export const KRAFT = I.kraft(LENGTHS);
export const GREEDY = Object.freeze(C.greedy([...LENGTHS].sort((a, b) => a - b)));
export const WORDS = Object.freeze(GREEDY.map((g) => g.word));
export const STARTS = Object.freeze(['0', '¼', '½', '¾', '⅞']);
export const startText = (x) => ({ 0: '0', 0.25: '¼', 0.5: '½', 0.75: '¾', 0.875: '⅞' })[x];
export const CLOG = Object.freeze(['0', '01', '10', '11']); export const CLOGGED = Object.freeze(C.blocked(CLOG));
export const MAXLEN = 6; export const OPT = C.optimalLengthSets(P, MAXLEN); export const BEST = fmt(OPT.best, 1);
export const ALT = Object.freeze([1, 2, 3, 4, 4]); export const ALT_AVG = fmt(I.average(P, ALT), 1);
export const HWORDS = Object.freeze(STEPS.words);
// ---- entropy ----------------------------------------------------------------------------------------------------------------------------
export const H = I.entropy(P); export const HS = fmt(H, 4); export const H1 = fmt(H + 1, 4);
export const GAP = fmt(HUFF.average - H, 3);
export const SHANNON = Object.freeze(I.shannonLengths(P)); export const SHANNON_AVG = fmt(I.average(P, SHANNON), 1);
export const H_FAIR = I.entropy([0.5, 0.5]); export const H_COIN = fmt(I.entropy([0.9, 0.1]), 3); export const H_UNI5 = fmt(I.entropy([0.2, 0.2, 0.2, 0.2, 0.2]), 4);
export const BLOCKS = Object.freeze([1, 2, 3, 4, 5, 6].map((k) => fmt(I.blockBitsPerSymbol([0.9, 0.1], k), 4)));
export const SURPRISE = Object.freeze(P.map((p) => I.surprise(p)));
export const SURPRISE_T = Object.freeze(SURPRISE.map((s) => fmt(s, 3)));
// ---- errors -------------------------------------------------------------------------------------------------------------------------------
export const DATA = Object.freeze([1, 0, 1, 1]); export const CODE = Object.freeze(I.hamming74.encode(DATA));
export const FLIP = 5; export const flipAt = (w, ...ps) => w.map((b, i) => (ps.includes(i + 1) ? 1 - b : b));
export const RECEIVED = Object.freeze(flipAt(CODE, FLIP)); export const RING1 = Object.freeze(C.ringing(RECEIVED)); export const SYND1 = I.hamming74.syndrome(RECEIVED);
export const PAIR = Object.freeze([2, 5]); export const RECEIVED2 = Object.freeze(flipAt(CODE, ...PAIR)); export const RING2 = Object.freeze(C.ringing(RECEIVED2)); export const SYND2 = I.hamming74.syndrome(RECEIVED2);
export const SINGLES = I.singleErrors(); export const DOUBLES = I.doubleErrors(); export const DMIN = I.minDistance(I.hamming74.codewords());
export const PARITY_DATA = Object.freeze([1, 0, 1, 1]); export const PARITY_WORD = Object.freeze(I.withParity(PARITY_DATA));
export const PAR1 = Object.freeze(flipAt(PARITY_WORD, 2)); export const PAR2 = Object.freeze(flipAt(PARITY_WORD, 2, 4));
export const DIST_A = CODE; export const DIST_B = Object.freeze(I.hamming74.encode([1, 1, 1, 0]));
export const DIST = DIST_A.reduce((n, x, i) => n + (x !== DIST_B[i]), 0);
export const DIFFER = Object.freeze(DIST_A.map((x, i) => (x !== DIST_B[i] ? i : -1)).filter((i) => i >= 0));
export const BALL = 8; export const PERFECT = 16 * BALL;
export const CAPACITY = fmt(I.bscCapacity(0.1), 3);
// ---- description length ----------------------------------------------------------------------------------------------------------------
export const BOUND20 = I.incompressibleBound(20, 10);
export const FRACTION20 = fmt(BOUND20.fraction, 6);
export const PIGEON3 = C.pigeon(3);
export const BERRY_C = 1000; export const BERRY_N = C.berryFirst(BERRY_C);
