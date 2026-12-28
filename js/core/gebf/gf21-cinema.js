/**
 * Station gf21 (GEB foundations, Board 5): the second incompleteness theorem, Löb's theorem and provability logic, computed.
 * Pure: no DOM, no clock, no randomness. Builds on js/core/gebf/gl.js (formulas, frames, evaluation) and js/core/gebf/peano.js
 * (Goodstein sequences, ordinals below ε0), both read only.
 *
 * Derivations about □ (read □A as Prov(⌜A⌝) of a theory T meeting the derivability conditions) are checked line by line:
 *   each line is { f, by, from? }: by 'given' (a premise: the fixed point, or Löb's hypothesis), 'D1' (□ of an earlier line),
 *   'D2' (an instance □(A→B)→(□A→□B)), 'D3' (an instance □A→□□A) or 'logic' (a tautology of the cited lines, boxed
 *   subformulas read as letters).
 *   tautology(f) · follows(premises, f) · checkDerivation(lines, premises) -> { ok, lines, failAt?, why? }
 *   SECOND (the second theorem's 12 checked lines; premise g ↔ ¬□g) · LOB (Löb's 12 lines; premises l ↔ (□l → p), □p → p)
 *   SECOND_SHOWN, LOB_SHOWN (the lines the slates show: each is a checked line) · substitute(f, letter, by)
 *   sweepLines(lines, subs) -> per line { frames, models, failures } on all 242 frames (gl.js validOnAll)
 *   frameOf(n, stairs) · stairsKind(R) · holdState(stairs, lamps) (the hold "break Löb")
 *   goodsteinOrdinals(seed, terms) -> [{ value, base, ordinal, falls }]
 */
import { parse, show, evaluate, validOnAll, isStrictOrder, frames } from './gl.js';
import { goodstein, ordinalOf, compareOrdinals, showOrdinal, goodsteinEndBase } from './peano.js';

const P = (t) => (typeof t === 'string' ? parse(t) : t);
const key = (f) => show(f);

// ---------- propositional logic over boxed atoms ----------
/** The atoms of f for propositional logic: letters and boxed subformulas outside any box. */
function atoms(f, out = new Map()) {
  if (f.op === 'var' || f.op === 'box') { out.set(key(f), f); return out; }
  if (f.op === 'bot' || f.op === 'top') return out;
  if (f.op === 'not') return atoms(f.a, out);
  atoms(f.a, out); atoms(f.b, out); return out;
}
function truth(f, v) {
  switch (f.op) {
    case 'var': case 'box': return v.get(key(f));
    case 'bot': return false;
    case 'top': return true;
    case 'not': return !truth(f.a, v);
    case 'and': return truth(f.a, v) && truth(f.b, v);
    case 'or': return truth(f.a, v) || truth(f.b, v);
    case 'imp': return !truth(f.a, v) || truth(f.b, v);
    default: return truth(f.a, v) === truth(f.b, v);
  }
}
/** Does f follow from the premises by propositional logic alone (every assignment to the atoms making them true makes f true)? */
export function follows(premises, f) {
  const ps = premises.map(P); const g = P(f); const at = new Map();
  for (const x of [...ps, g]) atoms(x, at);
  const names = [...at.keys()];
  if (names.length > 16) throw new RangeError('too many atoms for a truth table');
  for (let m = 0; m < 2 ** names.length; m += 1) {
    const v = new Map(names.map((n, i) => [n, ((m >> i) & 1) === 1]));
    if (ps.every((p) => truth(p, v)) && !truth(g, v)) return false;
  }
  return true;
}
export const tautology = (f) => follows([], f);

// ---------- the derivability conditions as rules ----------
const same = (a, b) => key(a) === key(b);
const isD2 = (f) => f.op === 'imp' && f.a.op === 'box' && f.a.a.op === 'imp' && f.b.op === 'imp' && f.b.a.op === 'box' && f.b.b.op === 'box'
  && same(f.b.a.a, f.a.a.a) && same(f.b.b.a, f.a.a.b);
const isD3 = (f) => f.op === 'imp' && f.a.op === 'box' && f.b.op === 'box' && f.b.a.op === 'box' && same(f.b.a.a, f.a.a);

