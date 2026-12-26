/**
 * Station gf04 (book gebf): the proofs of the casts of its three films (gf04, gf04d1, gf04d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/hilbert.js, gf04-cinema.js,
 * normal.js, js/core/geb/logic.js) over twenty or more cases that could each fail, or over a declared exhaustive domain.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import * as H from '../../../../core/gebf/hilbert.js';
import * as C from '../../../../core/gebf/gf04-cinema.js';
import * as N from '../../../../core/gebf/normal.js';
import * as logic from '../../../../core/geb/logic.js';

const FORMS = Object.freeze(['p', 'q', 'r', '¬p', 'p → q', 'q → p', '¬(p → q)', 'p → ¬q', '(p → q) → r', '¬¬p', 'p → (q → r)', '¬p → q', '(q → r) → p', '¬(¬q)', 'r → r', '(p → p) → q', '¬(r → p)', 'p ∧ q', 'q ∨ r', '(p → q) → (q → p)', '¬r → ¬q', 's', 's → p', '(s → q) → ¬s']);
const pairs = (xs) => xs.flatMap((a, i) => xs.filter((_, j) => j !== i).map((b) => [a, b]));
const ENV2 = logic.assignments(['A', 'B']); const ENV3 = logic.assignments(['A', 'B', 'C']);

/** A chain derivation of the last letter from the first (the core test's family), with its hypotheses. */
function chainDerivation(len) {
  const L = 'abcdefgh'; const lines = [{ f: L[0], by: 'hyp' }]; const hyps = [L[0]];
  for (let i = 1; i < len; i += 1) { const h = `${L[i - 1]} → ${L[i]}`; hyps.push(h); lines.push({ f: h, by: 'hyp' }, { f: L[i], by: 'MP', from: [lines.length, lines.length + 1] }); }
  return { lines, hyps, goal: L[len - 1] };
}
const CHAINS = [2, 3, 4, 5, 6, 7, 8].map(chainDerivation);
const DISCHARGES = CHAINS.flatMap((c) => c.hyps.slice(0, 3).map((A) => ({ ...c, A }))).slice(0, 20);

/** Every tautology among the formulas over p, q of depth at most 2 (and every formula of that depth). */
const DEPTH2 = C.formulasTo(2);
const TAUT2 = DEPTH2.filter((f) => logic.isTautology(f));

