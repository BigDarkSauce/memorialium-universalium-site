/**
 * Station gf03 (book gebf, "Propositional logic I: syntax and truth"): the computations its films draw with that the shared
 * modules (js/core/gebf/normal.js, js/core/geb/logic.js) do not already offer. Pure: no DOM, no clock, no randomness.
 * Formulas are logic.js text (~ & | ->) or trees; NAND trees ({ op: 'nand' }) come from normal.js.
 *
 *   formation(f) -> [{ text, rule, from }]   the formation lines of a formula (rule 1 atom, 2 negation, 3 binary), each once
 *   brackets(s) -> { open, close }            isFormula(s) -> boolean (logic.parse accepts it)
 *   treeOf(f) -> { nodes: [{ label, depth, x, parent, text }], leaves, depth }   the parse tree, leaves at x = 0, 1, ...
 *   lamps(f, env) -> [{ text, value }]        every non-atom subformula, smaller first, with its value (the root last)
 *   rowsOf(atoms) -> envs in the order TT.., first atom slowest (true before false)
 *   connectiveName(pattern) / CONNECTIVES     the 16 binary truth functions by their values on TT, TF, FT, FF
 *   evalWithImp(f, env, { ft, ff })           a formula valued with -> given a chosen table on false antecedents
 *   impChoices() -> [{ ft, ff, laws: [3 booleans], all }]   the four ways to fill -> on F rows, against three laws
 *   entails(premises, conclusion) -> { holds, rows, counter }   rows: the envs lighting every premise
 *   parity(n) -> { atoms, table }             odd parity of n atoms (n <= 5) as a truth function
 *   termsImplying(n) -> { terms, full }       satisfiable conjunctions of literals over n atoms that imply parity, and how
 *                                             many of them mention every atom (the lemma of the 2^(n-1) bound)
 *   triangleClauses() -> clauses             two-colouring a triangle as six clauses
 *   holdMoves(tree) / holdGoals(path)         the hold "Light every lamp": formula-building moves and the computed goals
 *   bigRows(n) -> string                      2^n written in full (BigInt)
 */
import * as logic from '../geb/logic.js';
import * as N from './normal.js';

const ATOMS5 = ['p', 'q', 'r', 's', 't'];
const tree = (f) => (typeof f === 'object' && f !== null && f.op ? f : logic.parse(f));

/** Formation lines, each subformula once, in the order a derivation would set them (post-order, left first). */
export function formation(f) {
  const lines = []; const at = new Map();
  const go = (x) => {
    const text = N.show(x);
    if (at.has(text)) return at.get(text);
    let line;
    if (x.op === 'atom') line = { text, rule: 1, from: [] };
    else if (x.op === 'not') line = { text, rule: 2, from: [go(x.a)] };
    else { const a = go(x.a); const b = go(x.b); line = { text, rule: 3, from: [a, b] }; }
    lines.push(line); at.set(text, lines.length);
    return lines.length;
  };
  go(tree(f));
  return lines;
}

export function brackets(s) {
  let open = 0; let close = 0;
  for (const c of String(s)) { if (c === '(') open += 1; else if (c === ')') close += 1; }
  return { open, close };
}

export function isFormula(s) {
  try { logic.parse(s); return true; } catch { return false; }
}

const LABEL = { not: '¬', and: '∧', or: '∨', imp: '→', nand: '↑' };
/** The parse tree, leaves numbered left to right; an inner node sits over the mean of its children. */
export function treeOf(f) {
  const nodes = []; let leaf = 0; let depth = 0;
  const go = (x, d, parent) => {
    const i = nodes.length; nodes.push({ label: x.op === 'atom' ? x.name : LABEL[x.op], depth: d, x: 0, parent, text: N.show(x) });
    depth = Math.max(depth, d);
    if (x.op === 'atom') { nodes[i].x = leaf; leaf += 1; return i; }
    const kids = [go(x.a, d + 1, i), ...(x.b ? [go(x.b, d + 1, i)] : [])];
    nodes[i].x = kids.reduce((s, k) => s + nodes[k].x, 0) / kids.length;
    return i;
  };
  go(tree(f), 0, -1);
  return { nodes, leaves: leaf, depth };
}

