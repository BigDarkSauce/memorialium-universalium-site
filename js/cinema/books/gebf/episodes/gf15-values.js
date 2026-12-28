/**
 * Station gf15 (book gebf): every number, trace and verdict its films show, computed once from js/core/gebf/turing.js and
 * gf15-cinema.js (with primrec.js and gf14-cinema.js underneath). Only the inputs are typed here (which machine, which tape);
 * each shown value is computed from the object its scene draws.
 */
import * as T from '../../../../core/gebf/turing.js';
import * as G from '../../../../core/gebf/gf15-cinema.js';
import { configText } from '../../../../core/gebf/gf14-cinema.js';

export { T, G, configText };
export const ruleText = ([s, r, w, m, n], blank = 0) => `${s} ${r === blank && blank !== 0 ? '_' : r} → ${w === blank && blank !== 0 ? '_' : w} ${m} ${n}`;
/** The index of the rule a configuration uses (its state and scanned symbol), or -1 when it halts or is stuck. */
export const ruleOf = (table, c) => { const read = G.cells(c, c.head, 1, table.blank ?? 0)[0]; return table.rules.findIndex(([s, r]) => s === c.state && r === read); };

// ---- the adder ---------------------------------------------------------------------------------------------------------------
export const ADD_TAPE = Object.freeze([1, 1, 1, 0, 1, 1]);
export const ADD = T.run(T.ADDER, { tape: [...ADD_TAPE], trace: true });
export const ADD_RULES = Object.freeze(T.ADDER.rules.map((r) => ruleText(r)));
export const ADD_USED = Object.freeze(ADD.configs.map((c) => ruleOf(T.ADDER, c)));
export const ADD_OUT = T.tapeString(ADD);
export const ADD_ALL = (() => { let ok = 0; for (let a = 0; a <= 4; a += 1) for (let b = 0; b <= 4; b += 1) { const r = T.run(T.ADDER, { tape: G.unaryTape(a, b) }); if (r.halted && r.ones === a + b) ok += 1; } return ok; })();

// ---- binary increment -----------------------------------------------------------------------------------------------------------
const inc = (bits) => T.run(T.INCREMENT, { tape: [...bits], head: bits.length - 1, trace: true });
export const INC_A = inc('1011'); export const INC_B = inc('1111');
export const INC_OUT = Object.freeze([T.tapeString(INC_A), T.tapeString(INC_B)]);
export const INC_RULES = Object.freeze(T.INCREMENT.rules.map((r) => ruleText(r, '_')));
export const INC_ALL = (() => { let ok = 0; for (let n = 0; n < 64; n += 1) { const b = n.toString(2); const r = T.run(T.INCREMENT, { tape: [...b], head: b.length - 1 }); if (parseInt(T.tapeString(r), 2) === n + 1) ok += 1; } return ok; })();

// ---- the copier ------------------------------------------------------------------------------------------------------------------
export const COPY_N = 3;
export const COPY = T.run(T.COPIER, { tape: Array(COPY_N).fill(1), trace: true });
export const COPY_OUT = T.tapeString(COPY);
/** Steps for n = 1, 2, 4, 8, 16. */
export const COPY_STEPS = Object.freeze([1, 2, 4, 8, 16].map((n) => Object.freeze({ n, steps: T.run(T.COPIER, { tape: Array(n).fill(1), limit: 100000 }).steps })));
/** The moments the copier scene shows: the first mark, the first copy written, the second round's mark, the end. */
export const COPY_AT = Object.freeze([0, 1, 5, 10, COPY.steps]);

// ---- outcomes -------------------------------------------------------------------------------------------------------------------
export const LOOP = T.parseTable('A0:0RA');
export const STUCK = T.parseTable('A1:1RA');
export const OUTCOMES = Object.freeze({ adder: G.outcome(T.ADDER, [1, 1, 0, 1]), loop: G.outcome(LOOP, [], 1000), stuck: G.outcome(STUCK, [], 1000) });
export const ADDER_110 = T.tapeString(T.run(T.ADDER, { tape: [1, 1, 0, 1] }));
export const LOOP_CUT = 1000;

// ---- the card and the universal machine -------------------------------------------------------------------------------------------
export const CARD = T.encode(T.ADDER);
export const CARD_ROWS = Object.freeze(CARD.split('00'));
export const CARD_FIELDS = Object.freeze(CARD_ROWS.map((r) => r.split('0').map((f) => f.length)));
export const DECODED = T.decode(CARD);
/** The binary counter's card: a second table for the same box. */
export const INC_CARD = T.encode(T.INCREMENT);
export const INC_CARD_ROWS = Object.freeze(INC_CARD.split('00'));
export const UNIV = T.universal(CARD, [...ADD_TAPE]);
export const U_STEPS = Object.freeze(G.cumulative(CARD, [...ADD_TAPE]));
export const U_SAME = UNIV.configs.length === ADD.configs.length && UNIV.configs.every((c, i) => configText(c) === configText(ADD.configs[i]));
export const U_PER = Math.round(UNIV.uSteps / UNIV.steps);

// ---- four models ----------------------------------------------------------------------------------------------------------------------
export const SUMS = Object.freeze((() => { const out = []; for (let a = 0; a <= 4; a += 1) for (let b = 0; b <= 4; b += 1) out.push({ a, b, ...G.sums(a, b) }); return out; })());
export const AGREE = SUMS.filter((s) => s.tm === s.a + s.b && s.mu === s.a + s.b && s.reg === s.a + s.b && s.lambda === s.a + s.b).length;
export const S32 = G.sums(3, 2);

// ---- the hold ---------------------------------------------------------------------------------------------------------------------
export const HOLD_LIMIT = 100;
export const BB2 = T.CHAMPIONS.bb2;
export const HOLD_START = Object.freeze([G.choiceOf(1, 'R', 'H'), G.choiceOf(1, 'L', 'B'), G.choiceOf(1, 'L', 'A'), G.choiceOf(1, 'R', 'H')]);
export const SEARCH2 = T.BB_SEARCH[2];
