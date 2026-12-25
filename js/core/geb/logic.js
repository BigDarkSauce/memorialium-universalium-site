/**
 * The propositional calculus, for GEB lesson 12. Pure.
 *
 * Formulas are built from atoms (a letter: p, q, r or A, B) with ¬ (also ~), ∧ (&), ∨ (|) and → (->, ⊃), and
 * parentheses. ¬ binds tightest, then ∧, then ∨, then →, which groups to the right.
 *
 *   parse(text) -> tree (throws SyntaxError)      show(tree, { tight }) -> text with the parentheses it needs
 *   atoms(f), evaluate(f, env), table(f) -> { atoms, columns, rows: [{ atoms, columns, value }] }
 *   trueRows(f), classify(f) -> 'tautology' | 'contradiction' | 'contingent', isTautology(f)
 *   instanceOf(schema, f) -> substitution | null     checkDerivation({ axioms, lines }) -> faults
 *   needsOf(lines, k) -> line numbers line k rests on    orderOf(lines, formulas) -> formulas in their one order | null
 * Every function that takes a formula takes its text or its tree.
 */
export const BUILT = true;

const SYM = Object.freeze({ not: '¬', and: '∧', or: '∨', imp: '→' });
const RANK = Object.freeze({ imp: 1, or: 2, and: 3 });

function tokens(text) {
  const out = []; const s = String(text);
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (/\s/.test(c)) { i += 1; continue; }
    if (s.startsWith('->', i)) { out.push('imp'); i += 2; continue; }
    if ('→⊃'.includes(c)) out.push('imp');
    else if ('∧&'.includes(c)) out.push('and');
    else if ('∨|'.includes(c)) out.push('or');
    else if ('¬~'.includes(c)) out.push('not');
    else if (c === '(' || c === ')') out.push(c);
    else if (/[A-Za-z]/.test(c)) out.push({ atom: c });
    else throw new SyntaxError(`"${c}" is not a symbol of the calculus`);
    i += 1;
  }
  return out;
}

/** Parse a formula: precedence climbing over the binary connectives. */
export function parse(text) {
  if (typeof text === 'object' && text !== null && text.op) return text;
  const t = tokens(text); let i = 0;
  const unary = () => {
    const k = t[i];
    if (k === 'not') { i += 1; return { op: 'not', a: unary() }; }
    if (k === '(') { i += 1; const f = binary(1); if (t[i] !== ')') throw new SyntaxError('a parenthesis is not closed'); i += 1; return f; }
    if (k && typeof k === 'object') { i += 1; return { op: 'atom', name: k.atom }; }
    throw new SyntaxError('a formula is missing');
  };
  const binary = (min) => {
    let left = unary();
    for (;;) {
      const op = t[i];
      if (!RANK[op] || RANK[op] < min) return left;
      i += 1;
      const right = binary(op === 'imp' ? RANK[op] : RANK[op] + 1);
      left = { op, a: left, b: right };
    }
  };
  const f = binary(1);
  if (i !== t.length) throw new SyntaxError('the formula does not end where it should');
  return f;
}

/** The formula written with the parentheses it needs: every binary part inside another is in parentheses. */
export function show(f, { tight = false } = {}) {
  const tree = parse(f); const sp = tight ? '' : ' ';
  const inner = (x) => (x.op === 'atom' || x.op === 'not' ? go(x) : `(${go(x)})`);
  function go(x) {
    if (x.op === 'atom') return x.name;
    if (x.op === 'not') return `${SYM.not}${inner(x.a)}`;
    return `${inner(x.a)}${sp}${SYM[x.op]}${sp}${inner(x.b)}`;
  }
  return go(tree);
}

export function atoms(f) {
  const out = new Set();
  const go = (x) => { if (x.op === 'atom') out.add(x.name); else { go(x.a); if (x.b) go(x.b); } };
  go(parse(f));
  return [...out].sort();
}

export function evaluate(f, env) {
  const go = (x) => {
    if (x.op === 'atom') { if (typeof env[x.name] !== 'boolean') throw new RangeError(`no value for ${x.name}`); return env[x.name]; }
    if (x.op === 'not') return !go(x.a);
    const a = go(x.a); const b = go(x.b);
    if (x.op === 'and') return a && b;
    if (x.op === 'or') return a || b;
    return !a || b;
  };
  return go(parse(f));
}

