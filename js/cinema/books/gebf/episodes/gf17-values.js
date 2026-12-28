/**
 * Station gf17 (book gebf): every number, text and verdict its films show, computed once from js/core/gebf/kleene.js, ski.js,
 * gf17-cinema.js, diagonal-pattern.js and js/core/geb/quine.js. Only the inputs are typed here (which template, which
 * transformation, which terms); each shown value is computed from the object its scene draws.
 */
import * as Q from '../../../../core/gebf/kleene.js';
import * as S from '../../../../core/gebf/ski.js';
import * as C from '../../../../core/gebf/gf17-cinema.js';
import { lawvereCheck } from '../../../../core/gebf/diagonal-pattern.js';
import { construction, describesItself } from '../../../../core/geb/quine.js';

export { Q, S, C };
export const plural = (n, w, ws = `${w}s`) => `${n} ${n === 1 ? w : ws}`;
const range = (n) => Array.from({ length: n }, (_, i) => i);
export const Y20 = Object.freeze(range(20));

// ---- the regress ---------------------------------------------------------------------------------------------------------
export const REGRESS = Object.freeze(C.regress(5));
export const ATTEMPT1 = C.attempt(1); export const ATTEMPT2 = C.attempt(2);

// ---- the press -----------------------------------------------------------------------------------------------------------
export const TEMPLATE = Q.TEMPLATE;
export const PARTS = C.quoteParts(TEMPLATE);
export const QUINE = Q.quineCheck(TEMPLATE, { replace: 'first', quote: true });
export const SAME = C.sameLetters(QUINE.output, QUINE.source);
export const QUOTED = JSON.stringify(TEMPLATE);
/** Where the quotation sits in the program: after `const t=`. */
export const Q_AT = QUINE.source.indexOf(QUOTED);
export const WIDTH = 38;
export const SOURCE_LINES = Object.freeze(C.lines(QUINE.source, WIDTH));
export const TEMPLATE_LINES = Object.freeze(C.lines(TEMPLATE, 28));
export const ALL = Q.quineCheck(TEMPLATE, { replace: 'all', quote: true });
export const BARE = Q.quineCheck(TEMPLATE, { replace: 'first', quote: false });

// ---- Quine's sentence ----------------------------------------------------------------------------------------------------
export const SAID = 'yields falsehood';
export const STAGES = Object.freeze(construction(SAID));
export const SELF = describesItself(STAGES[3]);
export const NOT_SELF = describesItself(`"${SAID}" ${SAID}`);

// ---- s-m-n ---------------------------------------------------------------------------------------------------------------
export const SMN_E = '(fn (x y) (add (mul x 10) y))';
export const SMN_X = 3;
export const SMN_TEXT = Q.smn(SMN_E, SMN_X);
export const SMN_ROWS = Object.freeze(C.smnRows(SMN_E, SMN_X, Y20));
export const SMN_SAME = SMN_ROWS.filter((r) => r.left === r.right).length;

// ---- the theorem on our toy language ---------------------------------------------------------------------------------------
export const OWN = Q.TRANSFORMS.find((t) => t.name === 'own length');
export const FP = Q.fixedPoint(OWN.F);
export const FE = Q.run(OWN.F, [FP.e]).value;
export const FP_AGREE = C.agreeOn(FP.e, FE);
export const FP_OUT = Q.run(FP.e, [0]).value;
export const NEXT = (() => { const { e } = Q.fixedPoint('(fn (p) (next p))'); const s = Q.textOf(Q.index(e) + 1n); const a = C.agreeOn(e, s); return Object.freeze({ e, s, same: a.equal, answers: a.rows.filter((r) => r.left.halted || r.right.halted).length }); })();
export const NOSELF = (() => { const n = C.noSelf(OWN.F); const a = C.agreeOn(n.e, n.Fe); return Object.freeze({ ...n, same: a.equal, answer: Q.run(n.e, [0]).value, length: n.e.length }); })();
export const PADS = Object.freeze(C.padded(OWN.F, 5).map((p) => Object.freeze({ ...p, same: C.agreeOn(p.e, p.Fe).equal })));
export const PAD_TEXTS = new Set(PADS.map((p) => p.e)).size;
export const PAD_OK = PADS.filter((p) => p.same === 20).length;
export const TRANSFORM_OK = Q.TRANSFORMS.filter((t) => { const { e } = Q.fixedPoint(t.F); const fe = Q.run(t.F, [e]).value; return C.agreeOn(e, fe).equal === 20; }).length;

// ---- the skeleton ----------------------------------------------------------------------------------------------------------
export const SIX = C.SIX;
export const LAW = lawvereCheck(3, 2, (y) => 1 - y);

// ---- the hold ------------------------------------------------------------------------------------------------------------
export const GAPS = C.GAPS;

// ---- combinators (dive 1) ------------------------------------------------------------------------------------------------
export const SKK = Object.freeze(S.trace(S.parse('S K K x')).map(S.show));
export const SKSK = Object.freeze(S.trace(S.parse('S K S K')).map(S.show));
export const ID = S.show(S.abstract('x', 'x'));
export const THETA = Object.freeze(S.theta(S.parseLambda('f')).trace.map(S.showLambda));
export const THETA_OK = S.theta(S.parseLambda('f')).equal;
export const THETA_LEAVES = S.leaves(S.THETA_SKI);
export const FACT_N = Object.freeze([0, 1, 2, 3, 4]);
export const FACTS = Object.freeze(FACT_N.map((n) => S.factorial(n)));
export const NOT = S.thetaNot(200);
export const RIGOR_SKI = S.RIGOR_TERMS.filter(([t, nf]) => S.show(S.normalize(S.parse(t))[0]) === S.show(S.parse(nf))).length;
export const RIGOR_THETA = S.THETA_ARGS.filter((f) => S.theta(S.parseLambda(f)).equal).length;

// ---- programs that use their own code (dive 2) -----------------------------------------------------------------------------
export const QUINE_P = Q.quineProgram();
export const QUINE_OUT = Q.run(QUINE_P, [7]).value;
export const LEN_P = Q.selfLength();
export const LEN_OUT = Q.run(LEN_P, [7]).value;
export const HALTS = Object.freeze(Q.DECIDERS.map((d) => Object.freeze({ name: d.name, ...Q.haltingRefute(d.text) })));
export const RICES = Object.freeze(Q.DECIDERS.map((d) => Object.freeze({ name: d.name, ...Q.rice(d.text) })));
export const HALT_WRONG = HALTS.filter((h) => h.wrong).length;
export const RICE_WRONG = RICES.filter((h) => h.wrong).length;
