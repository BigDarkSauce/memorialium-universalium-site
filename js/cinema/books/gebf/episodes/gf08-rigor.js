/**
 * Station gf08 (book gebf): the proofs of the casts of its two films (gf08, gf08d1), docs/rebuild/cinema/02-MATTER.md "the
 * rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/fol.js, gf08-cinema.js) and checks them
 * against an independent count or construction written here, over a declared exhaustive domain or twenty or more cases
 * that could each fail.
 */
import { P } from '../../../dive-kit.js';
import * as F from '../../../../core/gebf/fol.js';
import * as C from '../../../../core/gebf/gf08-cinema.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const bitR = (mask, n) => (x, y) => ((mask >> (x * n + y)) & 1) === 1;
const LT3 = F.structure({ domain: [0, 1, 2], constants: { 0: 0 }, functions: { S: (a) => Math.min(2, a + 1) }, predicates: { '<': (a, b) => a < b, '>': (a, b) => a > b } });

/** Terms over 0, S, +, · and variables a, b of depth ≤ d, generated one by one (independent of countTerms). */
function termsUpTo(d) {
  let all = ['0', 'a', 'b'];
  for (let k = 1; k <= d; k += 1) { const prev = all; all = ['0', 'a', 'b', ...prev.map((t) => `S${t}`), ...prev.flatMap((t) => prev.flatMap((u) => [`(${t}+${u})`, `(${t}·${u})`]))]; }
  return new Set(all);
}
const FORMULAS = ['∀a:∃b:(a+b)=SS0', '∃y (y > x)', '∀x (x = y) ∧ x = 0', '∀x ∃y (x < y)', '∃y ∀x R(x, y)', '¬∃b a = (b · b)', '∃b ¬a = (b · b)', '(∀x P(x)) → (∃y Q(y))',
  '∀x P(x) → P(c)', 'P(c) → ∀x P(x)', '∃c b = (a + Sc)', '~∃a:a=Sa', '∀a:~Sa=0', '<∃b:b=SS0∧∀c:c=c>', '∀x ∀y (R(x, y) → R(y, x))', '∃x ∃y ∃z (¬x = y ∧ (¬x = z ∧ ¬y = z))',
  '(P(x) ∨ ¬P(x))', '∀z (z = y) ∧ x = 0', '∃d ∃e b = (SSd · SSe)', '(∃x P(x) ↔ ¬∀x ¬P(x))', '∀a:∃b:<a=b⊃~a=Sb>'];

