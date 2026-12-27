/**
 * Station gf07 (book gebf): every number, row and string its films show, computed once from js/core/gebf/diagonal-pattern.js,
 * js/core/gebf/gf07-cinema.js and the reused GEB cores js/core/geb/paradox-cinema.js and quine.js. Only the inputs are typed
 * here (which functions, which colour rows, which jars, which sentences).
 */
import * as D from '../../../../core/gebf/diagonal-pattern.js';
import * as C from '../../../../core/gebf/gf07-cinema.js';
import * as PX from '../../../../core/geb/paradox-cinema.js';
import * as Q from '../../../../core/geb/quine.js';

export { D, C, PX, Q };

const neg = (v) => 1 - v;
/** The colour loom's flip: red (0) and blue (1) swap; grey (2) is left as it is (the flip with a fixed point). */
export const flip3 = (v) => (v === 2 ? 2 : 1 - v);
export const succ = (v) => v + 1;
/** FlooP's flip: add one, but no value (null, ⊥) stays no value. */
export const floopFlip = (v) => (v === null ? null : v + 1);

// ---- the loom: colour threads --------------------------------------------------------------------------------------------
export const COLOUR_ROWS = Object.freeze([[1, 0, 0, 1], [0, 0, 1, 1], [1, 1, 0, 0], [0, 1, 0, 1]].map((r) => Object.freeze(r)));
export const COLOUR = D.diagonalEscape(COLOUR_ROWS, neg);
/** A table whose diagonal meets grey: the flip leaves it, and the new thread is row 0. */
export const GREY_ROWS = Object.freeze([[2, 0, 1, 0], [1, 1, 0, 2], [0, 2, 0, 1], [1, 0, 2, 1]].map((r) => Object.freeze(r)));
export const GREY = D.diagonalEscape(GREY_ROWS, flip3);
export const GREY_MATCH = C.matchRow(GREY_ROWS, GREY.row);
export const NEG_FIXED = D.flipHasFixedPoint(neg, [0, 1]);
export const GREY_FIXED = D.flipHasFixedPoint(flip3, [0, 1, 2]);

// ---- functions N -> N ----------------------------------------------------------------------------------------------------
export const FN_NAMES = Object.freeze(['n', 'n²', '2ⁿ', 'n + 7']);
export const FNS = Object.freeze([(n) => n, (n) => n * n, (n) => 2 ** n, (n) => n + 7]);
export const FN_TABLE = Object.freeze(C.table(FNS, 4).map((r) => Object.freeze(r)));
export const FN = D.diagonalEscape(FNS, succ);
/** FlooP: g0 never halts on 0 (⊥); the flip keeps ⊥, so the new row equals row 0. */
export const PARTIAL = Object.freeze([Object.freeze([null, 3]), Object.freeze([1, 2])]);
export const PART = D.diagonalEscape(PARTIAL, floopFlip);
export const PART_MATCH = C.matchRow(PARTIAL, PART.row);
export const showV = (v) => (v === null ? '⊥' : String(v));

// ---- failures ------------------------------------------------------------------------------------------------------------
/** Five rows, three columns: the flipped three-entry diagonal is simply row 4. */
export const TALL = Object.freeze([[0, 0, 1], [1, 1, 1], [0, 1, 1], [1, 0, 1], [1, 0, 0]].map((r) => Object.freeze(r)));
export const TALL_ESC = C.shortEscape(TALL, neg);

// ---- jars ----------------------------------------------------------------------------------------------------------------
export const RUSSELL = D.russellCheck(3);
export const TABLES_BY_SIZE = Object.freeze([1, 2, 3].map((n) => PX.tables(n).length));
/** Our example: jar i holds a slip for jar j when HOLDS[i][j]. */
export const HOLDS = Object.freeze([[false, true, false], [false, false, true], [true, false, true]].map((r) => Object.freeze(r)));
export const R_ROW = Object.freeze(PX.russellRow(HOLDS));
export const R_FIT = PX.russellFits(HOLDS);
export const R_ESC = D.diagonalEscape(HOLDS, (v) => !v);
export const showSlips = (row, names = 'abc') => { const s = [...names].filter((_, j) => row[j]); return s.length ? `{${s.join(', ')}}` : '∅'; };

