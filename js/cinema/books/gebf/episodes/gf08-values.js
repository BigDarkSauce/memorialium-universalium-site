/**
 * Station gf08 (book gebf): every number, formula and verdict its films show, computed once from js/core/gebf/fol.js and
 * js/core/gebf/gf08-cinema.js. Only the inputs are typed here (which formulas, which structures, which examples); each
 * shown value is computed from the same object its scene draws.
 */
import * as F from '../../../../core/gebf/fol.js';
import * as C from '../../../../core/gebf/gf08-cinema.js';

export { F, C };
const range = (n) => Array.from({ length: n }, (_, k) => k);

// ---- the type case and the stick ----------------------------------------------------------------------------------------
export const TNT_SIG = Object.freeze({ constants: ['0'], functions: Object.freeze({ S: 1, '+': 2, '·': 2 }), predicates: {} });
export const PARTNER = '∀a:∃b:(a+b)=SS0';
export const PARTNER_SHOWN = F.show(F.parse(PARTNER));
export const PARTNER_SYMBOLS = F.symbols(PARTNER);
/** The partner claim is false in ℕ: the a with no partner, searched among 0..10, each tested on 0..10 (b ≤ 2 would do). */
export const NO_PARTNER = range(11).find((a) => !F.evaluate('∃b ((a + b) = SS0)', F.NAT(10), { a }));
/** Terms over 0, S, +, · with the variables a and b, of depth 0, 1 and 2. */
export const TERMS = Object.freeze([0, 1, 2].map((d) => Number(F.countTerms(TNT_SIG, ['a', 'b'], d))));
export const COMPARTMENTS = 20;
export const NAMES = Object.freeze(['0', 'S', '+', '·', 'a', 'b', 'c', 'x', 'y', 'z']);
export const CLAIMS = Object.freeze(['=', '<', '¬', '∧', '∨', '→', '(', ')', ':', ',']);
/** "x is even", an open formula: the x in 0..20 that satisfy it. */
export const EVEN = Object.freeze(C.satisfiedBy('∃y x = (y + y)', F.NAT(20), range(21), 'x'));

// ---- free variables and capture -------------------------------------------------------------------------------------------
export const FV_FORMULA = '∀x (x = y) ∧ x = 0';
export const FV = Object.freeze(F.freeVars(FV_FORMULA));
export const RENAMED = '∀z (z = y) ∧ x = 0';
export const RENAMED_SAME = F.equivalentUpTo(FV_FORMULA, RENAMED, 3, { constants: ['0'], functions: {}, predicates: {} });
export const EXCEEDS = '∃y (y > x)';
const N10 = F.NAT(10);
export const EXCEEDS_AT5 = F.evaluate(EXCEEDS, N10, { x: 5 });
export const EXCEEDS_WITNESS = C.satisfiedBy('y > x', N10, range(11), 'y', { x: 5 })[0];
export const NAIVE = F.show(F.naiveSubstitute(EXCEEDS, 'x', 'y'));
export const NAIVE_AT5 = F.evaluate(F.naiveSubstitute(EXCEEDS, 'x', 'y'), N10, { y: 5 });
export const NAIVE_ANY = range(11).some((y) => F.evaluate(F.naiveSubstitute(EXCEEDS, 'x', 'y'), N10, { y }));
export const SAFE = F.show(F.substitute(EXCEEDS, 'x', 'y'));
export const SAFE_AT5 = F.evaluate(F.substitute(EXCEEDS, 'x', 'y'), N10, { y: 5 });
export const Y_FREE = F.isFreeFor('y', 'x', EXCEEDS);
export const Z_FREE = F.isFreeFor('z', 'x', EXCEEDS);
export const ALPHA = '∃w (w > x)';
export const ALPHA_SAME = range(11).every((x) => F.evaluate(ALPHA, N10, { x }) === F.evaluate(EXCEEDS, N10, { x }));

// ---- the village: Tarski's clauses on {0, 1, 2} and on the endless road --------------------------------------------------
export const SUCC = '∀x ∃y (x < y)';
export const HILL = F.NAT(2);
export const WALK = Object.freeze(F.witnesses(SUCC, HILL).map((r) => Object.freeze({ house: r.value, holds: r.holds, windows: Object.freeze(r.inner.filter((i) => i.holds).map((i) => i.value)) })));
export const HILL_TRUE = F.evaluate(SUCC, HILL);
export const HILL_FAILS = WALK.find((w) => !w.holds).house;
/** The road: on the first eight houses of ℕ, each house x's least witness (x + 1, read on a domain one longer). */
export const ROAD = Object.freeze(range(8).map((x) => C.satisfiedBy('x < y', F.NAT(9), range(9), 'y', { x })[0]));
export const R2 = Object.freeze({ some: F.countModels('∃x ∀y R(x, y)', 2, C.R_SIG), each: F.countModels('∀y ∃x R(x, y)', 2, C.R_SIG), both: F.countModels('(∃x ∀y R(x, y) ∧ ∀y ∃x R(x, y))', 2, C.R_SIG) });
/** Our example relation on two houses (bit x·2 + y): 0 → 0 and 0 → 1. */
export const PAIR_MASK = 0b0011;
const PAIR = C.relationOf(PAIR_MASK, 2);
export const PAIR_ARROWS = Object.freeze(C.arrowsOf(PAIR_MASK, 2));
export const PAIR_LAMPS = Object.freeze({ some: F.evaluate('∃x ∀y R(x, y)', PAIR), each: F.evaluate('∀y ∃x R(x, y)', PAIR) });
export const COST = F.evaluationCost('∀x ∀y ∀z R(x, y)', 10);

