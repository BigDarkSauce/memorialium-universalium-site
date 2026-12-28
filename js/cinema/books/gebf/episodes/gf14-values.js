/**
 * Station gf14 (book gebf): every number, trace and verdict its films show, computed once from js/core/gebf/mu.js and
 * gf14-cinema.js (with geb/loops.js, induction.js and turing.js underneath). Only the inputs are typed here (which arguments,
 * which starts, which machine and tape); each shown value is computed from the object its scene draws.
 */
import * as M from '../../../../core/gebf/mu.js';
import * as C from '../../../../core/gebf/gf14-cinema.js';
import { ADDER } from '../../../../core/gebf/turing.js';

export { M, C, ADDER };
const A = (m, n) => M.ackermann(m, n).value;

// ---- the rules and the ratchet ------------------------------------------------------------------------------------------
export const REW = Object.freeze(C.rewrites(1, 2).map((r) => Object.freeze(r)));
/** The terraces' column: A(m, 1) for rows 0..3 (one mound per unit), and row 4's A(4, 1) written out. */
export const COL_N = 1;
export const COLUMN = Object.freeze([0, 1, 2, 3].map((m) => A(m, COL_N)));
export const A41 = String(M.closedRow(4, 1));
export const ROW3 = Object.freeze([0, 1, 2, 3, 4, 5].map((n) => A(3, n)));
export const BASES = Object.freeze([1, 2, 3].map((m) => A(m, 0))); // A(1,0), A(2,0), A(3,0)

// ---- the giant ----------------------------------------------------------------------------------------------------------
export const GIANT = C.giant();

// ---- the work ------------------------------------------------------------------------------------------------------------
export const CALLS = Object.freeze([[1, 3], [2, 2], [2, 3], [3, 1], [3, 3]].map(([m, n]) => Object.freeze({ m, n, value: A(m, n), calls: M.callCount(m, n) })));
export const DEPTH23 = M.ackermann(2, 3).maxDepth;
export const DEPTH33 = M.ackermann(3, 3).maxDepth;

// ---- domination ------------------------------------------------------------------------------------------------------------
export const N_CHECK = 10;
export const LEVELS = Object.freeze(Object.fromEntries(Object.entries(M.SHELF).map(([k, s]) => [k, M.dominatingLevel(s.f, N_CHECK, s.arity)])));
export const LEMMAS = M.lemmaChecks();
export const RACE = Object.freeze(C.race(6).map((r) => Object.freeze(r)));
export const RACE_LOSE = Math.max(...RACE.filter((r) => !r.wins).map((r) => r.n));
export const RACE_WIN = Math.min(...RACE.filter((r) => r.wins).map((r) => r.n));
export const BOUND_LEVEL = M.dominatingLevel(C.bound, N_CHECK, 1);

// ---- the cave ---------------------------------------------------------------------------------------------------------------
export const MU50 = M.mu((y) => y * y >= 50, 1000);
export const MU2 = M.mu((y) => y * y === 2, 1000);

// ---- the hold -----------------------------------------------------------------------------------------------------------------
export const SHELF_KEYS = Object.freeze(['add', 'mul', 'exp', 'fact']);
export const SHELF_NAMES = Object.freeze({ add: 'x + y', mul: 'x · y', exp: 'xʸ', fact: 'n!' });
export const POSTS = Object.freeze(Object.fromEntries(SHELF_KEYS.map((k) => [k, Object.freeze(C.posts(M.SHELF[k].f, M.SHELF[k].arity, N_CHECK))])));
export const HOLD_NEED = Math.max(...SHELF_KEYS.map((k) => LEVELS[k]));

// ---- dive 1: hail and Goldbach ---------------------------------------------------------------------------------------------
export const TRAJ7 = Object.freeze(C.trajectory(7));
export const STEPS7 = M.collatz(7); export const PEAK7 = M.collatzPeak(7);
export const STEPS27 = M.collatz(27); export const PEAK27 = M.collatzPeak(27);
export const RECORD = Object.freeze(M.collatzRecord(1000));
export const STEPS12 = Object.freeze(Array.from({ length: 12 }, (_, i) => M.collatz(i + 1)));
export const GOLD = M.goldbachUpTo(1000);
export const EVENS = Object.freeze(Array.from({ length: 11 }, (_, i) => 4 + 2 * i));
export const PARTS = Object.freeze(EVENS.map((n) => C.minimalPartition(n)));

// ---- dive 2: the strip -------------------------------------------------------------------------------------------------------
export const TAPE = Object.freeze([1, 1, 1, 0, 1, 1]);
export const NF = M.normalForm(ADDER, [...TAPE]);
export const FRAMES = Object.freeze(NF.strip.map((c) => C.configText(c, ADDER.blank)));
export const BAD = M.corruptions(NF.strip);
/** The spoiled strip the reject scene shows, and the frame where it first differs from the true run. */
export const BAD_SHOWN = BAD[1];
export const BAD_AT = BAD_SHOWN.findIndex((c, i) => !NF.strip[i] || C.configText(c, ADDER.blank) !== C.configText(NF.strip[i], ADDER.blank));
export const BAD_REJECTED = BAD.filter((s) => !M.checkStrip(ADDER, [...TAPE], s)).length;
export const OTHER_INPUT = M.checkStrip(ADDER, [1, 1, 0, 1, 1], NF.strip);
export const RULES = Object.freeze(ADDER.rules.map(([s, r, w, mv, nx]) => `${s}${r} → ${w}${mv}${nx}`));
/** The rule each neighbouring pair of frames is checked against (the one the left frame's state and scanned square select). */
export const STEP_RULES = Object.freeze(NF.strip.slice(0, -1).map((c) => {
  const read = c.cells[c.head - c.low] ?? ADDER.blank; return ADDER.rules.findIndex(([s, r]) => s === c.state && r === read);
}));
