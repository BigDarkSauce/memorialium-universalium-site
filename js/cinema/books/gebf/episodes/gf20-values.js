/**
 * Station gf20 (book gebf): every number, verdict and table its films show, computed once from js/core/gebf/diag.js,
 * gf20-cinema.js and arith.js and js/core/geb/incompleteness-cinema.js and quine.js. Only inputs are typed here (which ψ, which
 * numbers); each shown value is computed from the object its scene draws.
 */
import * as D from '../../../../core/gebf/diag.js';
import * as C from '../../../../core/gebf/gf20-cinema.js';
import * as A from '../../../../core/gebf/arith.js';
import { systemName, liarWorlds } from '../../../../core/geb/incompleteness-cinema.js';
import { consistent } from '../../../../core/geb/quine.js';

export { D, C, A };

// ---- the toy diagonal: ψ(y) = ~Prov(y) ----------------------------------------------------------------------------------------
export const PSI = '~Prov(y)';
export const TOY = D.toyDiagonal(PSI);
export const M = TOY.m;
export const M_STR = M.toString();
export const M_DIGITS = C.digits(M);
export const G_LEN = [...TOY.G].length;
export const CODE_G_DIGITS = C.digits(D.toyCode(TOY.G));
export const DIAG_M_DIGITS = C.digits(TOY.diagM);
export const EQUAL = TOY.check;
/** m written short: its first six and last three digits. */
export const M_SHORT = `${M_STR.slice(0, 6)}…${M_STR.slice(-3)}`;
/** G printed in full, cut into lines of at most 23 characters for the board (cut only between characters). */
export const G_LINES = Object.freeze(['~Prov(diag(', M_STR.slice(0, 21), `${M_STR.slice(21)}))`]);
export const EVAL = C.evaluated(PSI);
/** In TNT the numeral of m is S…S0 with m + 1 symbols: how many digits that count has. */
export const UNARY_DIGITS = C.digits(D.unaryNumeralLength(M));
export const CODON_AA = A.codonCode('a=a');
export const CODON_NUMERAL = A.codonNumeralLength('a=a');

// ---- negative: a wrong number in the slot, a sentence about a fixed number -----------------------------------------------
export const WRONG_NEXT = C.insert(PSI, M + 1n);
export const OTHER = D.toyDiagonal('~True(y)');
export const WRONG_OTHER = C.insert(PSI, OTHER.m);
export const PLAIN = C.plainSentence(PSI, 5);

// ---- the two halves and the truth of G -----------------------------------------------------------------------------------------
export const HALVES = C.halves();
export const NO_SIGMA1 = C.halves({ drop: ['sigma1'] });
export const NO_OMEGA = C.halves({ drop: ['omega'] });
export const CASES4 = D.firstTheoremCases();
export const WORLDS = D.godelWorlds();
export const WORLDS_COMPLETE = D.godelWorlds({ complete: true });
export const WORLD_COUNT = 2 ** 3;

// ---- the ladder ---------------------------------------------------------------------------------------------------------------------
export const LADDER = D.ladder(3);
export const SYSTEMS = Object.freeze([0, 1, 2, 3].map(systemName));

// ---- the hold: ψ to choose, numbers to insert -------------------------------------------------------------------------------------
export const HOLD_PSI = Object.freeze(['~Prov(y)', '~True(y)', 'Prov(y)', 'Even(y)', '~Prov(Neg(y))']);

// ---- dive 1: Rosser -------------------------------------------------------------------------------------------------------------------
export const RACES = D.rosserTable();
export const RACES_CONSISTENT = RACES.filter((r) => r.consistent).length;
export const ORDERINGS = D.ROSSER_ORDERINGS;
export const ROSSER_TOY = D.toyDiagonal('~RProv(y)');

// ---- dive 2: Tarski ------------------------------------------------------------------------------------------------------------------
export const TARSKI = D.tarski();
export const LIAR = liarWorlds();
export const SYSTEMS20 = C.LIAR_SYSTEMS;
export const SYSTEM_COUNTS = Object.freeze(SYSTEMS20.map((s) => consistent(s).length));
export const NO_FIT = SYSTEM_COUNTS.filter((n) => n === 0).length;

/** Group a long number's digits in threes, as written (no rounding). */
export const grouped = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
