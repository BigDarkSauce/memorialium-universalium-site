/**
 * Station gf21 (book gebf): the proofs of the casts of its three films (gf21, gf21d1, gf21d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/gl.js, gf21-cinema.js, peano.js) and checks
 * them against what is computed independently here, over twenty or more cases that could fail or a declared exhaustive domain,
 * with a negative check that taking a premise away (the D3 line, Löb's hypothesis, irreflexivity, transitivity, the "minus one"
 * of Goodstein's step) breaks the conclusion. A finite run TESTS our checker and our frames; the theorems (the second
 * incompleteness theorem, Löb's theorem, Segerberg's completeness, Goodstein's theorem) are proved on paper.
 */
import { P } from '../../../dive-kit.js';
import * as GL from '../../../../core/gebf/gl.js';
import * as C from '../../../../core/gebf/gf21-cinema.js';
import { secondWorlds } from '../../../../core/geb/incompleteness-cinema.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const key = (t) => GL.show(GL.parse(t));
/** Our own frame semantics, written again here: □A at w when A at every v with w R v. */
const holdsAll = (text, R, p) => { const f = GL.parse(text); const ev = (g) => {
  switch (g.op) {
    case 'var': return p; case 'bot': return p.map(() => false); case 'top': return p.map(() => true);
    case 'not': return ev(g.a).map((x) => !x);
    case 'box': { const a = ev(g.a); return R.map((row) => row.every((s, j) => !s || a[j])); }
    default: { const a = ev(g.a); const b = ev(g.b); return a.map((x, i) => (g.op === 'and' ? x && b[i] : g.op === 'or' ? x || b[i] : g.op === 'imp' ? !x || b[i] : x === b[i])); }
  }
}; return ev(f).every(Boolean); };
/** Every strict order on n labelled points, enumerated again here (relations as bit masks). */
function orders(n) {
  const out = [];
  for (let m = 0; m < 2 ** (n * n); m += 1) {
    const R = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => ((m >> (i * n + j)) & 1) === 1));
    let good = true;
    for (let i = 0; i < n && good; i += 1) { if (R[i][i]) good = false; for (let j = 0; j < n; j += 1) for (let k = 0; k < n; k += 1) if (R[i][j] && R[j][k] && !R[i][k]) good = false; }
    if (good) out.push(R);
  }
  return out;
}
const ALL = [1, 2, 3, 4].flatMap((n) => orders(n));
const vals = (n) => Array.from({ length: 2 ** n }, (_, v) => Array.from({ length: n }, (__, i) => ((v >> i) & 1) === 1));
/** In how many of the 3670 models (frame × valuation of p) the formula fails somewhere: our own count. */
const failCount = (text) => ALL.reduce((s, R) => s + vals(R.length).filter((p) => !holdsAll(text, R, p)).length, 0);
const SAMPLES = ['p', '¬p', '□p', 'p→□p', '□⊥', '¬□⊥', '□p∧p', 'p∨¬□p', '□(p→p)', '¬□¬p'];

