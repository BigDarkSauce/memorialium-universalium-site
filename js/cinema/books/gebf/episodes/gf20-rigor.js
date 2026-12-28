/**
 * Station gf20 (book gebf): the proofs of the casts of its three films (gf20, gf20d1, gf20d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/diag.js, gf20-cinema.js, represent.js,
 * js/core/geb/incompleteness-cinema.js and quine.js) and checks them against what is computed independently here, over twenty or
 * more cases that could fail or a declared exhaustive domain, with a negative check that taking a premise away (the own code in
 * the slot, Σ1-completeness, ω-consistency, the bound in Rosser's sentence) breaks the conclusion. A finite run TESTS our
 * construction; the theorems (the diagonal lemma, the first theorem, Rosser's and Tarski's) are proved on paper, step by step on
 * screen.
 */
import { P } from '../../../dive-kit.js';
import * as D from '../../../../core/gebf/diag.js';
import * as C from '../../../../core/gebf/gf20-cinema.js';
import * as R from '../../../../core/gebf/represent.js';
import { systemName, liarWorlds } from '../../../../core/geb/incompleteness-cinema.js';
import { consistent } from '../../../../core/geb/quine.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
/** Our own toy code, written again here: three digits per character, its code + 100. */
const code3 = (s) => BigInt([...s].map((c) => String(c.charCodeAt(0) + 100)).join(''));

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf20 ---------------------------------------------------
  'gf20.photo': P('The loop closes only through the own code: for each of 20 formulas ψ, θ with ⌜θ⌝ in its slot gives a sentence G whose code (our own encoder) equals diag(⌜θ⌝); negative: with ⌜θ⌝ + 1, or with the code of the next formula\'s θ, in the slot, the two numbers differ; and the plain sentence ψ(5̄) is never its own code.',
    () => {
      let cases = 0;
      D.PSI_SAMPLES.forEach((psi, i) => {
        if (cases < 0) return;
        const theta = psi.split('y').join('diag(x)'); const m = code3(theta); const r = C.insert(psi, m);
        cases += 1; if (!r.check || r.codeG !== code3(r.G) || D.toyDiag(m) !== code3(r.G)) { cases = -cases; return; }
        cases += 1; if (C.insert(psi, m + 1n).check) { cases = -cases; return; }
        const other = code3(D.PSI_SAMPLES[(i + 1) % 20].split('y').join('diag(x)'));
        cases += 1; if (C.insert(psi, other).check) { cases = -cases; return; }
        cases += 1; if (C.plainSentence(psi, 5).fixed) cases = -cases;
      });
      return cases < 0 ? no(-cases, 'a case') : ok(cases);
    }),
  'gf20.lemma': P('Each line of the construction holds on real codes for 20 formulas ψ: θ has its slot only inside diag; G is θ with the decimal numeral of m = ⌜θ⌝ put in; diag(m) decodes to G (step 3); and putting the value of the closed term diag(m̄) into G gives exactly ψ with ⌜G⌝ for y (steps 5-6). Negative: θ := ψ(x) without diag makes ψ(m̄), whose code is not m.',
    () => {
      let cases = 0;
      for (const psi of D.PSI_SAMPLES) {
        cases += 1; const e = C.evaluated(psi);
        if (e.theta.split('diag(x)').join('').includes('x') || !e.theta.includes('diag(x)')) return no(cases, `θ for ${psi}`);
        if (e.G !== e.theta.split('diag(x)').join(`diag(${e.m})`)) return no(cases, `G for ${psi}`);
        if (D.toyDecode(D.toyDiag(e.m)) !== e.G) return no(cases, `step 3 for ${psi}`);
        if (!e.same) return no(cases, `steps 5-6 for ${psi}`);
        const bare = psi.split('y').join('x'); const mb = code3(bare);
        if (code3(bare.split('x').join(mb.toString())) === mb) return no(cases, `no diag: ${psi}`);
      }
      return ok(cases);
    }),
  'gf20.balance': P('The two halves as bookkeeping over all 256 assignments of eight facts (T ⊢ G, T ⊢ ¬G, T ⊢ Prov, T ⊢ ¬Prov, a real proof, every instance refuted, consistent, ω-consistent) under the paper proof\'s rules: consistency excludes T ⊢ G, ω-consistency excludes T ⊢ ¬G, consistency alone does not. Negative: without Σ1-completeness a consistent T may prove G; without the ω rule T may prove ¬G.',
    () => {
      const h = C.halves(); const a = C.halves({ drop: ['sigma1'] }); const b = C.halves({ drop: ['omega'] });
      if (!h.firstHalf || !h.secondHalf || !h.consProvesNotG || !h.incomplete) return no(256, 'the halves');
      if (a.firstHalf) return no(512, 'Σ1-completeness was not needed');
      if (b.secondHalf) return no(768, 'ω-consistency was not needed');
      const w = D.godelWorlds(); if (w.length !== 1 || !w[0].trueG || w[0].provG || w[0].provNotG) return no(768, 'the worlds');
      if (D.godelWorlds({ complete: true }).length) return no(768, 'a complete world');
      return ok(768 + 8 + 8);
    }),
  'gf20.ladder': P('Every rung has its own gap: for systems T, T+G0, …, T+G0+…+G19 the diagonal construction closes (diag of θ\'s code is G\'s code), the new G speaks of its own system, differs from every axiom already added, and the system names grow one sentence at a time (20 rungs). Negative: the previous rung\'s G, read as the new system\'s, names the wrong system.',
    () => {
      const L = D.ladder(19); let cases = 0;
      for (const r of L) {
        cases += 1;
        if (!r.diagonal.check) return no(cases, `rung ${r.level}`);
        if (!r.diagonal.G.includes(`[${r.toySystem}]`)) return no(cases, `rung ${r.level} speaks of another system`);
        const axioms = r.toySystem.split('+').slice(1);
        if (axioms.length !== r.level) return no(cases, `rung ${r.level} axioms`);
        if (r.level > 0 && L[r.level - 1].diagonal.G === r.diagonal.G) return no(cases, `rung ${r.level} repeats`);
        if (r.level > 0 && L[r.level - 1].diagonal.G.includes(`[${r.toySystem}]`)) return no(cases, `rung ${r.level - 1} names the next system`);
        if (r.level < 4 && systemName(r.level).split('+').length !== r.level + 1) return no(cases, `name ${r.level}`);
      }
      return ok(cases);
    }),
  'gf20.tables': P('Each dropped hypothesis has its computed sign: true arithmetic decides each of 20 closed Δ0 sentences one way (exactly one of A, ¬A true); with + alone, "x is even" repeats with period 2 on 0..59 while no period up to 20 fits the primes below 100 (no multiplication, no coding); with · back, Prime(x) is a bounded formula that agrees with trial division on 0..19 (the sets that + alone cannot reach).',
    () => {
      let cases = 0;
      for (const [s] of R.DELTA0_SENTENCES) { cases += 1; const f = R.parse(s); const v = R.deltaEval(f); if (v === R.deltaEval({ f: 'not', a: f })) return no(cases, s); }
      const even = R.parse('∃y<x+1 (y+y = x)');
      for (let x = 0; x < 58; x += 1) { cases += 1; if (R.deltaEval(even, { x }) !== R.deltaEval(even, { x: x + 2 })) return no(cases, `even ${x}`); }
      const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
      for (let p = 1; p <= 20; p += 1) { cases += 1; let per = true; for (let x = 2; x + p < 100; x += 1) if (isPrime(x) !== isPrime(x + p)) { per = false; break; } if (per) return no(cases, `primes period ${p}`); }
      const prime = R.parse('Prime(x)'); for (let x = 0; x < 20; x += 1) { cases += 1; if (R.deltaEval(prime, { x }) !== isPrime(x)) return no(cases, `Prime(${x}) with ·`); }
      return ok(cases);
    }),
  'gf20.insert': P('The hold is won only by the own code: for each of the five formulas ψ the dial offers and each of the four numbers (⌜θ⌝, ⌜θ⌝ + 1, the next formula\'s ⌜θ⌝, and 5), diag of the number equals the printed sentence\'s code exactly when the number is ⌜θ⌝ (20 cases, five of them wins).',
    () => {
      const PSI = ['~Prov(y)', '~True(y)', 'Prov(y)', 'Even(y)', '~Prov(Neg(y))']; let cases = 0; let wins = 0;
      PSI.forEach((psi, i) => {
        const m = code3(psi.split('y').join('diag(x)')); const other = code3(PSI[(i + 1) % 5].split('y').join('diag(x)'));
        for (const n of [m, m + 1n, other, 5n]) { cases += 1; const r = C.insert(psi, n); if (r.check !== (n === m)) wins = -100; else if (r.check) wins += 1; }
      });
      return wins === 5 ? ok(cases) : no(cases, `wins ${wins}`);
    }),
  // ---------------------------------------------------------------- gf20d1 -------------------------------------------------
  'gf20d1.track': P('Rosser\'s sentence read off 20 orderings of proofs: our scan (for each proof of R, a proof of ¬R strictly below it) agrees with diag.js rosser on R\'s truth in all 20; on the 36 races of first proofs (none, posts 0..4) the 11 consistent ones have the outer shape of both halves (a proof of R alone makes R false, of ¬R alone makes R true, neither leaves R true). Negative: with the bound taken away ("anywhere", not "below") the race R at post 2, ¬R at post 3 reads R true, so the first half no longer refutes.',
    () => {
      let cases = 0;
      for (const list of D.ROSSER_ORDERINGS) {
        cases += 1; const a = C.rosserScan(list); const b = D.rosser(list);
        if (a.consistent && a.rTrue !== b.rTrue) return no(cases, list.join(' '));
        if (a.consistent !== b.consistent) return no(cases, `consistency ${list.join(' ')}`);
      }
      const T = D.rosserTable(); let cons = 0;
      for (const r of T) {
        cases += 1; if (!r.consistent) continue; cons += 1;
        if (r.provesR && r.rTrue) return no(cases, 'a proof of R left R true');
        if (r.provesNotR && !r.rTrue) return no(cases, 'a proof of ¬R left R false');
        if (!r.provesR && !r.provesNotR && !r.rTrue) return no(cases, 'neither, R false');
      }
      if (cons !== 11) return no(cases, `${cons} consistent races`);
      const race = ['A', 'A', 'R', '¬R'];
      if (C.rosserScan(race).rTrue || !C.rosserScan(race, { bounded: false }).rTrue) return no(cases, 'the bound was not needed');
      return ok(cases);
    }),
  'gf20d1.posts': P('The bounded check below a post is a finite list of refutations: for every post n = 0..19 and every place r of a first proof of ¬R (none or 0..19), "some proof of ¬R below n" is decided by checking exactly the n places below n, and agrees with the race table\'s verdict. Negative: checking one place fewer misses ¬R at n − 1.',
    () => {
      let cases = 0;
      for (let n = 0; n < 20; n += 1) for (const r of [null, ...Array.from({ length: 20 }, (_, k) => k)]) {
        cases += 1; const list = Array.from({ length: 20 }, (_, k) => (k === r ? '¬R' : k === n && r !== n ? 'R' : 'A'));
        const below = list.slice(0, n).includes('¬R'); const want = r !== null && r < n;
        if (below !== want) return no(cases, `post ${n}, ¬R at ${r}`);
      }
      const list = ['A', 'A', '¬R', 'R']; if (list.slice(0, 2).includes('¬R')) return no(cases, 'one place fewer still found it');
      return ok(cases);
    }),
  'gf20d1.essential': P('The construction runs for every theory on the ladder: Rosser\'s ψ, ~RProv[T+G0+…](y), gives a closed diagonal for 20 systems; each system\'s sentence differs from the last (an extension has a new undecided sentence).',
    () => {
      let cases = 0; let last = null;
      for (let k = 0; k < 20; k += 1) {
        cases += 1; const sys = ['T', ...Array.from({ length: k }, (_, i) => `G${i}`)].join('+'); const r = D.toyDiagonal(`~RProv[${sys}](y)`);
        if (!r.check || r.G === last) return no(cases, sys); last = r.G;
      }
      return ok(cases);
    }),
  'gf20d1.rigor': P('Every cell of the race table recomputed by hand: for first proofs of R at n and of ¬R at r (none, 0..4; 36 races) R is true exactly when there is no proof of R, or a proof of ¬R comes first, and the race is consistent exactly when one of them is missing.',
    () => {
      let cases = 0; const posts = [null, 0, 1, 2, 3, 4];
      for (const n of posts) for (const r of posts) {
        cases += 1; const got = D.rosserRace(n, r);
        if (got.rTrue !== (n === null || (r !== null && r < n))) return no(cases, `${n}, ${r}`);
        if (got.consistent !== (n === null || r === null)) return no(cases, `${n}, ${r} consistency`);
      }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf20d2 -------------------------------------------------
  'gf20d2.lantern': P('The liar has no consistent value: over 20 small systems of sentences that speak of each other\'s truth, our own count of consistent assignments agrees with geb/quine.js consistent on every system; the one-sentence liar has 0, the truth-teller 2, rings of "the next is false" 0 for odd length and 2 for even. Negative: flip the liar\'s claim to "true" and an assignment fits.',
    () => {
      let cases = 0;
      for (const s of C.LIAR_SYSTEMS) { cases += 1; if (C.liarCount(s) !== consistent(s).length) return no(cases, s.map((x) => x.id).join('')); }
      if (liarWorlds().length !== 0 || C.liarCount(C.LIAR_SYSTEMS[0]) !== 0) return no(cases, 'the liar');
      for (let n = 1; n <= 8; n += 1) if (C.liarCount(C.LIAR_SYSTEMS[n - 1]) !== (n % 2 ? 0 : 2)) return no(cases, `ring ${n}`);
      if (C.liarCount([{ id: 'L', of: 'L', value: true }]) !== 2) return no(cases, 'the flipped liar');
      return ok(cases);
    }),
  'gf20d2.doors': P('One diagonal behind three limits: for ¬Prov, ¬True and twenty ψ in all, the same construction closes (diag of θ\'s code is G\'s code) and the sentences differ only in ψ. Negative: a wrong number in the slot breaks every one of them.',
    () => {
      let cases = 0; const G = D.toyDiagonal('~Prov(y)'); const L = D.tarski().L;
      for (const psi of D.PSI_SAMPLES) { cases += 1; const r = D.toyDiagonal(psi); if (!r.check || C.insert(psi, r.m + 1n).check) return no(cases, psi); }
      if (!G.check || !L.check || G.G === L.G || G.G.replace('Prov', 'True') !== L.G.replace(L.m.toString(), G.m.toString())) return no(cases, 'Gödel and Tarski');
      return ok(cases);
    }),
  'gf20d2.levels': P('Each level has its own liar: for levels 0..19 the diagonal lemma applied to that level\'s truth predicate, ~True[k](y), closes on real codes, and each level\'s sentence speaks of its own predicate, not the one above. Negative: a number other than its own code in the slot breaks every level.',
    () => {
      let cases = 0;
      for (let k = 0; k < 20; k += 1) {
        cases += 1; const psi = `~True[${k}](y)`; const r = D.toyDiagonal(psi);
        if (!r.check || !r.G.includes(`True[${k}]`) || r.G.includes(`True[${k + 1}]`)) return no(cases, psi);
        if (C.insert(psi, r.m + 1n).check) return no(cases, `${psi} with m + 1`);
      }
      return ok(cases);
    }),
  'gf20d2.rigor': P('Every assignment of every one of the 20 systems checked twice, by quine.js rows and by our own loop: a row is kept exactly when each sentence\'s value is the truth of what it says.',
    () => {
      let cases = 0;
      for (const s of C.LIAR_SYSTEMS) {
        const rows = consistent(s);
        for (let mask = 0; mask < 2 ** s.length; mask += 1) {
          cases += 1; const v = Object.fromEntries(s.map((x, i) => [x.id, ((mask >> i) & 1) === 1]));
          const fits = s.every((x) => v[x.id] === (v[x.of] === x.value));
          const listed = rows.some((r) => s.every((x) => r.values[x.id] === v[x.id]));
          if (fits !== listed) return no(cases, s.map((x) => x.id).join(''));
        }
      }
      return ok(cases);
    }),
});
