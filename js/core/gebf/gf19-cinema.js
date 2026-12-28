/**
 * Station gf19 (book gebf, "Representability"): the computations its films need beyond js/core/gebf/represent.js. Pure: no
 * DOM, no clock, no randomness. Every value a gf19 film shows about Q's derivations, the representation of a function, the
 * β-function's role, the hold's tablets and the dives' checks comes from here, from represent.js, from arith.js (gf18's β) or
 * from geb/tnt-model.js.
 *
 *   Q_NAMES · qProve(text, { without }) -> { verdict: 'proved' | 'refuted' | 'stuck', uses, lines, left, right }
 *     a toy prover for closed equations and inequations of arithmetic, from Q's axioms only (Q4..Q7 rewrite a term to a
 *     numeral, equality rules join the sides; Q2 drops an S from both sides, Q1 says 0 is no successor). Leave an axiom out
 *     and a derivation that needs it is stuck: the negative test.
 *   graphGrid(term, f, ns, ms, opts) -> { cases, exact, faults } : does Q prove y = term(n) exactly when f(n) = m?
 *   expWitness(n) · expClauses(c, d, n, y) : 2ⁿ through the β-function (the primitive recursion clause of the representation)
 *   minimization(bound) · tablets(text, range) · betaGraphCases() · toyPrf() · subCases() · drawerCount(text, env)
 */
import { parse, deltaEval, isDelta0, represents, representsFunction, BETA_GRAPH, Q_AXIOMS } from './represent.js';
import { beta, betaWitness, code, prf, sub, numeral as numeralOf } from './arith.js';

export const Q_NAMES = Object.freeze(['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7']);
/** Q's seven axioms in ordinary notation (Wikipedia's order and the study's; peano.js ROBINSON_Q in TNT's). */
export const Q_TEXT = Object.freeze([
  'Q1  Sx ≠ 0', 'Q2  Sx = Sy → x = y', 'Q3  x ≠ 0 → ∃y (x = Sy)', 'Q4  x + 0 = x', 'Q5  x + Sy = S(x + y)', 'Q6  x · 0 = 0', 'Q7  x · Sy = x · y + x',
]);
export { Q_AXIOMS };

const S = (n) => `${'S'.repeat(n)}0`;
/** A closed term as a tree: { n } for a numeral, { S: t }, { op: '+' | '·', a, b }. */
function treeOf(t) {
  if (t.t === 'num') return { n: t.n };
  if (t.t === 'S') { const a = treeOf(t.a); return a.n !== undefined ? { n: a.n + 1 } : { S: a }; }
  if (t.t === 'var') throw new RangeError('a closed term has no variables');
  return { op: t.t, a: treeOf(t.a), b: treeOf(t.b) };
}
const show = (x) => (x.n !== undefined ? S(x.n) : x.S ? `S(${show(x.S)})` : `(${show(x.a)}${x.op}${show(x.b)})`);

/**
 * Rewrite a closed term to a numeral with Q4..Q7, innermost first, one axiom instance a line; an operation an absent axiom
 * would be needed for stays unreduced (stuck).
 */
