/**
 * Propositional logic I: normal forms, functional completeness, monotonicity, satisfiability (GEB foundations, station
 * gf03). Pure: no DOM, no clock; the formula sample is seeded. Formulas are geb/logic.js trees ({ op: 'atom' | 'not' |
 * 'and' | 'or' | 'imp', name, a, b }) or their text; this module adds { op: 'nand', a, b }.
 *
 * A truth function is { atoms, table } with table[mask] the value on the row where atoms[i] is true exactly when bit i
 * of mask is set (mask 0: every atom false).
 *
 *   truthTable(f, atoms?) -> { atoms, table }   evaluate(f, env)   classify(f)   trueRows(f)   equivalent(f, g)
 *   countFunctions(n) = 2^(2^n)   binaryConnectives() -> the 16 tables   oneConnectiveFormulas(atoms, { iff }) (14; 18)
 *   dnf(f | tf), cnf(f | tf) -> { formula, terms }     nand(a, b)   toNand(f)   show(f)
 *   isMonotone(table)   countMonotone(n)   andOrClosure(n) -> the tables {&, v} build from the atoms
 *   dpll(clauses) -> { sat, model, trace }   allModels(clauses)   resolve(clauses) -> { refuted, steps }
 *   formulaSample(count, seed)   popcount(m)
 * A clause is an array of literals 'p' or '~p'.
 */
import * as logic from '../geb/logic.js';

const atom = (name) => ({ op: 'atom', name });
const not = (a) => ({ op: 'not', a });
const bin = (op, a, b) => ({ op, a, b });
/** @returns {{ op: 'nand', a: object, b: object }} */
export const nand = (a, b) => ({ op: 'nand', a, b });

const tree = (f) => (typeof f === 'object' && f !== null && f.op === 'nand' ? f : logic.parse(f));

function atomsOf(f) {
  const out = new Set();
  const go = (x) => { if (x.op === 'atom') out.add(x.name); else { go(x.a); if (x.b) go(x.b); } };
  go(tree(f));
  return [...out].sort();
}

/** The value of a formula (NAND allowed) under env: { name: boolean }. */
export function evaluate(f, env) {
  const go = (x) => {
    switch (x.op) {
      case 'atom': if (typeof env[x.name] !== 'boolean') throw new RangeError(`no value for ${x.name}`); return env[x.name];
      case 'not': return !go(x.a);
      case 'and': return go(x.a) && go(x.b);
      case 'or': return go(x.a) || go(x.b);
      case 'imp': return !go(x.a) || go(x.b);
      case 'nand': return !(go(x.a) && go(x.b));
      default: throw new RangeError(`unknown connective ${x.op}`);
    }
  };
  return go(tree(f));
}

const envOf = (atoms, mask) => Object.fromEntries(atoms.map((a, i) => [a, Boolean((mask >> i) & 1)]));

/** @returns {{ atoms: string[], table: boolean[] }} */
export function truthTable(f, atoms) {
  if (f && Array.isArray(f.table)) return f;
  const t = tree(f); const names = atoms ?? atomsOf(t);
  return { atoms: names, table: Array.from({ length: 2 ** names.length }, (_, m) => evaluate(t, envOf(names, m))) };
}

export const trueRows = (f) => truthTable(f).table.filter(Boolean).length;
export function classify(f) {
  const { table } = truthTable(f); const n = table.filter(Boolean).length;
  return n === table.length ? 'tautology' : n === 0 ? 'contradiction' : 'contingent';
}

/** Same value on every row of the atoms of either. */
export function equivalent(f, g) {
  const names = [...new Set([...atomsOf(f), ...atomsOf(g)])].sort();
  const a = truthTable(f, names).table; const b = truthTable(g, names).table;
  return a.every((v, i) => v === b[i]);
}

export const countFunctions = (n) => 2 ** (2 ** n);
export const popcount = (m) => { let c = 0; for (let x = m; x; x >>= 1) c += x & 1; return c; };

/** The 16 truth functions of two atoms, by code (bit k of the code is the value on row mask k). */
export const binaryConnectives = () => Array.from({ length: 16 }, (_, code) => ({ code, table: [0, 1, 2, 3].map((m) => Boolean((code >> m) & 1)) }));

