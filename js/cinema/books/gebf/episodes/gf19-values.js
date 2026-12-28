/**
 * Station gf19 (book gebf): every number, verdict and table its films show, computed once from js/core/gebf/represent.js,
 * gf19-cinema.js, arith.js (gf18's β and codes), peano.js and js/core/geb/tnt-model.js. Only inputs are typed here (which
 * sentences, which numbers); each shown value is computed from the object its scene draws.
 */
import * as R from '../../../../core/gebf/represent.js';
import * as G from '../../../../core/gebf/gf19-cinema.js';
import * as A from '../../../../core/gebf/arith.js';
import { twoPlusTwo } from '../../../../core/gebf/peano.js';
import { checkDerivation } from '../../../../core/geb/tnt-derive.js';
import * as tm from '../../../../core/geb/tnt-model.js';

export { R, G, A };
export const Q_TEXT = G.Q_TEXT;

// ---- Q derives closed equations ------------------------------------------------------------------------------------
export const ADD = G.qProve('2+2 = 4');
export const MUL = G.qProve('2·2 = 4');
export const NE = G.qProve('2+2 ≠ 5');
export const NO_Q5 = G.qProve('2+2 = 4', { without: ['Q5'] });
export const NO_Q1 = G.qProve('2+2 ≠ 5', { without: ['Q1'] });
/** gf11's ten-line derivation of SS0+SS0 = SSSS0, checked line by line (no faults), and with its first axiom line removed. */
export const TNT_LINES = twoPlusTwo();
export const TNT_FAULTS = checkDerivation(TNT_LINES);
export const TNT_BROKEN = checkDerivation(TNT_LINES.slice(1).map((l) => ({ ...l, from: l.from?.map((j) => j - 1) })));

// ---- the countermodel ---------------------------------------------------------------------------------------------
export const MODEL = R.qAxiomsInModel(20);
export const ZERO_ALPHA = tm.plus(0, tm.ALPHA);
export const ALPHA_BETA = [tm.plus(tm.ALPHA, tm.BETA), tm.plus(tm.BETA, tm.ALPHA)];
/** The model's addition table on a few elements: rows x, columns y, entries x + y (tnt-model.plus). */
const EL = [0, 1, tm.ALPHA, tm.BETA];
export const PLUS_ROWS = Object.freeze([
  `+  ${EL.join('  ')}`,
  ...[0, tm.ALPHA].map((x) => `${x}  ${EL.map((y) => tm.plus(x, y)).join('  ')}`),
]);
export const S_OF = Object.freeze({ alpha: tm.S(tm.ALPHA), beta: tm.S(tm.BETA) });

// ---- Δ0: the cabinet --------------------------------------------------------------------------------------------
export const PRIME = R.parse('Prime(x)');
export const PRIME7 = R.deltaEval(PRIME, { x: 7 });
export const PRIME9 = R.deltaEval(PRIME, { x: 9 });
export const SEARCH9 = G.drawerCount(9);
export const SEARCH7 = G.drawerCount(7);
export const D0_AGREE = R.DELTA0_SENTENCES.filter(([s, v]) => R.deltaEval(R.parse(s)) === v).length;
export const PRIMES30 = Object.freeze(Array.from({ length: 30 }, (_, n) => n).filter((n) => R.deltaEval(PRIME, { x: n })));

// ---- Σ1: the corridor --------------------------------------------------------------------------------------------
export const SQ49 = R.sigma1Witness(R.parse('∃y (y·y = 49)'), 20);
export const SIGMA_FOUND = R.SIGMA1_SENTENCES.filter(([s]) => R.sigma1Witness(R.parse(s), 120) !== null).length;
/** ∀y (y·y ≠ 50): every door to 20 stays shut, and the search could never end on its own. */
export const SHUT50 = Array.from({ length: 20 }, (_, y) => y).every((y) => y * y !== 50);

// ---- representability: the ring and the tablets -----------------------------------------------------------------
export const STAMPS = G.tablets('∃y<x+1 (y+y = x)', 10);
export const PRIME_TABLETS = Object.freeze(Array.from({ length: 10 }, (_, n) => R.deltaEval(PRIME, { x: n })));

// ---- a function represented ---------------------------------------------------------------------------------------
export const F_TERM = 'x·x+1';
export const f = (n) => n * n + 1;
export const NS = Object.freeze([0, 1, 2, 3, 4]);
export const MS = Object.freeze(Array.from({ length: 20 }, (_, m) => m));
export const GRID = G.graphGrid(F_TERM, f, NS, MS);
export const GRID_PROVED = NS.filter((n) => f(n) < 20).length;
export const GRID_NO_Q7 = G.graphGrid(F_TERM, f, NS, MS, { without: ['Q7'] });
export const EXP = G.expWitness(3);
export const EXP_RIGHT = G.expClauses(EXP.c, EXP.d, 3, 8);
export const EXP_WRONG = G.expClauses(EXP.c, EXP.d, 3, 9);
export const MIN7 = G.minimization(7);

// ---- the hold -----------------------------------------------------------------------------------------------------
export const CANDIDATES = R.EVEN_CANDIDATES;

// ---- dive 1 ---------------------------------------------------------------------------------------------------------
export const CODON_AA = A.codonCode('a=a');
export const CODON_NUMERAL = A.codonNumeralLength('a=a');
export const PRIME_AA = A.code('a=a');
export const DIAG_LEN = A.diagLength(PRIME_AA);
/** The formula x̄ = x̄ that diag makes of a=a under GEB's codons: two numerals of x + 1 symbols and the sign =. */
export const DIAG_CODON_LEN = A.codonDiagLength('a=a');
export const BETA_GRAPH = G.betaGraphCases();
export const TOY_PRF = G.toyPrf();
export const SUBS = G.subCases();

// ---- dive 2 ---------------------------------------------------------------------------------------------------------
export const D0_LIST = R.DELTA0_SENTENCES;
export const D0_RIGHT = Object.freeze(D0_LIST.map(([s, v]) => R.deltaEval(R.parse(s)) === v));

/** Group a long number's digits in threes, as written (no rounding). */
export const grouped = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