function reduce(x, have, uses, lines) {
  if (x.n !== undefined) return x;
  if (x.S) { const a = reduce(x.S, have, uses, lines); return a.n !== undefined ? { n: a.n + 1 } : { S: a }; }
  const a = reduce(x.a, have, uses, lines); const b = reduce(x.b, have, uses, lines);
  if (a.n === undefined || b.n === undefined) return { op: x.op, a, b };
  const use = (q, from, to) => { uses[q] += 1; lines.push(`${from} = ${to}   ${q}`); };
  if (x.op === '+') {
    // a + Sᵏ0 = S(a + Sᵏ⁻¹0) by Q5, k times; then a + 0 = a by Q4
    for (let k = b.n; k > 0; k -= 1) { if (!have.Q5) return { op: '+', a, b: { n: k } }; use('Q5', `${S(a.n)}+${S(k)}`, `S(${S(a.n)}+${S(k - 1)})`); }
    if (!have.Q4) return { op: '+', a, b: { n: 0 } };
    use('Q4', `${S(a.n)}+0`, S(a.n));
    return { n: a.n + b.n };
  }
  // a · Sᵏ0 = a · Sᵏ⁻¹0 + a by Q7; a · 0 = 0 by Q6; then the sums by Q4, Q5
  if (b.n > 0 && !have.Q7) return { op: '·', a, b };
  if (!have.Q6) return { op: '·', a, b };
  for (let k = b.n; k > 0; k -= 1) use('Q7', `${S(a.n)}·${S(k)}`, `${S(a.n)}·${S(k - 1)}+${S(a.n)}`);
  use('Q6', `${S(a.n)}·0`, '0');
  let acc = { n: 0 };
  for (let k = 0; k < b.n; k += 1) { acc = reduce({ op: '+', a: acc, b: { n: a.n } }, have, uses, lines); if (acc.n === undefined) return acc; }
  return acc;
}

/**
 * Q's verdict on a closed equation s = t or inequation s ≠ t, from Q's axioms without the ones listed in `without`.
 * proved: the sentence is derived; refuted: its negation is derived; stuck: neither, with the axioms given.
 */
export function qProve(text, { without = [] } = {}) {
  const f = parse(text);
  if (f.f !== 'eq' && f.f !== 'ne') throw new RangeError('qProve takes s = t or s ≠ t');
  const have = Object.fromEntries(Q_NAMES.map((q) => [q, !without.includes(q)]));
  const uses = Object.fromEntries(Q_NAMES.map((q) => [q, 0])); const lines = [];
  const l = reduce(treeOf(f.a), have, uses, lines); const r = reduce(treeOf(f.b), have, uses, lines);
  const out = (verdict) => ({ verdict, uses, lines, left: l.n ?? show(l), right: r.n ?? show(r) });
  if (l.n === undefined || r.n === undefined) return out('stuck');
  const equal = l.n === r.n;
  if (!equal) {
    // refute Sᵃ0 = Sᵇ0 (a ≠ b): Q2 min(a, b) times leaves 0 = Sᵏ0 (or Sᵏ0 = 0), which Q1 denies
    const m = Math.min(l.n, r.n);
    if (m > 0 && !have.Q2) return out('stuck');
    if (!have.Q1) return out('stuck');
    uses.Q2 += m; uses.Q1 += 1;
    lines.push(`${S(l.n)} = ${S(r.n)} → ${m ? `${S(l.n - m)} = ${S(r.n - m)}` : 'itself'}   Q2 ×${m}`, `0 ≠ ${S(Math.abs(l.n - r.n))}   Q1`);
  }
  if (f.f === 'eq') return out(equal ? 'proved' : 'refuted');
  return out(equal ? 'refuted' : 'proved');
}

/**
 * The formula y = term(x) represents f (Open Logic's two clauses, for a closed term after putting numerals in): for each n
 * and m, Q proves y = term at (n̄, m̄) exactly when f(n) = m, and refutes it otherwise. Each case is a qProve run.
 */
export function graphGrid(term, f, ns, ms, { without = [] } = {}) {
  let cases = 0; const faults = [];
  for (const n of ns) for (const m of ms) {
    cases += 1;
    const v = qProve(`${m} = ${term.replaceAll('x', String(n))}`, { without }).verdict;
    const want = f(n) === m ? 'proved' : 'refuted';
    if (v !== want) faults.push({ n, m, got: v, want });
  }
  return { cases, exact: faults.length === 0, faults };
}

