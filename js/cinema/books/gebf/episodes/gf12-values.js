/**
 * Station gf12 (book gebf): every number, verdict and trace its films show, computed once from js/core/gebf/automata.js,
 * gf12-cinema.js, induction.js and js/core/geb/rtn.js. Only the inputs are typed here (which numerals, which words, which
 * phrase); each shown value is computed from the object its scene draws.
 */
import * as A from '../../../../core/gebf/automata.js';
import * as C from '../../../../core/gebf/gf12-cinema.js';
import * as R from '../../../../core/geb/rtn.js';
import { catalan } from '../../../../core/gebf/induction.js';

export { A, C, R };
const L = (xs) => xs.join(', ');

// ---- the three-stop divider -----------------------------------------------------------------------------------------------
export const MOD3 = A.modDfa(3);
export const RUNS = Object.freeze(['110', '1011', '1001'].map((w) => Object.freeze({ w, n: parseInt(w, 2), ...A.runDfa(MOD3, w), states: C.statesOf(MOD3, w) })));
export const runText = (r) => `${r.w} (${r.n}): ${L(r.trace)}, ${r.accepted ? 'accept' : 'reject'}`;
export const AGREE3 = A.dfaAgrees(MOD3, (n) => n % 3 === 0, 256);
export const COVER6 = C.arrowsCovered(3, 6); export const COVER5 = C.arrowsCovered(3, 5);
export const AGREE5 = A.dfaAgrees(A.modDfa(5), (n) => n % 5 === 0, 256);
export const AGREE7 = A.dfaAgrees(A.modDfa(7), (n) => n % 7 === 0, 256);

// ---- nondeterminism ---------------------------------------------------------------------------------------------------------
export const NFA = A.ENDS_01; export const SUB = A.subset(A.ENDS_01);
export const ALL_SUBSETS = Object.freeze(['{}', '{q0}', '{q1}', '{q2}', '{q0,q1}', '{q0,q2}', '{q1,q2}', '{q0,q1,q2}']);
/** The subset DFA against "ends in 01" on every string of length 0..8. */
export const ENDS_CHECK = (() => { let ok = 0; let total = 0; for (let n = 0; n <= 8; n += 1) for (let k = 0; k < 2 ** n; k += 1) { const w = n ? k.toString(2).padStart(n, '0') : ''; total += 1; if (A.runDfa(SUB.dfa, w).accepted === w.endsWith('01')) ok += 1; } return { ok, total }; })();

// ---- closure --------------------------------------------------------------------------------------------------------------
export const MOD2 = A.modDfa(2);
export const SIX = A.product(MOD3, MOD2, 'and');
export const AGREE6 = A.dfaAgrees(SIX, (n) => n % 6 === 0, 256);
export const NOT3 = A.dfaAgrees(C.complement(MOD3), (n) => n % 3 !== 0, 256);
export const PAIR_W = '1100';
export const PAIR_RUN = Object.freeze({ a: C.statesOf(MOD3, PAIR_W), b: C.statesOf(MOD2, PAIR_W), n: parseInt(PAIR_W, 2), accepted: A.runDfa(SIX, PAIR_W).accepted });

// ---- the house and pumping ----------------------------------------------------------------------------------------------
export const HOUSE_W = '1001';
export const SPLIT = C.pumpSplit(MOD3, HOUSE_W);
export const PUMPED = Object.freeze([0, 1, 2, 3].map((i) => { const w = SPLIT.x + SPLIT.y.repeat(i) + SPLIT.z; return Object.freeze({ i, w, n: parseInt(w, 2), accepted: A.runDfa(MOD3, w).accepted }); }));
export const PUMP = (() => { let splits = 0; let failures = 0; for (let p = 1; p <= 20; p += 1) { const r = A.pumpRefute(p); splits += r.splits; failures += r.failures; } return { splits, failures }; })();
export const PUMP_DOWN = (() => { let splits = 0; let failures = 0; for (let p = 1; p <= 20; p += 1) { const r = C.pumpDown(p); splits += r.splits; failures += r.failures; } return { splits, failures }; })();
export const P4 = 4; export const P4_SPLITS = A.pumpRefute(P4).splits;
/** The split of a⁴b⁴ the refute scene acts out (x = a, y = aa) and its pumped strings. */
export const SHOWN_SPLIT = A.pumpRefute(P4).cases.find((c) => c.x === 'a' && c.y === 'aa');
export const SHOWN_DOWN = SHOWN_SPLIT.x + SHOWN_SPLIT.z;

// ---- the stack ------------------------------------------------------------------------------------------------------------
export const PDA_RUNS = Object.freeze(['aaabbb', 'aaabb', 'aabbb', 'abab'].map((w) => Object.freeze({ w, ...A.pda(A.ANBN, w) })));
export const PDA_ALL = (() => { let ok = 0; let total = 0; for (let n = 0; n <= 6; n += 1) for (let k = 0; k < 2 ** n; k += 1) { const w = [...Array(n)].map((_, i) => ((k >> i) & 1 ? 'b' : 'a')).join(''); total += 1; if (A.pda(A.ANBN, w).accepted === C.anbnGrammar(w)) ok += 1; } return { ok, total }; })();
export const GRAM_W = 'aabb'; export const GRAM_RUN = C.anbnRun(GRAM_W);
export const CALL_N = 3; export const CALLS = C.callTrace(CALL_N);
export const CALL_LIMIT = 3; export const CALL_DEEP = C.callTrace(CALL_N, CALL_LIMIT);

// ---- the hold --------------------------------------------------------------------------------------------------------------
export const HOLD_START = Object.freeze({ s0: 1, s1: 2, s2: 3, s3: 4, s4: 0 });
export const onesOf = (s) => [s.s0, s.s1, s.s2, s.s3, s.s4].map((v) => Math.round(v));
export const HOLD_WINNERS = C.holdWinners();
export const HOLD_FIRST = C.holdVerdict(onesOf(HOLD_START));

// ---- grammars and their trees (dive 1) ---------------------------------------------------------------------------------
export const CATALAN = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8].map((n) => Object.freeze({ n, grammar: A.grammarTrees(n), strings: A.countBalanced(2 * n), formula: catalan(n) })));
export const OF_1024 = A.countBalanced(10);
export const READINGS = A.readingValues(['2', '+', '2', '×', '2']);
export const PARSES_AMB = A.countParses(A.AMBIGUOUS, A.tokenize('2+2×2'));
export const PARSES_PREC = A.countParses(A.PRECEDENCE, A.tokenize('2+2×2'));
export const SPS = Object.freeze({ s: '()()', sps: C.treesSPS('()()'), ps: C.treesPS('()()') });
export const SPS3 = Object.freeze({ s: '()()()', sps: C.treesSPS('()()()'), ps: C.treesPS('()()()') });
export const RTN_W = '(()())'; export const RTN = R.parse(A.BRACKETS_RTN, R.tokens(RTN_W)); export const RTN_STACKS = R.stacks(RTN.trace);

// ---- the ladder (dive 2) -----------------------------------------------------------------------------------------------------
export const TAPE_CELLS = Object.freeze([1, 0, 1]); export const TAPE_HEAD = 1; export const TAPE_OPS = Object.freeze(['R', 'W0', 'L', 'L']);
export const TAPE = A.twoStackTape(TAPE_CELLS, TAPE_HEAD, TAPE_OPS);
export const TAPE_DIRECT = C.tapeDirect(TAPE_CELLS, TAPE_HEAD, TAPE_OPS);
