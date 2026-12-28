/**
 * Station gf13 (book gebf): every number, trace and verdict its films show, computed once from js/core/gebf/primrec.js,
 * gf13-cinema.js, cardinal.js and js/core/geb/loops.js and godel.js. Only the inputs are typed here (which arguments, which
 * sequence, which program); each shown value is computed from the object its scene draws.
 */
import * as PR from '../../../../core/gebf/primrec.js';
import * as C from '../../../../core/gebf/gf13-cinema.js';
import { pair as cantor, unpair } from '../../../../core/gebf/cardinal.js';
import { exponents } from '../../../../core/geb/godel.js';
import * as LOOPS from '../../../../core/geb/loops.js';

export { PR, C };
const L = PR.lib;
const ev = (t, args) => PR.evaluate(t, args);

// ---- the mills -----------------------------------------------------------------------------------------------------------
export const ADD = Object.freeze({ x: 2, y: 3, ...ev(L.add, [2, 3]), steps: C.unfold(L.add, 2, 3) });
export const MUL = Object.freeze({ x: 2, y: 3, ...ev(L.mul, [2, 3]), steps: C.unfold(L.mul, 2, 3) });
export const EXP = Object.freeze({ x: 2, y: 3, ...ev(L.exp, [2, 3]), steps: C.unfold(L.exp, 2, 3) });
export const S3 = ev(PR.Comp(PR.S, PR.Comp(PR.S, PR.P(1, 1))), [3]).value; // S(S(3))
export const P23 = ev(PR.P(2, 3), [4, 7, 9]).value; // P₂³(4, 7, 9)
export const Z5 = ev(PR.Z(1), [5]).value;
export const S4 = ev(PR.S, [4]).value;

// ---- monus, sign, factorial ------------------------------------------------------------------------------------------------
export const PRED0 = ev(L.pred, [0]).value; export const PRED5 = ev(L.pred, [5]).value;
export const M73 = Object.freeze({ value: ev(L.monus, [7, 3]).value, steps: C.unfold(L.monus, 7, 3) });
export const M35 = Object.freeze({ value: ev(L.monus, [3, 5]).value, steps: C.unfold(L.monus, 3, 5) });
export const SIGN = Object.freeze([0, 1, 4].map((n) => ev(L.sign, [n]).value));
export const FACTS = Object.freeze([1, 2, 3, 4, 5].map((n) => ev(L.fact, [n]).value));
/** add, mul, exp and monus against ordinary arithmetic on all x, y <= LIB_N (faithful unfolding; 8 would take seconds for 8⁸). */
export const LIB_N = 6;
export const LIB_CHECK = (() => { let ok = 0; let total = 0; const f = { add: (x, y) => x + y, mul: (x, y) => x * y, exp: (x, y) => x ** y, monus: (x, y) => Math.max(x - y, 0) };
  for (const [k, g] of Object.entries(f)) for (let x = 0; x <= LIB_N; x += 1) for (let y = 0; y <= LIB_N; y += 1) { total += 1; if (ev(L[k], [x, y]).value === g(x, y)) ok += 1; } return { ok, total }; })();

// ---- the sieve ----------------------------------------------------------------------------------------------------------------
export const NOT = Object.freeze([0, 1].map((a) => ev(L.nsign, [a]).value));
export const AND = Object.freeze([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => ev(L.and, [a, b]).value));
export const OR = Object.freeze([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => ev(L.or, [a, b]).value));
export const LT = Object.freeze([[2, 5], [5, 2]].map(([a, b]) => ev(L.lt, [a, b]).value));
/** "z > 5 and z prime": the relation p(3)'s search tests. */
export const NEXT_R = PR.Comp(L.and, PR.Comp(L.lt, PR.K(5, 2), PR.P(2, 2)), PR.Comp(L.isPrime, PR.P(2, 2)));
export const MU_NEXT = C.muTerms(NEXT_R, 0, 12);
export const MU_VALUE = ev(PR.Mu(NEXT_R), [0, 12]).value;
export const FIELD = 12; // stones 0 .. 11 in the field
export const PRIMES_FIELD = Object.freeze(Array.from({ length: FIELD }, (_, n) => n).filter((n) => ev(L.isPrime, [n]).value === 1));
export const PRIMES10 = Object.freeze(Array.from({ length: 10 }, (_, k) => PR.evaluate(L.nthPrime, [k], { fast: true }).value));
export const EUCLID = PR.euclidRows(9);
export const NEXT7 = C.firstPrimeAfter(5);
export const NEXT29 = C.firstPrimeAfter(23);