// ---- the corridor --------------------------------------------------------------------------------------------------------
export const LOCKS = 6;
const N7 = F.NAT(LOCKS);
/** Each lock x's least key y with x < y, on the first six locks (keys read on 0..6). */
export const KEYS = Object.freeze(range(LOCKS).map((x) => C.satisfiedBy('x < y', N7, range(LOCKS + 1), 'y', { x })[0]));
export const MASTER = 3;
/** The first lock the master key b fails to open: the least x with ¬(x < b). */
export const JAMS_AT = range(LOCKS).find((x) => !F.evaluate('x < y', N7, { x, y: MASTER }));
export const ORDER_VALID = F.isValidUpTo('(∃y ∀x R(x, y) → ∀x ∃y R(x, y))', 3, C.R_SIG);
export const CONVERSE_COUNTER = F.counterModel('(∀x ∃y R(x, y) → ∃y ∀x R(x, y))', 3, C.R_SIG);
export const CONVERSE_COUNTER_ARROWS = Object.freeze(CONVERSE_COUNTER ? F.describe(CONVERSE_COUNTER, C.R_SIG).predicates.R : []);

// ---- validity -------------------------------------------------------------------------------------------------------------
const PC_SIG = { constants: ['c'], functions: {}, predicates: { P: 1 } };
export const INST_VALID = F.isValidUpTo(F.parse('∀x P(x) → P(c)', PC_SIG), 4, PC_SIG);
const GEN_M = F.counterModel(F.parse('P(c) → ∀x P(x)', PC_SIG), 3, PC_SIG);
export const GEN_COUNTER = F.describe(GEN_M, PC_SIG);
export const GEN_PC = F.evaluate(F.parse('P(c)', PC_SIG), GEN_M);
export const GEN_ALL = F.evaluate('∀x P(x)', GEN_M);
export const showSet = (xs) => `{${xs.join(', ')}}`;

// ---- duality and prenex -----------------------------------------------------------------------------------------------------
export const PRENEX_FROM = '(∀x P(x)) → (∃y Q(y))';
export const PRENEX = F.show(F.prenex(PRENEX_FROM));
export const PRENEX_SAME = F.equivalentUpTo(PRENEX_FROM, PRENEX, 3);
/** Our example village for duality: P lit on houses 0 and 1, dark on 2. */
export const DUAL_P = Object.freeze([0, 1]);
const DUAL = F.structure({ domain: range(3), predicates: { P: DUAL_P } });
export const DUAL_ALL = F.evaluate('∀x P(x)', DUAL);
export const DUAL_SOME_NOT = F.evaluate('∃x ¬P(x)', DUAL);
export const DUAL_DARK = C.satisfiedBy('¬P(x)', DUAL, range(3), 'x');

// ---- the hold ---------------------------------------------------------------------------------------------------------------
export const GOAL = C.goalCount();
/** The hold starts with every house pointing at house 0: a master key exists (our example). */
export const HOLD_START = 0b001001001;

// ---- dive: what first-order logic can and cannot say --------------------------------------------------------------------------
export const GREATER = '∃c b = (a + Sc)';
export const PRIME = '(¬b = 0 ∧ (¬b = S0 ∧ ¬∃d ∃e b = (SSd · SSe)))';
export const PRIMES_MANY = `∀a ∃b (${GREATER} ∧ ${PRIME})`;
/** "b is a power of 2" without an exponent: b ≠ 0 and every divisor above 1 is even (2 is prime). Evaluated in the tests and proofs only. */
export const POW2 = '(¬b = 0 ∧ ∀d ((∃e b = (d · e) ∧ ¬d = S0) → ∃f d = (SS0 · f)))';
export const PRIMES_MANY_SYMBOLS = F.symbols(PRIMES_MANY);
/** The prime clause read on 0..30 (d and e range over 0..30, enough: SSd · SSe ≤ 30 needs d, e ≤ 13). */
export const PRIMES30 = Object.freeze(C.satisfiedBy(PRIME, F.NAT(30), range(31), 'b'));
export const GREATER_OK = range(7).every((a) => range(7).every((b) => F.evaluate(GREATER, F.NAT(12), { a, b }) === (b > a)));
export const NONSQUARE = '¬∃b a = (b · b)';
export const MISPLACED = '∃b ¬a = (b · b)';
export const NONSQUARES20 = Object.freeze(C.satisfiedBy(NONSQUARE, F.NAT(20), range(21), 'a'));
export const SQUARES20 = Object.freeze(range(21).filter((a) => !NONSQUARES20.includes(a)));
export const MISPLACED20 = Object.freeze(C.satisfiedBy(MISPLACED, F.NAT(20), range(21), 'a'));
export const LAMBDA = Object.freeze([2, 3, 4, 10].map((n) => Object.freeze({ n, ne: C.disequalities(n) })));
/** Schools of m fish (1..5) against knots λ₂..λ₅: which knots each school passes. */
export const SCHOOLS = Object.freeze([1, 2, 3, 4, 5].map((m) => Object.freeze({ m, passes: Object.freeze([2, 3, 4, 5].filter((n) => C.holdsOn(C.atLeast(n), m))) })));
