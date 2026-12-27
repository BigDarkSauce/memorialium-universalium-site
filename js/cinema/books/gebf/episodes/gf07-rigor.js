/**
 * Station gf07 (book gebf): the proofs of the casts of its three films (gf07, gf07d1, gf07d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/diagonal-pattern.js, gf07-cinema.js,
 * js/core/geb/paradox-cinema.js, quine.js) and checks them against an independent count or construction, over a declared
 * exhaustive domain or twenty or more cases that could each fail.
 */
import { P } from '../../../dive-kit.js';
import * as D from '../../../../core/gebf/diagonal-pattern.js';
import * as C from '../../../../core/gebf/gf07-cinema.js';
import * as PX from '../../../../core/geb/paradox-cinema.js';
import * as Q from '../../../../core/geb/quine.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const LIB = [(n) => n, (n) => n * n, (n) => 2 ** n, (n) => n + 3, (n) => 3 * n, (n) => n + 7, (n) => 5 * n + 1, (n) => n * n + n, () => 0, () => 10];
/** Every table rows x cols over values 0..k-1, by code. */
const allTables = (rows, cols, k) => range(k ** (rows * cols)).map((code) => range(rows).map((i) => range(cols).map((j) => Math.floor(code / k ** (i * cols + j)) % k)));
/** Has a directed graph on n nodes a cycle? By repeated removal of nodes with no outgoing edge (independent of hasCycle). */
function cyclic(n, edges) {
  let alive = new Set(range(n)); let changed = true;
  while (changed) { changed = false; for (const v of [...alive]) if (!edges.some(([a, b]) => a === v && alive.has(b))) { alive.delete(v); changed = true; } }
  return alive.size > 0;
}

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf07 ---------------------------------------------------
  'gf07.loom': P('The new thread is woven off every list: for 20 seeded lists of 4 to 8 total functions drawn from a fixed library, the new function f(n) = gₙ(n) + 1 differs from each gₙ at n (checked by evaluating gₙ(n) directly) and equals no listed function on columns 0..k − 1; and the colour loom\'s flipped diagonal is in none of its four rows.',
    () => {
      let cases = 0;
      for (let seed = 1; seed <= 20; seed += 1) {
        cases += 1; const k = 4 + (seed % 5); const rows = D.seededRows(LIB, k, seed); const r = D.diagonalEscape(rows, (v) => v + 1);
        if (!rows.every((g, n) => r.row[n] === g(n) + 1 && r.row[n] !== g(n))) return no(cases, `seed ${seed}: the new values`);
        if (rows.some((g) => range(k).every((j) => g(j) === r.row[j])) || !r.escapes) return no(cases, `seed ${seed}: the new function is listed`);
      }
      cases += 1; const colour = [[1, 0, 0, 1], [0, 0, 1, 1], [1, 1, 0, 0], [0, 1, 0, 1]]; const e = D.diagonalEscape(colour, (v) => 1 - v);
      if (C.matchRow(colour, e.row) >= 0 || e.row.join('') !== '0110') return no(cases, 'the colour loom');
      return ok(cases);
    }),
  'gf07.shuttle': P('The flip decides it, exhaustively: for every map t on three colours (27 maps) the new thread escapes every 2 × 2 table over those colours (81 tables) exactly when t leaves no colour where it was; with a fixed point some table\'s new thread is one of its rows.',
    () => {
      let cases = 0; const tables = allTables(2, 2, 3);
      for (let code = 0; code < 27; code += 1) {
        cases += 1; const map = [code % 3, Math.floor(code / 3) % 3, Math.floor(code / 9)]; const t = (v) => map[v];
        const fixed = map.some((v, i) => v === i); const all = tables.every((T) => D.escapes(T, t));
        if (all === fixed) return no(cases, `t = ${map.join('')}`);
      }
      return ok(cases);
    }, { cases: 27, domain: 'every map t on three colours, each against all 81 two-by-two tables over them' }),
  'gf07.jars': P('No jar is R, exhaustively: on all 2 + 16 + 512 = 530 membership tables on one to three jars, the row R would need (j exactly when j does not hold itself, built here by hand) equals no jar\'s row, and russellCheck counts the same 530 tables and 0 fits.',
    () => {
      let cases = 0;
      for (const n of [1, 2, 3]) for (const t of PX.tables(n)) {
        cases += 1; const r = range(n).map((j) => !t[j][j]);
        if (range(n).some((i) => range(n).every((j) => t[i][j] === r[j]))) return no(cases, `a table on ${n} jars has R`);
        if (PX.russellFits(t) !== -1) return no(cases, 'russellFits found R');
      }
      const c = D.russellCheck(3); if (c.tables !== cases || c.fits !== 0) return no(cases, 'russellCheck disagrees');
      return ok(cases);
    }, { cases: 530, domain: 'every membership table on one, two or three jars' }),
  'gf07.levels': P('Levels exist exactly when nothing holds itself round a loop: for all 512 holding relations on three jars, levelsOf gives levels (every jar strictly above what it holds) exactly when the relation has no cycle, found here by stripping jars that hold nothing still present.',
    () => {
      let cases = 0;
      for (let m = 0; m < 512; m += 1) {
        cases += 1; const edges = range(9).filter((b) => (m >> b) & 1).map((b) => [Math.floor(b / 3), b % 3]);
        const lv = PX.levelsOf(3, edges); const cyc = cyclic(3, edges);
        if ((lv === null) !== cyc) return no(cases, `relation ${m}`);
        if (lv && !edges.every(([a, b]) => lv[a] > lv[b])) return no(cases, `levels of ${m}`);
      }
      return ok(cases);
    }, { cases: 512, domain: 'every holding relation among three jars' }),
  'gf07.press': P('Quine\'s operation makes a sentence about itself: for 20 predicates, preceding "P when preceded by its quotation" by its quotation gives a sentence that describesItself; with the quotation altered, or the trigger left out, it does not; and the film\'s sentence is exactly "X" X for X its template.',
    () => {
      let cases = 0;
      const preds = ['yields falsehood', 'yields truth', 'is long', 'has many words', 'is printed', 'is quoted', 'is a sentence', 'contains a comma', 'is unprovable', 'is in English', 'is short', 'is set in type', 'names itself', 'says nothing', 'is a liar', 'is read aloud', 'is about type', 'is a template', 'is new', 'is old'];
      for (const p of preds) {
        cases += 1; const st = Q.construction(p); const s = st[3];
        if (!Q.describesItself(s)) return no(cases, `${p}: not self-describing`);
        if (Q.describesItself(Q.precede(`${st[1]} again`).replace(' again"', '"'))) return no(cases, `${p}: altered quotation`);
        if (Q.describesItself(Q.precede(p))) return no(cases, `${p}: without the trigger`);
        if (s !== `"${st[1]}" ${st[1]}`) return no(cases, `${p}: not "X" X`);
      }
      return ok(cases);
    }),
  'gf07.labels': P('Self-reference counts its fixed points: for every map from a sentence\'s value to what it then says (constant true, constant false, identity, negation), labellings counts the values v with says(v) = v as 1, 1, 2, 0; and the truth-teller and liar built as sentences in quine.consistent give 2 and 0.',
    () => {
      const maps = [[() => true, 1], [() => false, 1], [(v) => v, 2], [(v) => !v, 0]]; let cases = 0;
      for (const [f, want] of maps) { cases += 1; if (C.labellings(f) !== want) return no(cases, `map ${cases}`); }
      if (Q.consistent([{ id: 'T', of: 'T', value: true }]).length !== 2 || Q.consistent([{ id: 'L', of: 'L', value: false }]).length !== 0) return no(cases, 'quine.consistent');
      return ok(cases);
    }, { cases: 4, domain: 'every map from {true, false} to {true, false}' }),
  'gf07.words': P('The word claims are checked by counting: for 22 sentences "this sentence has N words" and "this short sentence has N words" (N = zero..ten), wordClaim says true exactly when N is the number of words counted by splitting on spaces.',
    () => {
      const N = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']; let cases = 0;
      for (const pre of ['this sentence has', 'this short sentence has']) for (let k = 0; k <= 10; k += 1) {
        cases += 1; const s = `${pre} ${N[k]} words`; const w = s.split(' ').length; const c = D.wordClaim(s);
        if (c.words !== w || c.claimed !== k || c.true !== (w === k)) return no(cases, s);
      }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf07d1 -------------------------------------------------
  'gf07d1.valve': P('No map onto Y^A when a flip exists, exhaustively for |A| = 3, |Y| = 2: each of the 512 grids g gives h(a) = 1 − g(a)(a), recomputed here, and no row of g equals h; lawvereCheck counts the same 512 maps and 512 misses.',
    () => {
      let cases = 0;
      for (const g of allTables(3, 3, 2)) {
        cases += 1; const h = range(3).map((a) => 1 - g[a][a]);
        if (g.some((row) => row.every((v, j) => v === h[j]))) return no(cases, 'a row equals h');
        if (D.fixedPointFrom(g, (v) => 1 - v) !== null) return no(cases, 'fixedPointFrom found a fixed point of negation');
      }
      const c = D.lawvereCheck(3, 2, (v) => 1 - v); if (c.maps !== cases || c.missed !== cases) return no(cases, 'lawvereCheck disagrees');
      return ok(cases);
    }, { cases: 512, domain: 'every map g from a three-element A to the functions A → {0, 1}' }),
  'gf07d1.still': P('With a still valve the constructed row settles: for all 512 grids g on three channels and t the identity, fixedPointFrom returns a row a₀ exactly when some row equals the diagonal, and then t(h(a₀)) = h(a₀) = g(a₀)(a₀); lawvereCheck\'s misses (216) are exactly the grids with no such row.',
    () => {
      let cases = 0; let none = 0; const t = (v) => v;
      for (const g of allTables(3, 3, 2)) {
        cases += 1; const diag = range(3).map((a) => g[a][a]); const has = g.some((row) => row.every((v, j) => v === diag[j])); const f = D.fixedPointFrom(g, t);
        if (has !== (f !== null)) return no(cases, 'existence');
        if (f && (t(f.value) !== f.value || f.value !== g[f.a0][f.a0])) return no(cases, 'the value');
        if (!has) none += 1;
      }
      if (D.lawvereCheck(3, 2, t).missed !== none) return no(cases, 'lawvereCheck count');
      return ok(cases);
    }, { cases: 512, domain: 'every grid g on a three-element A into {0, 1}, with t the identity' }),
  // ---------------------------------------------------------------- gf07d2 -------------------------------------------------
  'gf07d2.lanterns': P('A ring has no consistent lighting exactly when an odd number of its links say "the next is dark": all 2 + 4 + … + 256 = 510 link patterns on rings of 1 to 8 lanterns, each walked round by hand from both starts and compared with ringLightings.',
    () => { const r = C.parityHolds(8, D.ringLightings); return r.agree === r.patterns ? ok(r.patterns) : no(r.patterns, `${r.patterns - r.agree} patterns disagree`); },
    { cases: 510, domain: 'every link pattern on rings of one to eight lanterns' }),
  'gf07d2.adjectives': P('"Heterological" is no adjective of the list: on the 20 adjectives, the table "adjective i describes the spelling of adjective j" has a flipped diagonal (heterological) that differs from each adjective\'s row at that adjective\'s own column, and both suppositions about "heterological" force their opposite.',
    () => {
      const A = PX.ADJECTIVES; const T = A.map((a) => A.map((b) => a.test(b.spelled))); const e = D.diagonalEscape(T, (v) => !v); let cases = 0;
      for (let i = 0; i < A.length; i += 1) { cases += 1; if (T[i][i] === e.row[i] || e.firstDifference[i] < 1) return no(cases, A[i].word); }
      if (!PX.heterologicalHorns().every((h) => h.contradiction && h.forces !== h.suppose)) return no(cases, 'the horns');
      return ok(cases);
    }),
  'gf07d2.berry': P('Berry\'s count is right: for 24 small cases (2 to 5 symbols, lengths 0 to 5) phraseBound equals the number of strings built one by one; and the film\'s phrase is under sixty characters.',
    () => {
      let cases = 0;
      for (let k = 2; k <= 5; k += 1) for (let L = 0; L <= 5; L += 1) {
        cases += 1; let layer = ['']; let count = 1; for (let i = 1; i <= L; i += 1) { layer = layer.flatMap((s) => range(k).map((c) => s + c)); count += layer.length; }
        if (C.phraseBound(k, L) !== BigInt(count)) return no(cases, `${k} symbols, length ${L}`);
      }
      if ([...'the smallest number not definable in under sixty characters'].length >= 60) return no(cases, 'the phrase is too long');
      return ok(cases);
    }),
});