/** Every non-atom subformula (logic.subformulas order: smaller first, the whole last) with its value under env. */
export function lamps(f, env) {
  return logic.subformulas(f).map((text) => ({ text, value: logic.evaluate(text, env) }));
}

/** The rows of a table over the atoms: the first atom changes slowest, true before false (TT, TF, FT, FF for two). */
export const rowsOf = (atoms) => logic.assignments(atoms);
export const rowName = (atoms, env) => atoms.map((a) => (env[a] ? 'T' : 'F')).join('');

/** The 16 binary connectives by their values on the rows TT, TF, FT, FF. */
export const CONNECTIVES = Object.freeze([
  ['FFFF', 'always F'], ['TTTT', 'always T'], ['TFFF', 'and ∧'], ['TTTF', 'or ∨'], ['TFTT', 'implies →'], ['TTFT', 'if ←'],
  ['TFFT', 'iff ↔'], ['FTTF', 'xor'], ['FTTT', 'nand ↑'], ['FFFT', 'nor'], ['TTFF', 'p'], ['TFTF', 'q'], ['FFTT', '¬p'],
  ['FTFT', '¬q'], ['FTFF', 'p, not q'], ['FFTF', 'q, not p'],
].map(([pattern, name]) => Object.freeze({ pattern, name })));
export const connectiveName = (pattern) => CONNECTIVES.find((c) => c.pattern === pattern)?.name ?? null;
/** The pattern (values on TT, TF, FT, FF) of a two-place function given as normal.js code (bit m: value on row mask m). */
export const patternOfCode = (code) => [3, 1, 2, 0].map((m) => ((code >> m) & 1 ? 'T' : 'F')).join('');

/** The value of f under env, with -> taken from a table whose false-antecedent rows are chosen (ft: F -> T, ff: F -> F). */
export function evalWithImp(f, env, { ft, ff }) {
  const go = (x) => {
    switch (x.op) {
      case 'atom': return env[x.name];
      case 'not': return !go(x.a);
      case 'and': return go(x.a) && go(x.b);
      case 'or': return go(x.a) || go(x.b);
      case 'imp': { const a = go(x.a); const b = go(x.b); return a ? b : (b ? ft : ff); }
      default: throw new RangeError(x.op);
    }
  };
  return go(tree(f));
}

export const LAWS = Object.freeze(['p -> p', '(p & q) -> p', '(p -> q) -> (~q -> ~p)']);
/** The four ways to fill -> on its two false-antecedent rows, each against the three laws (true on every row?). */
export function impChoices() {
  return [[true, true], [true, false], [false, true], [false, false]].map(([ft, ff]) => {
    const laws = LAWS.map((law) => rowsOf(logic.atoms(law)).every((env) => evalWithImp(law, env, { ft, ff })));
    return { ft, ff, laws, all: laws.every(Boolean) };
  });
}

/** Semantic consequence by rows: every row making each premise true makes the conclusion true. */
export function entails(premises, conclusion) {
  const atoms = [...new Set([...premises, conclusion].flatMap((f) => logic.atoms(f)))].sort();
  const rows = rowsOf(atoms).filter((env) => premises.every((f) => logic.evaluate(f, env)));
  const counter = rows.find((env) => !logic.evaluate(conclusion, env)) ?? null;
  return { atoms, holds: counter === null, rows, counter };
}

/** Odd parity of the first n of p, q, r, s, t as a truth function (normal.js table order: bit i of the mask is atom i). */
export function parity(n) {
  if (!(Number.isInteger(n) && n >= 1 && n <= 5)) throw new RangeError(`parity of 1..5 atoms: ${n}`);
  return { atoms: ATOMS5.slice(0, n), table: Array.from({ length: 2 ** n }, (_, m) => N.popcount(m) % 2 === 1) };
}