// ---- the hourglass ---------------------------------------------------------------------------------------------------------
export const FACT_RUN = C.loopTrace('fact', 5);
export const FACT_PASSES = Object.freeze(FACT_RUN.passes.map((p) => p.regs.out));
export const FACT_FROM_LOOP = Object.freeze([0, 1, 2, 3, 4].map((n) => PR.evaluate(PR.fromLoop(C.PROGS.fact), [n], { fast: true }).value));
export const DOUBLE = Object.freeze([3, 5].map((x) => C.loopTrace('double', x).out));
export const POW2 = Object.freeze({ n: 5, out: C.loopTrace('pow2', 5).out, depth: C.loopDepth('pow2') });
export const DEPTHS = Object.freeze(['add', 'mul', 'pow'].map((k) => Object.freeze({ k, depth: LOOPS.depth(LOOPS.PROGRAMS[k]), at33: LOOPS.run(LOOPS.PROGRAMS[k], [3, 3]).out })));
export const FACT_DEPTH = C.loopDepth('fact');

// ---- the hold ----------------------------------------------------------------------------------------------------------------
export const HOLD_START = Object.freeze({ f: 1, g: 1 });
export const HOLD_WINNERS = C.holdWinners();
export const HOLD_FIRST = C.holdVerdict(HOLD_START.f, HOLD_START.g);

// ---- dive 1: pairs, codes, histories ---------------------------------------------------------------------------------------
export const PAIRS10 = Object.freeze(Array.from({ length: 10 }, (_, z) => Object.freeze(unpair(z))));
export const PAIR_GRID = Object.freeze(Array.from({ length: 5 }, (_, x) => Object.freeze(Array.from({ length: 5 }, (__, y) => ev(L.pair, [x, y]).value))));
export const TRI21 = ev(L.tri, [3]).value; export const TRI34 = ev(L.tri, [7]).value;
export const PI21 = ev(L.pair, [2, 1]).value; export const PI34 = ev(L.pair, [3, 4]).value;
export const UN32 = Object.freeze([ev(L.unpairX, [32]).value, ev(L.unpairY, [32]).value]);
export const UN7 = Object.freeze([ev(L.unpairX, [7]).value, ev(L.unpairY, [7]).value]);
export const BIJ1000 = (() => { const seen = new Set(); for (let z = 0; z < 1000; z += 1) { const [x, y] = unpair(z); if (cantor(x, y) === z) seen.add(`${x},${y}`); } return seen.size; })();
export const SEQ = Object.freeze([3, 1, 2]);
export const CODE = PR.evaluate(PR.seqCode(3), [...SEQ], { fast: true }).value;
export const EXPS = Object.freeze(exponents(BigInt(CODE)));
export const DECODED = Object.freeze(SEQ.map((_, i) => PR.evaluate(L.seqDecode, [CODE, i], { fast: true }).value));
export const LENGTH = PR.evaluate(L.seqLength, [CODE], { fast: true }).value;
export const NO_PLUS = Object.freeze([PR.withoutPlusOne([3, 1, 2]), PR.withoutPlusOne([3, 1, 2, 0])]);
export const EMPTY_CODES = Object.freeze([PR.evaluate(PR.seqCode(0), [], { fast: true }).value, PR.evaluate(PR.seqCode(1), [0], { fast: true }).value, PR.evaluate(PR.seqCode(2), [0, 0], { fast: true }).value]);
export const HIST = C.historyCodes(10);
export const HIST5 = HIST.codes[5];

// ---- dive 2: the ledger --------------------------------------------------------------------------------------------------------
export const LEDGER = C.ledger(10, 10);
const DEF4 = C.countDefinitions(4);
export const DEFS = Object.freeze({ count: DEF4.count, total: String(DEF4.total), cards: Object.freeze(DEF4.found.map((f) => Object.freeze({ s: f.s, idx: String(f.idx) }))) });
/** q(n) = the least z with z · z = n, fenced at n + 1, for n = 0..400: how often the search returns its fence. */
export const HOLES = (() => { const r = PR.Comp(L.eq, PR.Comp(L.mul, PR.P(2, 2), PR.P(2, 2)), PR.P(1, 2)); let fence = 0; for (let n = 0; n <= 400; n += 1) if (PR.evaluate(PR.Mu(r), [n, n + 1], { fast: true }).value === n + 1) fence += 1; return Object.freeze({ fence, total: 401 }); })();
export const ROW_NAMES = Object.freeze(['0', 'n+1', 'n+n', 'n·n', '2ⁿ', 'n!', 'pred', 'sg', 'n∸1', 'n²']);
