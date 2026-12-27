/**
 * Station gf10 (book gebf): the proofs of the casts of its three films (gf10, gf10d1, gf10d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/henkin.js, gf10-cinema.js, fol.js,
 * cardinal.js, js/core/geb/tnt-derive.js) and checks them against a count or construction written here, over a declared
 * exhaustive domain or twenty or more cases that could each fail.
 */
import { P } from '../../../dive-kit.js';
import * as H from '../../../../core/gebf/henkin.js';
import * as F from '../../../../core/gebf/fol.js';
import * as K from '../../../../core/gebf/cardinal.js';
import * as C from '../../../../core/gebf/gf10-cinema.js';
import { checkDerivation } from '../../../../core/geb/tnt-derive.js';
import { WALL, ROPE, TM, GAMMA, BLUE_SIG } from './gf10-values.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
/** The numeral S...S0 with n S's. */
const numeral = (n) => `${'S'.repeat(n)}0`;
/** The closed terms of depth ≤ d over 0, S, +, ·, written out one by one (a count independent of fol.countTerms). */
function closedTerms(d) {
  let t = ['0'];
  for (let k = 1; k <= d; k += 1) t = ['0', ...t.map((a) => `S${a}`), ...t.flatMap((a) => t.map((b) => `(${a}+${b})`)), ...t.flatMap((a) => t.map((b) => `(${a}·${b})`))];
  return t;
}
/** A small formula language for the table proofs: [text over P, Q, R, a JS truth function]. */
const FORMS = [
  ['(P → P)', () => true], ['(P → Q)', (v) => !v.P || v.Q], ['(P ∨ ¬P)', () => true], ['(P ∧ ¬P)', () => false], ['((P → Q) ∨ (Q → R))', () => true],
  ['(P → (Q → P))', () => true], ['((P ∧ Q) → R)', (v) => !(v.P && v.Q) || v.R], ['¬(P ∨ Q)', (v) => !(v.P || v.Q)], ['((P → Q) → P)', (v) => v.P],
  ['(((P → Q) → P) → P)', () => true], ['(P ↔ Q)', (v) => v.P === v.Q], ['((P ∨ Q) ∧ ¬R)', (v) => (v.P || v.Q) && !v.R], ['(¬¬P → P)', () => true], ['(Q ∨ R)', (v) => v.Q || v.R],
  ['((P → Q) ∧ (Q → R))', (v) => (!v.P || v.Q) && (!v.Q || v.R)], ['(R → (P ∨ ¬P))', () => true], ['¬(P ∧ ¬Q)', (v) => !(v.P && !v.Q)], ['((P ∧ Q) ∨ (¬P ∧ ¬Q))', (v) => v.P === v.Q],
  ['(P → (P ∧ Q))', (v) => !v.P || v.Q], ['((¬P → P) → P)', () => true],
];

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf10 ---------------------------------------------------
  'gf10.mould': P('The generalization guard is read exactly: tnt-derive checkDerivation accepts 10 derivations that generalize a inside a fantasy whose premise is b=0 and rejects the 10 whose premise is a=0, each at the generalization line (5 + k for k = 0..9) and nowhere else; it flags henkin.faultyDerivation at line 3 alone; and the film\'s own checker passes the four-line ∀x (P(x) ∧ Q(x)) ⊢ ∀x P(x) and rejects it once a premise P(x) with x free is added before line 4.',
    () => {
      let cases = 0;
      for (let k = 0; k < 10; k += 1) {
        cases += 1; if (checkDerivation(H.guardDerivation(k, { violate: false })).length) return no(cases, `legal ${k} rejected`);
        cases += 1; const f = checkDerivation(H.guardDerivation(k, { violate: true })); if (f.length !== 1 || !f[0].startsWith(`line ${5 + k}:`)) return no(cases, `violation ${k}: ${f}`);
      }
      cases += 1; const v = C.faultyVerdict(); if (v.faults.length !== 1 || v.line !== 3) return no(cases, `faulty: ${v.faults}`);
      cases += 1; if (C.checkFO(C.DERIVE).length) return no(cases, 'the worked derivation');
      cases += 1; const bad = [C.DERIVE[0], { f: 'P(x)', by: 'premise' }, ...C.DERIVE.slice(1).map((l) => ({ ...l, from: l.from.map((j) => (j >= 1 ? j + 1 : j)) }))];
      if (!C.checkFO(bad).some((f) => f.includes('free in the premise'))) return no(cases, 'a guarded generalization passes');
      return ok(cases);
    }),
  'gf10.paper-house': P('The truth lemma holds for the worked term model, exhaustively: every one of the 12 sentences Lindenbaum decided for {∃x P(x), ¬P(a)} is true in the term model {a, c} (fol.evaluate), and each of its 6 closed atoms is true there exactly when it was decided true; without the witness the naive model {a} makes ∃x P(x) false.',
    () => {
      let cases = 0;
      for (const s of TM.delta) { cases += 1; if (!F.evaluate(F.parse(s, TM.signature), TM.structure)) return no(cases, s); }
      for (const a of TM.atoms) { cases += 1; if (F.evaluate(F.parse(a, TM.signature), TM.structure) !== TM.delta.includes(a)) return no(cases, a); }
      cases += 1; const naive = H.termModel([...GAMMA], BLUE_SIG, { witnesses: false }); if (F.evaluate(F.parse(GAMMA[0]), naive.structure)) return no(cases, 'the naive model');
      return ok(cases);
    }, { cases: 19, domain: 'the 12 decided sentences, the 6 closed atoms of the term model, and the naive model' }),
  'gf10.compact': P('On our wall of nine sentences, a part is inconsistent exactly when it holds the rope\'s three nails: every one of the 512 subsets is decided by truth tables (henkin.consistent) and agrees with "contains P(a), (P(a) → Q(a)) and ¬Q(a)"; so the whole wall\'s contradiction already lives in a finite part of three.',
    () => {
      let cases = 0;
      for (let m = 0; m < 2 ** WALL.length; m += 1) {
        cases += 1; const part = WALL.filter((_, k) => (m >> k) & 1);
        const want = ROPE.every((s) => part.includes(s));
        if (H.consistent(part) === want) return no(cases, `subset ${part.join('; ')}`);
      }
      return ok(cases);
    }, { cases: 512, domain: 'every subset of the nine sentences on the wall' }),
  'gf10.finite': P('λₙ says "at least n things" exactly, and its size is n(n−1)/2: for n = 2..6 and domains of 1 to 7 elements, henkin.atLeast(n) is true by fol.evaluate exactly when the domain has n or more (35 cases), and its count of inequalities is n(n−1)/2 for n = 1..10 (10 cases).',
    () => {
      let cases = 0;
      for (let n = 2; n <= 6; n += 1) for (let size = 1; size <= 7; size += 1) { cases += 1; if (F.evaluate(H.atLeast(n), F.structure({ domain: range(size) })) !== (size >= n)) return no(cases, `λ${n} on ${size}`); }
      for (let n = 1; n <= 10; n += 1) { cases += 1; if (H.disequalities(H.atLeast(n)) !== (n * (n - 1)) / 2) return no(cases, `λ${n} count`); }
      return ok(cases);
    }, { cases: 45, domain: 'λ₂ to λ₆ on domains of 1 to 7 elements, and the counts for λ₁ to λ₁₀' }),
  'gf10.ruler': P('Any finite handful of signs c > n is met at 1 + the largest n and at no smaller value: for 24 handfuls (gf10-cinema.handful with 1 to 8 signs, largest up to 999), each sign written as c > S...S0 is true by fol.evaluate in ℕ with c read as henkin.compactWitness, and some sign fails with c one less.',
    () => {
      let cases = 0;
      for (let j = 0; j < 24; j += 1) {
        cases += 1; const signs = C.handful(1 + (j % 8), [12, 47, 99, 230, 405, 999][j % 6]); const c = H.compactWitness(signs);
        const M = (v) => F.structure({ domain: [0], constants: { 0: 0, c: v }, functions: { S: (a) => a + 1 }, predicates: { '>': (a, b) => a > b } });
        const holds = (v) => signs.every((n) => F.evaluate(F.parse(`c > ${numeral(n)}`, { constants: ['c', '0'], functions: { S: 1 } }), M(v)));
        if (!holds(c) || holds(c - 1)) return no(cases, `handful ${signs}`);
      }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf10d1 -------------------------------------------------
  'gf10d1.beyond': P('Every finite part of "true arithmetic plus c > n" is met in ℕ: for 24 finite sets of signs (n ≤ 40), ℕ up to 60 with c read as 1 + the largest n makes every sign true and also four sentences true of ℕ (0 is no successor, successors are one-to-one, x + 0 = x, x · 0 = 0) checked by fol.evaluate; and c at the largest n itself fails one sign.',
    () => {
      let cases = 0; const N = (c) => { const M = F.NAT(60); return F.structure({ domain: M.domain, constants: { ...M.constants, c }, functions: M.functions, predicates: M.predicates }); };
      const SIG = { constants: ['0', 'c'], functions: { S: 1, '+': 2, '·': 2 } };
      const TRUE = ['∀x ¬(Sx = 0)', '∀x ∀y (Sx = Sy → x = y)', '∀x (x + 0) = x', '∀x (x · 0) = 0'];
      for (let j = 0; j < 24; j += 1) {
        cases += 1; const signs = [...new Set(range(1 + (j % 5)).map((k) => (j * 7 + k * 11) % 41))]; const c = H.compactWitness(signs); const M = N(c);
        if (!signs.every((n) => F.evaluate(F.parse(`c > ${numeral(n)}`, SIG), M))) return no(cases, `signs ${signs}`);
        if (!TRUE.every((s) => F.evaluate(F.parse(s, SIG), M))) return no(cases, 'a truth of ℕ');
        if (signs.every((n) => F.evaluate(F.parse(`c > ${numeral(n)}`, SIG), N(c - 1)))) return no(cases, `c − 1 for ${signs}`);
      }
      return ok(cases);
    }),
  'gf10d1.ruler': P('The marks are the numerals: for n = 0..30 the numeral S...S0 with n S\'s has the value n in ℕ (fol.termValue), so mark n of the rule is the numeral n̄ (31 cases).',
    () => {
      let cases = 0; const M = F.NAT(40);
      for (let n = 0; n <= 30; n += 1) { cases += 1; if (F.termValue(F.parseTerm(numeral(n)), M) !== n) return no(cases, `numeral ${n}`); }
      return ok(cases);
    }, { cases: 31, domain: 'the numerals 0 to 30' }),
  'gf10d1.stamp': P('A countable language has countably many closed terms, finitely many at each depth: the closed terms over 0, S, +, · of depth 0 to 3 written out one by one number 1, 4, 37, 2776, all distinct, as fol.countTerms says; and for 20 other signatures (1 to 2 constants, functions of arity 1 to 3) the written-out count at depth 0..2 matches it too.',
    () => {
      let cases = 0; const sig = { constants: ['0'], functions: { S: 1, '+': 2, '·': 2 } };
      for (let d = 0; d <= 3; d += 1) { cases += 1; const t = closedTerms(d); if (new Set(t).size !== t.length || BigInt(t.length) !== F.countTerms(sig, [], d)) return no(cases, `depth ${d}`); }
      const write = (consts, ar, d) => { let t = consts; for (let k = 1; k <= d; k += 1) { const next = [...consts]; for (const [f, a] of ar) { const tuples = a === 1 ? t.map((x) => [x]) : a === 2 ? t.flatMap((x) => t.map((y) => [x, y])) : t.flatMap((x) => t.flatMap((y) => t.map((z) => [x, y, z]))); for (const tu of tuples) next.push(`${f}(${tu.join(',')})`); } t = next; } return t.length; };
      for (let j = 0; j < 20; j += 1) {
        cases += 1; const consts = ['a', 'b'].slice(0, 1 + (j % 2)); const ar = [['f', 1 + (j % 3)], ...(j % 4 === 3 ? [['g', 1]] : [])]; const d = j % 3;
        const s2 = { constants: consts, functions: Object.fromEntries(ar) };
        if (BigInt(write(consts, ar, d)) !== F.countTerms(s2, [], d)) return no(cases, `signature ${j}`);
      }
      return ok(cases);
    }),
  'gf10d1.skolem': P('No map from a set onto its subsets: Cantor\'s theorem, which set theory proves, checked on small sets: for sets of 0 to 4 things, every one of the (2ⁿ)ⁿ maps counted by cardinal.cantorCheck (1, 2, 16, 512 and 65536) misses its diagonal set.',
    () => {
      let cases = 0;
      for (let n = 0; n <= 4; n += 1) { const r = K.cantorCheck(n); cases += r.maps; if (r.maps !== (2 ** n) ** n || r.missed !== r.maps) return no(cases, `n = ${n}`); }
      return ok(cases);
    }, { cases: 1 + 2 + 16 + 512 + 65536, domain: 'every map from a set of 0 to 4 things to its subsets' }),
  // ---------------------------------------------------------------- gf10d2 -------------------------------------------------
  'gf10d2.mill': P('Shortlex lists every string exactly once, kˡ of each length: for alphabets of 1 to 4 letters and lengths up to 5, cardinal.shortlex gives no repeats, its strings come in order of length, each length ℓ has exactly kˡ, and the total matches cardinal.countUpTo (20 cases).',
    () => {
      let cases = 0;
      for (let k = 1; k <= 4; k += 1) for (let L = 1; L <= 5; L += 1) {
        cases += 1; const A = 'abcd'.slice(0, k); const tot = Number(K.countUpTo(k, L)); const xs = K.shortlex(A, tot);
        if (new Set(xs).size !== tot) return no(cases, `repeats ${k} ${L}`);
        if (xs.some((s, i) => i && s.length < xs[i - 1].length)) return no(cases, `order ${k} ${L}`);
        if (range(L + 1).some((l) => xs.filter((s) => s.length === l).length !== k ** l)) return no(cases, `layers ${k} ${L}`);
      }
      return ok(cases);
    }),
  'gf10d2.hammer': P('The mill prints exactly the tautologies: every one of the formulas among the 55987 strings up to length 6 over P, Q, ¬, →, (, ) is printed by gf10-cinema.millRun exactly when its four-row truth table (fol.evaluate through gf10-cinema.truthRows, a different evaluator) is all true.',
    () => {
      let cases = 0; const run = C.millRun(6); const printed = new Set(run.tautologies.map((t) => t.s));
      const toFol = (s) => s.replace(/→/g, ' → ').replace(/¬/g, '¬');
      for (const s of K.shortlex(C.MILL_ALPHABET, run.total)) {
        if (!C.millIsFormula(s)) continue; cases += 1;
        if (C.truthRows(toFol(s), ['P', 'Q']).valid !== printed.has(s)) return no(cases, s);
      }
      return cases === run.formulas ? ok(cases) : no(cases, 'formula count');
    }, { cases: 28, domain: 'every formula among the strings up to length 6' }),
  'gf10d2.ledger': P('A table of 2ⁿ rows decides a formula of n letters: for 20 formulas over P, Q, R, gf10-cinema.truthRows lists 2ⁿ rows (each valuation once) and its verdict in every row agrees with a truth function written here, so the table says valid exactly when every row is true.',
    () => {
      let cases = 0;
      for (const [text, fn] of FORMS) {
        cases += 1; const letters = ['P', 'Q', 'R'].filter((p) => text.includes(p)); const t = C.truthRows(text, letters);
        if (t.rows.length !== 2 ** letters.length || new Set(t.rows.map((r) => JSON.stringify(r.val))).size !== t.rows.length) return no(cases, `${text}: rows`);
        if (t.rows.some((r) => r.value !== Boolean(fn({ P: false, Q: false, R: false, ...r.val })))) return no(cases, `${text}: a row`);
      }
      return ok(cases);
    }),
  'gf10d2.signpost': P('Where both a list and its complement can be drawn, the question is decided: for the formulas up to length 6, the mill\'s list of tautologies and a second list of non-tautologies (formulas with a false row) together hold every formula exactly once, so watching both lists answers every case; the claims for first-order validity, PA and ℕ are stated, proved later in the palace.',
    () => {
      let cases = 0; const run = C.millRun(6); const yes = new Set(run.tautologies.map((t) => t.s));
      for (const s of K.shortlex(C.MILL_ALPHABET, run.total)) {
        if (!C.millIsFormula(s)) continue; cases += 1;
        const inNo = !C.millIsTautology(s); if (yes.has(s) === inNo) return no(cases, s);
      }
      return ok(cases);
    }, { cases: 28, domain: 'every formula among the strings up to length 6' }),
});
