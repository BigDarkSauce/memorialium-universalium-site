/**
 * Station gf10 (book gebf): every number, verdict and line its films show, computed once from js/core/gebf/henkin.js, fol.js,
 * cardinal.js, gf10-cinema.js and gf09-cinema.js and js/core/geb/tnt-derive.js. Only the inputs are typed here (which
 * derivation, which blueprint, which wall of sentences, which handful); each shown value is computed from the object its
 * scene draws.
 */
import * as H from '../../../../core/gebf/henkin.js';
import * as F from '../../../../core/gebf/fol.js';
import * as K from '../../../../core/gebf/cardinal.js';
import * as C from '../../../../core/gebf/gf10-cinema.js';
import * as G9 from '../../../../core/gebf/gf09-cinema.js';

export { H, F, K, C };
const range = (n) => Array.from({ length: n }, (_, k) => k);

// ---- the four rules and the worked derivation ------------------------------------------------------------------------------
export const DERIVE = C.DERIVE;
export const DERIVE_FAULTS = C.checkFO(C.DERIVE);
export const DERIVE_LINES = DERIVE.length;
/** The worked derivation's soundness, checked on every model of its premise with up to three elements. */
export const SOUND_N = 3;
export const SOUND = C.soundOnSmallModels(C.DERIVE, C.PQ_SIG, SOUND_N);

// ---- the faulty derivation ------------------------------------------------------------------------------------------------
export const FAULTY = C.faultyVerdict();
/** The lines a viewer reads (fantasy marks and the equality chain to 0=0 left out), each with its number in the full list. */
export const FAULTY_SHOWN = Object.freeze(FAULTY.all.map((l, k) => ({ ...l, n: k + 1 }))
  .filter((l) => l.f && !['axiom', 'symmetry'].includes(l.by) && !(l.by === 'specification' && l.term === '0' && l.f.startsWith('(0+0)'))));

// ---- the blueprint and its house -------------------------------------------------------------------------------------------
export const BLUE_SIG = Object.freeze({ constants: ['a'], predicates: { P: 1 } });
export const GAMMA = Object.freeze(['∃x P(x)', '¬P(a)']);
export const NAIVE = H.termModel(GAMMA, BLUE_SIG, { witnesses: false });
export const NAIVE_EXISTS = F.evaluate(F.parse(GAMMA[0]), NAIVE.structure);
export const TM = H.termModel(GAMMA, BLUE_SIG);
export const WITNESS = TM.witnesses[0];
export const HENKIN_AXIOM = H.addWitnesses(GAMMA, BLUE_SIG).henkinAxioms[0];
/** The decisions Lindenbaum adds beyond Γ, the Henkin axiom and the equality instances. */
const START = new Set([...GAMMA, HENKIN_AXIOM]);
export const DECIDED = Object.freeze(TM.delta.filter((s) => !START.has(s) && !s.includes('→') && !/^(\w) = \1$/.test(s)));
export const DELTA_SIZE = TM.delta.length;
export const TRUTH_LEMMA = TM.delta.every((s) => F.evaluate(F.parse(s, TM.signature), TM.structure));
export const LIT = TM.predicates.P;

// ---- the wall of nails ---------------------------------------------------------------------------------------------------
/** Our wall: nine sentences; the rope is the smallest part of it that is already inconsistent (truth tables, henkin.consistent). */
export const WALL = Object.freeze(['R(b)', 'P(a)', 'U(c)', '¬V(b)', '(P(a) → Q(a))', 'U(a)', 'R(c)', '¬Q(a)', 'V(c)']);
export const WALL_CONSISTENT = H.consistent([...WALL]);
/** Greedy shrink: drop each sentence whose removal keeps the set inconsistent. */
export const ROPE = (() => { let cur = [...WALL]; for (const s of WALL) { const t = cur.filter((x) => x !== s); if (!H.consistent(t)) cur = t; } return Object.freeze(cur); })();
export const ROPE_IDX = Object.freeze(ROPE.map((s) => WALL.indexOf(s)));

// ---- at least n ----------------------------------------------------------------------------------------------------------
export const LAMBDA3 = H.disequalities(H.atLeast(3));
export const LAMBDA10 = H.disequalities(H.atLeast(10));

// ---- the ruler -----------------------------------------------------------------------------------------------------------
/** Our handful of signs c > n, and the bead that meets it (henkin.compactWitness = 1 + the largest n). */
export const HANDFUL = Object.freeze([3, 17, 100]);
export const BEAD = H.compactWitness([...HANDFUL]);
export const BEAD_OK = H.satisfiesFinite([...HANDFUL], BEAD);
export const BEAD_SHORT = H.satisfiesFinite([...HANDFUL], BEAD - 1);
export const HOLD_START = Object.freeze({ k: 3, top: 400, bead: 200 });

// ---- dive 1: countable models ----------------------------------------------------------------------------------------------
export const ARITH_SIG = Object.freeze({ constants: ['0'], functions: { S: 1, '+': 2, '·': 2 } });
export const TERMS_BY_DEPTH = Object.freeze(range(4).map((d) => String(F.countTerms(ARITH_SIG, [], d))));
export const CANTOR3 = K.cantorCheck(3);
export const BF = Object.freeze(G9.backAndForth(G9.dyadics(40), G9.rationals(80), 6));
export const showQ = G9.showQ;

// ---- dive 2: the mill ------------------------------------------------------------------------------------------------------
export const MILL = C.millRun(6);
export const MILL_K = C.MILL_ALPHABET.length;
export const LAYERS = Object.freeze(C.layerCounts(MILL_K, 6));
export const WAITING = '(P→Q)';
export const WAITING_IS_FORMULA = C.millIsFormula(WAITING);
export const WAITING_PRINTED = MILL.tautologies.some((t) => t.s === WAITING);
export const WAITING_PLACE = K.shortlex(C.MILL_ALPHABET, MILL.total).indexOf(WAITING) + 1;
export const ROWS3_FORMULA = '((P → Q) ∨ (Q → R))';
export const ROWS3 = C.truthRows(ROWS3_FORMULA, ['P', 'Q', 'R']);
export const ROWS2 = C.truthRows('(P → Q)', ['P', 'Q']);
export const ROWS2_FALSE = ROWS2.rows.filter((r) => !r.value).length;
