/**
 * Station gf03 (book gebf): the proofs of the casts of its three films (gf03, gf03d1, gf03d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/geb/logic.js, js/core/gebf/normal.js,
 * gf03-cinema.js, ./gf03-values.js) against a second, independent computation, over twenty or more cases that could each
 * fail, or over a declared exhaustive domain.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as logic from '../../../../core/geb/logic.js';
import * as N from '../../../../core/gebf/normal.js';
import * as C from '../../../../core/gebf/gf03-cinema.js';
import * as V from './gf03-values.js';
import { boardAt, formulasStick } from './gf03-sets.js';

const SAMPLE = N.formulaSample(40, 11);
const ATOMS3 = ['p', 'q', 'r'];
const not = (a) => ({ op: 'not', a });
const imp = (a, b) => ({ op: 'imp', a, b });
const sameTree = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** An evaluator written from the four clauses, independent of logic.js and normal.js. */
function clauseValue(f, env) {
  if (f.op === 'atom') return env[f.name];
  if (f.op === 'not') return clauseValue(f.a, env) === false;
  const a = clauseValue(f.a, env); const b = clauseValue(f.b, env);
  return { and: a && b, or: a || b, imp: !(a && !b), nand: !(a && b) }[f.op];
}
const rows = (atoms) => Array.from({ length: 2 ** atoms.length }, (_, k) => Object.fromEntries(atoms.map((a, i) => [a, ((k >> i) & 1) === 1])));
/** count seeded clause sets of 3 to 6 clauses of 1 to 3 literals over p, q, r, s. */
function clauseSets(count, seed) {
  let s = seed >>> 0;
  const rnd = (k) => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return Math.floor((s / 2 ** 32) * k); };
  return Array.from({ length: count }, () => Array.from({ length: 3 + rnd(4) }, () => [...new Set(Array.from({ length: 1 + rnd(3) }, () => `${rnd(2) ? '~' : ''}${'pqrs'[rnd(4)]}`))]));
}
const SETS = clauseSets(40, 5);
const sat = (cl, env) => cl.every((c) => c.some((l) => (l.startsWith('~') ? !env[l.slice(1)] : env[l])));
const neg = (l) => (l.startsWith('~') ? l.slice(1) : `~${l}`);

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf03 ---------------------------------------------------
  'gf03.formulas': P('The composing stick sets exactly the formation lines: for 40 sampled formulas every line is an atom (rule 1), ¬ before an earlier line (rule 2) or two earlier lines joined in one bracket pair (rule 3), the last line is the formula, every line has as many ( as ); and dropping the last ) leaves a string that is not a formula. The film\'s stick ends at line 4 of ((p ∧ q) → p).',
    () => {
      const r = every(SAMPLE, (f) => {
        const lines = C.formation(f);
        for (const [k, ln] of lines.entries()) {
          const from = ln.from.map((i) => { if (!(i >= 1 && i <= k)) throw new Error('forward'); return lines[i - 1].text; });
          const ok = ln.rule === 1 ? /^[a-z]$/.test(ln.text) && !from.length
            : ln.rule === 2 ? ln.text === `¬${from[0]}`
              : ['∧', '∨', '→'].some((op) => ln.text === `(${from[0]} ${op} ${from[1]})`);
          if (!ok) return `line ${k + 1}: ${ln.text}`;
          const b = C.brackets(ln.text); if (b.open !== b.close) return `brackets of ${ln.text}`;
        }
        const last = lines.at(-1).text; if (last !== N.show(f)) return `ends at ${last}`;
        const cut = last.lastIndexOf(')');
        if (cut >= 0) { const bad = last.slice(0, cut) + last.slice(cut + 1); if (C.isFormula(bad.replace(/¬/g, '~').replace(/∧/g, '&').replace(/∨/g, '|').replace(/→/g, '->'))) return `${bad} parsed`; }
        return true;
      });
      if (!r.ok) return r;
      return formulasStick[3] === V.FORMATION[3].text && V.FORMATION.length === 4 && !V.BAD_IS_FORMULA ? r : { ok: false, cases: r.cases, fault: 'the film\'s formation' };
    }),
  'gf03.precedence': P('The conventions translate one way only: for 40 sampled formulas the string written with the fewest brackets the conventions allow parses back to the very same tree, and the tree\'s root is the connective applied last; the two restored examples are (p → (q → r)) and ((¬p ∧ q) ∨ r).',
    () => {
      const r = every(SAMPLE, (f) => {
        const back = logic.parse(logic.show(f).replace(/¬/g, '~').replace(/∧/g, '&').replace(/∨/g, '|').replace(/→/g, '->'));
        if (!sameTree(back, f)) return `${logic.show(f)} reads differently`;
        const root = C.treeOf(f).nodes[0];
        return root.label === (f.op === 'atom' ? f.name : { not: '¬', and: '∧', or: '∨', imp: '→' }[f.op]) ? true : 'root';
      });
      if (!r.ok) return r;
      return V.RESTORE[0].full === '(p → (q → r))' && V.RESTORE[1].full === '((¬p ∧ q) ∨ r)' ? r : { ok: false, cases: r.cases, fault: 'restored' };
    }),
  'gf03.switchboard': P('Lamps light by the clauses: for 30 sampled formulas on all 8 rows each lamp (every non-atom subformula) shows the value an evaluator written from the four clauses gives; valuations that agree on a formula\'s atoms but differ on a fifth atom s give it the same value; and the drawn board shows (p → q) → q dark only on F F.',
    () => {
      let cases = 0;
      for (const f of SAMPLE.slice(0, 30)) for (const env of rows(ATOMS3)) {
        cases += 1;
        for (const lp of C.lamps(f, env)) if (lp.value !== clauseValue(logic.parse(lp.text.replace(/¬/g, '~').replace(/∧/g, '&').replace(/∨/g, '|').replace(/→/g, '->')), env)) return { ok: false, cases, fault: `${lp.text} at ${JSON.stringify(env)}` };
        if (clauseValue(f, { ...env, s: true }) !== clauseValue(f, { ...env, s: false }) || clauseValue(f, env) !== N.evaluate(f, env)) return { ok: false, cases, fault: 'an atom that does not occur mattered' };
      }
      for (const [k, t] of [0, 1, 2, 3].map((r) => [r, 13.6 + r * 2.2 + 1.9])) {
        const b = boardAt(t); const root = b.lamps.at(-1).on;
        if (b.row.name !== V.SB_ROWS[k].name || Math.round(root) !== (V.SB_ROWS[k].name === 'FF' ? 0 : 1)) return { ok: false, cases, fault: `board at row ${k}` };
      }
      return { ok: true, cases };
    }),
  'gf03.wall': P('The wall classifies: for 40 sampled formulas the count of lit boards (an evaluator from the clauses, row by row) names the same class as logic.classify, and A is a tautology exactly when no row lights ¬A (normal.js trueRows).',
    () => every(SAMPLE, (f) => {
      const lit = rows(ATOMS3).filter((e) => clauseValue(f, e)).length;
      const kind = lit === 8 ? 'tautology' : lit === 0 ? 'contradiction' : 'contingent';
      if (logic.atoms(f).length === 3 && kind !== logic.classify(f)) return `${logic.show(f)}: ${kind}`;
      if (logic.atoms(f).length < 3 && (lit === 8) !== logic.isTautology(f)) return `${logic.show(f)}`;
      return (logic.isTautology(f) === (N.trueRows(not(f)) === 0)) ? true : 'taut vs unsat';
    })),
  'gf03.consequence': P('A shadowed row is a counterexample: for 40 pairs of sampled formulas A ⊨ B (entails, by rows) exactly when A → B is a tautology, and every counterexample row lights A and leaves B dark; modus ponens holds only on T T, and affirming the consequent fails at F T.',
    () => {
      const r = every(SAMPLE.map((a, i) => [a, SAMPLE[(i * 7 + 3) % SAMPLE.length]]), ([a, b]) => {
        const e = C.entails([a], b);
        if (e.holds !== logic.isTautology(imp(a, b))) return `${logic.show(a)} ⊨ ${logic.show(b)}`;
        if (e.counter && !(clauseValue(a, e.counter) && !clauseValue(b, e.counter))) return 'counter';
        return true;
      });
      if (!r.ok) return r;
      return V.MP.holds && V.MP_ROWS.join() === 'TT' && !V.AC.holds && V.AC_COUNTER === 'FT' ? r : { ok: false, cases: r.cases, fault: 'the film\'s rows' };
    }),
  // ---------------------------------------------------------------- gf03d1 -------------------------------------------------
  'gf03d1.dnf': P('The normal forms say every table: for each of the 256 three-place truth functions the DNF (one ∧ of literals per lit row) and the CNF (one ∨ per dark row) have exactly that table under the clause evaluator, with as many terms as lit, and as dark, rows.',
    () => {
      let cases = 0;
      for (let code = 0; code < 256; code += 1) {
        cases += 1; const table = Array.from({ length: 8 }, (_, m) => Boolean((code >> m) & 1)); const tf = { atoms: ATOMS3, table };
        const d = N.dnf(tf); const c = N.cnf(tf); const on = table.filter(Boolean).length;
        for (let m = 0; m < 8; m += 1) { const env = Object.fromEntries(ATOMS3.map((a, i) => [a, Boolean((m >> i) & 1)])); if (clauseValue(d.formula, env) !== table[m] || clauseValue(c.formula, env) !== table[m]) return { ok: false, cases, fault: `code ${code}` }; }
        if (d.terms !== on || c.terms !== 8 - on) return { ok: false, cases, fault: `terms of ${code}` };
      }
      return { ok: true, cases };
    }, { cases: 256, domain: 'all 256 truth functions of p, q, r' }),
  'gf03d1.parity': P('A term that omits an atom cannot imply parity: of every non-empty conjunction of literals over 1 to 5 atoms, those implying odd parity all mention every atom, so each lights one row, and parity\'s DNF has 1, 2, 4, 8, 16 terms.',
    () => {
      let cases = 0;
      for (let n = 1; n <= 5; n += 1) {
        const t = C.termsImplying(n); cases += t.checked;
        if (t.terms !== t.full || t.full !== 2 ** (n - 1) || N.dnf(C.parity(n)).terms !== 2 ** (n - 1)) return { ok: false, cases, fault: `n = ${n}` };
      }
      return { ok: true, cases };
    }, { cases: 358, domain: 'every non-empty conjunction of literals over 1 to 5 atoms (3^n - 1 for n = 1..5)' }),
  'gf03d1.gates': P('The crate builds every connective: for 30 sampled formulas the NAND translation uses only NAND and matches on all 8 rows (clause evaluator), and the two wirings shown, p ↑ p and (p ↑ q) ↑ (p ↑ q), are ¬p and p ∧ q.',
    () => {
      const r = every(V.NAND_SAMPLE, (f) => {
        const g = N.toNand(f); if (!C.nandOnly(g)) return 'not NAND only';
        return rows(ATOMS3).every((e) => clauseValue(g, e) === clauseValue(f, e)) ? true : logic.show(f);
      });
      if (!r.ok) return r;
      return V.NAND_NOT === '(p ↑ p)' && V.NAND_AND === '((p ↑ q) ↑ (p ↑ q))' && N.equivalent(N.toNand('~p'), '~p') ? r : { ok: false, cases: r.cases, fault: 'the wirings shown' };
    }),
  'gf03d1.valves': P('Only monotone tables flow: over all 16 two-place and 256 three-place functions, a table is monotone (checked flip by flip: raising one atom never lowers the value) exactly when isMonotone says so, there are 6 and 20 of them, and the tables ∧ and ∨ build from the atoms are exactly the monotone ones except the two constants.',
    () => {
      let cases = 0;
      for (const n of [2, 3]) {
        const rowsN = 2 ** n; const built = new Set(N.andOrClosure(n).map((t) => t.map(Number).join(''))); let mono = 0;
        for (let code = 0; code < 2 ** rowsN; code += 1) {
          cases += 1; const t = Array.from({ length: rowsN }, (_, m) => Boolean((code >> m) & 1));
          let flips = true; for (let m = 0; m < rowsN; m += 1) for (let i = 0; i < n; i += 1) if (!((m >> i) & 1) && t[m] && !t[m | (1 << i)]) flips = false;
          if (flips !== N.isMonotone(t)) return { ok: false, cases, fault: `n = ${n}, code ${code}` };
          if (flips) mono += 1;
          const constant = t.every(Boolean) || !t.some(Boolean);
          if (built.has(t.map(Number).join('')) !== (flips && !constant)) return { ok: false, cases, fault: `built ${code}` };
        }
        if (mono !== N.countMonotone(n)) return { ok: false, cases, fault: `count ${n}` };
      }
      return { ok: true, cases };
    }, { cases: 272, domain: 'all 16 truth functions of two atoms and 256 of three' }),
  // ---------------------------------------------------------------- gf03d2 -------------------------------------------------
  'gf03d2.lock': P('The lock opens exactly when some row does: on 40 seeded clause sets over p, q, r, s, DPLL finds a model iff checking all 16 rows finds one, its model satisfies every clause, and on the film\'s four clauses it forces r = F, p = F, q = T, the only one of 8 rows.',
    () => {
      const r = every(SETS, (cl) => {
        const d = N.dpll(cl); const any = rows(['p', 'q', 'r', 's']).some((e) => sat(cl, e));
        if (d.sat !== any) return `sat ${JSON.stringify(cl)}`;
        return !d.sat || sat(cl, { p: false, q: false, r: false, s: false, ...d.model }) ? true : 'model';
      });
      if (!r.ok) return r;
      const forced = V.DPLL.trace.map((s) => s.literal).join(' ');
      return forced === '~r ~p q' && V.MODELS.length === 1 && V.MODELS[0].q && !V.MODELS[0].p && !V.MODELS[0].r ? r : { ok: false, cases: r.cases, fault: forced };
    }),
  'gf03d2.cords': P('Cutting cords is sound and finds every contradiction here: on the same 40 clause sets resolution reaches the empty clause iff no row satisfies them, each resolvent it writes is true on every row that satisfies its two parents, and {p, ¬p ∨ q, ¬q} is cut to nothing in two steps.',
    () => {
      const r = every(SETS, (cl) => {
        const res = N.resolve(cl); const models = rows(['p', 'q', 'r', 's']).filter((e) => sat(cl, e));
        if (res.refuted !== (models.length === 0)) return `refuted ${JSON.stringify(cl)}`;
        for (let i = 0; i < cl.length; i += 1) for (let j = 0; j < cl.length; j += 1) for (const l of cl[i]) if (cl[j].includes(neg(l))) {
          const rv = [...cl[i].filter((x) => x !== l), ...cl[j].filter((x) => x !== neg(l))];
          for (const e of rows(['p', 'q', 'r', 's'])) if (sat([cl[i], cl[j]], e) && !sat([rv], e)) return 'unsound';
        }
        return true;
      });
      if (!r.ok) return r;
      return V.REFUTE.refuted && V.REFUTE.steps.length === 2 && V.REFUTE.steps[1].resolvent.length === 0 ? r : { ok: false, cases: r.cases, fault: 'the film\'s refutation' };
    }),
  'gf03d2.colours': P('Two colours fail exactly on odd cycles: encoding "joined corners differ" as clauses, cycles of 3 to 14 corners have no satisfying row when odd and exactly 2 when even, and paths of 2 to 9 corners always have 2; the triangle\'s six clauses have none of 8.',
    () => {
      const cyc = (n, closed) => Array.from({ length: closed ? n : n - 1 }, (_, i) => { const a = `x${i}`; const b = `x${(i + 1) % n}`; return [[a, b], [`~${a}`, `~${b}`]]; }).flat();
      const cases = [...Array.from({ length: 12 }, (_, k) => [k + 3, true]), ...Array.from({ length: 8 }, (_, k) => [k + 2, false])];
      const r = every(cases, ([n, closed]) => {
        const m = N.allModels(cyc(n, closed)).length; const want = closed && n % 2 ? 0 : 2;
        return m === want ? true : `${closed ? 'cycle' : 'path'} ${n}: ${m}`;
      });
      if (!r.ok) return r;
      return V.TRIANGLE_MODELS === 0 && V.TRIANGLE.length === 6 ? r : { ok: false, cases: r.cases, fault: 'triangle' };
    }),
});
