/**
 * Station gf11 (book gebf): the proofs of the casts of its three films (gf11, gf11d1, gf11d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/peano.js, gf11-cinema.js,
 * js/core/geb/tnt-derive.js and tnt-model.js) and checks them against a count or construction written here, over a declared
 * exhaustive domain or twenty or more cases that could each fail.
 */
import { P } from '../../../dive-kit.js';
import * as PE from '../../../../core/gebf/peano.js';
import * as C from '../../../../core/gebf/gf11-cinema.js';
import * as D from '../../../../core/geb/tnt-derive.js';
import * as M from '../../../../core/geb/tnt-model.js';
import { parse, freeVars } from '../../../../core/geb/tnt.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const numeral = (n) => `${'S'.repeat(n)}0`;
/** Every map S on {0..k−1}, as arrays. */
const maps = (k) => { let out = [[]]; for (let i = 0; i < k; i += 1) out = out.flatMap((m) => range(k).map((v) => [...m, v])); return out; };
/** P3 read as the rope: every subset holding 0 and closed under S is the whole set (all 2^k subsets tried). */
const ropeHolds = (S) => { const k = S.length; for (let m = 0; m < 2 ** k; m += 1) { const inX = (x) => (m >> x) & 1; if (!inX(0)) continue; if (range(k).every((x) => !inX(x) || inX(S[x])) && m !== 2 ** k - 1) return false; } return true; };
/** The dominoes: the elements reached from 0 by S, one after another. */
const reached = (S) => { const seen = new Set([0]); let x = 0; for (let i = 0; i < S.length; i += 1) { x = S[x]; seen.add(x); } return seen.size; };
/** One line of a derivation altered: a symbol of its formula changed so the line no longer follows. */
const corrupt = (f) => (f.includes('0') ? f.replace('0', 'S0') : f.includes('S') ? f.replace('S', '') : f.replace('=', '=S'));
const D_ = M.DOMAIN(); const trueQ = (t) => { const node = parse(t); return M.trueIn(node, freeVars(node), D_); };

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf11 ---------------------------------------------------
  'gf11.rope': P('The rope is the chain: on every structure with 1 to 4 elements and every map S on it (288 structures), P3 read over all subsets (every set holding 0 and closed under S is everything) holds exactly when every element is reached from 0 by S; and none of them satisfies P1, P2 and P3 together, since a finite chain from 0 must loop.',
    () => {
      let cases = 0;
      for (let k = 1; k <= 4; k += 1) for (const S of maps(k)) {
        cases += 1; const p3 = ropeHolds(S); if (p3 !== (reached(S) === k)) return no(cases, `S = ${S}`);
        const p1 = new Set(S).size === k; const p2 = !S.includes(0); if (p1 && p2 && p3) return no(cases, `a finite Peano system ${S}`);
      }
      return ok(cases);
    }, { cases: 1 + 4 + 27 + 256, domain: 'every map S on a set of 1 to 4 elements' }),
  'gf11.copies': P('The recursion map f(0) = 0′, f(Sn) = S′f(n) copies one system onto another exactly when the other has no loop: for 24 systems (0′ = c, S′x = x + d, and the same taken mod m), f computed by recursion on 0..60 is one-to-one exactly when S′ never returns to a value reached before, and then f(n) = c + n·d.',
    () => {
      let cases = 0;
      for (let j = 0; j < 24; j += 1) {
        cases += 1; const c = j % 5; const d = 1 + (j % 3); const mod = j % 2 ? 7 + (j % 11) : 0; const S2 = (x) => (mod ? (x + d) % mod : x + d);
        const f = [c]; for (let n = 1; n <= 60; n += 1) f.push(S2(f[n - 1]));
        const injective = new Set(f).size === f.length;
        if (injective !== (mod === 0)) return no(cases, `system ${j}`);
        if (!mod && f.some((v, n) => v !== c + n * d)) return no(cases, `values ${j}`);
      }
      return ok(cases);
    }),
  'gf11.derive-2': P('The 68-line derivation of commutativity checks with no fault (tnt-derive checkDerivation), and each of 20 copies with one line altered (lines 2, 5, 8, ... in turn, a symbol of its formula changed) is rejected.',
    () => {
      let cases = 1; if (D.checkDerivation(D.COMMUTE).length || D.COMMUTE.length !== 68) return no(cases, 'the derivation');
      const lines = D.COMMUTE.map((l, k) => k).filter((k) => D.COMMUTE[k].f && D.COMMUTE[k].by !== 'axiom');
      for (const k of lines.filter((_, i) => i % 3 === 0).slice(0, 20)) {
        cases += 1; const bad = D.COMMUTE.map((l, i) => (i === k ? { ...l, f: corrupt(l.f) } : l));
        if (!D.checkDerivation(bad).length) return no(cases, `line ${k + 1} altered and still accepted`);
      }
      return cases === 21 ? ok(cases) : no(cases, 'fewer than 20 altered copies');
    }),
  'gf11.comb': P('Each tooth is a finished proof: for n = 0..19 the cascade derives (0+n̄)=n̄ with no fault, in exactly 3n + 4 lines, and its last line is that instance (20 cases).',
    () => {
      let cases = 0;
      for (let n = 0; n < 20; n += 1) {
        cases += 1; const L = D.cascade(n);
        if (D.checkDerivation(L).length || L.length !== C.cascadeLength(n) || L.at(-1).f !== `(0+${numeral(n)})=${numeral(n)}`) return no(cases, `n = ${n}`);
      }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf11d1 -------------------------------------------------
  'gf11d1.yard': P('The toy yard satisfies TNT\'s five axioms and a one-to-one successor: checked here, apart from tnt-model axiomsHold, on every element of 0..12, α, β (15 cases: Sa ≠ 0, a + 0 = a, a · 0 = 0) and every pair (225 cases: a + Sb = S(a + b), a · Sb = a · b + a, S one-to-one).',
    () => {
      let cases = 0; const S = M.S;
      for (const a of D_) {
        cases += 1; if (S(a) === 0 || M.plus(a, 0) !== a || M.times(a, 0) !== 0) return no(cases, `element ${a}`);
        for (const b of D_) { cases += 1; if (M.plus(a, S(b)) !== S(M.plus(a, b)) || M.times(a, S(b)) !== M.plus(M.times(a, b), a) || (a !== b && S(a) === S(b))) return no(cases, `pair ${a}, ${b}`); }
      }
      return ok(cases);
    }, { cases: 240, domain: 'every element and pair of 0..12, α, β' }),
  'gf11d1.induction': P('The rope round the main line misses the turntables: for φ(a) = (0+a)=a in the toy yard, the base holds, the step φ(a) → φ(Sa) holds at every element (vacuously at α and β), and φ itself holds at exactly the numerals 0..12, failing at α and β (15 elements, each judged).',
    () => {
      let cases = 1; if (!trueQ('(0+0)=0')) return no(cases, 'base');
      const phi = (a) => M.plus(0, a) === a;
      for (const a of D_) {
        cases += 1; const step = !phi(a) || phi(M.S(a)); const want = typeof a === 'number';
        if (!step || phi(a) !== want) return no(cases, `element ${a}`);
      }
      return ok(cases);
    }, { cases: 16, domain: 'the base and every element of 0..12, α, β' }),
  'gf11d1.numerals': P('Every station of the main line behaves: in the toy yard, 0 + n = n and S(n) = n + 1 for each numeral n = 0..11 written as S…S0 and evaluated by tnt-model (12 cases), while 0 + α is β.',
    () => {
      let cases = 0;
      for (let n = 0; n < 12; n += 1) { cases += 1; if (!trueQ(`(0+${numeral(n)})=${numeral(n)}`) || M.S(n) !== n + 1) return no(cases, `n = ${n}`); }
      cases += 1; if (M.plus(0, M.ALPHA) !== M.BETA) return no(cases, '0 + α');
      return ok(cases);
    }, { cases: 13, domain: 'the numerals 0 to 11, and 0 + α' }),
  'gf11d1.blocks': P('The inequality behind "a block between any two": for even c < d with d − c > 2k, the midpoint m = (c + d)/2 satisfies c + k < m < d − k; checked on 24 triples, each with the gap just over 2k, and the bound fails once the gap is 2k exactly.',
    () => {
      let cases = 0;
      for (let j = 0; j < 24; j += 1) {
        cases += 1; const k = 1 + j; const c = 2 * (j * 7 + 3); const d = c + 2 * k + 2; const m = (c + d) / 2;
        if (!(c + k < m && m < d - k)) return no(cases, `triple ${j}`);
        const d2 = c + 2 * k; const m2 = (c + d2) / 2; if (c + k < m2 && m2 < d2 - k) return no(cases, `tight ${j}`);
      }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf11d2 -------------------------------------------------
  'gf11d2.bags': P('The bump read off the nested sacks is the bump read off plain digits: for every n ≤ 200 and base b = 2..5, peano.bump (hereditary tree, base replaced) equals gf11-cinema.bumpDirect (repeated division only, exponents converted the same way).',
    () => {
      let cases = 0;
      for (let n = 0; n <= 200; n += 1) for (let b = 2; b <= 5; b += 1) { cases += 1; if (PE.bump(n, b) !== C.bumpDirect(n, b)) return no(cases, `${n} in base ${b}`); }
      return ok(cases);
    }, { cases: 804, domain: 'every n ≤ 200 in every base 2 to 5' }),
  'gf11d2.ordinals': P('The ties fall in rank: along the first 50 steps of Goodstein\'s sequence from 4, each term read with its base as ω gives an ordinal strictly below the one before (peano.compareOrdinals), though the numbers themselves rise.',
    () => {
      let cases = 0; const xs = PE.goodstein(4, 51);
      for (let k = 1; k < xs.length; k += 1) { cases += 1; if (PE.compareOrdinals(PE.ordinalOf(xs[k], k + 2), PE.ordinalOf(xs[k - 1], k + 1)) !== -1) return no(cases, `step ${k}`); }
      return cases === 50 ? ok(cases) : no(cases, 'fewer steps');
    }),
  'gf11d2.robinson': P('Q proves 2 + 2 = 4: its 10 lines check, and each of the 10 copies with one line altered is rejected; and the toy yard satisfies all seven axioms of Q over 0..12, α, β while 0 + a = a fails there, at α and at β (7 + 1 + 2 cases).',
    () => {
      let cases = 1; const L = PE.twoPlusTwo(); if (D.checkDerivation(L).length) return no(cases, 'the derivation');
      for (let k = 0; k < L.length; k += 1) { cases += 1; const bad = L.map((l, i) => (i === k ? { ...l, f: corrupt(l.f) } : l)); if (!D.checkDerivation(bad).length) return no(cases, `line ${k + 1}`); }
      for (const ax of PE.ROBINSON_Q) { cases += 1; if (!trueQ(ax)) return no(cases, ax); }
      cases += 1; if (trueQ('∀a:(0+a)=a')) return no(cases, 'the law');
      for (const a of [M.ALPHA, M.BETA]) { cases += 1; if (M.plus(0, a) === a) return no(cases, `0 + ${a}`); }
      return ok(cases);
    }),
  'gf11d2.qmodel': P('The yard\'s turntables are their own successors, which Q\'s third axiom, "every nonzero number is a successor", needs: for every element of 0..12, α, β except 0, some element of the domain has it as successor (14 cases), and 0 has none (1 case).',
    () => {
      let cases = 0;
      for (const a of D_) { cases += 1; const has = D_.some((b) => M.S(b) === a); if (has !== (a !== 0)) return no(cases, `element ${a}`); }
      return ok(cases);
    }, { cases: 15, domain: 'every element of 0..12, α, β' }),
});