/** Substitution pairs (φ, x, t) for the semantic check; several capture. */
const SUBS = [['∃y (y > x)', 'x', 'y'], ['∃y (y > x)', 'x', 'z'], ['∀y (x < y ∨ x = y)', 'x', 'y'], ['∀z (z = x)', 'x', 'z'], ['(x = y ∧ ∃x x > y)', 'x', 'y'], ['∃y (y = Sx)', 'x', 'Sy'],
  ['∀y ∃z (y < z ∧ x > z)', 'x', 'z'], ['∀y ∃z (y < z ∧ x > z)', 'x', 'y'], ['(∃y y > x ∧ ∀x x = x)', 'x', 'y'], ['∃y (x < y ∧ y < z)', 'z', 'y'], ['∃y (x < y ∧ y < z)', 'x', 'Sy'],
  ['¬∃y (y = x)', 'x', 'y'], ['∀x (x = y)', 'y', 'x'], ['∃x ∀y (x = y ∨ y > z)', 'z', 'x'], ['∃x ∀y (x = y ∨ y > z)', 'z', 'y'], ['(x > 0 → ∃y y < x)', 'x', 'y'], ['∃w (w > x)', 'x', 'w'],
  ['∀y (y > x → ∃x x > y)', 'x', 'y'], ['∃z ∃y (z < y ∧ y < x)', 'x', 'Sz'], ['∀y ¬(x = y)', 'x', 'S0'], ['∃y (y > x)', 'x', 'x']];

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf08 ---------------------------------------------------
  'gf08.alphabet': P('Formulas are strings a parser reads one way, and terms outrun the case: for 21 formulas (textbook and TNT notation) printing the parse and parsing it again gives the same tree, and the symbol count equals the characters that are not spaces counted here; and countTerms gives exactly the number of terms over 0, S, +, · and a, b built one by one for depths 0, 1 and 2 (3, 24, 1179).',
    () => {
      let cases = 0;
      for (const s of FORMULAS) {
        cases += 1; const p = F.parse(s);
        if (JSON.stringify(F.parse(F.show(p))) !== JSON.stringify(p)) return no(cases, `${s}: printing changes the tree`);
        if (F.symbols(s) !== [...s].filter((c) => c !== ' ').length) return no(cases, `${s}: symbols`);
      }
      for (const d of [0, 1, 2]) { cases += 1; if (Number(F.countTerms({ constants: ['0'], functions: { S: 1, '+': 2, '·': 2 } }, ['a', 'b'], d)) !== termsUpTo(d).size) return no(cases, `depth ${d}`); }
      return ok(cases);
    }),
  'gf08.capture': P('Capture-avoiding substitution means what it should: for 21 substitutions φ[t/x], several of which capture, the substituted formula holds under an assignment s exactly when φ holds under s with x set to t\'s value, for every assignment of the free variables over {0, 1, 2} (the substitution lemma, checked); and naive substitution is wrong exactly where t is not free for x.',
    () => {
      let cases = 0; let caught = 0;
      for (const [phi, x, t] of SUBS) {
        cases += 1; const safe = F.substitute(phi, x, t); const naive = F.naiveSubstitute(phi, x, t);
        const vars = [...new Set([...F.freeVars(phi), ...F.termVars(t), 'x'])].sort();
        let naiveWrong = false;
        for (const s of F.assignments(vars, LT3.domain)) {
          const want = F.evaluate(phi, LT3, { ...s, [x]: F.termValue(t, LT3, s) });
          if (F.evaluate(safe, LT3, s) !== want) return no(cases, `${phi} [${t}/${x}] changes its meaning`);
          if (F.evaluate(naive, LT3, s) !== want) naiveWrong = true;
        }
        if (naiveWrong && F.isFreeFor(t, x, phi)) return no(cases, `${phi}: naive went wrong though ${t} is free for ${x}`);
        if (naiveWrong) caught += 1;
      }
      if (caught < 5) return no(cases, `only ${caught} captures caught`);
      return ok(cases);
    }),
  'gf08.village': P('The lantern\'s counts are right, exhaustively: on all 16 relations on two houses and all 512 on three, ∃x ∀y R and ∀y ∃x R (and ∀x ∃y R, ∃y ∀x R) are decided here by loops over the bits and agree with fol.evaluate on every relation; the totals are 7 and 9 of 16, 343 and 169 of 512, and 174 relations meet the hold\'s goal.',
    () => {
      let cases = 0; const tally = { a2: 0, b2: 0, a3: 0, b3: 0, g: 0 };
      for (const n of [2, 3]) for (let m = 0; m < 2 ** (n * n); m += 1) {
        cases += 1; const R = bitR(m, n); const D = range(n); const M = C.relationOf(m, n);
        const someAll = D.some((x) => D.every((y) => R(x, y))); const allSome = D.every((y) => D.some((x) => R(x, y)));
        const fwd = D.every((x) => D.some((y) => R(x, y))); const master = D.some((y) => D.every((x) => R(x, y)));
        if (F.evaluate('∃x ∀y R(x, y)', M) !== someAll || F.evaluate('∀y ∃x R(x, y)', M) !== allSome || F.evaluate(C.SOME_ALL, M) !== fwd || F.evaluate(C.ALL_SOME, M) !== master) return no(cases, `relation ${m} on ${n}`);
        if (n === 2) { tally.a2 += someAll; tally.b2 += allSome; } else { tally.a3 += fwd; tally.b3 += master; tally.g += fwd && !master; }
      }
      const gc = C.goalCount();
      if (tally.a2 !== 7 || tally.b2 !== 9 || tally.a3 !== gc.forall || tally.b3 !== gc.exists || tally.g !== gc.goal || gc.goal !== 174) return no(cases, `totals ${JSON.stringify(tally)}`);
      return ok(cases);
    }, { cases: 528, domain: 'every binary relation on two houses (16) and on three houses (512)' }),
  'gf08.corridor': P('One order implies the other, never the reverse in general, exhaustively: on every relation on one, two and three elements (2 + 16 + 512), whenever ∃y ∀x R(x, y) holds so does ∀x ∃y R(x, y), each decided here by loops; and some relation has the second without the first.',
    () => {
      let cases = 0; let converseFails = 0;
      for (const n of [1, 2, 3]) for (let m = 0; m < 2 ** (n * n); m += 1) {
        cases += 1; const R = bitR(m, n); const D = range(n);
        const master = D.some((y) => D.every((x) => R(x, y))); const each = D.every((x) => D.some((y) => R(x, y)));
        if (master && !each) return no(cases, `relation ${m} on ${n}`);
        if (F.evaluate('(∃y ∀x R(x, y) → ∀x ∃y R(x, y))', C.relationOf(m, n)) !== true) return no(cases, `fol disagrees on ${m}`);
        if (each && !master) converseFails += 1;
      }
      return converseFails > 0 ? ok(cases) : no(cases, 'the converse never fails');
    }, { cases: 530, domain: 'every binary relation on one, two or three elements' }),
  'gf08.key': P('The keys are the witnesses, and no master key exists, on 20 prefixes of ℕ: for k = 2..21, on the numbers 0..k with x < y, each lock x < k gets the key x + 1 (the least y found by fol.evaluate, checked by hand), ∀x ∃y (x < y) fails only because the largest house k has no key, and every candidate master key b jams at lock b.',
    () => {
      let cases = 0;
      for (let k = 2; k <= 21; k += 1) {
        cases += 1; const N = F.NAT(k); const D = range(k + 1);
        for (let x = 0; x < k; x += 1) { const keys = C.satisfiedBy('x < y', N, D, 'y', { x }); if (keys[0] !== x + 1) return no(cases, `lock ${x} on 0..${k}`); }
        if (C.satisfiedBy('x < y', N, D, 'y', { x: k }).length !== 0 || F.evaluate('∀x ∃y (x < y)', N)) return no(cases, `the top house on 0..${k}`);
        for (const b of D) if (D.find((x) => !F.evaluate('x < y', N, { x, y: b })) !== b) return no(cases, `master key ${b}`);
      }
      return ok(cases);
    }),
  'gf08.window': P('Validity and its counter-structures: ∀x P(x) → P(c) is true in every structure for P and c on one to four elements (2·1 + 4·2 + 8·3 + 16·4 = 98 structures, counted here), while P(c) → ∀x P(x) fails in exactly the structures with c in P and some element outside P, found by hand and compared with fol.evaluate on each.',
    () => {
      let cases = 0; const sig = { constants: ['c'], functions: {}, predicates: { P: 1 } };
      for (let n = 1; n <= 4; n += 1) for (const M of F.structures(sig, n)) {
        cases += 1; const Pset = range(n).filter((d) => M.predicates.P(d)); const c = M.constants.c;
        if (!F.evaluate(F.parse('∀x P(x) → P(c)', sig), M)) return no(cases, 'instance fails');
        const fails = Pset.includes(c) && Pset.length < n;
        if (F.evaluate(F.parse('P(c) → ∀x P(x)', sig), M) === fails) return no(cases, `generalisation on ${n}`);
      }
      return ok(cases);
    }, { cases: 98, domain: 'every structure for a unary P and a constant c on one to four elements' }),
  // ---------------------------------------------------------------- gf08d1 -------------------------------------------------
  'gf08d1.stick': P('The spelled claims mean what they say: the prime clause holds for b = 0..30 exactly at the numbers with exactly two divisors (trial division here), ∃c b = (a + Sc) holds exactly when b > a for all a, b in 0..6 (d, e and c range over 0..30, which is enough), and "b ≠ 0 and every divisor above 1 is even" holds for b = 0..64 exactly at 1, 2, 4, 8, 16, 32, 64 (powers found by doubling here; quantifiers over 0..64, enough for divisors of b ≤ 64), with b = 0 dark.',
    () => {
      let cases = 0; const N = F.NAT(30); const prime = '(¬b = 0 ∧ (¬b = S0 ∧ ¬∃d ∃e b = (SSd · SSe)))';
      for (let b = 0; b <= 30; b += 1) { cases += 1; const want = range(b + 1).filter((d) => d > 0 && b % d === 0).length === 2; if (F.evaluate(prime, N, { b }) !== want) return no(cases, `b = ${b}`); }
      for (let a = 0; a <= 6; a += 1) for (let b = 0; b <= 6; b += 1) { cases += 1; if (F.evaluate('∃c b = (a + Sc)', N, { a, b }) !== (b > a)) return no(cases, `${b} > ${a}`); }
      const pow = new Set(); for (let p = 1; p <= 64; p *= 2) pow.add(p); const N64 = F.NAT(64);
      const POW2 = '(¬b = 0 ∧ ∀d ((∃e b = (d · e) ∧ ¬d = S0) → ∃f d = (SS0 · f)))';
      for (let b = 0; b <= 64; b += 1) { cases += 1; if (F.evaluate(POW2, N64, { b }) !== pow.has(b)) return no(cases, `power of 2 at ${b}`); }
      return ok(cases);
    }),
  'gf08d1.wall': P('Where the bracket goes decides the claim: for a = 0..20, ¬∃b a = (b · b) holds exactly at the non-squares (checked by integer square roots here), while ∃b ¬a = (b · b) holds at every a, squares included.',
    () => {
      let cases = 0; const N = F.NAT(20);
      for (let a = 0; a <= 20; a += 1) {
        cases += 1; const square = Math.round(Math.sqrt(a)) ** 2 === a;
        if (F.evaluate('¬∃b a = (b · b)', N, { a }) === square) return no(cases, `a = ${a}`);
        if (!F.evaluate('∃b ¬a = (b · b)', N, { a })) return no(cases, `misplaced at ${a}`);
      }
      return ok(cases);
    }),
  'gf08d1.net': P('"At least n" is one knot: for n = 1..4 and schools of m = 1..5 fish, the sentence atLeast(n) is true in a set of m elements exactly when m ≥ n (20 cases), and its count of disequalities, read off the parse, is n(n − 1)/2 for n = 1..10.',
    () => {
      let cases = 0;
      for (let n = 1; n <= 4; n += 1) for (let m = 1; m <= 5; m += 1) { cases += 1; if (C.holdsOn(C.atLeast(n), m) !== (m >= n)) return no(cases, `λ${n} on ${m}`); }
      for (let n = 1; n <= 10; n += 1) { cases += 1; if (C.disequalities(n) !== (n * (n - 1)) / 2) return no(cases, `disequalities of λ${n}`); }
      return ok(cases);
    }),
  'gf08d1.fish': P('Every finite bundle of knots catches a finite school: for every non-empty set of the knots λ₂..λ₆ (31 bundles), the school of as many fish as the largest knot asks for satisfies the whole bundle, and one fish fewer slips through some knot.',
    () => {
      let cases = 0;
      for (let mask = 1; mask < 32; mask += 1) {
        cases += 1; const knots = [2, 3, 4, 5, 6].filter((_, k) => (mask >> k) & 1); const big = Math.max(...knots);
        if (!knots.every((n) => C.holdsOn(C.atLeast(n), big))) return no(cases, `school of ${big}`);
        if (knots.every((n) => C.holdsOn(C.atLeast(n), big - 1))) return no(cases, `school of ${big - 1}`);
      }
      return ok(cases);
    }, { cases: 31, domain: 'every non-empty bundle of the knots "at least 2" to "at least 6"' }),
});
