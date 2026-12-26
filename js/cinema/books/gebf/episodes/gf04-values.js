/**
 * Station gf04 (book gebf): every formula, line and number its films show, computed once from js/core/gebf/hilbert.js,
 * js/core/gebf/gf04-cinema.js, js/core/gebf/normal.js and js/core/geb/logic.js. Nothing here is typed by hand except the
 * inputs (the formulas whose derivations and tables are computed).
 */
import * as H from '../../../../core/gebf/hilbert.js';
import * as C from '../../../../core/gebf/gf04-cinema.js';
import * as N from '../../../../core/gebf/normal.js';
import * as logic from '../../../../core/geb/logic.js';

export { H, C, N, logic };

const text = (l) => (typeof l.f === 'string' ? l.f : H.show(l.f));
/** A derivation as display rows: { n, f, by } with "MP 2,1" for the press. */
export const rows = (lines) => Object.freeze(lines.map((l, i) => Object.freeze({ n: i + 1, f: text(l), by: l.from ? `MP ${l.from.join(',')}` : l.by })));

export const SCHEMAS = H.SCHEMAS;
export const SCHEMA_ROWS = Object.freeze(Object.fromEntries(Object.entries(H.SCHEMAS).map(([k, s]) => [k, logic.table(s).rows.length])));
export const SCHEMA_TRUE = Object.freeze(Object.fromEntries(Object.entries(H.SCHEMAS).map(([k, s]) => [k, logic.trueRows(s)])));
export const K_YES = Object.freeze({ f: 'p → (q → p)', sub: H.instance('K', 'p → (q → p)') });
export const K_NO = Object.freeze({ f: 'p → (q → q)', sub: H.instance('K', 'p → (q → q)') });

export const ID = rows(H.idProof('p'));
export const ID_CHECK = H.check(H.idProof('p'));
export const ID_SUB = Object.freeze({ S: H.instance('S', ID[0].f), K2: H.instance('K', ID[1].f), K4: H.instance('K', ID[3].f) });

export const FAKE = Object.freeze([{ f: 'q', by: 'hyp' }, { f: 'p → q', by: 'hyp' }, { f: 'p', by: 'MP 1,2' }]);
export const FAKE_CHECK = C.backwards('p', 'q');
export const FAKE_FAULT = FAKE_CHECK.faults[0];

export const MODUS = rows(C.MODUS);
export const DED = C.discharge('p');
export const DED_ROWS = rows(DED.lines);
export const HS = C.hsDischarges();

export const ND_STEPS = Object.freeze(['assume p → q', 'assume q → r', 'assume p', 'q   (p, p → q)', 'r   (q, q → r)', 'discharge p:  p → r', 'discharge q → r', 'discharge p → q']);

export const UNPROV = '(p → q) → q';
export const UNPROV_FALSE = Object.freeze(logic.table(UNPROV).rows.filter((r) => !r.value).map((r) => r.atoms));
export const UNPROV_ROWS = Object.freeze(logic.table(UNPROV).rows.map((r) => Object.freeze({ p: r.atoms[0], q: r.atoms[1], v: r.value })));
export const UNSOUND = Object.freeze(C.unsoundRows());
export const EXPLODE = rows(H.explode('A', 'B'));
export const EXPLODE_CHECK = H.check(H.explode('A', 'B'), ['A', '¬A']);

export const KAL_F = 'p → (q → p)';
export const KAL = (() => { const k = H.kalmar(KAL_F); return Object.freeze({ rows: k.rows, folds: k.folds, lines: k.lines.length, ok: H.check(k.lines, []).ok }); })();
export const KAL_BOARDS = Object.freeze([[true, true], [true, false], [false, true], [false, false]].map(([p, q]) => Object.freeze({ p, q, lits: `${p ? 'p' : '¬p'}, ${q ? 'q' : '¬q'}`, lit: logic.evaluate(KAL_F, { p, q }) })));

/** Every formula in → and ¬ over p, q of depth at most 3, and its tautologies (Kalmár checks every one: tests/gebf-core-hilbert). */
export const DEPTH3 = (() => { const all = C.formulasTo(3); return Object.freeze({ formulas: all.length, tautologies: all.filter((f) => logic.isTautology(f)).length }); })();

export const LINDEN = H.lindenbaum(C.LINDEN_LIST);
export const LINDEN_TAKEN = Object.freeze(C.LINDEN_LIST.map((f, i) => LINDEN.set[i] === logic.show(f)));

// ---- dive 1 --------------------------------------------------------------------------------------------------------
export const CHAIN = C.CHAIN;
export const CORE = Object.freeze(C.core(C.CHAIN));
export const CONTRA = '(p → q) → (¬q → ¬p)';
export const CONTRA_KAL = (() => { const k = H.kalmar(CONTRA); return Object.freeze({ rows: k.rows, lines: k.lines.length, ok: H.check(k.lines, []).ok }); })();
export const INDEP = H.independenceTables();
export const TWO = H.twoValuedN();

// ---- dive 2 --------------------------------------------------------------------------------------------------------
export const P_ROWS = logic.trueRows('p');
export const NP_ROWS = logic.trueRows('¬p');
export const NEGIMP = C.negImpCodes();
export const ANDOR = N.andOrClosure(2);
export const ANDOR_ALLTRUE = ANDOR.every((t) => t[3]);
