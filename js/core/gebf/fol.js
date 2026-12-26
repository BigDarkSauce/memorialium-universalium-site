/**
 * First-order logic over a declared signature (GEB foundations, station gf08; reused by gf09-gf11 through models.js,
 * henkin.js and peano.js). Pure: no DOM, no clock, no randomness.
 *
 * Syntax (textbook): terms x | c | f(t1, ..., tn) | S t | (t + u) | (t · u); formulas P(t, ...) | t = u | t < u | t > u |
 * t ≠ u (sugar for ¬ t = u) | ¬φ | (φ ∧ ψ) | (φ ∨ ψ) | (φ → ψ) | (φ ↔ ψ) | ∀x φ | ∃x φ. A quantifier and ¬ bind the
 * shortest formula after them, so ∀x (x = y) ∧ x = 0 is (∀x (x = y)) ∧ (x = 0); → associates to the right. Names: an
 * uppercase letter before "(" (or alone) is a predicate, except S, which is the successor function; a lowercase name
 * before "(" is a function; other lowercase names (a letter, then digits or primes) are variables unless the signature
 * declares them constants; a run of digits is a constant (read as that number when a structure does not name it).
 * A string containing ":", "⊃" or "~" is TNT notation and is read by geb/tnt.js, then mapped symbol for symbol.
 *
 * Nodes: term { t: 'var'|'const', name } | { t: 'fn', name, args }; formula { f: 'pred', name, args } (= is the
 * predicate '=') | { f: 'not', a } | { f: 'and'|'or'|'imp'|'iff', a, b } | { f: 'all'|'some', v, a }.
 * A structure is { domain: [...], constants: { name: element }, functions: { name: (...els) => el },
 * predicates: { name: (...els) => boolean } }; '=' is always identity. Quantifiers range over the finite domain.
 *
 *   parse(text, sig?) · parseTerm(text, sig?) · parseTNT(text) · show(node) · symbols(text)
 *   freeVars(φ) · termVars(t) · isSentence(φ) · isFreeFor(t, x, φ) · substitute(φ, x, t) · naiveSubstitute(φ, x, t)
 *   structure(spec) · NAT(k) · termValue(t, M, s) · evaluate(φ, M, s) · witnesses(Qxφ, M, s) · assignments(vars, D)
 *   signatureOf(φ) · structures(sig, n) (generator) · countModels(φ, n, sig) -> { count, total } · describe(M, sig)
 *   counterModel(φ, maxN, sig) · isValidUpTo(φ, maxN, sig) · equivalentUpTo(φ, ψ, maxN, sig)
 *   prenex(φ) · isPrenex(φ) · quantifierDepth(φ) · evaluationCost(φ, n) · countTerms(sig, vars, depth) -> BigInt
 */
import * as tnt from '../geb/tnt.js';

const INFIX_PRED = new Set(['=', '<', '>']);
const INFIX_FN = new Set(['+', '·']);
const QUANT = { '∀': 'all', '∃': 'some' };
const BIN = { '∧': 'and', '&': 'and', '∨': 'or', '|': 'or', '→': 'imp', '↔': 'iff' };
const BIN_SYM = { and: '∧', or: '∨', imp: '→', iff: '↔' };

