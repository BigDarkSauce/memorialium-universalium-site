/**
 * Station gf04 of the GEB foundations (propositional logic II): the computations its films draw that js/core/gebf/hilbert.js
 * does not give directly. Pure: no DOM, no clock, no randomness. Formulas are text (geb/logic.js syntax, single-letter atoms).
 *
 *   MENU_B1, MENU_B4 · fiveLines(x, y) -> { lines, check, ok }: the hold's p → p with line 1's B = x and line 4's B = y
 *   discharge(which) -> { lines, rest, check }: the deduction transform of {p, p → q} ⊢ q on 'p' or 'p → q'
 *   plainLength(lines, A) -> the length the plain recipe gives (3 per line, 5 for A itself)
 *   HS_START · hsDischarges() -> [5, 17, 53, 161]-like lengths, each derivation checked
 *   backwards(C, B) -> the fake "from B and C → B conclude C", checked
 *   satisfiable(list) · trueUnder(lines, hyps) -> { valuations, checked, ok } (soundness, line by line)
 *   CHAIN · core(list) -> the indices of a minimal unsatisfiable subset (deletion), or null when satisfiable
 *   formulasTo(depth, atoms, { and }) -> every formula up to a depth   tableCode(f, atoms) -> a 2^n-bit code
 *   negImpCodes(depth) -> Map(code -> first formula) built from ¬ and →    unsoundRows() · LINDEN_LIST
 */
import * as H from './hilbert.js';
import * as logic from '../geb/logic.js';

const show = (s) => logic.show(s);
const wrap = (s) => `(${s})`;

/** The dial menus of the hold: line 1's B, and line 4's B. */
export const MENU_B1 = Object.freeze(['p', 'q', 'p → p', 'q → p', 'p → q', '¬p']);
export const MENU_B4 = Object.freeze(['p', 'q', 'p → p', '¬p']);

/**
 * The five lines S, K, MP, K, MP aimed at p → p, with line 1's slot B = x and line 4's slot B = y. Line 5 is pressed from
 * lines 4 and 3 only if line 4 is p → (line 1's B): the checker (hilbert.check) decides.
 */
export function fiveLines(x, y) {
  const X = wrap(x); const Y = wrap(y);
  const lines = [
    { f: show(`(p → (${X} → p)) → ((p → ${X}) → (p → p))`), by: 'S', sub: { A: 'p', B: show(x), C: 'p' } },
    { f: show(`p → (${X} → p)`), by: 'K', sub: { A: 'p', B: show(x) } },
    { f: show(`(p → ${X}) → (p → p)`), by: 'MP', from: [2, 1] },
    { f: show(`p → (${Y} → p)`), by: 'K', sub: { A: 'p', B: show(y) } },
    { f: 'p → p', by: 'MP', from: [4, 3] },
  ];
  const check = H.check(lines.map(({ f, by, from }) => ({ f, by, ...(from ? { from } : {}) })));
  return Object.freeze({ lines: Object.freeze(lines), check, ok: check.ok });
}

const D0 = Object.freeze([{ f: 'p', by: 'hyp' }, { f: 'p → q', by: 'hyp' }, { f: 'q', by: 'MP', from: [1, 2] }]);
export const MODUS = D0;
/** The deduction transform of {p, p → q} ⊢ q, discharging `which` ('p' or 'p → q'), and its check from the rest. */
export function discharge(which) {
  const rest = ['p', 'p → q'].filter((h) => h !== which);
  const lines = H.deduce(D0, which).map((l) => ({ f: H.show(l.f), by: l.by, ...(l.from ? { from: l.from } : {}) }));
  return Object.freeze({ which, rest, lines, check: H.check(lines, rest) });
}

/** What the plain recipe promises: 5 lines for each line that is A itself, 3 for every other line. */
export const plainLength = (lines, A) => lines.reduce((n, l) => n + (show(typeof l.f === 'string' ? l.f : H.show(l.f)) === show(A) ? 5 : 3), 0);

/** Hypothetical syllogism: r from {p, p → q, q → r}, then discharged on p, q → r and p → q in turn (plain recipe). */
export const HS_START = Object.freeze([{ f: 'p', by: 'hyp' }, { f: 'p → q', by: 'hyp' }, { f: 'q', by: 'MP', from: [1, 2] }, { f: 'q → r', by: 'hyp' }, { f: 'r', by: 'MP', from: [3, 4] }]);
export function hsDischarges() {
  const e1 = H.deduce(HS_START, 'p'); const e2 = H.deduce(e1, 'q → r'); const e3 = H.deduce(e2, 'p → q');
  const checks = [H.check(HS_START, ['p', 'p → q', 'q → r']), H.check(e1, ['p → q', 'q → r']), H.check(e2, ['p → q']), H.check(e3, [])];
  return Object.freeze({ lengths: [HS_START.length, e1.length, e2.length, e3.length], ok: checks.every((c) => c.ok), last: H.show(e3.at(-1).f) });
}

