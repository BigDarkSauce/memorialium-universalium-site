/**
 * Station gf17 (book gebf): the proofs of the casts of its three films (gf17, gf17d1, gf17d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/kleene.js, ski.js, gf17-cinema.js,
 * diagonal-pattern.js) and checks them against what is written here, over a declared exhaustive domain or twenty or more cases
 * that could fail. Each proof that rests on a construction also checks that removing its key step breaks the conclusion.
 */
import { P } from '../../../dive-kit.js';
import * as Q from '../../../../core/gebf/kleene.js';
import * as S from '../../../../core/gebf/ski.js';
import * as C from '../../../../core/gebf/gf17-cinema.js';
import { lawvereCheck } from '../../../../core/gebf/diagonal-pattern.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const Y20 = Array.from({ length: 20 }, (_, y) => y);

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf17 ---------------------------------------------------
  'gf17.regress': P('The naive attempt never closes: for depths 1..20, attempt k + 1 holds the quotation of attempt k as a proper part, is longer than it, has two more quotation marks (2k in all), and still holds the unfilled dots.',
    () => {
      let cases = 0;
      for (let k = 1; k <= 20; k += 1) {
        cases += 1; const a = C.attempt(k); const b = C.attempt(k + 1); const q = [...b].filter((c) => c === '"').length;
        if (!b.includes(JSON.stringify(a)) || b.length <= a.length || q !== 2 * (k + 1) || !b.includes('…') || C.regress(k).at(-1).closes) return no(cases, `depth ${k}`);
      }
      return ok(cases);
    }),
  'gf17.press': P('Exactly one setting of the press prints itself: over every place of the gap (5), first or every gap, quoted or bare (20 settings), only the template with its gap after "const t=", the first gap filled and quoted, gives a program whose output equals its source; there the length is the template once without its marker plus its quotation (54 + 59 = 113) and the output agrees in all 113 letters. Taking out the quotation step (bare) or filling every gap breaks it.',
    () => {
      let cases = 0; let wins = 0;
      for (const g of C.GAPS) for (const replace of ['first', 'all']) for (const quote of [true, false]) {
        cases += 1; const t = C.gapAt(g); const r = Q.quineCheck(t, { replace, quote });
        const right = t === Q.TEMPLATE && replace === 'first' && quote;
        if (r.equal !== right) return no(cases, `gap ${g} ${replace} ${quote}`);
        if (right) { wins += 1; const p = C.quoteParts(t); if (r.length !== p.code + p.quoted || C.sameLetters(r.output, r.source).same !== r.length || r.length !== 113) return no(cases, 'the lengths'); }
      }
      return wins === 1 ? ok(cases) : no(cases, `${wins} winning settings`);
    }, { cases: 20, domain: 'every hold setting: 5 places of the gap × first or every gap × quoted or bare' }),
  'gf17.kleene': P('s-m-n and the fixed point, computed: for e = (fn (x y) (add (mul x 10) y)) and twenty pairs (x, y) with x = 0..3, y = 0..4, s(e, x) on y answers e on (x, y) = 10x + y; for F = "answer your own length" the constructed e (a different text from F(e)) agrees with F(e) on inputs 0..19; with the diagonal step taken out (x in place of d(x)) they agree on none.',
    () => {
      let cases = 0; const e = '(fn (x y) (add (mul x 10) y))';
      for (let x = 0; x < 4; x += 1) for (let y = 0; y < 5; y += 1) { cases += 1; const r = Q.run(Q.smn(e, x), [y]); if (!r.halted || r.value !== 10 * x + y) return no(cases, `s(e, ${x}) on ${y}`); }
      const F = Q.TRANSFORMS[0].F; const { e: fp } = Q.fixedPoint(F); const Fe = Q.run(F, [fp]).value;
      if (fp === Fe) return no(cases, 'e and F(e) are one text');
      for (const y of Y20) { cases += 1; const a = Q.run(fp, [y]); const b = Q.run(Fe, [y]); if (!a.halted || a.value !== b.value || a.value !== fp.length) return no(cases, `input ${y}`); }
      const n = C.noSelf(F); if (C.agreeOn(n.e, n.Fe).equal !== 0) return no(cases, 'without d the fixed point stayed');
      return ok(cases);
    }),
  'gf17.skeleton': P('Lawvere\'s condition, exhaustively: for A of 1, 2 and 3 points and Y = {0, 1}, with t the flip, every map g: A → Yᴬ (4, 16 and 512 of them) misses h(a) = t(g(a)(a)), so none is onto; with t the identity, which has fixed points, some g hits it (the negative check); the flip on {0, 1} has no fixed point and exactly the rows Gödel and Kleene are marked as forced fixed points.',
    () => {
      let cases = 0; const flip = (y) => 1 - y; const id = (y) => y;
      for (const n of [1, 2, 3]) {
        cases += 1; const a = lawvereCheck(n, 2, flip); if (a.maps !== (2 ** n) ** n) return no(cases, 'count');
        if (a.missed !== a.maps) return no(cases, `|A| = ${n}: a map hit the flipped diagonal`);
        cases += 1; const b = lawvereCheck(n, 2, id); if (b.missed >= b.maps) return no(cases, `|A| = ${n}: the identity was never hit`);
      }
      cases += 1; if ([0, 1].some((y) => flip(y) === y)) return no(cases, 'the flip has a fixed point');
      cases += 1; if (C.SIX.filter((r) => r.fixed).map((r) => r.name).join() !== 'Gödel,Kleene') return no(cases, 'the rows');
      return ok(cases);
    }, { cases: 8, domain: 'A of 1, 2 and 3 points, Y = {0, 1}, t the flip and the identity (6 exhaustive counts: 4 + 16 + 512 maps each), the flip on {0, 1}, the six rows' }),
  // ---------------------------------------------------------------- gf17d1 -------------------------------------------------
  'gf17d1.gears': P('The gears compute what the rules say: 24 closed terms reduce, by I x → x, K x y → x and S x y z → x z (y z) at the leftmost outermost redex, to the normal forms derived by hand; S K K x reaches x in 2 steps; and for 20 different f, Θ f reaches f (Θ f) in 2 β-steps, up to renaming. With S\'s copy taken out (S x y z → x z) S K K x no longer gives x.',
    () => {
      let cases = 0;
      for (const [t, nf] of S.RIGOR_TERMS) { cases += 1; const [m] = S.normalize(S.parse(t)); if (S.show(m) !== S.show(S.parse(nf)) || !S.isNormal(m)) return no(cases, t); }
      const [x, k] = S.normalize(S.parse('S K K x')); if (x !== 'x' || k !== 2) return no(cases, 'S K K x');
      for (const f of S.THETA_ARGS) { cases += 1; if (!S.theta(S.parseLambda(f)).equal) return no(cases, f); }
      // negative: S without its copy, x z only, gives K z (K dropped wrongly): not the identity
      const noCopy = (t) => { const sp = []; let h = t; while (Array.isArray(h)) { sp.unshift(h[1]); h = h[0]; } return h === 'S' && sp.length >= 3 ? sp.slice(3).reduce((a, b) => [a, b], [sp[0], sp[2]]) : null; };
      if (S.show(noCopy(S.parse('S K K x'))) === 'x') return no(cases, 'S without its copy still gave the identity');
      return ok(cases);
    }),
  'gf17d1.theta': P('The crank turns the same way every time: for 20 different variables f, Θ written with S, K and I alone (bracket abstraction, 32 leaves) reduces at the leftmost outermost redex until its head is f, and the argument it leaves reduces again until its head is f: Θ f → f (Θ f) → f (f (…)).',
    () => {
      let cases = 0;
      for (const f of 'abcdfghjkmnpqrstuvwz'.split('')) { cases += 1; const r = S.thetaSki(f); if (!r.headIsF || r.steps < 1 || r.again < 1) return no(cases, f); }
      if (S.leaves(S.THETA_SKI) !== 32) return no(cases, 'leaves');
      return ok(cases);
    }),
  'gf17d1.factorial': P('Factorial as a fixed point: (Θ F) n on Church numerals reduces to the numeral n! for n = 0..4 (1, 1, 2, 6, 24, checked against a product written here), and the step counts grow with n.',
    () => {
      let cases = 0; let prev = 0;
      for (let n = 0; n <= 4; n += 1) { cases += 1; let want = 1; for (let i = 2; i <= n; i += 1) want *= i; const r = S.factorial(n); if (r.value !== want || r.steps <= prev) return no(cases, `n = ${n}`); prev = r.steps; }
      return ok(cases);
    }, { cases: 5, domain: 'n = 0..4 (n = 5 and 6 take far longer than a frame allows)' }),
  'gf17d1.loop': P('Θ of "not" never settles: cut after 10, 20, …, 200 normal-order steps (20 cuts), the term is never in normal form, and it is larger at 200 steps than at the start.',
    () => {
      let cases = 0;
      for (let m = 10; m <= 200; m += 10) { cases += 1; const r = S.thetaNot(m); if (r.normal || r.steps !== m) return no(cases, `${m} steps`); }
      const r = S.thetaNot(200); if (!(r.size > r.sizes[0])) return no(cases, 'size');
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf17d2 -------------------------------------------------
  'gf17d2.loom': P('Every computable rewrite F of programs has a fixed point, built and run: for each of 20 transformations the constructed e agrees with F(e) on inputs 0..19 (both answer alike, or both give no answer); the theorem\'s contrary program defeats each of 4 would-be halting deciders and each of 4 would-be deciders of "answers 0 on input 0"; with the diagonal step taken out, own-length\'s e and F(e) disagree.',
    () => {
      let cases = 0;
      for (const t of Q.TRANSFORMS) { cases += 1; const { e } = Q.fixedPoint(t.F); const Fe = Q.run(t.F, [e]); if (!Fe.halted || C.agreeOn(e, Fe.value).equal !== 20) return no(cases, t.name); }
      for (const d of Q.DECIDERS) { cases += 1; if (!Q.haltingRefute(d.text).wrong || !Q.rice(d.text).wrong) return no(cases, d.name); }
      const n = C.noSelf(Q.TRANSFORMS[0].F); if (C.agreeOn(n.e, n.Fe).equal !== 0) return no(cases, 'without d');
      return ok(cases);
    }),
  'gf17d2.card': P('Programs that use their own text, run: on inputs 0..19 the quine built by the theorem answers exactly its own text, and the length program answers exactly its own length (40 cases); with the diagonal step taken out the length program answers the wrong length.',
    () => {
      let cases = 0; const qp = Q.quineProgram(); const lp = Q.selfLength();
      for (const y of Y20) { cases += 1; if (Q.run(qp, [y]).value !== qp) return no(cases, `quine on ${y}`); cases += 1; if (Q.run(lp, [y]).value !== lp.length) return no(cases, `length on ${y}`); }
      const n = C.noSelf(Q.TRANSFORMS[0].F); if (Q.run(n.e, [0]).value === n.e.length) return no(cases, 'without d it still told its length');
      return ok(cases);
    }),
  'gf17d2.vane': P('The contrary vane beats every forecaster we try: for each of 4 would-be halting deciders H, the fixed point e loops on 0 exactly when H says it halts; and LOOP, the fixed point of "run yourself", gives no answer on any input 0..19.',
    () => {
      let cases = 0;
      for (const d of Q.DECIDERS) { cases += 1; const r = Q.haltingRefute(d.text); if ((r.says === 1) === r.halts || !r.wrong) return no(cases, d.name); }
      for (const y of Y20) { cases += 1; if (Q.run(Q.LOOP, [y]).halted) return no(cases, `LOOP on ${y}`); }
      return ok(cases);
    }),
  'gf17d2.rice': P('Rice by two witnesses: a = (fn (y) 0) has "answers 0 on 0" and b = (fn (y) 1) lacks it, on every input 0..19 both answer as written (40 cases); for each of 4 would-be deciders R, the fixed point e has the property exactly when R says it lacks it.',
    () => {
      let cases = 0;
      for (const y of Y20) { cases += 1; if (Q.run('(fn (y) 0)', [y]).value !== 0) return no(cases, `a on ${y}`); cases += 1; if (Q.run('(fn (y) 1)', [y]).value !== 1) return no(cases, `b on ${y}`); }
      for (const d of Q.DECIDERS) { cases += 1; const r = Q.rice(d.text); if ((r.says === 1) === r.has || !r.wrong) return no(cases, d.name); }
      return ok(cases);
    }),
});
