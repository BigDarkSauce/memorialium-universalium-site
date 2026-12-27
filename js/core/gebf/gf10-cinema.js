/**
 * Station gf10 of the GEB foundations (first-order proof: completeness, compactness and strange models): the few computations
 * its films need beyond js/core/gebf/henkin.js, fol.js, cardinal.js and js/core/geb/tnt-derive.js. Pure: no DOM, no clock,
 * no randomness.
 *
 *   checkFO(lines)            -> faults of a small first-order derivation (premise, specification, separation, generalization
 *                                with its guard, modus ponens); [] when every line is legal
 *   DERIVE                    -> ∀x (P(x) ∧ Q(x)) ⊢ ∀x P(x): a premise and three steps, checked by checkFO
 *   faultyVerdict()           -> henkin.faultyDerivation() run through tnt-derive checkDerivation: the one flagged line
 *   soundOnSmallModels(lines, sig, maxN) -> every line of a derivation true under every assignment in every structure of
 *                                size 1..maxN that makes its premises true (the content of soundness, checked)
 *   handful(k, top)           -> the hold's signs: k whole numbers spread evenly up to top (the largest is top)
 *   holdWon(state)            -> the hold's goal: three or more signs, and the bead past every one (henkin.satisfiesFinite)
 *   truthRows(formula, letters) -> the 2ⁿ rows of a truth table and whether the formula is true in all of them
 *   millRun(maxLen)           -> the mill: every string over P, Q, ¬, →, (, ) in shortlex order up to maxLen, which ones
 *                                are formulas and which formulas are tautologies (printed on the tape), with their places
 *   layerCounts(k, maxLen)    -> kˡ strings of each length ℓ = 0..maxLen
 */
import * as F from './fol.js';
import * as H from './henkin.js';
import { shortlex } from './cardinal.js';
import { checkDerivation } from '../geb/tnt-derive.js';

const same = (a, b) => F.show(F.parse(a)) === F.show(F.parse(b));

/**
 * A small first-order checker. Lines: { f, by, from?, v?, term? }; by is 'premise' (a sentence of Γ), 'specification'
 * (from ∀v φ, φ[term/v], term free for v), 'separation' (a half of a conjunction), 'generalization' (from φ, ∀v φ; v not
 * free in any premise) or 'mp' (from A and (A → B), B).
 */
export function checkFO(lines) {
  const faults = []; const premises = [];
  lines.forEach((l, k) => {
    const n = k + 1; const bad = (m) => faults.push(`line ${n}: ${m}`);
    const refs = l.from ?? [];
    if (refs.some((j) => !(j >= 1 && j < n))) { bad('refers to a line it cannot use'); return; }
    const fs = refs.map((j) => lines[j - 1].f);
    const f = F.parse(l.f);
    switch (l.by) {
      case 'premise': premises.push(l.f); return;
      case 'specification': {
        const src = F.parse(fs[0]);
        if (src.f !== 'all' || src.v !== l.v) { bad('not a ∀ on that variable'); return; }
        if (!F.isFreeFor(l.term, l.v, src.a)) { bad(`${l.term} is not free for ${l.v}`); return; }
        if (F.show(F.substitute(src.a, l.v, l.term)) !== F.show(f)) bad('not that instance');
        return;
      }
      case 'separation': {
        const c = F.parse(fs[0]);
        if (c.f !== 'and' || !(F.show(c.a) === F.show(f) || F.show(c.b) === F.show(f))) bad('not a half of a conjunction');
        return;
      }
      case 'generalization': {
        if (f.f !== 'all' || F.show(f.a) !== F.show(F.parse(fs[0]))) { bad('not ∀ put on the line'); return; }
        const hit = premises.find((p) => F.freeVars(p).includes(f.v));
        if (hit) bad(`${f.v} is free in the premise ${hit}`);
        return;
      }
      case 'mp': {
        const imp = F.parse(fs[1]);
        if (imp.f !== 'imp' || F.show(imp.a) !== F.show(F.parse(fs[0])) || F.show(imp.b) !== F.show(f)) bad('not A and (A → B) giving B');
        return;
      }
      default: bad(`no rule "${l.by}"`);
    }
  });
  return faults;
}

export const DERIVE = Object.freeze([
  { f: '∀x (P(x) ∧ Q(x))', by: 'premise' },
  { f: '(P(x) ∧ Q(x))', by: 'specification', from: [1], v: 'x', term: 'x' },
  { f: 'P(x)', by: 'separation', from: [2] },
  { f: '∀x P(x)', by: 'generalization', from: [3] },
].map(Object.freeze));
export const PQ_SIG = Object.freeze({ constants: [], functions: {}, predicates: Object.freeze({ P: 1, Q: 1 }) });

