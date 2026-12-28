/**
 * Station gf12 (book gebf): the proofs of the casts of its three films (gf12, gf12d1, gf12d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/automata.js, gf12-cinema.js,
 * induction.js, js/core/geb/rtn.js) and checks them against a count or construction written here, over a declared exhaustive
 * domain or twenty or more cases that could each fail.
 */
import { P } from '../../../dive-kit.js';
import * as A from '../../../../core/gebf/automata.js';
import * as C from '../../../../core/gebf/gf12-cinema.js';
import * as R from '../../../../core/geb/rtn.js';
import { catalan, balanced } from '../../../../core/gebf/induction.js';
import { TREES } from './gf12-trees.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const inAnBn = (s) => { const m = /^(a*)(b*)$/.exec(s); return Boolean(m) && m[1].length === m[2].length; };
const words = (n, ab = 'ab') => Array.from({ length: 2 ** n }, (_, k) => [...Array(n)].map((_, i) => ab[(k >> i) & 1]).join(''));

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf12 ---------------------------------------------------
  'gf12.turntable': P('The stop is the remainder: for every numeral of 0..255 the disc of the divider by 3 ends at the value mod 3, tracked here by running the value itself (v → 2v + b) beside the disc at every symbol, not only at the end; and the machine accepts exactly the multiples of 3.',
    () => {
      const d = A.modDfa(3); let cases = 0;
      for (let n = 0; n < 256; n += 1) {
        cases += 1; const w = n.toString(2); const tr = A.runDfa(d, w); let v = 0;
        for (const [i, c] of [...w].entries()) { v = 2 * v + Number(c); if (tr.trace[i] !== v % 3) return no(cases, `${w} at symbol ${i + 1}`); }
        if (tr.accepted !== (n % 3 === 0)) return no(cases, `verdict ${n}`);
      }
      return ok(cases);
    }, { cases: 256, domain: 'every binary numeral of 0..255' }),
  'gf12.house': P('The repeated room is a loop that pumps: for every word of length 3 to 7 over {0, 1} read by the divider by 3 (3 states), the first repeat among the first 4 states gives x, y, z with |xy| ≤ 3 and |y| ≥ 1, and x yⁱ z gets the same verdict as the word for i = 0..4; and for p = 1..20 every admissible split of aᵖbᵖ leaves aⁿbⁿ when pumped to x y² z (1540 splits).',
    () => {
      const d = A.modDfa(3); let cases = 0;
      for (let n = 3; n <= 7; n += 1) for (const w of words(n, '01')) {
        cases += 1; const s = C.pumpSplit(d, w); if (s.x.length + s.y.length > 3 || !s.y.length || s.x + s.y + s.z !== w) return no(cases, `split ${w}`);
        const v = A.runDfa(d, w).accepted; for (let i = 0; i <= 4; i += 1) if (A.runDfa(d, s.x + s.y.repeat(i) + s.z).accepted !== v) return no(cases, `${w} pumped ${i}`);
      }
      for (let p = 1; p <= 20; p += 1) { const r = A.pumpRefute(p); cases += r.splits; if (r.failures !== r.splits || r.splits !== (p * (p + 1)) / 2) return no(cases, `p = ${p}`); }
      return ok(cases);
    }, { cases: 8 + 16 + 32 + 64 + 128 + 1540, domain: 'every word of length 3 to 7 over {0, 1}, and every split of aᵖbᵖ for p = 1 to 20' }),
  'gf12.plates': P('The plate stack decides aⁿbⁿ: on all 127 strings over {a, b} of length 0 to 6 the pushdown machine accepts exactly the members of aⁿbⁿ, and on every accepted one the depth after each letter is the number of a\'s read minus the number of b\'s read.',
    () => {
      let cases = 0;
      for (let n = 0; n <= 6; n += 1) for (const w of words(n)) {
        cases += 1; const r = A.pda(A.ANBN, w); if (r.accepted !== inAnBn(w)) return no(cases, w);
        if (r.accepted) { let d = 0; for (const [i, c] of [...w].entries()) { d += c === 'a' ? 1 : -1; if (r.trace[i] !== d) return no(cases, `depth ${w}`); } }
      }
      return ok(cases);
    }, { cases: 127, domain: 'every string over {a, b} of length 0 to 6' }),
  'gf12.grammar': P('The stack holds what is left to derive: for all 127 strings over {a, b} of length 0 to 6, the grammar-to-stack machine for S → aSb | ε accepts exactly the strings S derives, and after every move the input read followed by the stack is a sentential form of a leftmost derivation (aᵏSbᵏ, or aᵏbʲ once S is gone).',
    () => {
      let cases = 0;
      for (let n = 0; n <= 6; n += 1) for (const w of words(n)) {
        cases += 1; const r = C.anbnRun(w); if (r.accepted !== C.anbnGrammar(w) || r.accepted !== inAnBn(w)) return no(cases, w);
        for (const m of r.moves) { const f = m.read + m.stack.join(''); if (!/^a*(Sb*|b*)$/.test(f) || (f.includes('S') && f.split('S')[0].length !== f.split('S')[1].length)) return no(cases, `form ${f} on ${w}`); }
      }
      return ok(cases);
    }, { cases: 127, domain: 'every string over {a, b} of length 0 to 6' }),
  // ---------------------------------------------------------------- gf12d1 -------------------------------------------------
  'gf12d1.roots': P('Each balanced string has one root system: for n = 1..8 pairs the trees of S → (S)S | ε counted on the grammar equal the balanced strings counted by brute force and the Catalan numbers; and on every string of length 2 to 10 over ( and ), the trees counted by splitting the string are 1 exactly when it is balanced, else 0.',
    () => {
      let cases = 0;
      for (let n = 1; n <= 8; n += 1) { cases += 1; if (A.grammarTrees(n) !== A.countBalanced(2 * n) || A.grammarTrees(n) !== catalan(n)) return no(cases, `n = ${n}`); }
      for (let len = 2; len <= 10; len += 2) for (const s of words(len, '()')) { cases += 1; if (C.treesPS(s) !== (balanced(s) ? 1 : 0)) return no(cases, s); }
      return ok(cases);
    }, { cases: 8 + 4 + 16 + 64 + 256 + 1024, domain: 'n = 1 to 8, and every string of even length 2 to 10 over ( and )' }),
  'gf12d1.trees': P('The drawn root systems are true trees of their grammars: each node of each drawn tree splits by one rule of its grammar (checked against the rule list), its tips spell the string drawn under it, and the number of drawn trees for 2 + 2 × 2 under each grammar equals the parses counted by automata.countParses.',
    () => {
      let cases = 0;
      for (const t of TREES) {
        const nodes = []; const walk = (x) => { nodes.push(x); (x.kids ?? []).forEach(walk); }; walk(t.root);
        for (const x of nodes) { if (!x.kids) continue; cases += 1; const rhs = x.kids.map((k) => k.sym); if (!t.grammar[x.sym]?.some((r) => r.join(' ') === rhs.join(' '))) return no(cases, `${t.id}: ${x.sym} → ${rhs.join(' ')}`); }
        const tips = nodes.filter((x) => !x.kids).map((x) => x.sym).filter((s) => s !== 'ε').join(''); cases += 1; if (tips !== t.yields) return no(cases, `${t.id} spells ${tips}`);
      }
      const amb = TREES.filter((t) => t.kind === 'amb').length; const prec = TREES.filter((t) => t.kind === 'prec').length;
      cases += 1; if (amb !== A.countParses(A.AMBIGUOUS, A.tokenize('2+2×2')) || prec !== A.countParses(A.PRECEDENCE, A.tokenize('2+2×2'))) return no(cases, 'tree counts');
      return cases >= 20 ? ok(cases) : no(cases, 'fewer than 20 nodes checked');
    }),
  'gf12d1.ambiguity': P('The layered grammar removes the ambiguity without changing the language: on every string of 1 to 7 symbols over {2, +, ×} the ambiguous grammar parses it exactly when the layered one does, and the layered one never gives more than one tree; the ambiguous grammar gives two or more somewhere.',
    () => {
      let cases = 0; let seenTwo = false; const al = ['2', '+', '×'];
      for (let n = 1; n <= 7; n += 1) for (let k = 0; k < 3 ** n; k += 1) {
        const t = [...Array(n)].map((_, i) => al[Math.floor(k / 3 ** i) % 3]); cases += 1;
        const a = A.countParses(A.AMBIGUOUS, t); const p = A.countParses(A.PRECEDENCE, t);
        if ((a > 0) !== (p > 0) || p > 1) return no(cases, t.join('')); if (a > 1) seenTwo = true;
      }
      return seenTwo ? ok(cases) : no(cases, 'no ambiguous string found');
    }, { cases: 3 + 9 + 27 + 81 + 243 + 729 + 2187, domain: 'every string of 1 to 7 symbols over {2, +, ×}' }),
  'gf12d1.networks': P('The network\'s stack is the bracket depth: for every balanced string of 1 to 5 pairs the bracket network accepts it, and after each read its stack holds one network more than the brackets open at that point; every unbalanced string of length 2 to 8 is refused.',
    () => {
      let cases = 0;
      for (let len = 2; len <= 10; len += 2) for (const s of words(len, '()')) {
        if (len > 8 && !balanced(s)) continue;
        cases += 1; const p = R.parse(A.BRACKETS_RTN, R.tokens(s)); if (p.ok !== balanced(s)) return no(cases, s);
        if (p.ok) { const st = R.stacks(p.trace); let open = 0; for (const [i, e] of p.trace.entries()) if (e.type === 'read') { if (e.sym === ')') open -= 1; if (st[i].length !== open + 1) return no(cases, `depth ${s}`); if (e.sym === '(') open += 1; } }
      }
      return ok(cases);
    }, { cases: 4 + 16 + 64 + 256 + 42, domain: 'every string over ( and ) of length 2 to 8, and every balanced one of length 10' }),
  // ---------------------------------------------------------------- gf12d2 -------------------------------------------------
  'gf12d2.tape': P('Two stacks are a tape: for 24 runs (tapes of 1 to 6 cells, every head position, moves R, L, W0, W1 in a fixed cycle of lengths 3 to 14), the cell read through the two stacks after every move equals the cell read on a tape moved and written directly.',
    () => {
      let cases = 0; const OPS = ['R', 'W1', 'L', 'L', 'W0', 'R', 'R', 'W1', 'L'];
      for (let j = 0; j < 24; j += 1) {
        cases += 1; const n = 1 + (j % 6); const cells = Array.from({ length: n }, (_, i) => (i * 7 + j) % 2); const head = j % n;
        const ops = Array.from({ length: 3 + (j % 12) }, (_, i) => OPS[(i + j) % OPS.length]);
        const a = A.twoStackTape(cells, head, ops).map((s) => s.current); const b = C.tapeDirect(cells, head, ops);
        if (a.join() !== b.join()) return no(cases, `run ${j}`);
      }
      return ok(cases);
    }),
  'gf12d2.ladder': P('The second landing reaches what the first cannot: no machine of 1 to 3 states over {a, b} (every transition table and accepting set, start at state 0) agrees with aⁿbⁿ on all strings of length 0 to 8, while the plate machine agrees on all 511 of them.',
    () => {
      let cases = 1; if (![...Array(9).keys()].flatMap((n) => words(n)).every((w) => A.pda(A.ANBN, w).accepted === inAnBn(w))) return no(cases, 'the plate machine'); const tests = []; for (let n = 0; n <= 8; n += 1) tests.push(...words(n));
      for (let q = 1; q <= 3; q += 1) for (let t = 0; t < q ** (2 * q); t += 1) for (let f = 0; f < 2 ** q; f += 1) {
        cases += 1; const delta = {}; for (let s = 0; s < q; s += 1) delta[s] = { a: Math.floor(t / q ** (2 * s)) % q, b: Math.floor(t / q ** (2 * s + 1)) % q };
        const dfa = { start: 0, accept: [...Array(q).keys()].filter((s) => (f >> s) & 1), delta };
        if (tests.every((w) => A.runDfa(dfa, w).accepted === inAnBn(w))) return no(cases, `a ${q}-state machine agrees`);
      }
      return ok(cases);
    }, { cases: 1 + 2 + 64 + 5832, domain: 'every machine of 1 to 3 states over {a, b} with start 0, and the plate machine' }),
});