// ---------- primitive recursion through β: 2ⁿ ----------
/** c, d storing 1, 2, 4, ..., 2ⁿ (arith.betaWitness, the smallest d) and the values β reads back. */
export function expWitness(n) {
  const seq = Array.from({ length: n + 1 }, (_, i) => 2 ** i);
  const w = betaWitness(seq);
  return { seq, d: w.d, c: w.c, moduli: w.moduli, back: seq.map((_, i) => beta(w.c, w.d, i)) };
}
/** The three clauses of Exp(n, y) at a witness: β(c,d,0) = 1, β(c,d,i+1) = 2·β(c,d,i) for i < n, β(c,d,n) = y. */
export function expClauses(c, d, n, y) {
  const first = beta(c, d, 0) === 1;
  let step = true; for (let i = 0; i < n; i += 1) if (beta(c, d, i + 1) !== 2 * beta(c, d, i)) step = false;
  const last = beta(c, d, n) === y;
  return { first, step, last, all: first && step && last };
}

// ---------- minimization needs its bounded clause ----------
/** f(x) = μy (x ≤ y·y): with the clause ∀z<y ¬(x ≤ z·z) one y satisfies the formula; without it, many. */
export function minimization(x, bound = 12) {
  const withClause = parse('x ≤ y·y ∧ ∀z<y ¬(x ≤ z·z)'); const bare = parse('x ≤ y·y');
  const ys = (g) => Array.from({ length: bound }, (_, y) => y).filter((y) => deltaEval(g, { x, y }));
  return { least: ys(withClause), any: ys(bare) };
}

// ---------- the tablets ----------
/** Each tablet 0..range-1 under a candidate formula for "x is even": in, out, or blank (no refutation); wrong if Q's verdict is not membership. */
export function tablets(text, range = 20) {
  const f = parse(text); const even = (n) => n % 2 === 0;
  const r = represents(f, even, range);
  const marks = Array.from({ length: range }, (_, n) => {
    if (r.kind === 'delta0') { const v = deltaEval(f, { x: n }); return { n, mark: v ? 'in' : 'out', right: v === even(n) }; }
    if (r.kind === 'sigma1') return { n, mark: even(n) ? 'in' : 'blank', right: even(n) };
    return { n, mark: 'blank', right: false };
  });
  return { text, kind: r.kind, delta0: isDelta0(f), represents: r.represents, wrong: r.wrong, marks };
}

// ---------- dive checks ----------
/** β's Δ0 graph represents β on twenty small inputs: the value satisfies it, no other remainder below 30 does. */
export function betaGraphCases() {
  const g = parse(BETA_GRAPH); const inputs = [];
  for (let c = 3; inputs.length < 20; c += 7) inputs.push({ c, d: (c % 4) + 1, i: c % 3 });
  return representsFunction(g, (a) => beta(a.c, a.d, a.i), inputs, { out: 'r', bound: 30 });
}
/** Twenty proofs of the toy system (arith.prf): ten real chains and ten with a line broken; the bounded check gives each verdict. */
export function toyPrf() {
  const cases = [];
  for (let n = 1; n <= 10; n += 1) {
    const lines = Array.from({ length: n + 1 }, (_, k) => code(`${S(k)}=${S(k)}`));
    cases.push({ n, real: true, ok: prf(lines, lines.at(-1)).ok });
    const broken = [...lines]; broken[n] = code(`${S(n + 1)}=${S(n + 1)}`);
    cases.push({ n, real: false, ok: prf(broken, broken.at(-1)).ok });
  }
  return { cases: cases.length, agree: cases.filter((c) => c.ok === c.real).length, list: cases };
}
/** sub(⌜a=a⌝, n) for n = 0..19 equals the code of Sⁿ0=Sⁿ0 written by hand. */
export function subCases() {
  const x = code('a=a'); let agree = 0;
  for (let n = 0; n < 20; n += 1) if (sub(x, BigInt(n)) === code(`${numeralOf(n)}=${numeralOf(n)}`)) agree += 1;
  return { cases: 20, agree };
}
/** How many drawers a bounded search opens: the (y, z) pairs Prime(x)'s quantifiers try before the answer. */
export function drawerCount(x) {
  for (let y = 0; y < x; y += 1) for (let z = 0; z < x; z += 1) if (y * z === x && y !== 1 && z !== 1) return { pairs: y * x + z + 1, found: [y, z] };
  return { pairs: x * x, found: null };
}