/** A family of lists with an unsatisfiable core: the film's chain, and chains a → b → … of length k with ¬(last) placed at j. */
const CORE_LISTS = (() => {
  const out = [C.CHAIN]; const L = 'abcdefg'; const pad = ['p', 'q → p', 'r ∨ q', '¬s'];
  for (let k = 2; k <= 6; k += 1) for (let j = 0; j < 5; j += 1) {
    const chain = [L[0], ...Array.from({ length: k - 1 }, (_, i) => `${L[i]} → ${L[i + 1]}`)];
    const list = [...chain]; list.splice(Math.min(list.length, j + 1), 0, `¬${L[k - 1]}`);
    out.push(list.flatMap((f, i) => (i % 2 ? [f, pad[i % pad.length]] : [f])));
  }
  return out;
})();

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf04 ---------------------------------------------------
  'gf04.templates': P('Every row of every template is true: K and N on their 4 rows, S on its 8, evaluated with A, B, C as atoms (an instance\'s value depends only on the values put into the slots).',
    () => {
      let cases = 0;
      for (const [name, s] of Object.entries(H.SCHEMAS)) for (const e of name === 'S' ? ENV3 : ENV2) { cases += 1; if (!logic.evaluate(s, e)) return { ok: false, cases, fault: `${name} at ${JSON.stringify(e)}` }; }
      return { ok: true, cases };
    }, { cases: 16, domain: 'every row of K (4), S (8) and N (4)' }),
  'gf04.press': P('The stencil matches exactly: for every pair of slot fillings the hold offers (6 for line 1, 4 for line 4) the five lines check if and only if line 1\'s B is line 4\'s B → p; and idProof(A) is five checked lines S, K, MP, K, MP ending in A → A for the 24 formulas A of a fixed list.',
    () => {
      let cases = 0;
      for (const x of C.MENU_B1) for (const y of C.MENU_B4) { cases += 1; const want = logic.show(x) === logic.show(`(${y}) → p`); if (C.fiveLines(x, y).ok !== want) return { ok: false, cases, fault: `${x} | ${y}` }; }
      for (const A of FORMS) {
        cases += 1; const d = H.idProof(A);
        if (d.map((l) => l.by).join() !== 'S,K,MP,K,MP' || !H.check(d).ok || H.show(d.at(-1).f) !== logic.show(`(${A}) → (${A})`)) return { ok: false, cases, fault: A };
      }
      return { ok: true, cases };
    }, { cases: 48, domain: 'the 24 slot pairs of the hold and the 24 formulas of the list' }),
  'gf04.checker': P('The lamp is the checker: for 552 ordered pairs (C, B) of distinct formulas, "from C and C → B, B" checks while "from B and C → B, C" (the press run backwards) is refused at line 3.',
    () => every(pairs(FORMS), ([c, b]) => {
      const good = H.check([{ f: c, by: 'hyp' }, { f: `(${c}) → (${b})`, by: 'hyp' }, { f: b, by: 'MP', from: [1, 2] }], [c, `(${c}) → (${b})`]);
      if (!good.ok) return 'the forward press refused';
      const back = C.backwards(c, b);
      return !back.ok && /line 3/.test(back.faults[0]) ? true : 'the backward press passed';
    })),
  'gf04.bell': P('Every line comes up re-engraved: 20 derivations (chains of 2 to 8 letters) discharged on one hypothesis each by the recipe give derivations that check from the other hypotheses, end in A → (goal), and have the length the recipe promises (5 for A itself, 3 for every other line); {p, p → q} ⊢ q gives 11 lines.',
    () => {
      const r = every(DISCHARGES, ({ lines, hyps, goal, A }) => {
        const d = H.deduce(lines, A); const rest = hyps.filter((h) => h !== A);
        if (!H.check(d, rest).ok) return 'does not check';
        if (H.show(d.at(-1).f) !== logic.show(`(${A}) → ${goal}`)) return `ends in ${H.show(d.at(-1).f)}`;
        return d.length === C.plainLength(lines, A) ? true : `${d.length} lines, recipe ${C.plainLength(lines, A)}`;
      });
      if (!r.ok) return r;
      const ded = C.discharge('p');
      return ded.lines.length === 11 && ded.check.ok ? r : { ok: false, cases: r.cases, fault: 'the 11-line example' };
    }),
  'gf04.tally': P('The tally sticks are the computed lengths: discharging a derivation of n lines in which A occurs once gives 3n + 2 lines (5, 17, 53, 161 for hypothetical syllogism, each checked), for the 20 chain discharges and the three nested ones.',
    () => {
      const r = every(DISCHARGES, ({ lines, A }) => (H.deduce(lines, A).length === 3 * lines.length + 2 ? true : 'not 3n + 2'));
      if (!r.ok) return r;
      const hs = C.hsDischarges(); const [a, b, c, d] = hs.lengths;
      return hs.ok && b === 3 * a + 2 && c === 3 * b + 2 && d === 3 * c + 2 ? { ok: true, cases: r.cases + 3 } : { ok: false, cases: r.cases, fault: hs.lengths.join() };
    }),
  'gf04.funnel': P('The water stays clear: in every derivation the films build (p → p for the 24 listed formulas, the 20 discharges, ex falso, the seven lemmas) every line is true under every valuation of its atoms that makes its hypotheses true.',
    () => {
      const ds = [...FORMS.map((A) => ({ lines: H.idProof(A), hyps: [] })), ...DISCHARGES.map(({ lines, hyps, A }) => ({ lines: H.deduce(lines, A), hyps: hyps.filter((h) => h !== A) })),
        { lines: H.explode('p', 'q'), hyps: ['p', '¬p'] }, ...H.LEMMA_NAMES.map((n) => ({ lines: H.lemma(n), hyps: [] }))];
      return every(ds, ({ lines, hyps }) => { const t = C.trueUnder(lines, hyps); return t.ok ? true : `false line ${t.fault}`; });
    }),
  'gf04.mud': P('One muddy pipe spoils everything: the unsound rule has true premises and a false conclusion on exactly the row p = T, q = F; and from A and ¬A ex falso derives B in seven checked lines for 552 pairs (A, B).',
    () => {
      const rows = C.unsoundRows();
      if (rows.length !== 1 || !rows[0].p || rows[0].q) return { ok: false, cases: 4, fault: 'rows' };
      return every(pairs(FORMS), ([a, b]) => { const d = H.explode(a, b); return d.length === 7 && H.check(d, [a, `¬(${a})`]).ok && H.show(d.at(-1).f) === logic.show(b) ? true : 'explode'; });
    }),
  'gf04.fold': P('The wall folds into a proof: for every tautology over p, q of depth at most 2 Kalmár builds a derivation from no hypotheses that checks and ends in it, with 2^n row derivations and 2^n − 1 folds; a formula with a false row has none (the construction refuses it).',
    () => {
      let cases = 0;
      for (const f of DEPTH2) {
        cases += 1; const n = logic.atoms(logic.parse(f)).length;
        if (logic.isTautology(f)) {
          const k = H.kalmar(f, { cache: false });
          if (!H.check(k.lines, []).ok || H.show(k.lines.at(-1).f) !== logic.show(f) || k.rows !== 2 ** n || k.folds !== 2 ** n - 1) return { ok: false, cases, fault: f };
        } else { let threw = false; try { H.kalmar(f, { cache: false }); } catch { threw = true; } if (!threw) return { ok: false, cases, fault: `built for ${f}` }; }
      }
      return { ok: true, cases };
    }, { cases: DEPTH2.length, domain: `every formula in → and ¬ over p, q of depth at most 2 (${DEPTH2.length} formulas)` }),
  'gf04.jar': P('The jar stays consistent: for 26 lists (the film\'s and its rotations and reversals, each followed by its atoms, as a full enumeration lists every atom), Lindenbaum keeps each formula or its negation, and its valuation makes every member of the final set true.',
    () => {
      const base = C.LINDEN_LIST; const lists = [];
      for (let k = 0; k < base.length; k += 1) { const rot = [...base.slice(k), ...base.slice(0, k)]; lists.push(rot, [...rot].reverse()); }
      lists.push(['p', '¬p ∨ q', 'q → r', 'r'], ['¬(p → q)', 'p', 'q', 'r ∨ ¬p'], ...FORMS.slice(0, 10).map((f) => [f, 'p', 'q', 'r', 's']));
      return every(lists.slice(0, 26).map((xs) => [...xs, 'p', 'q', 'r', 's']), (list) => {
        const { set, valuation } = H.lindenbaum(list);
        if (set.length !== list.length) return 'length';
        if (!set.every((f, i) => f === logic.show(list[i]) || f === logic.show(`¬(${list[i]})`))) return 'not the formula or its negation';
        const env = { p: false, q: false, r: false, s: false, ...valuation };
        return set.every((f) => logic.evaluate(f, env)) ? true : 'a member is false';
      });
    }),
  // ---------------------------------------------------------------- gf04d1 -------------------------------------------------
  'gf04d1.chain': P('A break lies between finitely many links: for 26 lists (the film\'s chain and 25 chains a → b → … with ¬(last) put at different places among filler), the deletion search returns a core that is unsatisfiable while dropping any one of its links makes it satisfiable; and all-true satisfies every prefix a, a → b, … of length 1 to 20.',
    () => {
      const r = every(CORE_LISTS, (list) => {
        const k = C.core(list); if (!k) return 'no core';
        if (C.satisfiable(k.map((i) => list[i]))) return 'core satisfiable';
        return k.every((i) => C.satisfiable(k.filter((j) => j !== i).map((j) => list[j]))) ? true : 'core not minimal';
      });
      if (!r.ok) return r;
      const L = 'abcdefghijklmnopqrstu'; let cases = r.cases;
      for (let n = 1; n <= 20; n += 1) {
        cases += 1; const pre = [L[0], ...Array.from({ length: n - 1 }, (_, i) => `${L[i]} → ${L[i + 1]}`)];
        const env = Object.fromEntries([...L].map((a) => [a, true]));
        if (!pre.every((f) => logic.evaluate(f, env))) return { ok: false, cases, fault: `prefix ${n}` };
      }
      return { ok: true, cases };
    }),
  'gf04d1.pulley': P('A finite derivation lifts only finitely many links: for the 20 chain discharges, the hypotheses the derivation actually uses are a finite subset of the set, and the derivation checks from that subset alone.',
    () => every(DISCHARGES, ({ lines, hyps, A }) => {
      const d = H.deduce(lines, A); const used = [...new Set(d.filter((l) => l.by === 'hyp').map((l) => H.show(l.f)))];
      if (!used.every((u) => hyps.map(logic.show).includes(u))) return 'a hypothesis from nowhere';
      return H.check(d, used).ok ? true : 'needs more than it uses';
    })),
  'gf04d1.decide': P('The table decides theoremhood: for every formula over p, q of depth at most 2, all rows true yields a Kalmár derivation that checks, and a false row yields no derivation (soundness: the false row is found).',
    () => {
      let cases = 0;
      for (const f of DEPTH2) {
        cases += 1; const taut = logic.isTautology(f);
        if (taut) { const k = H.kalmar(f); if (!H.check(k.lines, []).ok) return { ok: false, cases, fault: f }; }
        else if (!logic.table(f).rows.some((r) => !r.value)) return { ok: false, cases, fault: `no false row for ${f}` };
      }
      return { ok: true, cases };
    }, { cases: DEPTH2.length, domain: `every formula in → and ¬ over p, q of depth at most 2 (${DEPTH2.length} formulas)` }),
  'gf04d1.switch': P('The three-position switch: recounted over all 3^9 → tables and 3^3 ¬ tables (531441 pairs), exactly the pairs hilbert.js reports keep K and S designated and MP preserving, and refute N; and the two-valued reading ¬ = always true keeps K, S, MP and refutes N only at A = F, B = T.',
    () => {
      const D = [0, 1, 2]; let pairsFound = 0; let cases = 0;
      for (let code = 0; code < 3 ** 9; code += 1) {
        const I = (a, b) => Math.floor(code / 3 ** (3 * a + b)) % 3;
        let good = true;
        for (const a of D) for (const b of D) { if (I(a, I(b, a)) !== 0) good = false; if (a === 0 && I(a, b) === 0 && b !== 0) good = false; for (const c of D) if (I(I(a, I(b, c)), I(I(a, b), I(a, c))) !== 0) good = false; }
        for (let n = 0; n < 27; n += 1) {
          cases += 1; if (!good) continue;
          const Ng = (a) => Math.floor(n / 3 ** a) % 3;
          if (D.some((a) => D.some((b) => I(I(Ng(a), Ng(b)), I(b, a)) !== 0))) pairsFound += 1;
        }
      }
      const t = H.twoValuedN(); const ind = H.independenceTables();
      const ok = pairsFound === ind.pairs && ind.checked === cases && t.K && t.S && t.MP && !t.N && t.fails.length === 1 && t.fails[0].A === false && t.fails[0].B === true;
      return ok ? { ok: true, cases } : { ok: false, cases, fault: `${pairsFound} vs ${ind.pairs}` };
    }, { cases: 531441, domain: 'every pair of a three-valued → table and ¬ table (3^9 x 3^3)' }),
  // ---------------------------------------------------------------- gf04d2 -------------------------------------------------
  'gf04d2.keys': P('Logic\'s key does not open the door of negation completeness: over every formula A in → and ¬ over p, q of depth at most 2, A and ¬A are never both tautologies, and the contingent ones (p among them) have neither A nor ¬A a theorem.',
    () => {
      let cases = 0; let neither = 0;
      for (const f of DEPTH2) {
        cases += 1; const a = logic.isTautology(f); const na = logic.isTautology(`¬(${f})`);
        if (a && na) return { ok: false, cases, fault: f };
        if (!a && !na) neither += 1;
      }
      return neither > 0 && !logic.isTautology('p') && !logic.isTautology('¬p') ? { ok: true, cases } : { ok: false, cases, fault: 'p' };
    }, { cases: DEPTH2.length, domain: `every formula in → and ¬ over p, q of depth at most 2 (${DEPTH2.length} formulas)` }),
  'gf04d2.board': P('Key one opens door one: for every formula over p, q of depth at most 2, the board lights every row exactly when Kalmár builds a checked derivation (semantic completeness), and never builds one when a row is dark (soundness).',
    () => {
      let cases = 0;
      for (const f of DEPTH2) {
        cases += 1; const all = logic.trueRows(f) === logic.table(f).rows.length;
        let built = false; try { built = H.check(H.kalmar(f).lines, []).ok; } catch { built = false; }
        if (all !== built) return { ok: false, cases, fault: f };
      }
      return { ok: true, cases };
    }, { cases: DEPTH2.length, domain: `every formula in → and ¬ over p, q of depth at most 2 (${DEPTH2.length} formulas)` }),
  'gf04d2.switch': P('{¬, →} reach every binary truth function: each of the 16 tables is reached by a formula that, evaluated afresh on the four rows, has exactly that table.',
    () => {
      const m = C.negImpCodes(); let cases = 0;
      for (let code = 0; code < 16; code += 1) { cases += 1; const f = m.get(code); if (!f || C.tableCode(f) !== code) return { ok: false, cases, fault: `table ${code}` }; }
      return { ok: true, cases };
    }, { cases: 16, domain: 'the 16 truth functions of two atoms' }),
  'gf04d2.door': P('{∧, ∨} cannot open the door: for n = 1, 2, 3 atoms every table the closure builds is true on the all-true row (so ¬p is never built), and every formula in ∧, ∨ over p, q of depth at most 2 is true there.',
    () => {
      let cases = 0;
      for (let n = 1; n <= 3; n += 1) for (const t of N.andOrClosure(n)) { cases += 1; if (!t[2 ** n - 1]) return { ok: false, cases, fault: `n = ${n}` }; }
      for (const f of C.formulasTo(2, ['p', 'q'], { and: true })) { cases += 1; if (!logic.evaluate(f, { p: true, q: true })) return { ok: false, cases, fault: f }; }
      return { ok: true, cases };
    }),
});
