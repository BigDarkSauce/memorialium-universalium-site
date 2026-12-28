/**
 * Station gf15 (book gebf): the proofs of the casts of its three films (gf15, gf15d1, gf15d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/turing.js, gf15-cinema.js, primrec.js)
 * and checks them against arithmetic written here, over a declared exhaustive domain or twenty or more cases that could fail.
 */
import { P } from '../../../dive-kit.js';
import * as T from '../../../../core/gebf/turing.js';
import * as G from '../../../../core/gebf/gf15-cinema.js';
import { configText } from '../../../../core/gebf/gf14-cinema.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const ones = (c) => c.cells.filter((x) => x === 1).length;
const at = (c, i) => G.cells(c, i, 1, 0)[0];
/** Twenty-four two-state tables spread over the 20,736 (entries chosen by a fixed arithmetic rule). */
const SAMPLE2 = Array.from({ length: 24 }, (_, k) => G.holdTable([(5 * k + 1) % 12, (7 * k + 4) % 12, (11 * k + 3) % 12, (k + 9) % 12]));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** A second simulator: a plain array tape, the table looked up by state and symbol, the halt counted as a step. */
function arrayRun(t, limit) {
  const tape = new Uint8Array(2 * limit + 3); let h = limit + 1; let q = t.start; let steps = 0; const rule = new Map(t.rules.map(([s, r, ...x]) => [`${s}${r}`, x]));
  while (q !== t.halt && steps < limit) { const x = rule.get(`${q}${tape[h]}`); if (!x) break; tape[h] = x[0]; h += x[1] === 'R' ? 1 : x[1] === 'L' ? -1 : 0; q = x[2]; steps += 1; }
  return { halted: q === t.halt, steps, ones: tape.reduce((a, b) => a + b, 0) };
}
const sameRun = (a, b) => a.halted === b.halted && a.steps === b.steps && T.tapeString(a) === T.tapeString(b);

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf15 ---------------------------------------------------
  'gf15.tape': P('The head adds: for every a, b ≤ 4 the unary adder on 1ᵃ 0 1ᵇ halts with a + b ones, and at every configuration of its run the invariant holds: in A the tape is the input with the head in the first block or on the gap; in B there are a + 1 + b ones; entering C the head is on a 1.',
    () => {
      let cases = 0;
      for (let a = 0; a <= 4; a += 1) for (let b = 0; b <= 4; b += 1) {
        cases += 1; const input = G.unaryTape(a, b); const r = T.run(T.ADDER, { tape: input, trace: true });
        if (!r.halted || r.ones !== a + b) return no(cases, `${a} + ${b}`);
        for (const c of r.configs) {
          if (c.state === 'A' && (c.head > a || input.some((s, i) => at(c, i) !== s))) return no(cases, `A at ${a} + ${b}`);
          if ((c.state === 'B' || c.state === 'C') && ones(c) !== a + 1 + b) return no(cases, `B at ${a} + ${b}`);
          if (c.state === 'C' && at(c, c.head) !== 1) return no(cases, `C at ${a} + ${b}`);
        }
      }
      return ok(cases);
    }, { cases: 25, domain: 'a, b = 0..4, every configuration of each run' }),
  'gf15.card': P('The card is the table: for twenty-four two-state tables and the adder, the copier and three busy beaver champions, decoding the encoded card gives a machine that runs exactly as the table did (halting, steps and tape) from a blank tape and from 1101.',
    () => {
      let cases = 0;
      const tables = [...SAMPLE2, T.ADDER, T.COPIER, T.CHAMPIONS.bb2.table, T.CHAMPIONS.sigma3.table, T.CHAMPIONS.bb4.table];
      for (const t of tables) for (const tape of [[], [1, 1, 0, 1]]) {
        cases += 1; const d = T.decode(T.encode(t));
        if (!sameRun(T.run(t, { tape, limit: 300 }), T.run(d, { tape, limit: 300 }))) return no(cases, T.showTable(t));
      }
      return ok(cases);
    }),
  'gf15.musicbox': P('One box runs every card: for twenty-one machine and input pairs (the adder on a + b with a, b = 1..4, the copier on 1, 11, 111, the two- and three-state champions on a blank tape) the universal machine reading the card passes through the same configurations as the machine itself, and halts when it does.',
    () => {
      let cases = 0; const pairs = [];
      for (let a = 1; a <= 4; a += 1) for (let b = 1; b <= 4; b += 1) pairs.push([T.ADDER, G.unaryTape(a, b)]);
      for (let n = 1; n <= 3; n += 1) pairs.push([T.COPIER, Array(n).fill(1)]);
      pairs.push([T.CHAMPIONS.bb2.table, []], [T.CHAMPIONS.sigma3.table, []]);
      for (const [t, tape] of pairs) {
        cases += 1; const d = T.run(t, { tape, trace: true }); const u = T.universal(T.encode(t), tape);
        if (u.halted !== d.halted || u.configs.length !== d.configs.length || u.configs.some((c, i) => configText(c) !== configText(d.configs[i]))) return no(cases, T.showTable(t));
        if (u.uSteps <= u.steps) return no(cases, 'the box took no more steps than the machine');
      }
      return ok(cases);
    }),
  'gf15.rivers': P('The springs reach one sea: for every a, b ≤ 4 the Turing adder, the primitive recursive term add, the register program and the Church numerals each give a + b, checked model by model.',
    () => {
      let cases = 0;
      for (let a = 0; a <= 4; a += 1) for (let b = 0; b <= 4; b += 1) {
        cases += 1; const s = G.sums(a, b);
        for (const k of ['tm', 'mu', 'reg', 'lambda']) if (s[k] !== a + b) return no(cases, `${k} on ${a} + ${b}`);
      }
      return ok(cases);
    }, { cases: 25, domain: 'a, b = 0..4, four models each' }),
  // ---------------------------------------------------------------- gf15d1 -------------------------------------------------
  'gf15d1.looms': P('The two looms weave one cloth: on every word over {a, b} of length 0 to 4 the two-tape palindrome checker halts exactly on palindromes, and its one-tape simulation on tracks ends in the same state with the same tapes, never in fewer steps.',
    () => {
      let cases = 0;
      for (const w of G.words(4)) {
        cases += 1; const m = T.runMulti(T.PALINDROME, [[...w], []]); const s = T.singleTape(T.PALINDROME, [[...w], []]);
        if ((m.state === T.PALINDROME.halt) !== G.isPalindrome(w) || s.state !== m.state || s.tapes.join('|') !== m.tapes.join('|') || s.singleSteps < m.steps) return no(cases, w || 'the empty word');
      }
      return ok(cases);
    }, { cases: 31, domain: 'every word over {a, b} of length 0 to 4' }),
  'gf15d1.tracks': P('One tape pays about a square: for twenty palindromes of lengths 2 to 40 the one-tape simulation takes at most 3m² + 4m steps for the m steps of two tapes, and more than m; and the traced run keeps both heads within m cells of the start after m steps.',
    () => {
      let cases = 0;
      for (let n = 2; n <= 40; n += 2) {
        cases += 1; const half = 'ab'.repeat(n).slice(0, n / 2); const word = half + [...half].reverse().join('');
        const m = T.runMulti(T.PALINDROME, [[...word], []]); const s = T.singleTape(T.PALINDROME, [[...word], []]);
        if (!(s.singleSteps <= 3 * m.steps * m.steps + 4 * m.steps && s.singleSteps > m.steps)) return no(cases, `length ${n}`);
        const tr = G.multiTrace(T.PALINDROME, [[...word], []]);
        if (tr.some((c, k) => c.heads.some((h) => Math.abs(h) > k))) return no(cases, `heads of ${word}`);
      }
      return ok(cases);
    }),
  'gf15d1.fold': P('Folding loses nothing: for the twenty-four sampled two-state tables and the two- and four-state champions, at every configuration of the first 50 steps from a blank tape, the folded tracks unfold to the same cells and the head lies on the track and cell the fold names.',
    () => {
      let cases = 0;
      for (const t of [...SAMPLE2, T.CHAMPIONS.bb2.table, T.CHAMPIONS.bb4.table]) {
        cases += 1; const r = T.run(t, { limit: 50, trace: true });
        for (const c of r.configs) {
          const f = G.fold(c); const back = (i) => (i >= 0 ? f.top[i] : f.bottom[-i - 1]) ?? 0;
          for (let i = c.low; i < c.low + c.cells.length; i += 1) if (back(i) !== at(c, i)) return no(cases, `cell ${i} of ${T.showTable(t)}`);
          const [track, k] = f.head; if ((track === 'top') !== (c.head >= 0) || (track === 'top' ? k !== c.head : k !== -c.head - 1)) return no(cases, 'head');
        }
      }
      return ok(cases);
    }),
  'gf15d1.counters': P('Two numbers hold the tape: for every a, b ≤ 4, at every configuration of the adder\'s run the two numbers give back the cells, and each step to the right doubles the left number and adds the digit left behind while the right number loses its lowest digit.',
    () => {
      let cases = 0;
      for (let a = 0; a <= 4; a += 1) for (let b = 0; b <= 4; b += 1) {
        cases += 1; const r = T.run(T.ADDER, { tape: G.unaryTape(a, b), trace: true });
        for (const [j, c] of r.configs.entries()) {
          const n = G.tapeAsNumbers(c); const t = G.numbersAsTape(n); const i = c.head - c.low;
          const left = c.cells.slice(0, Math.max(0, i)); const lstrip = left.slice(left.indexOf(1) < 0 ? left.length : left.indexOf(1));
          if (t.left.join('') !== lstrip.join('')) return no(cases, `left at ${a} + ${b}`);
          const right = c.cells.slice(Math.max(0, i)); if (t.right.join('') !== right.slice(0, t.right.length).join('') || right.slice(t.right.length).some((x) => x !== 0)) return no(cases, `right at ${a} + ${b}`);
          const nx = r.configs[j + 1];
          if (nx && nx.head === c.head + 1) { const m = G.tapeAsNumbers(nx); const written = at(nx, c.head); if (m.left !== 2n * n.left + BigInt(written) || m.right !== n.right / 2n) return no(cases, `move at ${a} + ${b}`); }
        }
      }
      return ok(cases);
    }, { cases: 25, domain: 'a, b = 0..4, every configuration of each run' }),
  'gf15d1.speed': P('Halving steps finish in under a second: for k = 1..30 the time of k steps, 1/2 + 1/4 + … + 1/2ᵏ summed exactly, equals 1 − 2⁻ᵏ and stays below 1.',
    () => {
      let cases = 0;
      for (let k = 1; k <= 30; k += 1) {
        cases += 1; let num = 0n; let den = 1n; for (let i = 1; i <= k; i += 1) { const d = 2n ** BigInt(i); num = num * d + den; den *= d; const g = gcd(num, den); num /= g; den /= g; }
        const [a, b] = G.zeno(k); if (num * b !== a * den || !(num < den)) return no(cases, `k = ${k}`);
      }
      return ok(cases);
    }, { cases: 30, domain: 'k = 1..30' }),
  // ---------------------------------------------------------------- gf15d2 -------------------------------------------------
  'gf15d2.beavers': P('The stakes are the champions\' ones: each of the five champions (one, two, three for ones, three for steps, four states), run from a blank tape by turing.run and by a second simulator written here on a plain array, halts with the same steps and ones, and those are the recorded values.',
    () => {
      let cases = 0;
      for (const ch of Object.values(T.CHAMPIONS)) {
        cases += 1; const r = T.run(ch.table, { limit: 1000 }); const s = arrayRun(ch.table, 1000);
        if (!r.halted || r.steps !== ch.steps || r.ones !== ch.ones || s.steps !== r.steps || s.ones !== r.ones) return no(cases, T.showTable(ch.table));
      }
      return ok(cases);
    }, { cases: 5, domain: 'the five champions: one and two states, three for ones and for steps, four states' }),
  'gf15d2.three': P('No three-state neighbour of the ones champion beats it: each of the eighteen tables made by changing one entry of the ones champion to another write, move or next state leaves at most 6 ones if it halts within 200 steps; and the two champions score 6 ones in 14 steps and 5 ones in 21.',
    () => {
      let cases = 0; const base = T.CHAMPIONS.sigma3.table;
      for (let e = 0; e < base.rules.length; e += 1) for (const alt of [(r) => [r[0], r[1], 1 - r[2], r[3], r[4]], (r) => [r[0], r[1], r[2], r[3] === 'L' ? 'R' : 'L', r[4]], (r) => [r[0], r[1], r[2], r[3], r[4] === 'H' ? 'A' : 'H']]) {
        cases += 1; const t = { ...base, rules: base.rules.map((r, i) => (i === e ? alt(r) : r)) }; const r = T.run(t, { limit: 200 });
        if (r.halted && r.ones > 6) return no(cases, T.showTable(t));
      }
      cases += 1; const a = T.run(base); if (a.ones !== 6 || a.steps !== 14) return no(cases, 'ones champion');
      cases += 1; const b = T.run(T.CHAMPIONS.steps3.table); if (b.ones !== 5 || b.steps !== 21) return no(cases, 'steps champion');
      return ok(cases);
    }),
  'gf15d2.search': P('The two-state ledger is right: every one of the 20,736 two-state tables, run here on a plain array for 100 steps from a blank tape, is counted; 9,784 halt, and the most steps and ones among those are 6 and 4, as turing.BB_SEARCH records.',
    () => {
      let cases = 0; let halting = 0; let maxS = 0; let maxO = 0;
      const ch = []; for (const w of [0, 1]) for (const m of ['L', 'R']) for (const q of ['A', 'B', 'H']) ch.push([w, m, q]);
      for (let i = 0; i < 12 ** 4; i += 1) {
        cases += 1; const pick = [i % 12, Math.floor(i / 12) % 12, Math.floor(i / 144) % 12, Math.floor(i / 1728)];
        const t = { start: 'A', halt: 'H', blank: 0, rules: [['A', 0], ['A', 1], ['B', 0], ['B', 1]].map(([s, r], k) => [s, r, ...ch[pick[k]]]) };
        const r = arrayRun(t, 100); if (r.halted) { halting += 1; maxS = Math.max(maxS, r.steps); maxO = Math.max(maxO, r.ones); }
      }
      const rec = T.BB_SEARCH[2]; if (halting !== rec.halting || maxS !== rec.maxSteps || maxO !== rec.maxOnes || cases !== rec.tables) return no(cases, `${halting} halting, ${maxS} steps, ${maxO} ones`);
      return ok(cases);
    }, { cases: 20736, domain: 'every two-state table, 100 steps each' }),
  'gf15d2.four': P('The stakes count the four-state champion\'s ones at every moment: at steps 0, 5, 10, … 105 and 107 of its run the ones on the traced tape equal the ones a plain array simulation holds after the same number of steps, ending at 13 ones in 107 steps with gaps between them.',
    () => {
      let cases = 0; const t = T.CHAMPIONS.bb4.table; const r = T.run(t, { trace: true });
      for (const k of [...Array.from({ length: 22 }, (_, i) => 5 * i), r.steps]) {
        cases += 1; if (ones(r.configs[k]) !== arrayRun(t, k).ones) return no(cases, `step ${k}`);
      }
      cases += 1; if (r.ones !== 13 || r.steps !== 107 || !/10*1/.test(T.tapeString(r)) || !T.tapeString(r).includes('0')) return no(cases, 'the end');
      return ok(cases);
    }),
});