/**
 * Every satisfiable conjunction of literals over n atoms (each atom absent, positive or negative: 3^n, less the empty one)
 * that implies parity, and how many of those mention every atom. The lemma behind "parity needs 2^(n-1) terms" is
 * terms === full: a term that omits an atom cannot imply parity.
 */
export function termsImplying(n) {
  const { table } = parity(n); let terms = 0; let full = 0; let checked = 0;
  for (let code = 1; code < 3 ** n; code += 1) {
    const lit = Array.from({ length: n }, (_, i) => Math.floor(code / 3 ** i) % 3); // 0 absent, 1 positive, 2 negative
    checked += 1;
    const rows = table.map((_, m) => lit.every((l, i) => l === 0 || (l === 1) === Boolean((m >> i) & 1)));
    if (rows.every((on, m) => !on || table[m])) { terms += 1; if (lit.every((l) => l !== 0)) full += 1; }
  }
  return { terms, full, checked };
}

/** Two-colouring the triangle a, b, c (atom x: "x is red"): each edge's ends differ, (x v y) & (~x v ~y). */
export const triangleClauses = () => [['a', 'b'], ['~a', '~b'], ['b', 'c'], ['~b', '~c'], ['c', 'a'], ['~c', '~a']];

/** 2^n in full. */
export const bigRows = (n) => (2n ** BigInt(n)).toString();
/** A number with thousands separated by commas. */
export const grouped = (s) => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ---- the hold "Light every lamp" -------------------------------------------------------------------------------------
const atom = (name) => ({ op: 'atom', name });
export const HOLD_ATOMS = Object.freeze(['p', 'q', 'r']);
export const HOLD_START = Object.freeze(atom('p'));
const OPS = { and: 'and', or: 'or', imp: 'imp' };
export const MAX_HOLD_SIZE = 9;
export function sizeOf(f) { return f.op === 'atom' ? 1 : 1 + sizeOf(f.a) + (f.b ? sizeOf(f.b) : 0); }
export const nandOnly = (f) => f.op === 'atom' || (f.op === 'nand' && nandOnly(f.a) && nandOnly(f.b));
/** The table of a hold formula over p, q, r (eight rows, logic.js order: TTT first). */
export const holdTable = (f) => rowsOf(HOLD_ATOMS).map((env) => N.evaluate(f, env));
/**
 * The moves from formula F: wrap it with NAND (F ↑ F, F ↑ p, F ↑ q, F ↑ r), with ∧, ∨ or → against an atom, negate it, or
 * start again from an atom. A move that would make the formula longer than MAX_HOLD_SIZE symbols is refused.
 */
export function holdMoves(f) {
  const out = [];
  const add = (rule, to) => out.push({ rule, to, ok: sizeOf(to) <= MAX_HOLD_SIZE });
  add('F ↑ F', N.nand(f, f));
  for (const a of HOLD_ATOMS) add(`F ↑ ${a}`, N.nand(f, atom(a)));
  add('F ∧ r', { op: OPS.and, a: f, b: atom('r') });
  add('F ∧ q', { op: OPS.and, a: f, b: atom('q') });
  add('F ∨ q', { op: OPS.or, a: f, b: atom('q') });
  add('F → p', { op: OPS.imp, a: f, b: atom('p') });
  add('¬F', { op: 'not', a: f });
  for (const a of HOLD_ATOMS) out.push({ rule: `start: ${a}`, to: atom(a), ok: true });
  return out;
}
/** The goals over the path of formulas the learner has built: a NAND-only tautology, and a formula true on one row only. */
export function holdGoals(path) {
  const nandTaut = path.some((f) => nandOnly(f) && f.op !== 'atom' && holdTable(f).every(Boolean));
  const oneRow = path.some((f) => holdTable(f).filter(Boolean).length === 1);
  return { nandTaut, oneRow, done: nandTaut && oneRow };
}