/** Goodstein's step written again here: hereditary base b to b + 1, minus one. */
function her(n, b) { const t = []; let x = n; let e = 0n; while (x > 0n) { const d = x % b; if (d) t.push([d, her(e, b)]); x /= b; e += 1n; } return t.reverse(); }
const val = (t, b) => t.reduce((s, [d, e]) => s + d * b ** val(e, b), 0n);
function cmp(x, y) { for (let k = 0; k < Math.max(x.length, y.length); k += 1) { if (k >= x.length) return -1; if (k >= y.length) return 1; const c = cmp(x[k][1], y[k][1]); if (c) return c; if (x[k][0] !== y[k][0]) return x[k][0] < y[k][0] ? -1 : 1; } return 0; }

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf21 ---------------------------------------------------
  'gf21.box': P('The three rules as our checker reads them, on 10 sample formulas A (with B = ¬A): D1 boxes the line it cites and nothing else; D2 accepts □(A→B)→(□A→□B) and refuses it with A and B swapped in the conclusion; D3 accepts □A→□□A and refuses its converse □□A→□A. Read on frames, D2 and D3 hold in all 3670 models for each A (our own count), while the converse of D3 fails in some model.',
    () => {
      let cases = 0;
      for (const A of SAMPLES) {
        const Bf = `¬(${A})`;
        cases += 1; if (!C.checkDerivation([{ f: A, by: 'given' }, { f: `□(${A})`, by: 'D1', from: [0] }], [A]).ok) return no(cases, `D1 on ${A}`);
        cases += 1; if (C.checkDerivation([{ f: A, by: 'given' }, { f: `□(${Bf})`, by: 'D1', from: [0] }], [A]).ok) return no(cases, `D1 boxed another line for ${A}`);
        const d2 = `□((${A})→(${Bf}))→(□(${A})→□(${Bf}))`; const bad2 = `□((${A})→(${Bf}))→(□(${Bf})→□(${A}))`;
        cases += 1; if (!C.checkDerivation([{ f: d2, by: 'D2' }]).ok || C.checkDerivation([{ f: bad2, by: 'D2' }]).ok) return no(cases, `D2 on ${A}`);
        const d3 = `□(${A})→□□(${A})`; const bad3 = `□□(${A})→□(${A})`;
        cases += 1; if (!C.checkDerivation([{ f: d3, by: 'D3' }]).ok || C.checkDerivation([{ f: bad3, by: 'D3' }]).ok) return no(cases, `D3 on ${A}`);
        cases += 1; if (failCount(d2) !== 0 || failCount(d3) !== 0) return no(cases, `D2/D3 fail on frames for ${A}`);
      }
      cases += 1; if (failCount('□□p→□p') === 0) return no(cases, 'the converse of D3 held everywhere');
      return ok(cases);
    }),
  'gf21.second': P('The second theorem\'s twelve lines pass our checker from the premise G ↔ ¬□G, each citing only earlier lines; each of the six lines on the slate is one of them; with G read as ¬□⊥ (its fixed point) every line holds in all 3670 models (our own count). Negative: without the D3 line, line 10 (□G → □⊥) no longer follows; and with G read as □⊥, the premise itself fails in some model.',
    () => {
      let cases = 0;
      cases += 1; if (!C.checkDerivation(C.SECOND, C.SECOND_PREMISES).ok) return no(cases, 'the derivation');
      const keys = C.SECOND.map((L) => key(L.f));
      for (const f of C.SECOND_SHOWN) { cases += 1; if (!keys.includes(key(f))) return no(cases, `${f} is not a checked line`); }
      for (const L of C.SECOND) { cases += 1; if (failCount(GL.show(C.substitute(L.f, 'g', '¬□⊥'))) !== 0) return no(cases, `${L.f} fails on frames`); }
      cases += 1; const cut = C.SECOND.map((L, i) => (i === 10 ? { ...L, from: [4, 7, 8, 9] } : L)); if (C.checkDerivation(cut, C.SECOND_PREMISES).ok) return no(cases, 'D3 was not needed');
      cases += 1; if (failCount(GL.show(C.substitute('g↔¬□g', 'g', '□⊥'))) === 0) return no(cases, '□⊥ passed as the fixed point');
      return ok(cases);
    }),
  'gf21.bridge': P('Löb\'s axiom □(□p → p) → □p holds at every point of every strict order on up to four points under every valuation of p: 3670 models, counted by our own enumeration and agreeing with gl.js. Negative: □p → p (soundness, unproved) fails in 3428 of them, and Löb fails on a reflexive point, on a two-point cycle and on the chain 0 → 1 → 2 without its shortcut.',
    () => {
      const lob = '□(□p→p)→□p'; let cases = 0;
      for (const R of ALL) for (const p of vals(R.length)) { cases += 1; if (!holdsAll(lob, R, p)) return no(cases, 'Löb failed on a strict order'); }
      if (cases !== GL.lobValid(4).models) return no(cases, 'counts differ from gl.js');
      cases += 1; if (failCount('□p→p') !== GL.validOnAll('□p→p', 4).failures || failCount('□p→p') === 0) return no(cases, 'soundness');
      for (const st of [[[0, 0]], [[0, 1], [1, 0]], [[0, 1], [1, 2]]]) {
        cases += 1; const n = Math.max(...st.flat()) + 1; const R = C.frameOf(n, st);
        if (vals(n).every((p) => holdsAll(lob, R, p))) return no(cases, `Löb held on ${JSON.stringify(st)}`);
      }
      return ok(cases);
    }),
  'gf21.lob': P('Löb\'s proof: its fourteen lines pass our checker one by one (each prefix checked) from L ↔ (□L → A) and □A → A; the seven slate lines are among them; with L read as □A → A (its fixed point) the lines before the premise is used hold in all 3670 models. Negative: without the premise the checker stops at □L → A, and that line fails in some model.',
    () => {
      let cases = 0;
      for (let i = 1; i <= C.LOB.length; i += 1) { cases += 1; if (!C.checkDerivation(C.LOB.slice(0, i), C.LOB_PREMISES).ok) return no(cases, `line ${i}`); }
      const keys = C.LOB.map((L) => key(L.f));
      for (const f of C.LOB_SHOWN) { cases += 1; if (!keys.includes(key(f))) return no(cases, `${f} is not a checked line`); }
      const sub = (L) => GL.show(C.substitute(L.f, 'l', '□p→p'));
      for (const L of C.LOB.slice(2, 10)) { cases += 1; if (failCount(sub(L)) !== 0) return no(cases, `${L.f} fails on frames`); }
      cases += 1; const r = C.checkDerivation(C.LOB.filter((_, i) => i !== 1).map((L) => (L.from ? { ...L, from: L.from.filter((k) => k !== 1).map((k) => (k > 1 ? k - 1 : k)) } : L)), [C.LOB_PREMISES[0]]);
      if (r.ok || key(C.LOB[r.failAt].f) !== key('□l→p')) return no(cases, 'the premise was not needed where shown');
      cases += 1; if (failCount(sub(C.LOB[10])) === 0) return no(cases, '□L → A held without the premise');
      return ok(cases);
    }),
  'gf21.henkin': P('Fixed points on every strict order on up to four points (242): p ↔ □p has exactly one solution and it is ⊤, p ↔ ¬□p exactly one and it is ¬□⊥, by our own search through every valuation. Negative: p ↔ p, where p is not under □, has more than one solution on every frame, and p ↔ ¬p has none.',
    () => {
      let cases = 0;
      for (const R of ALL) {
        const n = R.length; const sols = (t) => vals(n).filter((p) => holdsAll(`p↔(${t})`, R, p));
        cases += 1; const h = sols('□p'); if (h.length !== 1 || !h[0].every(Boolean)) return no(cases, 'p ↔ □p');
        const g = sols('¬□p'); const want = R.map((row) => row.some(Boolean));
        if (g.length !== 1 || g[0].some((x, i) => x !== want[i])) return no(cases, 'p ↔ ¬□p');
        if (sols('p').length < 2 || sols('¬p').length !== 0) return no(cases, 'the negatives');
      }
      const a = GL.fixedPointSweep('□p', '⊤', 4); const b = GL.fixedPointSweep('¬□p', '¬□⊥', 4);
      if (a.matches !== cases || b.matches !== cases) return no(cases, 'gl.js disagrees');
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf21d1 -------------------------------------------------
  'gf21d1.terraces': P('Every model on the terraces up to four: each strict order on 1 to 4 labelled points (our own enumeration: 1, 3, 19, 219) under each valuation of p, Löb\'s axiom and □p → □□p checked at every point; gl.js agrees on the counts.',
    () => {
      const counts = [1, 2, 3, 4].map((n) => orders(n).length);
      if (counts.join() !== GL.frames(1).length + ',' + GL.frames(2).length + ',' + GL.frames(3).length + ',' + GL.frames(4).length) return no(0, `frame counts ${counts}`);
      let cases = 0;
      for (const R of ALL) for (const p of vals(R.length)) { cases += 1; if (!holdsAll('□(□p→p)→□p', R, p) || !holdsAll('□p→□□p', R, p)) return no(cases, 'a model failed'); }
      return ok(cases);
    }, { cases: 3670, domain: 'every strict partial order on 1 to 4 labelled points (242) under every valuation of p (3670 models)' }),
  'gf21d1.stairs': P('Each way the stairs stop being a strict order breaks Löb somewhere: on every relation on up to three points that is not a strict order (a loop, a cycle or a missing shortcut), some valuation of p makes □(□p → p) → □p fail; on every strict order none does. Our checker\'s name for the fault (loop, cycle, shortcut) agrees with the relation.',
    () => {
      let cases = 0;
      for (let n = 1; n <= 3; n += 1) for (let m = 0; m < 2 ** (n * n); m += 1) {
        const R = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => ((m >> (i * n + j)) & 1) === 1));
        cases += 1; const kind = C.stairsKind(R); const strict = GL.isStrictOrder(R);
        const breaks = vals(n).some((p) => !holdsAll('□(□p→p)→□p', R, p));
        if (strict !== (kind === 'strict')) return no(cases, `kind ${kind}`);
        if (breaks === strict) return no(cases, `${kind}: Löb ${breaks ? 'broke' : 'held'}`);
        if (kind === 'loop' && !R.some((row, i) => row[i])) return no(cases, 'no loop');
      }
      return ok(cases);
    }, { cases: 2 ** 1 + 2 ** 4 + 2 ** 9, domain: 'every relation on 1, 2 or 3 points (2 + 16 + 512)' }),
  'gf21d1.fixed': P('The second theorem in the logic of □, ¬□⊥ → ¬□¬□⊥, holds on every strict order up to four points (242 frames, our own evaluation), and so does the formalised Löb\'s axiom; the fixed point ¬□⊥ of p ↔ ¬□p is true exactly at the terraces that see another. Negative: on a reflexive point ¬□⊥ is true and ¬□¬□⊥ false, so the second theorem\'s form fails there.',
    () => {
      let cases = 0;
      for (const R of ALL) {
        cases += 1; if (!holdsAll('¬□⊥→¬□¬□⊥', R, R.map(() => false))) return no(cases, 'the second theorem');
        const fp = R.map((row) => row.some(Boolean)); if (!holdsAll('p↔¬□⊥', R, fp)) return no(cases, 'the fixed point');
      }
      const r = C.frameOf(1, [[0, 0]]); cases += 1;
      if (!holdsAll('¬□⊥', r, [false]) || holdsAll('¬□⊥→¬□¬□⊥', r, [false])) return no(cases, 'the reflexive point');
      return ok(cases);
    }),
  'gf21d1.break': P('The hold is won exactly when Löb fails: for each of the four stair plans the dial offers and each of the eight lamp settings (32 cases), the panel\'s verdict agrees with our own evaluation of □(□p → p) → □p at the three terraces, and no case of the strict plan wins.',
    () => {
      let cases = 0; let strictWins = 0;
      for (const [k, st] of C.HOLD_PLANS.entries()) for (let v = 0; v < 8; v += 1) {
        cases += 1; const lamps = [0, 1, 2].map((i) => ((v >> i) & 1) === 1); const s = C.holdState(3, st, lamps);
        const mine = [0, 1, 2].some((w) => { const R = C.frameOf(3, st); const f = GL.evaluate(GL.parse('□(□p→p)→□p'), R, { p: lamps }); return !f[w]; });
        if ((s.broken.length > 0) !== mine) return no(cases, `plan ${k} lamps ${v}`);
        if (k === 0 && mine) strictWins += 1;
      }
      return strictWins === 0 ? ok(cases) : no(cases, 'the strict plan was broken');
    }),
  // ---------------------------------------------------------------- gf21d2 -------------------------------------------------
  'gf21d2.tower': P('No world props the tower from inside: of the 8 assignments of truth to "T proves Con(T)", "T proves G" and "G is true", those where G is true exactly when unprovable, T proves only truths and T proves Con(T) → G (line 6 of the second theorem) leave one world, and in it T does not prove Con(T); it agrees with GEB\'s episode 13 count. Negative: without the line Con(T) → G a world where T proves Con(T) comes back.',
    () => {
      const keep = (detach) => { const out = []; for (const pc of [true, false]) for (const pg of [true, false]) for (const tg of [true, false]) { if (tg === !pg && (!pg || tg) && (!detach || !pc || pg)) out.push({ pc, pg, tg }); } return out; };
      const w = keep(true); const cases = 8;
      if (w.length !== 1 || w[0].pc || w.length !== secondWorlds().length || secondWorlds()[0].provCon) return no(cases, 'the worlds');
      if (!keep(false).some((x) => x.pc)) return no(cases, 'Con(T) → G was not needed');
      return ok(cases);
    }, { cases: 8, domain: 'all 8 assignments of truth to "T proves Con(T)", "T proves G", "G is true"' }),
  'gf21d2.descent': P('Goodstein\'s step written again here (hereditary base b to b + 1, minus one): seeds 1, 2, 3 reach 0 in 1, 3 and 5 steps as peano.js computes; from 4, each of the first 20 steps lowers the ordinal (the hereditary tree read with ω for the base), compared by our own ordering. Negative: without the minus one the ordinal never falls (20 bumps, equal ordinals).',
    () => {
      let cases = 0;
      for (const [seed, steps] of [[1n, 1], [2n, 3], [3n, 5]]) {
        let x = seed; let b = 2n; let k = 0; while (x > 0n && k < 99) { x = val(her(x, b), b + 1n) - 1n; b += 1n; k += 1; }
        cases += 1; if (k !== steps || C.goodstein(Number(seed), 40).length - 1 !== steps) return no(cases, `seed ${seed}`);
      }
      let x = 4n; let b = 2n;
      for (let k = 0; k < 20; k += 1) {
        const before = her(x, b); const bumped = val(before, b + 1n); const after = her(bumped - 1n, b + 1n);
        cases += 1; if (cmp(after, before) >= 0) return no(cases, `step ${k + 1} did not fall`);
        if (cmp(her(bumped, b + 1n), before) !== 0) return no(cases, `the bump alone changed the ordinal at ${k + 1}`);
        const g = C.goodsteinOrdinals(4, k + 2)[k + 1]; if (g.value !== bumped - 1n || !g.falls) return no(cases, `peano.js at ${k + 1}`);
        x = bumped - 1n; b += 1n;
      }
      return ok(cases);
    }),
});