/**
 * Check a derivation line by line. premises: texts allowed as 'given'. Each line may cite only earlier lines.
 * @returns {{ ok: boolean, lines: number, failAt?: number, why?: string }}
 */
export function checkDerivation(lines, premises = []) {
  const given = premises.map((t) => key(P(t))); const done = [];
  for (let i = 0; i < lines.length; i += 1) {
    const L = lines[i]; const f = P(L.f); const from = (L.from ?? []).map((k) => {
      if (!Number.isInteger(k) || k < 0 || k >= i) throw new RangeError(`line ${i + 1} cites a line not before it`);
      return done[k];
    });
    let ok = false;
    if (L.by === 'given') ok = given.includes(key(f));
    else if (L.by === 'D1') ok = from.length === 1 && f.op === 'box' && same(f.a, from[0]);
    else if (L.by === 'D2') ok = isD2(f);
    else if (L.by === 'D3') ok = isD3(f);
    else if (L.by === 'logic') ok = follows(from, f);
    if (!ok) return { ok: false, lines: lines.length, failAt: i + 1, why: `${L.by} does not give ${show(f)}` };
    done.push(f);
  }
  return { ok: true, lines: lines.length };
}

const ln = (f, by, from) => Object.freeze({ f, by, ...(from ? { from: Object.freeze(from) } : {}) });
/** The second theorem's derivation (Open Logic Project, Incompleteness and Provability, section inp.7, line by line). */
export const SECOND_PREMISES = Object.freeze(['g↔¬□g']);
export const SECOND = Object.freeze([
  ln('g↔¬□g', 'given'), //                                    0 the diagonal lemma with ψ = ¬Prov
  ln('g→¬□g', 'logic', [0]), //                               1
  ln('□(g→¬□g)', 'D1', [1]), //                               2
  ln('□(g→¬□g)→(□g→□¬□g)', 'D2'), //                          3
  ln('□g→□¬□g', 'logic', [2, 3]), //                          4
  ln('□g→□□g', 'D3'), //                                      5
  ln('□g→(¬□g→⊥)', 'logic'), //                               6 a tautology
  ln('□(□g→(¬□g→⊥))', 'D1', [6]), //                          7
  ln('□(□g→(¬□g→⊥))→(□□g→□(¬□g→⊥))', 'D2'), //               8
  ln('□(¬□g→⊥)→(□¬□g→□⊥)', 'D2'), //                          9
  ln('□g→□⊥', 'logic', [4, 5, 7, 8, 9]), //                   10
  ln('¬□⊥→¬□g', 'logic', [10]), //                            11 contraposition
  ln('¬□⊥→g', 'logic', [0, 11]), //                           12 Con(T) → G
]);
/** The slate's six lines, as formulas (each one a checked line above). */
export const SECOND_SHOWN = Object.freeze(['g→¬□g', '□g→□¬□g', '□g→□□g', '□g→□⊥', '¬□⊥→¬□g', '¬□⊥→g']);

/** Löb's theorem: from T ⊢ □p → p to T ⊢ p (Open Logic Project, section inp.8; Wikipedia "Löb's theorem"). */
export const LOB_PREMISES = Object.freeze(['l↔(□l→p)', '□p→p']);
export const LOB = Object.freeze([
  ln('l↔(□l→p)', 'given'), //                                 0 the diagonal lemma with ψ(x) = Prov(x) → p
  ln('□p→p', 'given'), //                                     1 Löb's hypothesis: T ⊢ □p → p
  ln('l→(□l→p)', 'logic', [0]), //                            2
  ln('□(l→(□l→p))', 'D1', [2]), //                            3
  ln('□(l→(□l→p))→(□l→□(□l→p))', 'D2'), //                   4
  ln('□l→□(□l→p)', 'logic', [3, 4]), //                       5
  ln('□(□l→p)→(□□l→□p)', 'D2'), //                            6
  ln('□l→(□□l→□p)', 'logic', [5, 6]), //                      7
  ln('□l→□□l', 'D3'), //                                      8
  ln('□l→□p', 'logic', [7, 8]), //                            9
  ln('□l→p', 'logic', [9, 1]), //                             10 the hypothesis drops the box
  ln('l', 'logic', [0, 10]), //                               11
  ln('□l', 'D1', [11]), //                                    12
  ln('p', 'logic', [10, 12]), //                              13
]);
export const LOB_SHOWN = Object.freeze(['l↔(□l→p)', '□l→□(□l→p)', '□l→(□□l→□p)', '□l→□p', '□l→p', 'l', 'p']);