/** Formulas with exactly one connective: each binary one on an ordered pair of atoms, and ~ on each atom. */
export function oneConnectiveFormulas(atoms, { iff = false } = {}) {
  const ops = ['&', '|', '->', ...(iff ? ['<->'] : [])];
  const out = [];
  for (const op of ops) for (const x of atoms) for (const y of atoms) out.push(`${x} ${op} ${y}`);
  for (const x of atoms) out.push(`~${x}`);
  return out;
}

const conj = (xs) => xs.reduce((acc, x) => bin('and', acc, x));
const disj = (xs) => xs.reduce((acc, x) => bin('or', acc, x));

/** Disjunctive normal form: one conjunction of literals per true row. */
export function dnf(f) {
  const { atoms, table } = truthTable(f);
  const terms = table.flatMap((v, m) => (v ? [conj(atoms.map((a, i) => ((m >> i) & 1 ? atom(a) : not(atom(a)))))] : []));
  const formula = terms.length ? disj(terms) : bin('and', atom(atoms[0]), not(atom(atoms[0])));
  return { formula, terms: terms.length };
}

/** Conjunctive normal form: one clause per false row, false exactly on that row. */
export function cnf(f) {
  const { atoms, table } = truthTable(f);
  const terms = table.flatMap((v, m) => (v ? [] : [disj(atoms.map((a, i) => ((m >> i) & 1 ? not(atom(a)) : atom(a))))]));
  const formula = terms.length ? conj(terms) : bin('or', atom(atoms[0]), not(atom(atoms[0])));
  return { formula, terms: terms.length };
}

/** The same truth function written with NAND alone. */
export function toNand(f) {
  const go = (x) => {
    switch (x.op) {
      case 'atom': return x;
      case 'nand': return nand(go(x.a), go(x.b));
      case 'not': { const a = go(x.a); return nand(a, a); }
      case 'and': { const n = nand(go(x.a), go(x.b)); return nand(n, n); }
      case 'or': { const a = go(x.a); const b = go(x.b); return nand(nand(a, a), nand(b, b)); }
      case 'imp': { const b = go(x.b); return nand(go(x.a), nand(b, b)); }
      default: throw new RangeError(`unknown connective ${x.op}`);
    }
  };
  return go(tree(f));
}

const SYM = { and: '∧', or: '∨', imp: '→', nand: '↑' };
/** Fully bracketed text; NAND is ↑. */
export function show(f) {
  const go = (x) => (x.op === 'atom' ? x.name : x.op === 'not' ? `¬${go(x.a)}` : `(${go(x.a)} ${SYM[x.op]} ${go(x.b)})`);
  return go(tree(f));
}

/** f(a) <= f(b) whenever the true atoms of row a are among those of row b. */
export function isMonotone(table) {
  for (let a = 0; a < table.length; a += 1) if (table[a]) for (let b = 0; b < table.length; b += 1) if ((a & b) === a && !table[b]) return false;
  return true;
}

const MONO = new Map();
/** Monotone truth functions of n atoms, counted exhaustively (n <= 4). */
export function countMonotone(n) {
  if (!(Number.isInteger(n) && n >= 0 && n <= 4)) throw new RangeError(`countMonotone is exhaustive for n = 0..4: ${n}`);
  if (MONO.has(n)) return MONO.get(n);
  const rows = 2 ** n; let c = 0;
  for (let code = 0; code < 2 ** rows; code += 1) if (isMonotone(Array.from({ length: rows }, (_, m) => Boolean((code >> m) & 1)))) c += 1;
  MONO.set(n, c);
  return c;
}

/** Every truth table built from the atoms by & and v (no constants, no negation), as boolean arrays. */
export function andOrClosure(n) {
  const rows = 2 ** n;
  const seen = new Set(Array.from({ length: n }, (_, i) => { let code = 0; for (let m = 0; m < rows; m += 1) if ((m >> i) & 1) code |= 1 << m; return code; }));
  let grew = true;
  while (grew) {
    grew = false;
    const now = [...seen];
    for (const x of now) for (const y of now) for (const z of [x & y, x | y]) if (!seen.has(z)) { seen.add(z); grew = true; }
  }
  return [...seen].sort((a, b) => a - b).map((code) => Array.from({ length: rows }, (_, m) => Boolean((code >> m) & 1)));
}