/** "MP backwards": from B and C → B conclude C. The checker's verdict. */
export function backwards(C, B) {
  const lines = [{ f: B, by: 'hyp' }, { f: `${wrap(C)} → ${wrap(B)}`, by: 'hyp' }, { f: C, by: 'MP', from: [1, 2] }];
  return H.check(lines, [B, `${wrap(C)} → ${wrap(B)}`]);
}

// ---- truth ---------------------------------------------------------------------------------------------------------
const atomsOfAll = (list) => [...new Set(list.flatMap((f) => logic.atoms(logic.parse(f))))].sort();
const envs = (names) => logic.assignments(names);
export const satisfiable = (list) => { const n = atomsOfAll(list); return envs(n).some((e) => list.every((f) => logic.evaluate(f, e))); };

/** Soundness line by line: under every valuation making the hypotheses true, every line of the derivation is true. */
export function trueUnder(lines, hyps = []) {
  const fs = lines.map((l) => (typeof l.f === 'string' ? l.f : H.show(l.f)));
  const names = atomsOfAll([...fs, ...hyps]); let valuations = 0; let checked = 0;
  for (const e of envs(names)) {
    if (!hyps.every((h) => logic.evaluate(h, e))) continue;
    valuations += 1;
    for (const f of fs) { checked += 1; if (!logic.evaluate(f, e)) return { valuations, checked, ok: false, fault: f }; }
  }
  return { valuations, checked, ok: true };
}

/** Our model of an infinite chain of formulas, cut at 13 links: a satisfiable middle and a failing core spread far apart. */
export const CHAIN = Object.freeze(['a', 'p → q', 'a → b', 'r', 'q ∨ r', 'b → c', 'p', 'c → d', '¬s', 'd → e', 'r → p', '¬e', 'q']);

/** A minimal unsatisfiable subset (indices), found by deleting links one at a time; null when the list is satisfiable. */
export function core(list) {
  if (satisfiable(list)) return null;
  let keep = list.map((_, i) => i);
  for (const i of list.map((_, k) => k)) {
    const without = keep.filter((k) => k !== i);
    if (!satisfiable(without.map((k) => list[k]))) keep = without;
  }
  return keep;
}

/** Every formula over the atoms up to a depth, built from ¬ and → (and, with { and }, from ∧ and ∨ only). */
export function formulasTo(depth, atoms = ['p', 'q'], { and = false } = {}) {
  let level = [...atoms]; const all = new Set(atoms);
  for (let d = 1; d <= depth; d += 1) {
    const next = [...atoms];
    if (!and) for (const a of level) next.push(`¬${wrap(a)}`);
    for (const a of level) for (const b of level) {
      if (and) next.push(`${wrap(a)} ∧ ${wrap(b)}`, `${wrap(a)} ∨ ${wrap(b)}`);
      else next.push(`${wrap(a)} → ${wrap(b)}`);
    }
    level = [...new Set(next.map(show))];
    level.forEach((s) => all.add(s));
  }
  return [...all];
}

/** The truth table of f over the atoms as a code: bit k is the value on row k of logic.assignments(atoms). */
export function tableCode(f, atoms = ['p', 'q']) {
  return envs(atoms).reduce((c, e, k) => c | (logic.evaluate(f, e) ? 1 << k : 0), 0);
}

/**
 * The binary truth functions ¬ and → reach from p and q, each with a formula that has it (closure by rounds: each round
 * applies ¬ and → to every table reached so far, keeping the first formula found for a new table). The formula is
 * evaluated afresh by the caller's proof, so the map is checked, not trusted.
 */
export function negImpCodes() {
  const out = new Map([[tableCode('p'), 'p'], [tableCode('q'), 'q']]);
  let grew = true;
  while (grew) {
    grew = false;
    const now = [...out.entries()];
    const add = (f) => { const c = tableCode(f); if (!out.has(c)) { out.set(c, show(f)); grew = true; } };
    for (const [, a] of now) add(`¬${wrap(a)}`);
    for (const [, a] of now) for (const [, b] of now) add(`${wrap(a)} → ${wrap(b)}`);
  }
  return out;
}

/** The rows where the unsound rule "from A → B and B infer A", applied to q → p and p, has true premises and a false conclusion. */
export function unsoundRows() {
  return envs(['p', 'q']).filter((e) => logic.evaluate('q → p', e) && logic.evaluate('p', e) && !logic.evaluate('q', e));
}

/** The finite list our jar takes formula by formula (Lindenbaum's construction on a list that ends with its atoms). */
export const LINDEN_LIST = Object.freeze(['p → q', '¬q', 'p', 'r', 'r → p', 'q ∨ s', 's']);