// ---- levels --------------------------------------------------------------------------------------------------------------
/** a holds b, b holds c: levels 2, 1, 0. A jar holding itself (or the five-words jar speaking of itself): no levels. */
export const CHAIN_LEVELS = Object.freeze(PX.levelsOf(3, [[0, 1], [1, 2]]));
export const SELF_LEVELS = PX.levelsOf(1, [[0, 0]]);
export const FIVE = D.wordClaim('this sentence has five words');
export const SIX = D.wordClaim('this sentence has six words');

// ---- the press -----------------------------------------------------------------------------------------------------------
export const TEMPLATE = Q.construction('yields falsehood')[1];
export const QUOTED = Q.quote(TEMPLATE);
export const QUINE = Q.precede(TEMPLATE);
export const SELF = Q.describesItself(QUINE);
/** The template broken into short lines for the type and the printed sheet. */
export const TEMPLATE_LINES = Object.freeze(['yields falsehood when', 'preceded by its quotation']);
export const LABELLINGS = Object.freeze(Object.fromEntries(C.SENTENCES.map((s) => [s.id, C.labellings(s.says)])));
export const LIAR_Q = Q.consistent([{ id: 'L', of: 'L', value: false }]).length;
export const TELLER_Q = Q.consistent([{ id: 'T', of: 'T', value: true }]).length;

// ---- Berry ---------------------------------------------------------------------------------------------------------------
export const BERRY = 'the smallest number not definable in under sixty characters';
export const BERRY_LEN = [...BERRY].length;
export const BERRY_COUNT = C.phraseBound(27, 59);
export const BERRY_DIGITS = String(BERRY_COUNT).length;

// ---- dive 1: the valve ---------------------------------------------------------------------------------------------------
export const LAW3 = D.lawvereCheck(3, 2, neg);
export const LAW2 = D.lawvereCheck(2, 2, neg);
export const LAW_ID = D.lawvereCheck(3, 2, (v) => v);
export const LAW_ONE = D.lawvereCheck(3, 1, (v) => v);
/** Our example grid g on A = {0, 1, 2} into {0, 1}: h = flipped diagonal, missed by every row. */
export const GRID = Object.freeze([[0, 1, 1], [1, 1, 0], [0, 0, 0]].map((r) => Object.freeze(r)));
export const GRID_H = Object.freeze(GRID.map((r, a) => neg(r[a])));
export const GRID_FIRST = Object.freeze(D.diagonalEscape(GRID, neg).firstDifference);
export const GRID_FIXED = D.fixedPointFrom(GRID, neg);
/** With a still valve (t = identity) a row equal to h exists: row 0 is the diagonal, and the value settles. */
export const STILL = Object.freeze([[1, 0, 1], [1, 0, 0], [0, 1, 1]].map((r) => Object.freeze(r)));
export const STILL_FIX = D.fixedPointFrom(STILL, (v) => v);

// ---- dive 2: lanterns, adjectives ----------------------------------------------------------------------------------------
export const LIAR_RINGS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8].map((n) => D.ringLightings(new Array(n).fill(false))));
export const TELLER_RINGS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8].map((n) => D.ringLightings(new Array(n).fill(true))));
export const PARITY = C.parityHolds(8, D.ringLightings);
export const ADJ = PX.sortAdjectives();
export const AUTO = Object.freeze(['polysyllabic', 'unhyphenated', 'pentasyllabic', 'lowercase'].filter((w) => ADJ.auto.includes(w)));
export const HETERO = Object.freeze(['monosyllabic', 'hyphenated', 'bisyllabic', 'uppercase'].filter((w) => ADJ.hetero.includes(w)));
export const HORNS = Object.freeze(PX.heterologicalHorns());
/** One consistent lighting of a ring (lantern 0 lit), or null when none exists. */
export function lightingOf(links) {
  const n = links.length; const v = new Array(n); v[0] = true;
  for (let i = n - 1; i >= 1; i -= 1) { const next = i + 1 < n ? v[i + 1] : v[0]; v[i] = links[i] ? next : !next; }
  const ok = (links[0] ? v[1 % n] : !v[1 % n]) === v[0];
  return ok ? v : null;
}