const varOf = (l) => l.replace(/^~/, '');
const positive = (l) => !l.startsWith('~');
const clauseAtoms = (clauses) => [...new Set(clauses.flat().map(varOf))].sort();

/** DPLL: unit propagation (clauses scanned in order) and splitting on the first unassigned atom, true first. */
export function dpll(clauses) {
  const atoms = clauseAtoms(clauses); const trace = [];
  const value = (l, as) => (as[varOf(l)] === undefined ? undefined : as[varOf(l)] === positive(l));
  const go = (as) => {
    for (;;) {
      let unit = null;
      for (const c of clauses) {
        const open = c.filter((l) => value(l, as) === undefined);
        if (c.some((l) => value(l, as) === true)) continue;
        if (!open.length) { trace.push({ kind: 'conflict', clause: c }); return null; }
        if (open.length === 1) { unit = open[0]; break; }
      }
      if (!unit) break;
      trace.push({ kind: 'unit', literal: unit });
      as = { ...as, [varOf(unit)]: positive(unit) };
    }
    const free = atoms.find((a) => as[a] === undefined);
    if (!free) return as;
    for (const v of [true, false]) {
      trace.push({ kind: v ? 'decide' : 'backtrack', literal: v ? free : `~${free}` });
      const r = go({ ...as, [free]: v });
      if (r) return r;
    }
    return null;
  };
  const r = go({});
  return { sat: Boolean(r), model: r ? Object.fromEntries(atoms.map((a) => [a, r[a] ?? false])) : null, trace };
}

/** Every assignment of the clauses' atoms that satisfies them all (atoms sorted; true before false). */
export function allModels(clauses) {
  const atoms = clauseAtoms(clauses); const out = [];
  for (let k = 0; k < 2 ** atoms.length; k += 1) {
    const as = Object.fromEntries(atoms.map((a, i) => [a, ((k >> (atoms.length - 1 - i)) & 1) === 0]));
    if (clauses.every((c) => c.some((l) => as[varOf(l)] === positive(l)))) out.push(as);
  }
  return out;
}

const norm = (c) => [...new Set(c)].sort();
const neg = (l) => (positive(l) ? `~${l}` : varOf(l));

/** Resolution to saturation; on refutation, the steps that lead to the empty clause, in order. */
export function resolve(clauses, { maxClauses = 2000 } = {}) {
  const list = clauses.map((c) => ({ c: norm(c), from: null }));
  const key = (c) => c.join(',');
  const known = new Set(list.map((x) => key(x.c)));
  for (let j = 1; j < list.length && list.length < maxClauses; j += 1) {
    for (let i = 0; i < j; i += 1) {
      for (const l of list[i].c) {
        if (!list[j].c.includes(neg(l))) continue;
        const r = norm([...list[i].c.filter((x) => x !== l), ...list[j].c.filter((x) => x !== neg(l))]);
        if (r.some((x) => r.includes(neg(x))) || known.has(key(r))) continue;
        known.add(key(r)); list.push({ c: r, from: [i, j], on: varOf(l) });
        if (!r.length) {
          const need = new Set(); const mark = (k) => { if (!list[k].from || need.has(k)) return; need.add(k); list[k].from.forEach(mark); };
          mark(list.length - 1);
          const steps = [...need].sort((a, b) => a - b).map((k) => ({ from: list[k].from, on: list[k].on, resolvent: list[k].c }));
          return { refuted: true, steps };
        }
      }
    }
  }
  return { refuted: false, steps: [] };
}

/** count seeded formulas over p, q, r of depth at most 3 (a fixed linear congruential generator). */
export function formulaSample(count, seed = 1) {
  let s = seed >>> 0 || 1;
  const rnd = (k) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor((s / 2 ** 32) * k); };
  const make = (d) => {
    const pick = rnd(d ? 5 : 1);
    if (pick === 0 || d === 0) return atom('pqr'[rnd(3)]);
    if (pick === 1) return not(make(d - 1));
    return bin(['and', 'or', 'imp'][pick - 2], make(d - 1), make(d - 1));
  };
  return Array.from({ length: count }, () => make(3));
}
