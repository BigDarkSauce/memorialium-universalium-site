/**
 * From one invariant to arithmetic, computed for the deep dive "From one eye to arithmetic" (js/cinema/episodes/ep12-d3.js;
 * docs/rebuild/geb-study/coverage/s3.json, s3.dv11). Pure, BigInt where numbers are Gödel numbers.
 *
 *   reachableCounts(max) -> the I-counts the MIU rules can reach (doubling, taking away three), up to max
 *   CANDIDATES: invariants one might try · refute(candidate) -> a theorem and a rule step that breaks it, or null
 *   DERIVATION: MI … MUIIU with the rule of each step · lineRule(a, b) -> the rule taking line a to line b
 *   rule params as arithmetic: r1(m) · r2(m, n) · r3(k, m, n) · r4(k, m, n) -> [from, to]
 *   paramsOf(rule, a, b) -> the m, n, k of a step of the derivation · digitEdit(n, edit) and its string twin
 */
import { successors, layers, countI } from './miu.js';
import { numberOf, arith } from './godelnum-cinema.js';

export function reachableCounts(max) {
  const cap = max * 4; const seen = new Set([1]); const todo = [1];
  while (todo.length) { const x = todo.pop(); for (const y of [2 * x, x - 3]) if (y > 0 && y <= cap && !seen.has(y)) { seen.add(y); todo.push(y); } }
  return [...seen].filter((x) => x <= max).sort((a, b) => a - b);
}

export const CANDIDATES = Object.freeze([
  Object.freeze({ name: 'length is even or odd', f: (s) => s.length % 2 }),
  Object.freeze({ name: 'number of U', f: (s) => [...s].filter((c) => c === 'U').length }),
  Object.freeze({ name: 'I-count is no multiple of 3', f: (s) => (countI(s) % 3 === 0 ? 0 : 1) }),
]);
/** Search the first theorems for a rule step that changes the candidate's value: such a step refutes it as an invariant. */
export function refute(c, depth = 4) {
  for (const layer of layers('MI', depth, { maxLength: 12 })) for (const s of layer) for (const { result: t, rule } of successors(s)) if (c.f(t) !== c.f(s)) return { from: s, to: t, rule };
  return null;
}

export const DERIVATION = Object.freeze(['MI', 'MII', 'MIIII', 'MUI', 'MUIU', 'MUIUUIU', 'MUIIU']);
export function lineRule(a, b) { const s = successors(a).find((x) => x.result === b); return s ? s.rule : null; }

const P = (k) => 10n ** BigInt(k);
export const r1 = (m) => [10n * m + 1n, 10n * (10n * m + 1n)];
export const r2 = (m, n) => [3n * P(m) + n, P(m) * (3n * P(m) + n) + n];
export const r3 = (k, m, n) => [k * P(m + 3) + 111n * P(m) + n, k * P(m + 1) + n];
export const r4 = (k, m, n) => [k * P(m + 2) + n, k * P(m) + n];
/** The parameters of one step of the derivation, read off the numbers (m counts places). */
export function paramsOf(rule, a, b) {
  const x = numberOf(a); const y = numberOf(b); const len = a.length;
  if (rule === 1) return { m: (x - 1n) / 10n };
  if (rule === 2) { const m = len - 1; return { m, n: x % P(m) }; }
  for (let m = 0; m <= len; m += 1) {
    const cand = rule === 3 ? { k: x / P(m + 3), m, n: x % P(m) } : { k: x / P(m + 2), m, n: x % P(m) };
    const [from, to] = rule === 3 ? r3(cand.k, m, cand.n) : r4(cand.k, m, cand.n);
    if (from === x && to === y) return cand;
  }
  return null;
}
/** A digit edit on a decimal numeral and its arithmetic twin with powers of ten. edit: { op: 'insert'|'delete'|'set', at, d } (at counts places from the right). */
export function digitEdit(n, { op, at, d = 0 }) {
  const s = String(n); const i = s.length - at; // insert: the index with `at` digits to its right; delete, set: the index of place `at` (1 = units)
  const str = op === 'insert' ? s.slice(0, i) + d + s.slice(i) : op === 'delete' ? s.slice(0, i) + s.slice(i + 1) : s.slice(0, i) + d + s.slice(i + 1);
  const hi = (k) => n / P(k); const lo = (k) => n % P(k);
  const num = op === 'insert' ? hi(at) * P(at + 1) + BigInt(d) * P(at) + lo(at) : op === 'delete' ? hi(at) * P(at - 1) + lo(at - 1) : hi(at) * P(at) + BigInt(d) * P(at - 1) + lo(at - 1);
  return { byString: BigInt(str || '0'), byArithmetic: num };
}
/** Numbers below a bound that name no MIU string (a digit other than 0, 1 and 3). */
export const nonStrings = (below) => Array.from({ length: below }, (_, i) => i).filter((x) => !/^(0|[13][013]*)$/.test(String(x))).length;
export const arithMatches = (s) => { const a = new Set(arith(numberOf(s)).map((r) => r.result)); const b = new Set(successors(s).map((r) => numberOf(r.result))); return a.size === b.size && [...a].every((x) => b.has(x)); };