/** The faulty derivation of S0 = 0, checked: { faults, line, formula, all } (line counts every line, fantasy marks too). */
export function faultyVerdict() {
  const all = H.faultyDerivation(); const faults = checkDerivation(all);
  const line = faults.length ? Number(/line (\d+)/.exec(faults[0])[1]) : null;
  return { faults, line, formula: line ? all[line - 1].f : null, all, last: all.at(-1).f };
}

/**
 * Soundness on small models: in every structure of size 1..maxN over sig that makes the premises (sentences) true, every
 * line holds under every assignment of its free variables. Returns { structures, checks, ok }.
 */
export function soundOnSmallModels(lines, sig, maxN = 2) {
  let structures = 0; let checks = 0;
  const prem = lines.filter((l) => l.by === 'premise').map((l) => l.f);
  for (let n = 1; n <= maxN; n += 1) {
    for (const M of F.structures(sig, n)) {
      if (!prem.every((p) => F.evaluate(p, M))) continue;
      structures += 1;
      for (const l of lines) {
        const vars = F.freeVars(l.f);
        for (const s of F.assignments(vars, M.domain)) { checks += 1; if (!F.evaluate(l.f, M, s)) return { structures, checks, ok: false, fault: l.f }; }
      }
    }
  }
  return { structures, checks, ok: true };
}

/** k whole numbers spread evenly up to top: round half up of top·j/k for j = 1..k, without repeats (the largest is top). */
export function handful(k, top) {
  if (!(Number.isInteger(k) && k >= 1 && k <= 8)) throw new RangeError('a handful has 1 to 8 signs');
  if (!(Number.isInteger(top) && top >= 0 && top <= 999)) throw new RangeError('a sign reads c > n with n up to 999');
  return [...new Set(Array.from({ length: k }, (_, j) => Math.floor((top * (j + 1)) / k + 0.5)))];
}
export const HOLD_MIN_SIGNS = 3;
export const holdWon = ({ k, top, bead }) => k >= HOLD_MIN_SIGNS && H.satisfiesFinite(handful(k, top), bead);

/** A truth table: each row a valuation of the letters (arity-0 predicates) and the formula's value there. */
export function truthRows(formula, letters) {
  const phi = F.parse(formula, { constants: [], functions: {}, predicates: Object.fromEntries(letters.map((p) => [p, 0])) }); const rows = [];
  for (let m = 0; m < 2 ** letters.length; m += 1) {
    const val = Object.fromEntries(letters.map((p, k) => [p, ((m >> (letters.length - 1 - k)) & 1) === 1]));
    const M = F.structure({ domain: [0], predicates: Object.fromEntries(letters.map((p) => [p, () => val[p]])) });
    rows.push({ val, value: F.evaluate(phi, M) });
  }
  return { rows, valid: rows.every((r) => r.value) };
}

// ---- the mill: a tiny propositional language listed in shortlex order ------------------------------------------------------
export const MILL_ALPHABET = Object.freeze(['P', 'Q', '¬', '→', '(', ')']);
/** Parse F := P | Q | ¬F | (F → F) over the mill's alphabet (no spaces); null when the string is not a formula. */
function millParse(s) {
  let i = 0;
  const f = () => {
    const c = s[i];
    if (c === 'P' || c === 'Q') { i += 1; return { v: c }; }
    if (c === '¬') { i += 1; const a = f(); return a && { not: a }; }
    if (c === '(') { i += 1; const a = f(); if (!a || s[i] !== '→') return null; i += 1; const b = f(); if (!b || s[i] !== ')') return null; i += 1; return { a, b }; }
    return null;
  };
  const x = f(); return x && i === s.length ? x : null;
}
const millVal = (x, v) => (x.v ? v[x.v] : x.not ? !millVal(x.not, v) : !millVal(x.a, v) || millVal(x.b, v));
const millTaut = (x) => [[false, false], [false, true], [true, false], [true, true]].every(([P, Q]) => millVal(x, { P, Q }));
/** Every string up to maxLen in shortlex order: { total, formulas, tautologies: [{ place, s }] } (place counts from 1). */
export function millRun(maxLen = 6) {
  const total = Number((6 ** (maxLen + 1) - 1) / 5);
  const all = shortlex(MILL_ALPHABET, total); let formulas = 0; const tautologies = [];
  all.forEach((s, k) => { const x = millParse(s); if (!x) return; formulas += 1; if (millTaut(x)) tautologies.push({ place: k + 1, s }); });
  return { total, formulas, tautologies };
}
/** The mill's verdict on one string: 'printed' at a place, or 'not yet' (no step of the listing says "never"). */
export const millIsFormula = (s) => millParse(s) !== null;
export const millIsTautology = (s) => { const x = millParse(s); return !!x && millTaut(x); };

/** kˡ strings of each length ℓ = 0..maxLen over k letters. */
export const layerCounts = (k, maxLen) => Array.from({ length: maxLen + 1 }, (_, l) => k ** l);
