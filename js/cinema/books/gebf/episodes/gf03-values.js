/**
 * Station gf03 (book gebf): every value its films show, computed once from js/core/gebf/normal.js, js/core/geb/logic.js and
 * js/core/gebf/gf03-cinema.js. Nothing here is typed by hand except the formulas the films choose to look at.
 */
import * as logic from '../../../../core/geb/logic.js';
import * as N from '../../../../core/gebf/normal.js';
import * as C from '../../../../core/gebf/gf03-cinema.js';

export { logic, N, C };

/** Shown text: logic.js's minimal brackets with Unicode connectives (¬ ∧ ∨ →). */
export const S = (f) => logic.show(f);
/** Shown text with every bracket (normal.js, NAND as ↑). */
export const FULL = (f) => N.show(f);
export const TF = (b) => (b ? 'T' : 'F');

// formulas: formation of ((p & q) -> p) and the brackets of ~(p
export const FORM = '(p & q) -> p';
export const FORMATION = C.formation(FORM);
export const BAD = '~(p';
export const BAD_SHOWN = '¬(p';
export const BAD_COUNT = C.brackets(BAD);
export const BAD_IS_FORMULA = C.isFormula(BAD);
export const ONE_CONN = N.oneConnectiveFormulas(['p', 'q']);
export const ONE_CONN_IFF = N.oneConnectiveFormulas(['p', 'q'], { iff: true });
export const ONE_CONN_SHOWN = ONE_CONN.map(S);

// precedence: brackets restored by the conventions
export const RESTORE = Object.freeze(['p -> q -> r', '~p & q | r'].map((f) => Object.freeze({ f, shown: S(f).replace(/[()]/g, '').replace(/\s+/g, ' '), full: FULL(f), tree: C.treeOf(f) })));

// english: & has no order; inclusive and exclusive or
export const AND_COMMUTES = N.equivalent('p & q', 'q & p');
export const XOR = '(p | q) & ~(p & q)';
export const ROWS2 = C.rowsOf(['p', 'q']);
export const OR_COL = ROWS2.map((e) => logic.evaluate('p | q', e));
export const XOR_COL = ROWS2.map((e) => logic.evaluate(XOR, e));

// switchboard: (p -> q) -> q on its four rows
export const SB = '(p -> q) -> q';
export const SB_ROWS = ROWS2.map((env) => Object.freeze({ env, name: C.rowName(['p', 'q'], env), lamps: C.lamps(SB, env) }));
export const SB_FALSE = SB_ROWS.filter((r) => !r.lamps.at(-1).value).map((r) => r.name);

// rows: counts
export const ROW_COUNTS = [1, 2, 3, 10].map((n) => 2 ** n);
export const FN_COUNTS = [1, 2, 3].map(N.countFunctions);
export const CONNS = N.binaryConnectives().map((c) => { const pattern = C.patternOfCode(c.code); return Object.freeze({ pattern, name: C.connectiveName(pattern) }); });
export const ROWS50 = C.grouped(C.bigRows(50));
/** Days to read 2^50 rows at a billion rows a second, rounded half up. */
export const DAYS50 = Math.floor(2 ** 50 / 1e9 / 86400 + 0.5);

// implication: the four fillings of -> on F rows
export const IMP = C.impChoices();
export const LAW_SHOWN = C.LAWS.map(S);

// wall
export const WALL = Object.freeze(['p | ~p', 'p & ~p', SB].map((f) => Object.freeze({ f, shown: S(f), col: ROWS2.map((e) => logic.evaluate(f, e)), kind: logic.classify(f) })));

// consequence
export const MP = C.entails(['p', 'p -> q'], 'q');
export const AC = C.entails(['q', 'p -> q'], 'p');
export const MP_ROWS = MP.rows.map((e) => C.rowName(['p', 'q'], e));
export const AC_COUNTER = C.rowName(['p', 'q'], AC.counter);

// equivalence
const ROWS3 = C.rowsOf(['p', 'q', 'r']);
export { ROWS3 };
export const PAIRS = Object.freeze([
  ['~(p & q)', '~p | ~q'], ['p -> q', '~q -> ~p'], ['p -> q', 'q -> p'], ['p & (q | r)', '(p & q) | (p & r)'],
].map(([a, b]) => Object.freeze({ a, b, sa: S(a), sb: S(b), eq: N.equivalent(a, b), ca: ROWS3.map((e) => logic.evaluate(a, e)), cb: ROWS3.map((e) => logic.evaluate(b, e)) })));
export const CONVERSE_DIFF = ROWS2.filter((e) => logic.evaluate('p -> q', e) !== logic.evaluate('q -> p', e)).map((e) => C.rowName(['p', 'q'], e));

// limits: the wall doubles
export const WALL_SIZES = [3, 4, 5].map((n) => 2 ** n);

// dive 1: normal forms, NAND, monotone
export const XOR3 = C.parity(3);
export const XOR3_ROWS = C.rowsOf(['p', 'q', 'r']).map((e) => Object.freeze({ env: e, name: C.rowName(['p', 'q', 'r'], e), on: N.evaluate(N.dnf(XOR3).formula, e) }));
export const XOR3_TRUE = XOR3_ROWS.filter((r) => r.on).map((r) => r.name);
export const XOR3_FALSE = XOR3_ROWS.filter((r) => !r.on).map((r) => r.name);
const term = (name, atoms, positive) => atoms.map((a, i) => ((name[i] === 'T') === positive ? a : `¬${a}`)).join(positive ? ' ∧ ' : ' ∨ ');
export const DNF_TERMS = XOR3_TRUE.map((n) => term(n, ['p', 'q', 'r'], true));
export const CNF_TERMS = XOR3_FALSE.map((n) => term(n, ['p', 'q', 'r'], false));
export const DNF_COUNT = N.dnf(XOR3).terms;
export const CNF_COUNT = N.cnf(XOR3).terms;
export const PARITY_TERMS = [1, 2, 3, 4, 5].map((n) => N.dnf(C.parity(n)).terms);
export const NAND_NOT = FULL(N.toNand('~p'));
export const NAND_AND = FULL(N.toNand('p & q'));
export const NAND_SAMPLE = N.formulaSample(30, 7);
export const NAND_SAMPLE_OK = NAND_SAMPLE.filter((f) => N.equivalent(f, N.toNand(f))).length;
export const MONO = [1, 2, 3, 4].map((n) => Object.freeze({ n, mono: N.countMonotone(n), all: N.countFunctions(n) }));
export const ANDOR = [1, 2, 3].map((n) => N.andOrClosure(n).length);

// dive 2: search and refutation
export const CLAUSES = Object.freeze([['p', 'q'], ['~p', 'r'], ['~q', '~r'], ['~r']]);
export const DPLL = N.dpll(CLAUSES);
export const MODELS = N.allModels(CLAUSES);
export const REFUTE_SET = Object.freeze([['p'], ['~p', 'q'], ['~q']]);
export const REFUTE = N.resolve(REFUTE_SET);
export const TRIANGLE = C.triangleClauses();
export const TRIANGLE_MODELS = N.allModels(TRIANGLE).length;
export const lit = (l) => l.replace('~', '¬');
export const clauseText = (c) => (c.length ? c.map(lit).join(' ∨ ') : '□');
