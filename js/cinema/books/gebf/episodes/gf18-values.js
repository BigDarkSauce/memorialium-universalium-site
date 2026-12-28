/**
 * Station gf18 (book gebf): every number, string and verdict its films show, computed once from js/core/gebf/arith.js,
 * gf18-cinema.js and js/core/geb/godelnum-cinema.js. Only the inputs are typed here (which strings, which sequences); each
 * shown value is computed from the object its scene draws. Huge numbers are shown by their digit counts, never rounded.
 */
import * as A from '../../../../core/gebf/arith.js';
import * as G from '../../../../core/gebf/gf18-cinema.js';
import { isProofPair, proofNumber, numberOf } from '../../../../core/geb/godelnum-cinema.js';
import { derivable } from '../../../../core/geb/miu.js';

export { A, G };
export const CODES = A.CODES;
export const PR = Object.freeze(G.primes(6));
/** Group a long number's digits in threes, as written (no rounding). */
export const grouped = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const digits = (n) => String(n).length;
const sup = (k) => String(k).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join('');
/** p₁^e₁ · p₂^e₂ · ... written with superscripts. */
export const powers = (ex) => ex.map((e, i) => `${PR[i]}${sup(e)}`).join('·');

// ---- one number for one string --------------------------------------------------------------------------------------
export const S1 = '0=0'; export const S2 = 'S0=S0';
export const C1 = A.code(S1); export const C2 = A.code(S2);
export const E1 = Object.freeze(A.exponents(C1)); export const E2 = Object.freeze(A.exponents(C2));
export const BACK2 = A.decode(C2);
export const STEPS2 = Object.freeze(G.factorSteps(C2));
export const GAP = 10n; export const GAP_EX = Object.freeze(G.rawExponents(GAP)); export const GAP_OK = A.codesSomething(GAP);
export const ROUND = A.decodeAll();

// ---- uniqueness ----------------------------------------------------------------------------------------------------
export const BEZ = Object.freeze(A.bezout(12, 35));
export const UNIQ = G.uniqueUpTo(2000);
export const EUCLID = G.euclidLemma(30, 30);
export const EUCLID6 = G.euclidLemma(30, 30, 6);
export const R5 = G.sqrtMinus5();

// ---- codes nest ----------------------------------------------------------------------------------------------------
export const PROOF_DIGITS = A.proofCodeDigits([C1, C2]);
export const CAT = Object.freeze({ x: A.code('0='), y: A.code('S0'), xy: A.concat(A.code('0='), A.code('S0')), want: A.code('0=S0') });

// ---- the mill: syntax tests -----------------------------------------------------------------------------------------
/** The strings the mill's stamps test, with what each stamp says (computed). */
const TESTS = ['a', "a'", 'S0', 'S=', '(0=0⊃S0=S0)', '0=0='];
export const MILL = Object.freeze(TESTS.map((s) => Object.freeze({ s, x: A.code(s), digits: digits(A.code(s)), variable: G.isVariableCode(A.code(s)), term: A.isTermCode(A.code(s)), formula: A.isFormulaCode(A.code(s)) })));

// ---- modus ponens as arithmetic ------------------------------------------------------------------------------------
export const IMP = '(0=0⊃S0=S0)';
export const Y = A.code(IMP);
export const MP_OK = A.mpHolds(C1, Y, C2);
export const MP_BAD = A.mpHolds(C1, Y, A.code('S0=0'));
export const Y_DIGITS = digits(Y);

// ---- substitution and diag -----------------------------------------------------------------------------------------
export const NUMERALS = Object.freeze([0, 1, 2, 3, 4, 5].map((n) => A.numeralCode(n)));
export const AA = A.code('a=a');
export const SUB = A.sub(AA, 1n);
export const SUB_TEXT = A.decode(SUB);
export const DIAG_LEN = A.diagLength(AA);

// ---- Prf and Prov --------------------------------------------------------------------------------------------------
export const PRF = A.prf([C1, C2], C2);
export const PRF_BAD = A.prf([C1, A.code('SS0=SS0')], A.code('SS0=SS0'));
export const PRF_NOAX = A.prf([A.code('S0=S0')], C2);
/** MIU proof-pairs (GEB's own form, M = 3, I = 1, U = 0): a proof of MIIII checked, a wrong step refused. */
export const MIU_LINES = Object.freeze(['MI', 'MII', 'MIIII']);
export const MIU_M = proofNumber(MIU_LINES);
export const MIU_N = numberOf('MIIII');
export const MIU_PAIR = isProofPair(MIU_M, MIU_N);
export const MIU_BAD = isProofPair(proofNumber(['MI', 'MIII']), numberOf('MIII'));
/** Searching for any proof of MU (30): numbers tried at each cut-off; none found. */
export const RING = Object.freeze(G.keyRing(30n, [2, 4, 6, 8]));

// ---- the β-function (dive 1) ---------------------------------------------------------------------------------------
export const SEQ = Object.freeze([2, 0, 3]);
export const W = A.betaWitness(SEQ);
export const WF = A.betaWitness(SEQ, { factorial: true });
export const WL = G.lcmWitness(SEQ);
export const W4 = A.betaWitness([3, 1, 4, 1]);
export const W3_FAIL = A.crt(SEQ, SEQ.map((_, i) => 1 + (i + 1) * 3));
export const REAL = G.realign(W.moduli);
export const CLICK = G.firstClick(SEQ, W.moduli);
export const SIX = G.readings([3, 6, 7]);
export const FIVE = G.readings([3, 5, 7]);
export const FACT_PAIRS = A.factorialModuliCoprime(7);
export const POW = G.powerWitness(2, 5, A.betaWitness);
export const BETA_ALL = A.betaAll(3, 3);

// ---- the code is a choice (dive 2) ---------------------------------------------------------------------------------
export const CODON_AA = G.codonOf('a=a');
export const PRIME_AA = AA;
export const SEP_00 = G.sepCode('0=0');
export const CODON_00 = G.codonOf('0=0');
export const BIJ = (() => { const ss = G.strings(['0', 'S', '=', 'a'], 3); return Object.freeze({ strings: ss.length, ok: ss.filter((s) => G.primeToCodon(A.code(s)) === G.codonOf(s) && G.codonToPrime(G.codonOf(s)) === A.code(s)).length }); })();
export const MIU = Object.freeze(A.miuArith(31n).map((r) => Object.freeze({ rule: r.rule, result: r.result })));
export const MU2 = Object.freeze(A.miuArith(30n).map((r) => Object.freeze({ rule: r.rule, result: r.result })));
export const AGREE = A.miuAgree(20);
export const MI_NUM = numberOf('MI'); export const MU_NUM = numberOf('MU');
/** Is it a theorem of MIU (the invariant, js/core/geb/miu.js derivable)? */
export const MIU_THM = Object.freeze({ MI: derivable('MI'), MU: derivable('MU') });
