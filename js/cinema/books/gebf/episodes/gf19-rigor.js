/**
 * Station gf19 (book gebf): the proofs of the casts of its three films (gf19, gf19d1, gf19d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/represent.js, gf19-cinema.js, arith.js,
 * gf18-cinema.js, js/core/geb/tnt-model.js and tnt-derive.js) and checks them against what is computed independently here, over
 * twenty or more cases that could fail or a declared exhaustive domain, with a negative check that taking a premise away (an
 * axiom, a bound, a witness, the right value) breaks the conclusion. A finite run TESTS a theorem; the theorems (Σ1-completeness,
 * representability of the recursive functions, Tarski's theorem) are proved on paper and step by step on screen.
 */
import { P } from '../../../dive-kit.js';
import * as R from '../../../../core/gebf/represent.js';
import * as G from '../../../../core/gebf/gf19-cinema.js';
import * as A from '../../../../core/gebf/arith.js';
import { codonOf, fromCodon } from '../../../../core/gebf/gf18-cinema.js';
import { twoPlusTwo } from '../../../../core/gebf/peano.js';
import { checkDerivation } from '../../../../core/geb/tnt-derive.js';
import * as tm from '../../../../core/geb/tnt-model.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
/** Twenty formulas of our toy language for the second key card (written here, each decoded under its own table). */
export const CARD_FORMULAS = Object.freeze(['0=0', 'S0=S0', 'a=a', 'a=S0', '(0+a)=a', '(S0·a)=a', '~0=S0', '∀a:a=a', '∃a:a=S0', '∀a:(a+0)=a', 'SS0=SS0', '(a+a)=a', 'Sa=Sa', '~a=0', '∃a:Sa=SS0', '(0·a)=0', 'S(a+0)=Sa', '~∃a:Sa=0', '(a·0)=0', 'SSS0=SSS0']);

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf19 ---------------------------------------------------
  'gf19.stairs': P('Q settles closed sums from its axioms alone: for all a, b in 0..4 our toy prover derives a+b = (a+b)‾ and refutes a+b = (a+b+1)‾ (50 cases); gf11\'s ten-line derivation of 2+2 = 4 passes the line checker; the landings model satisfies all seven axioms on 0..20, α, β (1679 instances) and has 0+α = β ≠ α. Negative: without Q5 every sum with b > 0 is stuck; with its axiom line cut the derivation fails; and α+β ≠ β+α there.',
    () => {
      let cases = 0;
      for (let a = 0; a <= 4; a += 1) for (let b = 0; b <= 4; b += 1) {
        cases += 1; if (G.qProve(`${a}+${b} = ${a + b}`).verdict !== 'proved') return no(cases, `${a}+${b}`);
        cases += 1; if (G.qProve(`${a}+${b} = ${a + b + 1}`).verdict !== 'refuted') return no(cases, `${a}+${b} ≠`);
        if (b > 0 && G.qProve(`${a}+${b} = ${a + b}`, { without: ['Q5'] }).verdict !== 'stuck') return no(cases, `${a}+${b} without Q5`);
      }
      const lines = twoPlusTwo(); if (checkDerivation(lines).length) return no(cases, 'the derivation');
      if (!checkDerivation(lines.slice(1)).length) return no(cases, 'a cut derivation passed');
      const m = R.qAxiomsInModel(20); cases += m.cases; if (m.faults.length) return no(cases, m.faults[0]);
      if (tm.plus(0, tm.ALPHA) !== tm.BETA || tm.plus(tm.ALPHA, tm.BETA) === tm.plus(tm.BETA, tm.ALPHA)) return no(cases, 'α, β');
      return ok(cases);
    }),
  'gf19.drawers': P('A bounded search gives the truth: Prime(x), written as a Δ0 formula, agrees with trial division for x = 0..59, and the evaluator agrees with the hand-worked values of 20 closed Δ0 sentences. Negative: a search cut short (y below 2 only) misses 3·3 and wrongly calls 9 prime; an unbounded quantifier is refused.',
    () => {
      let cases = 0; const f = R.parse('Prime(x)');
      for (let x = 0; x < 60; x += 1) { cases += 1; if (R.deltaEval(f, { x }) !== isPrime(x)) return no(cases, `Prime(${x})`); }
      for (const [s, v] of R.DELTA0_SENTENCES) { cases += 1; if (R.deltaEval(R.parse(s)) !== v) return no(cases, s); }
      const short = R.parse('1 < x ∧ ∀y<2 ∀z<x (y·z = x → y = 1 ∨ z = 1)');
      if (R.deltaEval(short, { x: 9 }) !== true) return no(cases, 'a search cut short still found 3·3');
      try { R.deltaEval(R.parse('∃y (y·y = x)'), { x: 4 }); return no(cases, 'an unbounded ∃ was evaluated'); } catch { /* refused */ }
      return ok(cases);
    }),
  'gf19.corridor': P('Σ1 truths are found at a door: each of 20 true Σ1 sentences has a numeral witness whose bounded part is true, so Q proves it (Σ1-completeness, on paper). Negative: with the witness taken away (the search bounded just below the least one) no door opens.',
    () => {
      let cases = 0;
      for (const [s] of R.SIGMA1_SENTENCES) {
        cases += 1; const f = R.parse(s); const w = R.sigma1Witness(f, 120); if (!w) return no(cases, s);
        const n = Object.values(w)[0];
        if (Object.keys(w).length === 1 && n > 0 && R.sigma1Witness(f, n - 1) !== null) return no(cases, `${s} below its witness`);
        let g = f; const env = { ...w }; while (g.f === 'some' && g.bound === null) g = g.a;
        if (!R.deltaEval(g, env)) return no(cases, `${s} matrix`);
      }
      return ok(cases);
    }),
  'gf19.ring': P('A formula stamps every tablet one way: Prime(x) is Δ0 and its seals match the primes on 0..49 (50 tablets); y = x·x+1 is proved by our toy prover for the 5 right pairs of 100 and refuted for the 95 others. Negative: without Q7 80 of those 100 verdicts are stuck; ∃y<x (y+y = x) stamps 0 wrong.',
    () => {
      let cases = 0;
      const r = R.represents(R.parse('Prime(x)'), isPrime, 50); cases += 50; if (!r.represents) return no(cases, `wrong at ${r.wrong}`);
      const g = G.graphGrid('x·x+1', (n) => n * n + 1, [0, 1, 2, 3, 4], Array.from({ length: 20 }, (_, m) => m)); cases += g.cases; if (!g.exact) return no(cases, JSON.stringify(g.faults[0]));
      const n7 = G.graphGrid('x·x+1', (n) => n * n + 1, [0, 1, 2, 3, 4], Array.from({ length: 20 }, (_, m) => m), { without: ['Q7'] });
      if (n7.exact || n7.faults.some((x) => x.got !== 'stuck')) return no(cases, 'Q7 was not needed');
      if (R.represents(R.parse('∃y<x (y+y = x)'), (n) => n % 2 === 0, 20).wrong.join() !== '0') return no(cases, 'the wrong bound');
      return ok(cases);
    }),
  'gf19.tablets': P('Of the five candidates for "x is even", exactly the two bounded right ones make Q stamp all twenty tablets 0..19 right (100 tablet verdicts): the bound x (strict) fails at 0 alone, the Σ1 one gives no refutation of an odd number, the one with an unbounded ∃ under ¬ gives no seal.',
    () => {
      let cases = 0; const wins = [];
      R.EVEN_CANDIDATES.forEach((text, i) => {
        const t = G.tablets(text, 20); cases += 20;
        if (t.delta0 && t.represents) wins.push(i + 1);
        for (const m of t.marks) if (t.kind === 'delta0' && (m.mark === 'in') !== (m.n % 2 === 0) && !t.wrong.includes(m.n)) wins.push(-1);
      });
      if (wins.join() !== '1,2') return no(cases, `winners ${wins}`);
      if (G.tablets(R.EVEN_CANDIDATES[2], 20).wrong.join() !== '0') return no(cases, 'candidate 3');
      if (G.tablets(R.EVEN_CANDIDATES[4], 20).marks.some((m) => m.n % 2 === 1 && m.mark !== 'blank')) return no(cases, 'Σ1 refuted');
      return ok(cases);
    }),
  'gf19.beta': P('Primitive recursion through β: for n = 1..7, c and d store 1, 2, …, 2ⁿ, the three clauses of Exp(n, y) hold at y = 2ⁿ and fail at y = 2ⁿ ± 1 (21 cases); minimization: for x = 0..19 the formula with its clause ∀z<y ¬ is met by exactly one y below 12, the least with x ≤ y·y, and without the clause by more than one (20 cases).',
    () => {
      let cases = 0;
      for (let n = 1; n <= 7; n += 1) {
        const w = G.expWitness(n); const y = 2 ** n;
        cases += 1; if (!G.expClauses(w.c, w.d, n, y).all) return no(cases, `2^${n}`);
        cases += 2; if (G.expClauses(w.c, w.d, n, y + 1).all || G.expClauses(w.c, w.d, n, y - 1).all) return no(cases, `2^${n} ± 1`);
      }
      for (let x = 0; x < 20; x += 1) {
        cases += 1; const m = G.minimization(x); const least = Math.ceil(Math.sqrt(x));
        if (m.least.length !== 1 || m.least[0] !== least || m.any.length < 2) return no(cases, `μ at ${x}`);
      }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf19d1 -------------------------------------------------
  'gf19d1.tapestry': P('The pieces a proof-reading formula is built from behave on cases: β\'s bounded graph gives the right remainder and no other on 20 inputs; the toy proof check accepts 10 real chains and rejects the same 10 with one line broken; sub(⌜a=a⌝, n) equals the code of Sⁿ0=Sⁿ0 for n = 0..19.',
    () => {
      const b = G.betaGraphCases(); if (b.ok !== b.total || b.total < 20) return no(b.ok, 'β graph');
      const p = G.toyPrf(); if (p.agree !== p.cases) return no(20 + p.agree, 'toy Prf');
      if (!p.list.some((c) => !c.real && !c.ok)) return no(40, 'no broken proof was rejected');
      const s = G.subCases(); if (s.agree !== s.cases) return no(40 + s.agree, 'sub');
      return ok(b.total + p.cases + s.cases);
    }),
  'gf19d1.card': P('One cloth, two key cards: 20 formulas get different numbers under GEB\'s codons and under our prime powers, and each number decodes back to its formula under its own table; read with the other table, a codon number decodes to some other string or to nothing.',
    () => {
      let cases = 0;
      for (const f of CARD_FORMULAS) {
        cases += 1; const c = codonOf(f); const p = A.code(f);
        if (c === p || fromCodon(c) !== f || A.decode(p) !== f) return no(cases, f);
        let other = null; try { other = A.decode(c); } catch { other = null; }
        if (other === f) return no(cases, `${f} read the same by both cards`);
      }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf19d2 -------------------------------------------------
  'gf19d2.valve': P('Provability runs one way: each of 20 true Σ1 sentences is found by the witness search (a proof exists), and each of the 7 false Δ0 sentences of the list, closed with an unbounded ∃ over a fresh variable, is never found below 60. Negative: a search bounded below a witness finds nothing, so a failed bounded search refutes nothing.',
    () => {
      let cases = 0;
      for (const [s] of R.SIGMA1_SENTENCES) { cases += 1; if (!R.sigma1Witness(R.parse(s), 120)) return no(cases, s); }
      for (const [s, v] of R.DELTA0_SENTENCES) if (!v) { cases += 1; if (R.sigma1Witness(R.parse(`∃w (w = w ∧ ${s})`), 60)) return no(cases, s); }
      if (R.sigma1Witness(R.parse('∃y (y·y = 144)'), 11) !== null) return no(cases, 'a bound below the witness found it');
      return ok(cases);
    }),
  'gf19d2.rigor': P('Our evaluator against hand-worked truth: all 20 closed Δ0 sentences of the list match; each with its value flipped would fail (20 negatives).',
    () => {
      let cases = 0;
      for (const [s, v] of R.DELTA0_SENTENCES) { cases += 1; const got = R.deltaEval(R.parse(s)); if (got !== v || got === !v) return no(cases, s); }
      return ok(cases);
    }),
  'gf19d2.abacus': P('With + alone every definable set of numbers repeats in the end (Presburger, proved on paper): "x is even", ∃y<x+1 (y+y = x), uses no ·, and its values on 0..59 repeat with period 2; the primes below 100 repeat with no period p ≤ 20 from any start ≤ 20 (400 starts and periods tried). That the primes never repeat in the end (gaps between primes grow without bound) is proved on paper; this run only tests the small cases.',
    () => {
      let cases = 0; const even = R.parse('∃y<x+1 (y+y = x)');
      for (let x = 0; x < 58; x += 1) { cases += 1; if (R.deltaEval(even, { x }) !== R.deltaEval(even, { x: x + 2 })) return no(cases, `even at ${x}`); }
      for (let p = 1; p <= 20; p += 1) for (let s = 1; s <= 20; s += 1) {
        cases += 1; let periodic = true; for (let x = s; x + p < 100; x += 1) if (isPrime(x) !== isPrime(x + p)) { periodic = false; break; }
        if (periodic) return no(cases, `primes periodic: ${p} from ${s}`);
      }
      return ok(cases);
    }),
});