// ---------- tokens ----------
function tokenize(text) {
  const s = [...String(text)]; const out = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i += 1; continue; }
    if (c === '-' && s[i + 1] === '>') { out.push('→'); i += 2; continue; }
    if (c === '<' && s[i + 1] === '-' && s[i + 2] === '>') { out.push('↔'); i += 3; continue; }
    if (/[0-9]/.test(c)) { let j = i; while (j < s.length && /[0-9]/.test(s[j])) j += 1; out.push(s.slice(i, j).join('')); i = j; continue; }
    if (/[A-Za-z]/.test(c)) {
      if (c === 'S') { out.push('S'); i += 1; continue; }
      let j = i + 1;
      while (j < s.length && /[0-9′'_]/.test(s[j])) j += 1;
      out.push(s.slice(i, j).join('').replace(/'/g, '′')); i = j; continue;
    }
    if (c === '*') { out.push('·'); i += 1; continue; }
    if (c === '¬') { out.push('¬'); i += 1; continue; }
    if ('∀∃∧∨→↔&|(),=≠<>+·'.includes(c)) { out.push(c); i += 1; continue; }
    throw new SyntaxError(`unexpected symbol "${c}" at ${i + 1}`);
  }
  return out;
}

const isUpper = (tok) => /^[A-Z]/.test(tok ?? '') && tok !== 'S';
const isLowerName = (tok) => /^[a-z]/.test(tok ?? '');
const isDigits = (tok) => /^[0-9]+$/.test(tok ?? '');

function makeParser(tokens, sig) {
  const consts = new Set((sig?.constants ?? []).map(String));
  const fns = sig?.functions ?? {};
  let i = 0;
  const peek = (k = 0) => tokens[i + k];
  const expect = (tok) => { if (tokens[i] !== tok) throw new SyntaxError(`"${tok}" expected at token ${i + 1}, found ${tokens[i] ?? 'the end'}`); i += 1; };
  const args = () => { expect('('); const out = [sum()]; while (peek() === ',') { i += 1; out.push(sum()); } expect(')'); return out; };

  function prim() {
    const tok = peek();
    if (tok === 'S') { i += 1; return { t: 'fn', name: 'S', args: [prim()] }; }
    if (isDigits(tok)) { i += 1; return { t: 'const', name: tok }; }
    if (tok === '(') { i += 1; const x = sum(); expect(')'); return x; }
    if (isLowerName(tok) || (isUpper(tok) && fns[tok] !== undefined)) {
      i += 1;
      if (peek() === '(') return { t: 'fn', name: tok, args: args() };
      if (fns[tok] !== undefined && fns[tok] > 0) throw new SyntaxError(`the function ${tok} takes arguments`);
      return consts.has(tok) || fns[tok] === 0 ? { t: 'const', name: tok } : { t: 'var', name: tok };
    }
    throw new SyntaxError(`a term is missing at token ${i + 1}`);
  }
  function prod() { let x = prim(); while (peek() === '·') { i += 1; x = { t: 'fn', name: '·', args: [x, prim()] }; } return x; }
  function sum() { let x = prod(); while (peek() === '+') { i += 1; x = { t: 'fn', name: '+', args: [x, prod()] }; } return x; }

  function atom() {
    const tok = peek();
    if (isUpper(tok) && fns[tok] === undefined) {
      i += 1;
      return { f: 'pred', name: tok, args: peek() === '(' ? args() : [] };
    }
    const a = sum(); const op = peek();
    if (op === '≠') { i += 1; return { f: 'not', a: { f: 'pred', name: '=', args: [a, sum()] } }; }
    if (!INFIX_PRED.has(op)) throw new SyntaxError(`a relation (=, <, >) expected at token ${i + 1}`);
    i += 1;
    return { f: 'pred', name: op, args: [a, sum()] };
  }
  function unary() {
    const tok = peek();
    if (tok === '¬') { i += 1; return { f: 'not', a: unary() }; }
    if (QUANT[tok]) {
      i += 1; const v = peek();
      if (!isLowerName(v) || consts.has(v)) throw new SyntaxError(`a quantifier names a variable (token ${i + 1})`);
      i += 1;
      return { f: QUANT[tok], v, a: unary() };
    }
    if (tok === '(') {
      const save = i;
      try { return atom(); } catch { i = save; }
      i += 1; const x = formula(); expect(')'); return x;
    }
    return atom();
  }
  function chain(next, sym) { let x = next(); while (BIN[peek()] === sym) { i += 1; x = { f: sym, a: x, b: next() }; } return x; }
  const conj = () => chain(unary, 'and');
  const disj = () => chain(conj, 'or');
  function imp() { const x = disj(); if (BIN[peek()] === 'imp') { i += 1; return { f: 'imp', a: x, b: imp() }; } return x; }
  const formula = () => chain(imp, 'iff');
  const done = () => { if (i < tokens.length) throw new SyntaxError(`the string goes on after a complete expression (token ${i + 1})`); };
  return { formula, sum, done };
}

// ---------- TNT ----------
function fromTntTerm(x) {
  switch (x.t) {
    case 'zero': return { t: 'const', name: '0' };
    case 'S': return { t: 'fn', name: 'S', args: [fromTntTerm(x.a)] };
    case 'var': return { t: 'var', name: x.name };
    default: return { t: 'fn', name: x.t, args: [fromTntTerm(x.a), fromTntTerm(x.b)] };
  }
}
function fromTnt(x) {
  switch (x.f) {
    case 'eq': return { f: 'pred', name: '=', args: [fromTntTerm(x.a), fromTntTerm(x.b)] };
    case 'not': return { f: 'not', a: fromTnt(x.a) };
    case 'all': case 'some': return { f: x.f, v: x.v, a: fromTnt(x.a) };
    default: return { f: x.f, a: fromTnt(x.a), b: fromTnt(x.b) };
  }
}
/** A TNT string (geb/tnt.js notation) as a first-order formula over {0, S, +, ·, =}. */
export const parseTNT = (text) => fromTnt(tnt.parse(text));
const looksTNT = (text) => /[:⊃~]/.test(text);

/**
 * @param {string|object} text  a formula, or an already parsed node (returned as is)
 * @param {{ constants?: string[], functions?: Record<string, number>, predicates?: Record<string, number> }} [sig]
 */
export function parse(text, sig) {
  if (text && typeof text === 'object') return text;
  if (looksTNT(String(text))) return parseTNT(text);
  const p = makeParser(tokenize(text), sig); const x = p.formula(); p.done(); return x;
}
export function parseTerm(text, sig) {
  if (text && typeof text === 'object') return text;
  const p = makeParser(tokenize(text), sig); const x = p.sum(); p.done(); return x;
}

/** How many symbols a string has (spaces are not symbols): ∀a:∃b:(a+b)=SS0 has 15. */
export const symbols = (text) => [...String(text)].filter((c) => !/\s/.test(c)).length;

// ---------- printing ----------
export function showTerm(t) {
  if (t.t !== 'fn') return t.name;
  if (t.name === 'S') return `S${showTerm(t.args[0])}`;
  if (INFIX_FN.has(t.name)) return `(${showTerm(t.args[0])} ${t.name} ${showTerm(t.args[1])})`;
  return `${t.name}(${t.args.map(showTerm).join(', ')})`;
}
const isInfixAtom = (x) => x.f === 'pred' && INFIX_PRED.has(x.name);
const showUnary = (x) => (isInfixAtom(x) ? `(${show(x)})` : show(x));
/** A node as text; parse(show(x)) gives x back. */
export function show(x) {
  if (x.t) return showTerm(x);
  switch (x.f) {
    case 'pred':
      if (INFIX_PRED.has(x.name)) return `${showTerm(x.args[0])} ${x.name} ${showTerm(x.args[1])}`;
      return x.args.length ? `${x.name}(${x.args.map(showTerm).join(', ')})` : x.name;
    case 'not': return `¬${showUnary(x.a)}`;
    case 'all': return `∀${x.v} ${showUnary(x.a)}`;
    case 'some': return `∃${x.v} ${showUnary(x.a)}`;
    default: return `(${show(x.a)} ${BIN_SYM[x.f]} ${show(x.b)})`;
  }
}

// ---------- variables and substitution ----------
export function termVars(t) {
  const out = new Set();
  const go = (x) => { if (x.t === 'var') out.add(x.name); else if (x.t === 'fn') x.args.forEach(go); };
  go(parseTerm(t));
  return [...out].sort();
}
export function freeVars(phi) {
  const out = new Set();
  const go = (x, bound) => {
    if (x.f === 'pred') { for (const a of x.args) for (const v of termVars(a)) if (!bound.has(v)) out.add(v); return; }
    if (x.f === 'all' || x.f === 'some') { go(x.a, new Set([...bound, x.v])); return; }
    go(x.a, bound); if (x.b) go(x.b, bound);
  };
  go(parse(phi), new Set());
  return [...out].sort();
}
export const isSentence = (phi) => freeVars(phi).length === 0;
function allVars(phi) {
  const out = new Set();
  const go = (x) => {
    if (x.f === 'pred') { for (const a of x.args) termVars(a).forEach((v) => out.add(v)); return; }
    if (x.v) out.add(x.v);
    go(x.a); if (x.b) go(x.b);
  };
  go(parse(phi));
  return out;
}
const substTerm = (x, name, by) => (x.t === 'var' ? (x.name === name ? by : x) : x.t === 'fn' ? { ...x, args: x.args.map((a) => substTerm(a, name, by)) } : x);

/** t is free for x in φ: no free x of φ sits inside ∀z or ∃z with z a variable of t. */
export function isFreeFor(t, x, phi) {
  const tv = new Set(termVars(t));
  const go = (n, bound) => {
    if (n.f === 'pred') return !n.args.some((a) => termVars(a).includes(x)) || ![...bound].some((z) => tv.has(z));
    if (n.f === 'all' || n.f === 'some') return n.v === x ? true : go(n.a, new Set([...bound, n.v]));
    return go(n.a, bound) && (!n.b || go(n.b, bound));
  };
  return go(parse(phi), new Set());
}

/** φ[t/x] by plain replacement of the free x's, without renaming: may capture (shown on screen as the warning). */
export function naiveSubstitute(phi, x, t) {
  const by = parseTerm(t);
  const go = (n) => {
    if (n.f === 'pred') return { ...n, args: n.args.map((a) => substTerm(a, x, by)) };
    if (n.f === 'all' || n.f === 'some') return n.v === x ? n : { ...n, a: go(n.a) };
    return n.b ? { ...n, a: go(n.a), b: go(n.b) } : { ...n, a: go(n.a) };
  };
  return go(parse(phi));
}

const FRESH = ['z', 'w', 'v', 'u', 'y', 'x'];
function freshName(avoid) {
  for (const n of FRESH) if (!avoid.has(n)) return n;
  for (let k = 1; ; k += 1) if (!avoid.has(`z${k}`)) return `z${k}`;
}
/** Rename the variable bound by a quantifier node to a name, inside its scope. */
const renameBound = (q, name) => ({ ...q, v: name, a: naiveSubstitute(q.a, q.v, { t: 'var', name }) });

/** φ[t/x], capture-avoiding: a bound variable of φ that occurs in t is renamed (z, w, v, ... first) before t goes in. */
export function substitute(phi, x, t) {
  const by = parseTerm(t); const tv = new Set(termVars(by));
  const go = (n) => {
    if (n.f === 'pred') return { ...n, args: n.args.map((a) => substTerm(a, x, by)) };
    if (n.f === 'all' || n.f === 'some') {
      if (n.v === x) return n;
      if (tv.has(n.v) && freeVars(n.a).includes(x)) {
        const name = freshName(new Set([...tv, ...allVars(n.a), x]));
        return go(renameBound(n, name));
      }
      return { ...n, a: go(n.a) };
    }
    return n.b ? { ...n, a: go(n.a), b: go(n.b) } : { ...n, a: go(n.a) };
  };
  return go(parse(phi));
}

// ---------- structures and truth ----------
const tupleKey = (els) => els.map(String).join('\u0001');
function asPredicate(p) {
  if (typeof p === 'function') return p;
  const keys = new Set([...p].map((e) => tupleKey(Array.isArray(e) ? e : [e])));
  return (...els) => keys.has(tupleKey(els));
}
/**
 * A structure from a spec whose relations may be functions or lists of tuples (a unary relation may list elements).
 * @param {{ domain: any[], constants?: object, functions?: object, predicates?: object }} spec
 */
export function structure({ domain, constants = {}, functions = {}, predicates = {} }) {
  if (!Array.isArray(domain) || !domain.length) throw new RangeError('a structure needs a non-empty finite domain');
  const preds = {};
  for (const [k, v] of Object.entries(predicates)) preds[k] = asPredicate(v);
  return Object.freeze({ domain: Object.freeze([...domain]), constants: Object.freeze({ ...constants }), functions: Object.freeze({ ...functions }), predicates: Object.freeze(preds) });
}

/** The first k + 1 natural numbers with 0, S, +, ·, <, > read as usual (values may leave the domain; quantifiers do not). */
export function NAT(k) {
  return structure({
    domain: Array.from({ length: k + 1 }, (_, n) => n),
    constants: { 0: 0 },
    functions: { S: (a) => a + 1, '+': (a, b) => a + b, '·': (a, b) => a * b },
    predicates: { '<': (a, b) => a < b, '>': (a, b) => a > b },
  });
}

export function termValue(t, M, s = {}) {
  const go = (x) => {
    if (x.t === 'var') { if (!(x.name in s)) throw new RangeError(`the variable ${x.name} has no value`); return s[x.name]; }
    if (x.t === 'const') {
      if (x.name in M.constants) return M.constants[x.name];
      if (isDigits(x.name)) return Number(x.name);
      throw new RangeError(`the structure does not name the constant ${x.name}`);
    }
    const f = M.functions[x.name];
    if (!f) throw new RangeError(`the structure does not interpret the function ${x.name}`);
    return f(...x.args.map(go));
  };
  return go(parseTerm(t));
}

/** Tarski's clauses: M ⊨ φ[s], quantifiers over M's finite domain. */
export function evaluate(phi, M, s = {}) {
  const go = (x, e) => {
    switch (x.f) {
      case 'pred': {
        const vals = x.args.map((a) => termValue(a, M, e));
        if (x.name === '=') return vals[0] === vals[1];
        const p = M.predicates[x.name];
        if (!p) throw new RangeError(`the structure does not interpret the predicate ${x.name}`);
        return Boolean(p(...vals));
      }
      case 'not': return !go(x.a, e);
      case 'and': return go(x.a, e) && go(x.b, e);
      case 'or': return go(x.a, e) || go(x.b, e);
      case 'imp': return !go(x.a, e) || go(x.b, e);
      case 'iff': return go(x.a, e) === go(x.b, e);
      case 'all': return M.domain.every((d) => go(x.a, { ...e, [x.v]: d }));
      default: return M.domain.some((d) => go(x.a, { ...e, [x.v]: d }));
    }
  };
  return go(parse(phi), s);
}

/** The lantern walk for Qx ψ: for each element d, whether ψ holds at s[x := d], and the inner walk if ψ is quantified. */
export function witnesses(phi, M, s = {}) {
  const x = parse(phi);
  if (x.f !== 'all' && x.f !== 'some') throw new RangeError('witnesses are listed for a quantified formula');
  return M.domain.map((d) => {
    const e = { ...s, [x.v]: d };
    const row = { value: d, holds: evaluate(x.a, M, e) };
    if (x.a.f === 'all' || x.a.f === 'some') row.inner = witnesses(x.a, M, e);
    return row;
  });
}

/** Every assignment of the variables to elements of D, the last variable changing fastest. */
export function* assignments(vars, D) {
  const n = vars.length; const idx = new Array(n).fill(0);
  if (!D.length) return;
  for (;;) {
    yield Object.fromEntries(vars.map((v, k) => [v, D[idx[k]]]));
    let k = n - 1;
    while (k >= 0 && idx[k] === D.length - 1) { idx[k] = 0; k -= 1; }
    if (k < 0) return;
    idx[k] += 1;
  }
}

/** The non-logical symbols of a formula: constants (names and digits), functions and predicates with their arities. */
export function signatureOf(phi) {
  const constants = new Set(); const functions = {}; const predicates = {};
  const goT = (t) => { if (t.t === 'const') constants.add(t.name); else if (t.t === 'fn') { functions[t.name] = t.args.length; t.args.forEach(goT); } };
  const go = (x) => {
    if (x.f === 'pred') { if (x.name !== '=') predicates[x.name] = x.args.length; x.args.forEach(goT); return; }
    go(x.a); if (x.b) go(x.b);
  };
  go(parse(phi));
  const sortObj = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
  return { constants: [...constants].sort(), functions: sortObj(functions), predicates: sortObj(predicates) };
}

const range = (n) => Array.from({ length: n }, (_, k) => k);
const tupleIndex = (els, n) => els.reduce((acc, e) => acc * n + e, 0);

/**
 * Every structure for the signature on the domain {0, ..., n−1}: each constant, each function table entry and each
 * relation bit is one digit of a counter, the first constant changing fastest, then function entries, then relation bits
 * (bit index of a tuple: its elements read as base-n digits, first element most significant).
 */
export function* structures(sig, n) {
  const consts = sig.constants ?? []; const fns = Object.entries(sig.functions ?? {}); const preds = Object.entries(sig.predicates ?? {});
  const slots = [];
  for (const c of consts) slots.push({ kind: 'c', name: c, radix: n });
  for (const [name, ar] of fns) for (let k = 0; k < n ** ar; k += 1) slots.push({ kind: 'f', name, k, radix: n });
  for (const [name, ar] of preds) for (let k = 0; k < n ** ar; k += 1) slots.push({ kind: 'p', name, k, radix: 2 });
  const digits = new Array(slots.length).fill(0);
  const domain = range(n);
  for (;;) {
    const constants = {}; const tables = {}; const bits = {};
    for (const [name, ar] of fns) tables[name] = new Array(n ** ar);
    for (const [name, ar] of preds) bits[name] = new Array(n ** ar);
    slots.forEach((sl, k) => {
      if (sl.kind === 'c') constants[sl.name] = digits[k];
      else if (sl.kind === 'f') tables[sl.name][sl.k] = digits[k];
      else bits[sl.name][sl.k] = digits[k] === 1;
    });
    const functions = {}; const predicates = {};
    for (const [name] of fns) { const tb = tables[name]; functions[name] = (...els) => tb[tupleIndex(els, n)]; }
    for (const [name] of preds) { const tb = bits[name]; predicates[name] = (...els) => tb[tupleIndex(els, n)]; }
    yield Object.freeze({ domain, constants, functions, predicates, tables, bits });
    let k = 0;
    while (k < slots.length && digits[k] === slots[k].radix - 1) { digits[k] = 0; k += 1; }
    if (k >= slots.length) return;
    digits[k] += 1;
  }
}

const sigOr = (phi, sig) => sig ?? signatureOf(phi);
const countCache = new Map();
/** How many structures on n elements make the sentence true, of how many: { count, total }. Cached. */
export function countModels(phi, n, sig) {
  const f = parse(phi); const s = sigOr(f, sig);
  const key = `${show(f)}|${n}|${JSON.stringify(s)}`;
  if (countCache.has(key)) return { ...countCache.get(key) };
  let count = 0; let total = 0;
  for (const M of structures(s, n)) { total += 1; if (evaluate(f, M)) count += 1; }
  const out = { count, total };
  countCache.set(key, out);
  return { ...out };
}

/** A structure as plain data: unary relations as element lists, others as tuple lists, functions as tables. */
export function describe(M, sig) {
  const s = sig ?? { constants: Object.keys(M.constants), functions: {}, predicates: {} };
  const predicates = {}; const functions = {};
  for (const [name, ar] of Object.entries(s.predicates ?? {})) {
    const tuples = [...assignments(range(ar).map(String), M.domain)].map((a) => range(ar).map((k) => a[k]));
    const held = tuples.filter((tp) => M.predicates[name](...tp));
    predicates[name] = ar === 1 ? held.map((tp) => tp[0]) : held;
  }
  for (const [name, ar] of Object.entries(s.functions ?? {})) {
    functions[name] = [...assignments(range(ar).map(String), M.domain)].map((a) => M.functions[name](...range(ar).map((k) => a[k])));
  }
  return { domain: [...M.domain], constants: { ...M.constants }, functions, predicates };
}

/** The first structure (sizes 1..maxN, in the order of `structures`) and assignment where φ is false, or null. */
export function counterModel(phi, maxN, sig) {
  const f = parse(phi); const s = sigOr(f, sig); const fv = freeVars(f);
  for (let n = 1; n <= maxN; n += 1) {
    for (const M of structures(s, n)) for (const a of assignments(fv, M.domain)) if (!evaluate(f, M, a)) return fv.length ? Object.freeze({ ...M, assignment: a }) : M;
  }
  return null;
}
/** True in every structure of 1..maxN elements under every assignment (a finite check, not validity itself). */
export const isValidUpTo = (phi, maxN, sig) => counterModel(phi, maxN, sig) === null;

/** φ and ψ agree in every structure of 1..maxN elements under every assignment of their free variables. */
export function equivalentUpTo(phi, psi, maxN, sig) {
  const a = parse(phi); const b = parse(psi);
  const s = sig ?? mergeSig(signatureOf(a), signatureOf(b));
  const fv = [...new Set([...freeVars(a), ...freeVars(b)])].sort();
  for (let n = 1; n <= maxN; n += 1) {
    for (const M of structures(s, n)) for (const e of assignments(fv, M.domain)) if (evaluate(a, M, e) !== evaluate(b, M, e)) return false;
  }
  return true;
}
function mergeSig(x, y) {
  return { constants: [...new Set([...x.constants, ...y.constants])].sort(), functions: { ...x.functions, ...y.functions }, predicates: { ...x.predicates, ...y.predicates } };
}

// ---------- prenex form ----------
/** Bound variables made distinct from each other and from the free variables (renaming only where a name clashes). */
function renameApart(phi) {
  const used = new Set(freeVars(phi));
  const go = (x) => {
    if (x.f === 'pred') return x;
    if (x.f === 'all' || x.f === 'some') {
      let q = x;
      if (used.has(x.v)) q = renameBound(x, freshName(new Set([...used, ...allVars(x)])));
      used.add(q.v);
      return { ...q, a: go(q.a) };
    }
    return x.b ? { ...x, a: go(x.a), b: go(x.b) } : { ...x, a: go(x.a) };
  };
  return go(phi);
}
const expandIff = (x) => {
  if (x.f === 'pred') return x;
  if (x.f === 'iff') { const a = expandIff(x.a); const b = expandIff(x.b); return { f: 'and', a: { f: 'imp', a, b }, b: { f: 'imp', a: b, b: a } }; }
  return x.b ? { ...x, a: expandIff(x.a), b: expandIff(x.b) } : { ...x, a: expandIff(x.a) };
};
const dual = (q) => (q === 'all' ? 'some' : 'all');
const isQ = (x) => x.f === 'all' || x.f === 'some';
/** Pull quantifiers out of a formula whose bound variables are all distinct and not free elsewhere. */
function pull(x) {
  if (x.f === 'pred') return x;
  if (isQ(x)) return { ...x, a: pull(x.a) };
  if (x.f === 'not') {
    const a = pull(x.a);
    return isQ(a) ? { f: dual(a.f), v: a.v, a: pull({ f: 'not', a: a.a }) } : { f: 'not', a };
  }
  const a = pull(x.a); const b = pull(x.b);
  if (isQ(a)) {
    const q = x.f === 'imp' ? dual(a.f) : a.f;
    return { f: q, v: a.v, a: pull({ f: x.f, a: a.a, b }) };
  }
  if (isQ(b)) return { f: b.f, v: b.v, a: pull({ f: x.f, a, b: b.a }) };
  return { f: x.f, a, b };
}
/** An equivalent formula with every quantifier in front (left quantifiers pulled first; ↔ expanded into two →). */
export const prenex = (phi) => pull(renameApart(expandIff(parse(phi))));
export function isPrenex(phi) {
  let x = parse(phi);
  while (isQ(x)) x = x.a;
  const free = (n) => n.f === 'pred' || (!isQ(n) && free(n.a) && (!n.b || free(n.b)));
  return free(x);
}

// ---------- costs and counts ----------
export function quantifierDepth(phi) {
  const go = (x) => (x.f === 'pred' ? 0 : isQ(x) ? 1 + go(x.a) : Math.max(go(x.a), x.b ? go(x.b) : 0));
  return go(parse(phi));
}
/** Worst-case assignments tried to evaluate φ on n elements: n to the nesting depth of its quantifiers. */
export const evaluationCost = (phi, n) => n ** quantifierDepth(phi);

/** The number of terms of depth ≤ d over the signature's constants and functions and the listed variables (BigInt). */
export function countTerms(sig, vars, depth) {
  const atoms = BigInt((sig.constants ?? []).length + vars.length);
  const arities = Object.values(sig.functions ?? {}).filter((a) => a > 0);
  let t = atoms;
  for (let d = 1; d <= depth; d += 1) t = atoms + arities.reduce((s, a) => s + t ** BigInt(a), 0n);
  return t;
}
