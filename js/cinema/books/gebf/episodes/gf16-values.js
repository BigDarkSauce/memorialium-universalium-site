/**
 * Station gf16 (book gebf): every number, row and verdict its films show, computed once from js/core/gebf/halting.js,
 * gf16-cinema.js and turing.js. Only the inputs are typed here (which programs, which inputs, which machine); each shown value
 * is computed from the object its scene draws.
 */
import * as H from '../../../../core/gebf/halting.js';
import * as G from '../../../../core/gebf/gf16-cinema.js';
import * as T from '../../../../core/gebf/turing.js';
import { table as truthTable } from '../../../../core/geb/logic.js';

export { H, G, T };
export const plural = (n, w, ws = `${w}s`) => `${n} ${n === 1 ? w : ws}`;
export const comma = (n) => n.toLocaleString('en-US');

// ---- the ledger ------------------------------------------------------------------------------------------------------------
/** Short names for the six toys, in halting.TOYS's order. */
export const NAMES = Object.freeze(['halt', 'loop', 'even', 'x ≥ 2', 'x = 0', 'odd']);
export const SAMPLE = G.sample();
export const ROWS = SAMPLE.rows;
export const DIAG = SAMPLE.diagonal;
export const DROW = SAMPLE.D;
export const DIFFERS = SAMPLE.differs;

// ---- the deciders ------------------------------------------------------------------------------------------------------------
export const TRIES = Object.freeze(H.DECIDERS.map((d) => Object.freeze(G.tryDecider(d))));
export const REFUTED = TRIES.filter((t) => t.wrong).length;
/** Words for a verdict about D on its own code. */
export const saysText = (says) => (says === 1 ? 'says: D halts' : 'says: D loops');

// ---- bounded tape ------------------------------------------------------------------------------------------------------------
export const BOUND = H.decideBounded(H.CONTRARY, { cells: 2 });
export const BOUND_RUN = T.run(H.CONTRARY, { limit: 6, trace: true });
export const CONF = Object.freeze({ states: 3, cells: 10, symbols: 2, bound: H.configBound(3, 10, 2) });

// ---- the question: a machine that walks right for ever --------------------------------------------------------------------
export const RUNNER = G.THEORY_MACHINES[2].table;
export const RUNNER_RUN = T.run(RUNNER, { limit: 12, trace: true });

// ---- the reduction -----------------------------------------------------------------------------------------------------------
export const RED_X = Object.freeze([1, 1, 0, 1]);
export const RED = G.reduction(T.ADDER, RED_X);
export const RED_ALL = (() => { let ok = 0; for (let a = 0; a <= 4; a += 1) for (let b = 0; b <= 3; b += 1) { const x = [...Array(a).fill(1), 0, ...Array(b).fill(1)]; const r = G.reduction(T.ADDER, x); if (r.same && r.extra === 2 * x.length) ok += 1; } return ok; })();

// ---- Rice: g(e, x) for the six toys at x = 2, with a = 'halt at once'; the property P: halts on input 0 -------------------
export const RICE_X = 2;
export const RICE_A = H.TOYS[0];
export const RICE = Object.freeze(H.TOYS.map((e, k) => {
  const g = G.riceProgram(e, RICE_X, RICE_A); const row = H.table([g], G.SAMPLE_INPUTS, 50)[0];
  return Object.freeze({ name: NAMES[k], halts: e.run(RICE_X, 50).halted, row: Object.freeze(row), P: row[0] === 1 });
}));
export const RICE_ALL = (() => { let ok = 0; for (const e of H.TOYS) for (const x of G.SAMPLE_INPUTS) { const g = G.riceProgram(e, x, RICE_A); if ((g.run(0, 50).halted) === e.run(x, 50).halted) ok += 1; } return ok; })();

// ---- the painters --------------------------------------------------------------------------------------------------------
export const SHEET_N = 36;
export const PROGS = G.listed(SHEET_N);
export const PAINT_ROUNDS = 72;
export const FOUND = Object.freeze(G.paintRounds(PROGS, PAINT_ROUNDS));
export const K_TRUE = Object.freeze(Array.from({ length: SHEET_N }, (_, e) => e).filter((e) => G.inK(PROGS, e)));
export const BARE = SHEET_N - K_TRUE.length;
export const LAST_ROUND = Math.max(...FOUND.map((f) => f.round));
export const DOVE = Object.freeze(H.dovetail(3).map(([c, s]) => `(${c},${s})`));
export const DOVE_STEPS = Object.freeze([1, 2, 3, 4, 10, 20].map((r) => Object.freeze({ r, n: H.dovetail(r).length })));
/** Members of K found by round r. */
export const foundBy = (r) => FOUND.filter((f) => f.round <= r).map((f) => f.e);
/** The even numbers below 36, painted from both sides; by round 18 every cell is painted. */
export const EVEN_ROUNDS = SHEET_N / 2;

// ---- the decision problem (dive 1) -------------------------------------------------------------------------------------------
export const TAU_X = Object.freeze([1, 0, 1]);
export const TAU = G.tau(T.ADDER, [...TAU_X]);
export const TAU_RUN = T.run(T.ADDER, { tape: [...TAU_X], trace: true });
export const FACTS = Object.freeze(Array.from({ length: TAU_RUN.steps + 1 }, (_, n) => G.chainFacts(TAU, n)));
export const FORMULA = '(p → q) ∧ (q → r) → (p → r)';
export const FORMULA_TABLE = truthTable(FORMULA);
export const FORMULA_VERDICT = H.decideFormula(FORMULA);

// ---- the logbook (dive 2) ---------------------------------------------------------------------------------------------------
export const LOG_ROWS = Object.freeze(G.THEORY_MACHINES.map((m, e) => {
  const r = T.run(m.table, { tape: G.ownTape(e), limit: 500 });
  return Object.freeze({ e, name: m.name, halts: r.halted, steps: r.steps, never: G.unreachableHalt(m.table) || H.decideBounded(m.table, { cells: e + 3, tape: G.ownTape(e) }).halts === false, theory: G.toyTheory(m.table, e) });
}));
export const LOG_PROVED = LOG_ROWS.filter((r) => r.theory === 'proves').length;
export const LOG_NEVER = LOG_ROWS.filter((r) => r.never).length;
export const LOG_MISSING = LOG_ROWS.filter((r) => r.never && r.theory !== 'proves').length;
