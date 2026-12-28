/**
 * Station gf18 (book gebf): the proofs of the casts of its three films (gf18, gf18d1, gf18d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/arith.js, gf18-cinema.js,
 * js/core/geb/godelnum-cinema.js) and checks them against what is written here, over a declared exhaustive domain or twenty or
 * more cases that could fail, with a negative check that taking a premise away breaks the conclusion. A finite run tests a
 * theorem; the theorems themselves are proved on paper (and step by step on screen).
 */
import { P } from '../../../dive-kit.js';
import * as A from '../../../../core/gebf/arith.js';
import * as G from '../../../../core/gebf/gf18-cinema.js';
import { isProofPair, proofNumber, numberOf, arith as miuArith } from '../../../../core/geb/godelnum-cinema.js';
import { successors } from '../../../../core/geb/miu.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const num = (n) => `${'S'.repeat(n)}0`;
/** Twenty formulas of our language, written here, and their parts. */
export const FORMULAS = Object.freeze(['0=0', 'S0=S0', 'a=a', 'a=S0', '(0+a)=a', '(S0·a)=a', '~0=S0', '(0=0⊃S0=S0)', '(a=0∨~a=0)', '(0=0∧0=0)', '∀a:a=a', '∃a:a=S0', '∀a:(a+0)=a', '~∃a:Sa=0', "a'=a'", '(a+a)=(a·SS0)', '((0=0⊃0=0)⊃0=0)', "∀a:∀a':(a+a')=(a'+a)", 'SSS0=(S0+SS0)', '~~0=0']);
/** Twenty strings written here that are not formulas (each could pass a careless test). */
export const NON = Object.freeze(['0=0=', '=0', 'S0', '0=', '(0=0)', '0=0⊃S0=S0', '~0', '∀a:a', '∀0:0=0', 'a=a)', '(a+)=0', 'SS=0', '((0=0⊃0=0)', '0==0', 'a', "'a=a", '(0+0+0)=0', '∃a:', '0=0∧0=0', '~(0)=0']);
/** Twenty strings that are terms, and twenty that are not. */
export const TERMS = Object.freeze(['0', 'a', "a'", "a''", 'S0', 'SS0', 'Sa', '(0+0)', '(a·S0)', '((0+a)·Sa)', 'S(a+0)', "(a'+a)", 'SSSa', '(S0+(a·a))', 'S(0·0)', "Sa'", '((a+a)+a)', '(0·(0·0))', 'SSSS0', '(SS0·SSS0)']);
export const NONTERMS = Object.freeze(['S', '=', '0=0', '(0+0', '0+0', 'S=', '(a)', '()', 'aS', "'", 'S(0)', '(0·)', '(+0)', '00', 'S0S', '(a+a+a)', '~0', 'a=', '(0+0))', '0S']);

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf18 ---------------------------------------------------
  'gf18.quipu': P('The cord codes and decodes without loss: every string of length 1 to 3 over 0, S, =, a (84) encodes to a number that decodes to itself; twenty numbers whose factorisation skips a prime are refused; twenty formulas with their first exponent corrupted to 17 (a code no symbol has) decode to no string at all. Negative: give a symbol the code 0 and S and S0 get the same number.',
    () => {
      let cases = 0;
      for (const s of G.strings(['0', 'S', '=', 'a'], 3)) { cases += 1; if (A.decode(A.code(s)) !== s) return no(cases, s); }
      const gapped = [];
      for (let a = 1; a <= 4; a += 1) for (let b = 1; b <= 4; b += 1) gapped.push(2n ** BigInt(a) * 5n ** BigInt(b));
      gapped.push(3n, 5n, 2n * 7n, 2n * 3n * 7n);
      for (const n of gapped) { cases += 1; if (A.codesSomething(n) || !G.rawExponents(n).slice(0, -1).includes(0)) return no(cases, `${n} decoded`); }
      for (const f of FORMULAS) { cases += 1; const x = A.code(f); const e0 = BigInt(A.exponents(x)[0]); const bad = (x / 2n ** e0) * 2n ** 17n; if (A.codesSomething(bad) || A.isFormulaCode(bad)) return no(cases, `corrupted ${f}`); }
      const zero = (s) => [...s].reduce((acc, c, i) => acc * BigInt(G.primes(s.length)[i]) ** BigInt({ 0: 0, S: 2 }[c]), 1n);
      if (zero('S') !== zero('S0')) return no(cases, 'a zero code did not merge two strings');
      return ok(cases);
    }),
  'gf18.table': P('The code table is a table: its 16 symbols have 16 different codes, each at least 1, and each one-symbol string decodes to its symbol.',
    () => {
      const syms = Object.keys(A.CODES); const codes = Object.values(A.CODES); let cases = 0;
      if (new Set(codes).size !== syms.length || codes.some((c) => !(c >= 1))) return no(0, 'codes');
      for (const s of syms) { cases += 1; if (A.decode(A.code(s)) !== s) return no(cases, s); }
      return ok(cases);
    }, { cases: 16, domain: 'every symbol of our table' }),
  'gf18.unique': P('Unique factorisation, tested: each n from 2 to 2000 has exactly one list of primes p₁ ≤ p₂ ≤ … with product n (found by search over all primes, not by trial division); Euclid\'s lemma holds in all 1990 cases p prime below 30, a, b below 30, p | ab. Negative: with 6 in place of a prime the lemma fails (6 | 2·3); in a + b√−5 no element has norm 2 or 3, so 6 = 2·3 = (1+√−5)(1−√−5) are two factorisations into irreducibles.',
    () => {
      let cases = 0;
      for (let n = 2; n <= 2000; n += 1) { cases += 1; if (G.factorisations(n).length !== 1) return no(cases, `${n}`); }
      const e = G.euclidLemma(30, 30); cases += e.cases; if (e.holds !== e.cases) return no(cases, 'Euclid');
      const six = G.euclidLemma(30, 30, 6); if (six.holds === six.cases) return no(cases, 'the lemma held for 6');
      const r = G.sqrtMinus5(); if (!r.same || !r.noNorm2or3) return no(cases, '√−5');
      const [g, u, v] = A.bezout(12, 35); if (g !== 1 || u * 12 + v * 35 !== 1) return no(cases, 'Bézout');
      return ok(cases);
    }),
  'gf18.mill': P('The stamps test what the definitions say: of 20 terms and 20 non-terms written here, and 20 formulas and 20 non-formulas, the course-of-values tests on the codes accept exactly the first of each pair; a and a′ pass "variable" and S0, 0, aS do not; for the 20 formulas paired in order, modus ponens holds for y = code((A⊃B)) and fails when B is swapped for the next formula.',
    () => {
      let cases = 0;
      for (const t of TERMS) { cases += 1; if (!A.isTermCode(A.code(t))) return no(cases, `term ${t}`); }
      for (const t of NONTERMS) { cases += 1; if (A.isTermCode(A.code(t))) return no(cases, `non-term ${t}`); }
      for (const f of FORMULAS) { cases += 1; if (!A.isFormulaCode(A.code(f))) return no(cases, `formula ${f}`); }
      for (const f of NON) { cases += 1; if (A.isFormulaCode(A.code(f))) return no(cases, `non-formula ${f}`); }
      for (const [s, want] of [['a', true], ["a'", true], ["a''", true], ['S0', false], ['0', false], ['aS', false]]) { cases += 1; if (G.isVariableCode(A.code(s)) !== want) return no(cases, `variable ${s}`); }
      FORMULAS.forEach((f, i) => { const g = FORMULAS[(i + 1) % 20]; const h = FORMULAS[(i + 2) % 20]; const y = A.code(`(${f}⊃${g})`); cases += 1; if (!A.mpHolds(A.code(f), y, A.code(g)) || A.mpHolds(A.code(f), y, A.code(h))) cases = -cases; });
      return cases > 0 ? ok(cases) : no(-cases, 'modus ponens');
    }),
  'gf18.sub': P('Substitution: for n = 0..19, sub(⌜a=a⌝, n) is the code of Sⁿ0=Sⁿ0, its length is 3 + 2n as subLength says, and sub(⌜∀a:a=a⌝, n) is refused (a is bound there).',
    () => {
      let cases = 0; const x = A.code('a=a');
      for (let n = 0; n < 20; n += 1) { cases += 1; const y = A.sub(x, BigInt(n)); if (y !== A.code(`${num(n)}=${num(n)}`) || A.subLength(x, BigInt(n)) !== BigInt(3 + 2 * n)) return no(cases, `n = ${n}`); }
      try { A.sub(A.code('∀a:a=a'), 1n); return no(cases, 'a bound a was replaced'); } catch { /* refused, as it must be */ }
      return ok(cases);
    }),
  'gf18.lock': P('The lock opens exactly on proofs: in the toy system (axiom 0=0, rule S: from t=u infer St=Su, modus ponens) the chain 0=0, S0=S0, …, Sⁿ0=Sⁿ0 is a proof of its last line for n = 1..10, and with its second line left out it is not (19 cases); a proof whose last line is not y fails; and 20 MIU derivations found by search are proof-pairs, each refused when its last line is swapped for another MIU number.',
    () => {
      let cases = 0;
      for (let n = 1; n <= 10; n += 1) {
        const lines = Array.from({ length: n + 1 }, (_, k) => A.code(`${num(k)}=${num(k)}`)); const y = lines.at(-1);
        cases += 1; if (!A.prf(lines, y).ok) return no(cases, `chain ${n}`);
        if (n >= 2) cases += 1; if (n >= 2 && A.prf([lines[0], ...lines.slice(2)], y).ok) return no(cases, `chain ${n} without line 2`);
      }
      if (A.prf([A.code('0=0'), A.code('S0=S0')], A.code('0=0')).ok) return no(cases, 'last line');
      const found = []; const grow = (s, path) => { if (found.length >= 20) return; if (path.length > 1) found.push(path); if (path.length < 5) for (const x of successors(s)) grow(x.result, [...path, x.result]); };
      grow('MI', ['MI']);
      for (const path of found) { cases += 1; const m = proofNumber(path); const n = numberOf(path.at(-1)); if (!isProofPair(m, n).ok || isProofPair(m, n * 10n + 1n).ok) return no(cases, path.join(' ')); }
      return ok(cases);
    }),
  'gf18.ring': P('The search for a partner of MU (30) finds none at any cut-off depth 1..8 and tries more numbers at each depth; for 20 MIU theorems it finds a proof-pair that the bounded test accepts, and MU is no MIU-number by the invariant (no I at all).',
    () => {
      let cases = 0; let prev = 0;
      for (const r of G.keyRing(30n, [1, 2, 3, 4, 5, 6, 7, 8])) { cases += 1; if (r.found !== null || r.tried < prev) return no(cases, `depth ${r.depth}`); prev = r.tried; }
      const thm = []; const grow = (s, d) => { if (thm.length < 20 && !thm.includes(s)) thm.push(s); if (d < 4) for (const x of successors(s)) grow(x.result, d + 1); };
      grow('MI', 0);
      for (const s of thm) { cases += 1; const r = G.keyRing(numberOf(s), [6])[0]; if (!r.found || !isProofPair(r.found, numberOf(s)).ok) return no(cases, s); }
      if (miuArith(30n).some((x) => x.result === 31n)) return no(cases, 'MU led to MI');
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf18d1 -------------------------------------------------
  'gf18d1.wheels': P('Remainder wheels store any short list: every one of the 84 lists of length 1 to 3 with entries 0 to 3 gets c and d whose wheels read it back remainder by remainder; the factorial moduli 1 + (i+1)·k! are pairwise coprime for every k ≤ 7 (56 pairs). Negative: with d = 3 the moduli 4, 7, 10 share a factor and (2, 0, 3) has no c; wheels of 3, 6, 7 teeth show only 42 of their 126 readings.',
    () => {
      const all = A.betaAll(3, 3); if (all.witnessed !== all.sequences || all.sequences !== 84) return no(all.witnessed, 'a list without a witness');
      const f = A.factorialModuliCoprime(7); if (f.bad !== 0 || f.pairs !== 56) return no(84, 'factorial moduli');
      if (A.crt([2, 0, 3], [4, 7, 10]) !== null || A.coprime([4, 7, 10])) return no(84, 'd = 3 stored the list');
      const r = G.readings([3, 6, 7]); if (r.appear !== 42 || r.never !== 84) return no(84, 'the 6-wheel');
      return ok(84 + 56);
    }, { cases: 140, domain: 'all 84 lists of length 1 to 3 with entries 0..3, and all 56 pairs of factorial moduli for k ≤ 7' }),
  'gf18d1.power': P('A power as a list in two numbers: for x = 2..5 and n = 1..5 (20 cases) the smallest witness c, d stores 1, x, …, xⁿ and β reads every entry back.',
    () => {
      let cases = 0;
      for (let x = 2; x <= 5; x += 1) for (let n = 1; n <= 5; n += 1) { cases += 1; const w = G.powerWitness(x, n, A.betaWitness); if (w.back.some((v, i) => v !== x ** i)) return no(cases, `${x}^${n}`); }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf18d2 -------------------------------------------------
  'gf18d2.maps': P('Two codes, one syntax: for all 84 strings of length 1 to 3 over 0, S, =, a the codon number and the prime-power number translate into each other through the string, both ways; a codon number with one codon changed to 399 (no symbol) translates to nothing; and the MIU rules done as arithmetic give exactly the numbers of the strings the string rules give, on 20 strings (40 rule uses).',
    () => {
      let cases = 0;
      for (const s of G.strings(['0', 'S', '=', 'a'], 3)) { cases += 1; const c = G.codonOf(s); if (G.codonToPrime(c) !== A.code(s) || G.primeToCodon(A.code(s)) !== c) return no(cases, s); }
      try { G.fromCodon(BigInt(`399${G.codonOf('0=0')}`)); return no(cases, 'a wrong codon translated'); } catch { /* refused */ }
      const m = A.miuAgree(20); cases += m.strings; if (m.agree !== m.strings) return no(cases, 'MIU');
      return ok(cases);
    }),
});