/** f with every occurrence of the letter replaced by the formula `by`. */
export function substitute(f, letter, by) {
  const g = P(f); const b = P(by);
  const go = (x) => {
    if (x.op === 'var') return x.name === letter ? b : x;
    if (x.op === 'bot' || x.op === 'top') return x;
    if (x.op === 'not' || x.op === 'box') return { op: x.op, a: go(x.a) };
    return { op: x.op, a: go(x.a), b: go(x.b) };
  };
  return go(g);
}
/** Each line with its letters replaced (subs: [[letter, formula]]) checked at every point of all 242 frames, every valuation of p. */
export function sweepLines(lines, subs) {
  return lines.map((L) => { let f = P(L.f); for (const [x, by] of subs) f = substitute(f, x, by); const text = show(f); return { f: text, ...validOnAll(text, 4) }; }); // by text: gl.js caches its sweeps by text
}

// ---------- terraces: the hold "break Löb" ----------
/** A frame on n points from a list of stairs [i, j] (i sees j). */
export function frameOf(n, stairs) {
  const R = Array.from({ length: n }, () => Array(n).fill(false));
  for (const [i, j] of stairs) R[i][j] = true;
  return R;
}
/** What the stairs are: a strict order, or why not (a loop, a cycle, or a missing shortcut). */
export function stairsKind(R) {
  const n = R.length;
  if (R.some((row, i) => row[i])) return 'loop';
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) if (R[i][j] && R[j][i]) return 'cycle';
  if (!isStrictOrder(R)) {
    // a longer cycle through three points also fails transitivity; name it a cycle when one exists
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) for (let k = 0; k < n; k += 1) if (R[i][j] && R[j][k] && R[k][i]) return 'cycle';
    return 'shortcut';
  }
  return 'strict';
}
/** The hold's four stair plans on three terraces: a strict order, then a loop at the middle, a stair back up, the shortcut gone. */
export const HOLD_PLANS = Object.freeze([
  Object.freeze([[0, 1], [1, 2], [0, 2]]), Object.freeze([[0, 1], [1, 2], [0, 2], [1, 1]]),
  Object.freeze([[0, 1], [1, 2], [0, 2], [1, 0]]), Object.freeze([[0, 1], [1, 2]]),
]);
const LOB_F = parse('□(□p→p)→□p');
const LOB_ANTE = parse('□(□p→p)');
const BOX_P = parse('□p');
/** Löb's axiom at each terrace for the stairs and lamps (lamps[i]: p lit at terrace i). */
export function holdState(n, stairs, lamps) {
  const R = frameOf(n, stairs); const val = { p: lamps.slice(0, n) };
  const lob = evaluate(LOB_F, R, val); const ante = evaluate(LOB_ANTE, R, val); const boxP = evaluate(BOX_P, R, val);
  return { R, kind: stairsKind(R), lob, ante, boxP, broken: lob.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0) };
}

// ---------- Goodstein's sequences and their ordinals ----------
/** The first `terms` terms from seed n, each with its base, its ordinal (Cantor normal form) and whether it fell below the last. */
export function goodsteinOrdinals(seed, terms) {
  const vs = goodstein(seed, terms);
  return vs.map((v, k) => {
    const base = BigInt(k + 2); const ord = ordinalOf(v, base);
    const prev = k ? ordinalOf(vs[k - 1], BigInt(k + 1)) : null;
    return { value: v, base, ordinal: showOrdinal(ord), tree: ord, falls: prev ? compareOrdinals(ord, prev) < 0 : null };
  });
}
export { goodstein, goodsteinEndBase, frames };
