/**
 * Station gf16 (book gebf): the proofs of the casts of its three films (gf16, gf16d1, gf16d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/halting.js, gf16-cinema.js, turing.js)
 * and checks them against arithmetic written here, over a declared exhaustive domain or twenty or more cases that could fail.
 */
import { P } from '../../../dive-kit.js';
import * as H from '../../../../core/gebf/halting.js';
import * as G from '../../../../core/gebf/gf16-cinema.js';
import * as T from '../../../../core/gebf/turing.js';
import { twoStateMachines } from '../../../../core/geb/halting-cinema.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
/** The six toys by arithmetic, written here apart from halting.js: does toy k halt on input x? */
const TOY_HALTS = [() => true, () => false, (x) => x % 2 === 0, (x) => x >= 2, (x) => x === 0, (x) => x % 2 === 1];
const unary = (a, b) => [...Array(a).fill(1), 0, ...Array(b).fill(1)];
const trim = (r) => { const c = [...r.cells]; while (c.length && c[0] === 0) c.shift(); while (c.length && c.at(-1) === 0) c.pop(); return c.join(''); };

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf16 ---------------------------------------------------
  'gf16.ledger': P('The flipped diagonal is in no row: for twenty windows of six inputs (x = o..o + 5, o = 0..19), the six toys\' halting rows computed by halting.table agree with the toys\' arithmetic, and the row D that flips the diagonal differs from row e at column e for every e, so D equals none of the six rows; at o = 0 the diagonal is 101101 and D 010010.',
    () => {
      let cases = 0;
      for (let o = 0; o < 20; o += 1) {
        cases += 1; const inputs = Array.from({ length: 6 }, (_, i) => o + i); const rows = H.table(H.TOYS, inputs, 100);
        for (let e = 0; e < 6; e += 1) for (let c = 0; c < 6; c += 1) if (rows[e][c] !== (TOY_HALTS[e](inputs[c]) ? 1 : 0)) return no(cases, `toy ${e} on ${inputs[c]}`);
        const D = rows.map((r, e) => 1 - r[e]);
        if (rows.some((r, e) => r[e] === D[e]) || rows.some((r) => r.every((v, c) => v === D[c]))) return no(cases, `window ${o}`);
        if (o === 0 && (rows.map((r, e) => r[e]).join('') !== '101101' || D.join('') !== '010010')) return no(cases, 'the sample');
      }
      return ok(cases);
    }),
  'gf16.refute': P('Every rule of thumb is wrong about its own D: for each of the twenty deciders, D is built from it and run on its own code with a budget past the rule\'s cost; D halts exactly when the rule said it loops, and while the rule is still simulating (budget at most its cost) D has not halted.',
    () => {
      let cases = 0;
      for (const d of H.DECIDERS) {
        cases += 1; const D = H.diagonalProgram(d); const says = d.decide(D, D);
        const after = D.run(D, d.cost + 50); const during = D.run(D, d.cost);
        if (after.halted !== (says === 0) || during.halted || !G.tryDecider(d).wrong) return no(cases, d.name);
      }
      return ok(cases);
    }),
  'gf16.lock': P('The lock carries the answer: for twenty adder inputs 1ᵃ 0 1ᵇ (a = 0..4, b = 0..3), eₓ started on a blank tape halts as the adder does on x, with the same tape, exactly 2|x| steps later; and for all 36 pairs of a toy e and an input x = 0..5, Rice\'s g(e, x) halts on 0 exactly when e halts on x.',
    () => {
      let cases = 0;
      for (let a = 0; a <= 4; a += 1) for (let b = 0; b <= 3; b += 1) {
        cases += 1; const x = unary(a, b); const direct = T.run(T.ADDER, { tape: x }); const blank = T.run(H.reduceToBlank(T.ADDER, x));
        if (blank.halted !== direct.halted || blank.steps !== direct.steps + 2 * x.length || trim(blank) !== trim(direct) || trim(direct).length !== a + b) return no(cases, `${a} + ${b}`);
      }
      H.TOYS.forEach((e, k) => G.SAMPLE_INPUTS.forEach((x) => { if (cases < 0) return; cases += 1; if (G.riceProgram(e, x, H.TOYS[0]).run(0, 100).halted !== TOY_HALTS[k](x)) cases = -cases; }));
      return cases < 0 ? no(-cases, 'a Rice pair') : ok(cases);
    }, { cases: 56, domain: 'adder inputs a = 0..4, b = 0..3 (20) and every toy with x = 0..5 (36)' }),
  'gf16.painters': P('The figure painter is right and the dovetail is fair: for r = 1..20 the schedule has r(r + 1)/2 steps, each pair (c, s) with c + s ≤ r once; and on our sheet of 36 programs, dovetailing for 72 rounds paints exactly those e with e mod 6 in {0, 2, 3, 5} (they halt on e), each at round e + s + 1 where s is its own step count, and never paints the others.',
    () => {
      let cases = 0;
      for (let r = 1; r <= 20; r += 1) {
        cases += 1; const sch = H.dovetail(r); const keys = new Set(sch.map(([c, s]) => `${c},${s}`));
        if (sch.length !== (r * (r + 1)) / 2 || keys.size !== sch.length || sch.some(([c, s]) => c + s > r || s < 1)) return no(cases, `round ${r}`);
      }
      const progs = G.listed(36); const found = new Map(G.paintRounds(progs, 72).map((f) => [f.e, f.round]));
      for (let e = 0; e < 36; e += 1) {
        cases += 1; const k = e % 6; const member = [0, 2, 3, 5].includes(k); const steps = k === 0 ? 0 : k === 3 ? 3 : e;
        if (found.has(e) !== member || (member && found.get(e) !== e + steps + 1)) return no(cases, `cell ${e}`);
      }
      return ok(cases);
    }, { cases: 56, domain: 'r = 1..20 and the 36 cells of our sheet' }),
  // ---------------------------------------------------------------- gf16d1 -------------------------------------------------
  'gf16d1.notary': P('The sentences carry the run, and need every clause: for twenty machine and input pairs (none moving left of cell 0), the facts derived from the sentences of τ alone (read back from their text, the tape rebuilt from nothing at each step through φ, "every other cell keeps its symbol") equal turing.run\'s configuration at every step, and the halting state is reached exactly at the halting step; with φ struck from the rules, or the order sentences struck, no halting machine of the twenty reaches its halting state; and for three machines that never halt, every sentence of τ is true in their real run over 20 steps and 12 cells while α is false.',
    () => {
      let cases = 0; const pairs = [];
      for (let a = 0; a <= 3; a += 1) for (let b = 0; b <= 2; b += 1) pairs.push([T.ADDER, unary(a, b)]);
      pairs.push([T.COPIER, [1]], [T.COPIER, [1, 1]], [T.COPIER, [1, 1, 1]], [T.CHAMPIONS.sigma3.table, []], [H.CONTRARY, []], [G.THEORY_MACHINES[2].table, [1]], [G.THEORY_MACHINES[3].table, [0, 1, 1]], [G.THEORY_MACHINES[4].table, [1, 0]]);
      for (const [m, x] of pairs) {
        cases += 1; if (G.leftFromZero(m, x)) return no(cases, `${T.showTable(m)} moves left of cell 0`);
        const r = T.run(m, { tape: x, trace: true, limit: 60 }); const sent = G.tau(m, x);
        for (let n = 0; n < r.configs.length; n += 1) {
          const c = r.configs[n]; const f = G.chainFacts(sent, n);
          if (f.state !== c.state || f.head !== c.head + 1) return no(cases, `${T.showTable(m)} at ${n}`);
          for (let i = c.low; i < c.low + c.cells.length; i += 1) if (String(f.cells.get(i + 1)) !== String(c.cells[i - c.low])) return no(cases, `cell ${i} at ${n}`);
        }
        const end = G.chainFacts(sent, r.steps + 1);
        if ((end.haltedAt !== undefined) !== r.halted || (r.halted && end.haltedAt !== r.steps)) return no(cases, `halting of ${T.showTable(m)}`);
        if (r.halted && r.steps > 1) {
          const noPhi = { ...sent, rules: sent.rules.map((t) => t.replace(/ ∧ φ\(x′?, y\)/u, '')) }; const noOrder = { ...sent, order: [] };
          if (G.chainFacts(noPhi, r.steps + 1).haltedAt !== undefined || G.chainFacts(noOrder, r.steps + 1).haltedAt !== undefined) return no(cases, `a clause was not needed for ${T.showTable(m)}`);
        }
      }
      for (const [m, x] of [[H.CONTRARY, []], [G.THEORY_MACHINES[2].table, [1]], [G.THEORY_MACHINES[4].table, [1, 0]]]) {
        cases += 1; const v = G.trueInRun(m, x, G.tau(m, x));
        if (!(v.start && v.order && v.rules && !v.alpha)) return no(cases, `the real run of ${T.showTable(m)} is not a counter-model`);
      }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf16d2 -------------------------------------------------
  'gf16d2.logbook': P('The toy theory is sound and incomplete: for the six logbook machines and the first twenty two-state tables that start by moving, whenever it proves "e never halts on e" the machine has not halted after 3000 steps; and two of the six logbook machines never halt (no rule leads to H) while it stays silent about them.',
    () => {
      let cases = 0;
      const extra = twoStateMachines().filter((m) => m.rules[0][3] === 'R').slice(0, 20).map((m) => ({ ...m, blank: 0 }));
      const all = [...G.THEORY_MACHINES.map((m) => m.table), ...extra];
      for (const [i, m] of all.entries()) {
        cases += 1; const e = i % 6;
        if (G.toyTheory(m, e) === 'proves' && T.run(m, { tape: G.ownTape(e), limit: 3000 }).halted) return no(cases, T.showTable(m));
      }
      const missing = G.THEORY_MACHINES.filter((m, e) => G.unreachableHalt(m.table) && G.toyTheory(m.table, e) === 'silent');
      cases += 1; if (missing.length !== 2 || missing.some((m, k) => T.run(m.table, { tape: G.ownTape(k), limit: 3000 }).halted)) return no(cases, 'the missing entries');
      return ok(cases);
    }),
});