/** The parts of a formula that are not atoms, smaller first, each once; the whole formula is last. */
export function subformulas(f) {
  const out = [];
  const go = (x) => { if (x.op === 'atom') return; go(x.a); if (x.b) go(x.b); const s = show(x); if (!out.includes(s)) out.push(s); };
  go(parse(f));
  return out;
}

/** Every assignment of the atoms, the first atom changing slowest, true before false. */
export function assignments(names) {
  const n = names.length;
  return Array.from({ length: 2 ** n }, (_, k) => Object.fromEntries(names.map((a, i) => [a, ((k >> (n - 1 - i)) & 1) === 0])));
}

export function table(f) {
  const tree = parse(f); const names = atoms(tree); const columns = subformulas(tree);
  const rows = assignments(names).map((env) => {
    const cols = columns.map((c) => evaluate(c, env));
    return { atoms: names.map((a) => env[a]), columns: cols, value: cols.length ? cols[cols.length - 1] : env[names[0]] };
  });
  return { atoms: names, columns, rows };
}

export const trueRows = (f) => table(f).rows.filter((r) => r.value).length;

export function classify(f) {
  const t = table(f); const n = t.rows.filter((r) => r.value).length;
  return n === t.rows.length ? 'tautology' : n === 0 ? 'contradiction' : 'contingent';
}
export const isTautology = (f) => classify(f) === 'tautology';

const same = (x, y) => show(x) === show(y);

/** The substitution of formulas for the schema's atoms that turns the schema into f, or null. */
export function instanceOf(schema, f) {
  const sub = {};
  const go = (s, x) => {
    if (s.op === 'atom') {
      if (sub[s.name]) return same(sub[s.name], x);
      sub[s.name] = x; return true;
    }
    if (s.op !== x.op) return false;
    return go(s.a, x.a) && (s.b ? go(s.b, x.b) : true);
  };
  return go(parse(schema), parse(f)) ? sub : null;
}

/**
 * A derivation: { axioms: { name: schema }, lines: [{ f, by: axiom name | 'premise' | 'mp', from?: [i, j] }] }.
 * An axiom line is an instance of its schema; a modus ponens line comes from two earlier lines, one of them X and
 * the other X → f (in either order).
 */
export function checkDerivation(d) {
  const out = []; const lines = Array.isArray(d?.lines) ? d.lines : [];
  if (!lines.length) return ['a derivation has lines'];
  lines.forEach((l, k) => {
    const n = k + 1;
    let f;
    try { f = parse(l.f); } catch (e) { out.push(`line ${n} is not a formula: ${e.message}`); return; }
    if (l.by === 'premise') return;
    if (l.by === 'mp') {
      const from = Array.isArray(l.from) ? l.from : [];
      if (from.length !== 2 || !from.every((i) => Number.isInteger(i) && i >= 1 && i < n)) { out.push(`line ${n} comes by modus ponens from two earlier lines`); return; }
      const [x, y] = from.map((i) => parse(lines[i - 1].f));
      const ok = (a, b) => b.op === 'imp' && same(b.a, a) && same(b.b, f);
      if (!ok(x, y) && !ok(y, x)) out.push(`line ${n} does not follow by modus ponens from lines ${from.join(' and ')}`);
      return;
    }
    const schema = d.axioms?.[l.by];
    if (typeof schema !== 'string') { out.push(`line ${n} names an unknown axiom "${String(l.by)}"`); return; }
    if (!instanceOf(schema, f)) out.push(`line ${n} is not an instance of ${l.by}`);
  });
  return out;
}

/** The line numbers that line k (from 1) rests on, all the way back. */
export function needsOf(lines, k) {
  const out = new Set();
  const go = (n) => { for (const i of lines[n - 1]?.from ?? []) if (!out.has(i)) { out.add(i); go(i); } };
  go(k);
  return out;
}

/** The formulas, which must be lines of the derivation, in the one order their dependencies allow; else null. */
export function orderOf(lines, formulas) {
  if (!Array.isArray(formulas)) return null;
  const at = formulas.map((f) => { try { return lines.findIndex((l) => same(l.f, f)) + 1; } catch { return 0; } });
  if (at.some((n) => n < 1) || new Set(at).size !== at.length) return null;
  const before = (a, b) => needsOf(lines, b).has(a);
  for (let i = 0; i < at.length; i += 1) for (let j = i + 1; j < at.length; j += 1) if (!before(at[i], at[j]) && !before(at[j], at[i])) return null;
  return formulas.map((f, i) => [f, at[i]]).sort((x, y) => (before(x[1], y[1]) ? -1 : 1)).map(([f]) => f);
}
