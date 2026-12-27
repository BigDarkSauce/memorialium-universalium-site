/**
 * Station gf11 (book gebf): every number, verdict and line its films show, computed once from js/core/gebf/peano.js,
 * gf11-cinema.js and js/core/geb/tnt-derive.js and tnt-model.js. Only the inputs are typed here (which sums, which seeds,
 * which instance); each shown value is computed from the object its scene draws.
 */
import * as P from '../../../../core/gebf/peano.js';
import * as C from '../../../../core/gebf/gf11-cinema.js';
import * as D from '../../../../core/geb/tnt-derive.js';
import * as M from '../../../../core/geb/tnt-model.js';

export { P, C, D, M };
const S = (x) => String(x);

// ---- recursion traces -------------------------------------------------------------------------------------------------------
export const ADD = P.recursionTrace('+', 2, 3);
export const MUL = P.recursionTrace('·', 2, 3);

// ---- derivations ------------------------------------------------------------------------------------------------------------
export const ZP = D.ZERO_PLUS; export const ZP_FAULTS = D.checkDerivation(D.ZERO_PLUS);
export const ZP_IND = D.induct('(0+a)=a', 'a');
export const CM = D.COMMUTE; export const CM_FAULTS = D.checkDerivation(D.COMMUTE); export const CAD = D.CADENCES;
export const CASCADE_N = 3; export const CASCADE = D.cascade(CASCADE_N); export const CASCADE_FAULTS = D.checkDerivation(CASCADE);
export const CASCADE_LENS = Object.freeze([0, 1, 2, 3, 4, 5].map((n) => D.cascade(n).length));
/** The lines a viewer reads of ZERO_PLUS (fantasy marks shown as brackets), numbered as in the whole derivation. */
export const ZP_SHOWN = Object.freeze(D.ZERO_PLUS.map((l, k) => ({ n: k + 1, f: l.f ?? (l.by === 'push' ? '[' : ']'), by: l.by })));

// ---- the hold -------------------------------------------------------------------------------------------------------------------
export const HOLD_START = Object.freeze({ v: 1, base: 1, step: 0 });
export const HOLD_RIGHT = C.holdVerdict({ v: 1, base: 1, step: 2 });
export const HOLD_OTHER = C.holdVerdict({ v: 0, base: 1, step: 2 });

// ---- the α, β model -----------------------------------------------------------------------------------------------------------
export const MODEL = M.axiomsHold();
export const MODEL_K = 12;
export const ZERO_ALPHA = M.plus(0, M.ALPHA);
export const ZERO_THREE = M.plus(0, 3);
export const S_ALPHA = M.S(M.ALPHA);
export const IND = P.inductionCountermodel();
export const QCM = P.qCountermodel();
export const Q = P.ROBINSON_Q;
export const TWO_TWO = P.twoPlusTwo(); export const TWO_TWO_FAULTS = D.checkDerivation(TWO_TWO);

// ---- Goodstein --------------------------------------------------------------------------------------------------------------
export const G2 = Object.freeze(P.goodstein(2, 10).map(S));
export const G3 = Object.freeze(P.goodstein(3, 10).map(S));
export const G4 = Object.freeze(P.goodstein(4, 10).map(S));
/** The term of G(4) at step k and its base (base k + 2), written hereditarily and as an ordinal. */
export const G4_ROWS = Object.freeze(P.goodstein(4, 6).map((x, k) => Object.freeze({ k, n: S(x), base: k + 2, her: P.showHereditary(x, k + 2), ord: P.showOrdinal(P.ordinalOf(x, k + 2)), tree: P.hereditary(x, k + 2) })));
export const G4_END = P.goodsteinEndBase(4);
export const G4_END_TEXT = `${G4_END.c}·2^${G4_END.e} − 1`;
