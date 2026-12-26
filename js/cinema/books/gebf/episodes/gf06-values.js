/**
 * Station gf06 (book gebf): every number, row and string its films show, computed once from js/core/gebf/cardinal.js,
 * js/core/gebf/gf06-cinema.js and the reused GEB cores js/core/geb/diagonal.js and bluecat-cinema.js. Nothing here is typed
 * by hand except the inputs (which rows, which maps, which numbers are shown).
 */
import * as K from '../../../../core/gebf/cardinal.js';
import * as C from '../../../../core/gebf/gf06-cinema.js';
import * as D from '../../../../core/geb/diagonal.js';
import { bookRule, safeRule } from '../../../../core/geb/bluecat-cinema.js';

export { K, C, D, bookRule, safeRule };

const join = (xs, s = '') => xs.join(s);
export const frac = ([p, q]) => (q === 1 ? String(p) : `${p}/${q}`);

// ---- theatre, Galileo, hotel ---------------------------------------------------------------------------------------------
export const SEATS = 8;
export const GALILEO = Object.freeze([0, 1, 2, 3].map((n) => Object.freeze([n, n * n])));
export const SQUARES = Object.freeze([100, 1000, 10000].map((N) => C.squaresBelow(N)));
export const SQ100 = SQUARES[0].squares;
export const HOTEL = Object.freeze({ one: K.hotel((n) => n + 1), hundred: K.hotel((n) => n + 100), coach: K.hotel((n) => 2 * n) });
/** Where old guest n sits after each move (shown for the seats on stage). */
export const MOVES = Object.freeze({ one: (n) => n + 1, hundred: (n) => n + 100, coach: (n) => 2 * n });

// ---- countable -----------------------------------------------------------------------------------------------------------
export const LIST = Object.freeze(['a', 'b', 'a', 'c', 'b', 'd', 'a', 'e']);
export const KEPT = Object.freeze(C.firstSeen(LIST));
export const LEAST = Object.freeze([...C.leastIndex(LIST)].map(([x, i]) => `${x}↦${i}`));

// ---- the ledger ----------------------------------------------------------------------------------------------------------
/** Four listed rows, shown to six places (the plan's 0110, 1010, 0011, 1111 continued). */
export const ROWS = Object.freeze([[0, 1, 1, 0, 1, 0], [1, 0, 1, 0, 0, 1], [0, 0, 1, 1, 0, 1], [1, 1, 1, 1, 0, 0]].map((r) => Object.freeze(r)));
export const DIAG = Object.freeze(D.diagonalOf(ROWS));
export const FLIP = Object.freeze(D.flipped(ROWS));
export const FIRST = Object.freeze(D.firstDifferences(ROWS));
export const IN_TABLE = D.inTable(ROWS, FLIP);
/** The list with d put in front (continued to six places by its own digits 1100 then 01), and the new flip it gives. */
export const ROWS2 = Object.freeze([Object.freeze([...FLIP, 0, 1]), ...ROWS]);
export const FLIP2 = Object.freeze(D.flipped(ROWS2));
export const FIRST2 = Object.freeze(D.firstDifferences(ROWS2));
export const SUBSET = `{${FLIP.map((b, i) => (b ? i : null)).filter((i) => i !== null).join(', ')}, …}`;

// ---- the trap ------------------------------------------------------------------------------------------------------------
export const TRAP = C.TRAP;
export const BOOK = C.BOOK;
export const SAFE = C.SAFE;
export const showDec = (e, k = 6) => `0.${join([...e.digits, ...Array(Math.max(0, k - e.digits.length)).fill(e.tail)].slice(0, k))}…`;
export const BOOK_EQ = C.sameNumber(BOOK, TRAP[0]);
export const SAFE_EQ = TRAP.some((r) => C.sameNumber(SAFE, r));
export const SAFE_DOUBLE = C.doubleExpansion(SAFE);
/** 10x − x for x = 0.4999…: computed exactly from decimalValue. */
export const NINE_X = (() => { const [p, q] = C.decimalValue(BOOK.digits.slice(0, 1), 9); return Number(9n * p * 10n / q) / 10; })();
export const X_IS = (() => { const [p, q] = C.decimalValue([4], 9); return Number(p * 10n / q) / 10; })();

// ---- the sky -------------------------------------------------------------------------------------------------------------
export const SYMBOLS = 27;
export const DESCRIPTIONS = C.group3(K.countUpTo(SYMBOLS, 10));
export const TAGS = Object.freeze(['√2', 'π', 'e', '1/3', '0.5', 'ln 2', 'φ', '0.1']);

// ---- doors and dives -----------------------------------------------------------------------------------------------------
export const PAIR23 = K.pair(2, 3);
export const UN18 = K.unpairTrace(18);
export const HOLD_TARGETS = Object.freeze([18, 52, 200]);
export const HOLD_PAIRS = Object.freeze(HOLD_TARGETS.map((z) => Object.freeze(K.unpairTrace(z))));
export const FIRST_PAIRS = Object.freeze([0, 1, 2, 3, 4, 5].map((z) => Object.freeze(K.unpair(z))));
export const CW10 = Object.freeze(K.calkinWilf(10).map(([p, q]) => `${p}/${q}`));
export const INTS = Object.freeze(C.integers(7));
export const SHORTLEX = Object.freeze(K.shortlex('ab', 15).map((s) => (s === '' ? 'ε' : s)));
export const UPTO3 = Number(K.countUpTo(2, 3));
export const DICT = Object.freeze(C.dictionaryPrefix(4));
export const CANTOR = Object.freeze([0, 1, 2, 3, 4].map((n) => K.cantorCheck(n)));
export const CANTOR_TOTAL = CANTOR.reduce((s, c) => s + c.maps, 0);
export const CANTOR_MISSED = CANTOR.reduce((s, c) => s + c.missed, 0);
/** Our example map on three jars a, b, c (bitmasks of slips): a ↦ {a, b}, b ↦ {c}, c ↦ {a, c}. */
export const SLIPS = Object.freeze([0b011, 0b100, 0b101]);
export const DSET = C.dSet(SLIPS);
export const showSet = (mask, names = 'abc') => `{${[...names].filter((_, i) => (mask >> i) & 1).join(', ')}}`;
export const TOWER = Object.freeze(C.tower(4).map(String));
export const LADDER = Object.freeze([0, 1, 2, 3, 4, 5].map((n) => Object.freeze([n, 2 ** n])));
export const SB = Object.freeze([[1, 1], [1, 2], [1, 4], [3, 10], [0, 1]].map((x) => Object.freeze({ x: frac(x), h: frac(K.sbBijection(x)) })));
