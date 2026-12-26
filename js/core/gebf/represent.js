/**
 * Representability: what Robinson's Q proves about numbers (GEB foundations, Board 5, station gf19, dives gf19d1 and
 * gf19d2, the hold "stamp the tablets"). Pure: no DOM, no clock, no randomness.
 *
 * Q and its countermodel come from js/core/gebf/peano.js (ROBINSON_Q, the α, β model of js/core/geb/tnt-model.js).
 * Formulas of arithmetic are written in a small readable syntax and parsed to trees:
 *   terms   0 1 2 ... · x y (one lowercase letter, digits allowed) · S(t) or S0 · t+t · t·t (or t*t); · binds tighter
 *   formulas t=t, t≠t, t<t, t≤t, t>t · ¬ · ∧ · ∨ · → (weakest, to the right) · ∀x<t φ, ∃x≤t φ (bounded) · ∀x φ, ∃x φ
 *           (unbounded) · Prime(t) · brackets. A quantifier's body is the next unary formula (bracket it).
 *
 *   Q_AXIOMS · qAxiomsInModel(k) -> { elements, cases, faults } · qCountermodel() (peano.js)
 *   closedEq(s, t) -> { left, right, holds, counts, chain, refutation? } (Q's recursion axioms; Q1, Q2 for ≠)
 *   additionDerivation(m, n) -> lines for geb/tnt-derive.js checkDerivation, (m+n)=m+n in 4 + 3n lines
 *   parse(text) · show(formula) · isDelta0(f) · deltaEval(f, env) (refuses unbounded) · sigma1Witness(f, bound)
 *   represents(f, set, range, { variable, bound }) -> { represents, kind, wrong, reason?, positive? }
 *   representsFunction(f, fn, inputs, { out, bound }) -> { ok, total, faults }
 *   DELTA0_SENTENCES (20, with truth values) · SIGMA1_SENTENCES (20 true) · EVEN_CANDIDATES (5) · BETA_GRAPH
 */
import { ROBINSON_Q, qCountermodel as peanoCountermodel } from './peano.js';
import * as tm from '../geb/tnt-model.js';

export const Q_AXIOMS = ROBINSON_Q;
export const qCountermodel = peanoCountermodel;

/** Q's seven axioms checked on every element and pair of 0..k, α, β (tnt-model checks five; Q adds Q2 and Q3). */
export function qAxiomsInModel(k = 20) {
  const D = tm.DOMAIN(k); const { S, plus, times } = tm;
  let cases = 0; const faults = [];
  for (const x of D) {
    cases += 1; if (S(x) === 0) faults.push(`Q1 ${x}`);
    cases += 1; if (x !== 0 && !D.some((y) => S(y) === x)) faults.push(`Q3 ${x}`);
    cases += 1; if (plus(x, 0) !== x) faults.push(`Q4 ${x}`);
    cases += 1; if (times(x, 0) !== 0) faults.push(`Q6 ${x}`);
    for (const y of D) {
      cases += 1; if (S(x) === S(y) && x !== y) faults.push(`Q2 ${x},${y}`);
      cases += 1; if (plus(x, S(y)) !== S(plus(x, y))) faults.push(`Q5 ${x},${y}`);
      cases += 1; if (times(x, S(y)) !== plus(times(x, y), x)) faults.push(`Q7 ${x},${y}`);
    }
  }
  return { elements: D.length, cases, faults };
}

// ---------- parsing ----------
const TOKENS = /\s+|\d+|[A-Z][a-z]+|S|[a-z][0-9]*|[()+·*=≠<≤>¬∧∨→∀∃]/y;
function tokenize(text) {
  const out = []; TOKENS.lastIndex = 0;
  while (TOKENS.lastIndex < text.length) {
    const at = TOKENS.lastIndex; const m = TOKENS.exec(text);
    if (!m) throw new RangeError(`unreadable at ${at}: ${text}`);
    if (!/^\s+$/.test(m[0])) out.push(m[0] === '*' ? '·' : m[0]);
  }
  return out;
}

const num = (n) => ({ t: 'num', n });
const vr = (name) => ({ t: 'var', name });
const RELATIONS = { '=': 'eq', '≠': 'ne', '<': 'lt', '≤': 'le', '>': 'gt' };

/** Prime(t) as a Δ0 formula: 1 < t ∧ ∀_y<t ∀_z<t (_y·_z = t → _y = 1 ∨ _z = 1). Bound names cannot clash with user names. */
function primeOf(t) {
  const y = vr('_y'); const z = vr('_z');
  const body = { f: 'imp', a: { f: 'eq', a: { t: '·', a: y, b: z }, b: t }, b: { f: 'or', a: { f: 'eq', a: y, b: num(1) }, b: { f: 'eq', a: z, b: num(1) } } };
  return { f: 'and', a: { f: 'lt', a: num(1), b: t }, b: { f: 'all', v: '_y', bound: t, strict: true, a: { f: 'all', v: '_z', bound: t, strict: true, a: body } } };
}
const MACROS = { Prime: primeOf };

export function parse(text) {
  const toks = tokenize(text); let i = 0;
  const peek = () => toks[i];
  const eat = (t) => { if (toks[i] !== t) throw new RangeError(`expected ${t} at token ${i} in: ${text}`); i += 1; };
  const prim = () => {
    const t = peek();
    if (t === undefined) throw new RangeError(`a term is missing in: ${text}`);
    if (/^\d+$/.test(t)) { i += 1; return num(Number(t)); }
    if (t === 'S') { i += 1; return { t: 'S', a: prim() }; }
    if (/^[a-z]/.test(t)) { i += 1; return vr(t); }
    if (t === '(') { i += 1; const e = sum(); eat(')'); return e; }
    throw new RangeError(`not a term at token ${i} in: ${text}`);
  };
  const prod = () => { let e = prim(); while (peek() === '·') { i += 1; e = { t: '·', a: e, b: prim() }; } return e; };
  const sum = () => { let e = prod(); while (peek() === '+') { i += 1; e = { t: '+', a: e, b: prod() }; } return e; };
  const atom = () => {
    const t = peek();
    if (MACROS[t]) { i += 1; eat('('); const a = sum(); eat(')'); return MACROS[t](a); }
    const save = i;
    try {
      const a = sum(); const rel = RELATIONS[peek()];
      if (!rel) throw new RangeError('no relation');
      i += 1;
      return { f: rel, a, b: sum() };
    } catch (e) {
      i = save;
      if (peek() !== '(') throw e;
      i += 1; const f = formula(); eat(')'); return f;
    }
  };
  const unary = () => {
    const t = peek();
    if (t === '¬') { i += 1; return { f: 'not', a: unary() }; }
    if (t === '∀' || t === '∃') {
      i += 1; const v = peek();
      if (!v || !/^[a-z]/.test(v)) throw new RangeError(`a quantifier needs a variable in: ${text}`);
      i += 1;
      let bound = null; let strict = true;
      if (peek() === '<' || peek() === '≤') { strict = peek() === '<'; i += 1; bound = sum(); }
      return { f: t === '∀' ? 'all' : 'some', v, bound, strict, a: unary() };
    }
    return atom();
  };
  const conj = () => { let e = unary(); while (peek() === '∧') { i += 1; e = { f: 'and', a: e, b: unary() }; } return e; };
  const disj = () => { let e = conj(); while (peek() === '∨') { i += 1; e = { f: 'or', a: e, b: conj() }; } return e; };
  const formula = () => { const e = disj(); if (peek() === '→') { i += 1; return { f: 'imp', a: e, b: formula() }; } return e; };
  const f = formula();
  if (i !== toks.length) throw new RangeError(`unexpected ${toks[i]} in: ${text}`);
  return f;
}

const showTerm = (t) => (t.t === 'num' ? String(t.n) : t.t === 'var' ? t.name : t.t === 'S' ? `S(${showTerm(t.a)})` : `(${showTerm(t.a)}${t.t}${showTerm(t.b)})`);
const SYM = { eq: '=', ne: '≠', lt: '<', le: '≤', gt: '>', and: '∧', or: '∨', imp: '→' };
export function show(f) {
  if (f.f in RELATIONS || ['eq', 'ne', 'lt', 'le', 'gt'].includes(f.f)) return `${showTerm(f.a)}${SYM[f.f]}${showTerm(f.b)}`;
  if (f.f === 'not') return `¬${show(f.a)}`;
  if (f.f === 'all' || f.f === 'some') return `${f.f === 'all' ? '∀' : '∃'}${f.v}${f.bound ? `${f.strict ? '<' : '≤'}${showTerm(f.bound)}` : ''} ${show(f.a)}`;
  return `(${show(f.a)}${SYM[f.f]}${show(f.b)})`;
}

// ---------- evaluation ----------
function value(t, env) {
  switch (t.t) {
    case 'num': return t.n;
    case 'var': if (!(t.name in env)) throw new RangeError(`${t.name} has no value`); return env[t.name];
    case 'S': return value(t.a, env) + 1;
    case '+': return value(t.a, env) + value(t.b, env);
    default: return value(t.a, env) * value(t.b, env);
  }
}

/** Every quantifier bounded. */
export const isDelta0 = (f) => (f.f === 'all' || f.f === 'some' ? f.bound !== null && isDelta0(f.a) : f.f === 'not' ? isDelta0(f.a) : ['and', 'or', 'imp'].includes(f.f) ? isDelta0(f.a) && isDelta0(f.b) : true);

/** Truth of a Δ0 formula by finite search; an unbounded quantifier is refused. */
export function deltaEval(f, env = {}) {
  switch (f.f) {
    case 'eq': return value(f.a, env) === value(f.b, env);
    case 'ne': return value(f.a, env) !== value(f.b, env);
    case 'lt': return value(f.a, env) < value(f.b, env);
    case 'le': return value(f.a, env) <= value(f.b, env);
    case 'gt': return value(f.a, env) > value(f.b, env);
    case 'not': return !deltaEval(f.a, env);
    case 'and': return deltaEval(f.a, env) && deltaEval(f.b, env);
    case 'or': return deltaEval(f.a, env) || deltaEval(f.b, env);
    case 'imp': return !deltaEval(f.a, env) || deltaEval(f.b, env);
    default: {
      if (f.bound === null) throw new RangeError(`unbounded ${f.f === 'all' ? '∀' : '∃'}${f.v}: not Δ0, refused`);
      const top = value(f.bound, env) + (f.strict ? 0 : 1);
      for (let n = 0; n < top; n += 1) {
        const r = deltaEval(f.a, { ...env, [f.v]: n });
        if (f.f === 'some' && r) return true;
        if (f.f === 'all' && !r) return false;
      }
      return f.f === 'all';
    }
  }
}

/** The unbounded ∃ prefix and the Δ0 matrix of a Σ1 formula, or null when the formula is not of that shape. */
function sigma1Parts(f) {
  const vars = []; let g = f;
  while (g.f === 'some' && g.bound === null) { vars.push(g.v); g = g.a; }
  return vars.length && isDelta0(g) ? { vars, matrix: g } : null;
}

/**
 * A numeral witness for a Σ1 formula ∃x1 ... ∃xk δ, searched with every xi ≤ bound (the proof Q would contain); null means
 * none was found below the bound, never that the sentence is false.
 */
export function sigma1Witness(f, bound, env = {}) {
  const parts = sigma1Parts(f);
  if (!parts) throw new RangeError('not a Σ1 formula ∃...∃ δ with δ bounded');
  const search = (k, e) => {
    if (k === parts.vars.length) return deltaEval(parts.matrix, e) ? e : null;
    for (let n = 0; n <= bound; n += 1) { const r = search(k + 1, { ...e, [parts.vars[k]]: n }); if (r) return r; }
    return null;
  };
  const r = search(0, env);
  return r && Object.fromEntries(parts.vars.map((v) => [v, r[v]]));
}

const member = (set, n) => (typeof set === 'function' ? set(n) : set.includes(n));
/**
 * Does the formula (free variable x) represent the set on 0..range-1? A Δ0 formula: Q proves φ(n) for each true instance
 * and ¬φ(n) for each false one (Σ1-completeness), so it represents the set exactly where its truth matches membership. A Σ1
 * formula: Q proves the members (a witness each) but gives no refutation of the others ("positive only"). Anything else
 * is refused.
 */
export function represents(f, set, range, { variable = 'x', bound = 200 } = {}) {
  const ns = Array.from({ length: range }, (_, n) => n);
  if (isDelta0(f)) {
    const wrong = ns.filter((n) => deltaEval(f, { [variable]: n }) !== member(set, n));
    return { represents: wrong.length === 0, kind: 'delta0', wrong };
  }
  if (sigma1Parts(f)) {
    const members = ns.filter((n) => member(set, n));
    const positive = members.filter((n) => sigma1Witness(f, bound, { [variable]: n }) !== null).length;
    return { represents: false, kind: 'sigma1', wrong: [], reason: 'positive only', positive };
  }
  return { represents: false, kind: 'unbounded', wrong: [], reason: 'unbounded quantifier outside a Σ1 prefix' };
}

/**
 * Does the Δ0 formula φ(args, out) represent fn on the inputs: φ(a, fn(a)) true, and no other value below the bound
 * satisfies it (Q proves ∀y (φ(a, y) → y = fn(a)) from that and the bound).
 */
export function representsFunction(f, fn, inputs, { out = 'y', bound = 100 } = {}) {
  if (!isDelta0(f)) throw new RangeError('representsFunction checks Δ0 graphs');
  const faults = [];
  for (const a of inputs) {
    const want = fn(a);
    if (!deltaEval(f, { ...a, [out]: want })) { faults.push({ input: a, fault: 'the value does not satisfy the graph' }); continue; }
    for (let y = 0; y < bound; y += 1) {
      if (y !== want && deltaEval(f, { ...a, [out]: y })) { faults.push({ input: a, fault: `${y} also satisfies it` }); break; }
    }
  }
  return { ok: inputs.length - faults.length, total: inputs.length, faults };
}

// ---------- closed equations in Q ----------
const numeral = (n) => `${'S'.repeat(n)}0`;
/**
 * Work out closed terms with Q's recursion axioms, innermost first, counting axiom instances: a + b uses Q5 b times and
 * Q4 once; a · b uses Q7 b times and Q6 once, then the b additions that leaves. If the values differ, Q refutes s = t:
 * Q2 drops an S from both sides min(l, r) times, then Q1 (0 is no successor) ends it.
 */
export function closedEq(s, t) {
  const counts = { Q4: 0, Q5: 0, Q6: 0, Q7: 0 }; const chain = [];
  const add = (a, b) => {
    for (let k = b; k > 0; k -= 1) { counts.Q5 += 1; chain.push(`${numeral(a)}+${numeral(k)} = S(${numeral(a)}+${numeral(k - 1)})`); }
    counts.Q4 += 1; chain.push(`${numeral(a)}+0 = ${numeral(a)}`);
    return a + b;
  };
  const ev = (x) => {
    if (x.t === 'num') return x.n;
    if (x.t === 'var') throw new RangeError('closedEq takes closed terms');
    if (x.t === 'S') return ev(x.a) + 1;
    const a = ev(x.a); const b = ev(x.b);
    if (x.t === '+') return add(a, b);
    counts.Q7 += b; counts.Q6 += 1;
    let acc = 0; for (let k = 0; k < b; k += 1) acc = add(acc, a);
    return acc;
  };
  const termOf = (text) => { const f = parse(`${text}=0`); return f.a; };
  const left = ev(termOf(s)); const right = ev(termOf(t));
  const out = { left, right, holds: left === right, counts, chain };
  if (left !== right) out.refutation = { Q2: Math.min(left, right), Q1: 1 };
  return out;
}

/**
 * (m+n)=m+n derived in TNT syntax for geb/tnt-derive.js: axiom x+Sy = S(x+y) specified at m and at each S^k 0, axiom
 * x+0 = x specified at m, then "add S" and transitivity n times. 4 + 3n lines (2 when n = 0).
 */
export function additionDerivation(m, n) {
  const M = numeral(m); const lines = [];
  const push = (l) => { lines.push(Object.freeze(l)); return lines.length; };
  const at = [];
  if (n > 0) {
    const ax = push({ f: '∀a:∀b:(a+Sb)=S(a+b)', by: 'axiom' });
    const sp = push({ f: `∀b:(${M}+Sb)=S(${M}+b)`, by: 'specification', from: [ax], v: 'a', term: M });
    for (let k = n; k >= 1; k -= 1) at[k] = push({ f: `(${M}+${numeral(k)})=S(${M}+${numeral(k - 1)})`, by: 'specification', from: [sp], v: 'b', term: numeral(k - 1) });
  }
  const z = push({ f: '∀a:(a+0)=a', by: 'axiom' });
  let cur = push({ f: `(${M}+0)=${M}`, by: 'specification', from: [z], v: 'a', term: M });
  for (let k = 1; k <= n; k += 1) {
    const s = push({ f: `S(${M}+${numeral(k - 1)})=${numeral(m + k)}`, by: 'add S', from: [cur] });
    cur = push({ f: `(${M}+${numeral(k)})=${numeral(m + k)}`, by: 'transitivity', from: [at[k], s] });
  }
  return lines;
}

/** Twenty closed Δ0 sentences and their truth values (the rigor scene of gf19d2). */
export const DELTA0_SENTENCES = Object.freeze([
  ['∀x<5 (x+0 = x)', true], ['∃x<5 (x·x = 9)', true], ['∃x<3 (x·x = 9)', false],
  ['∀x<10 ∃y<20 (y = 2·x)', true], ['∀x<10 ∃y<10 (y = 2·x)', false],
  ['Prime(7)', true], ['Prime(9)', false], ['Prime(97)', true], ['∃p<20 (Prime(p) ∧ Prime(p+2) ∧ p>15)', true],
  ['∀x<20 (x·0 = 0)', true], ['∃x<100 (x·x = 50)', false], ['∀x<8 ∀y<8 (x+y = y+x)', true], ['∃x<10 (x+x = 7)', false],
  ['∀n<12 ∃d<n+1 (d·d ≤ n ∧ n < (d+1)·(d+1))', true], ['∃y<30 (y+2 = 29 ∧ Prime(y) ∧ Prime(29))', false],
  ['∀x<6 (2·x+1 ≠ 4)', true], ['∃x<50 ∃y<50 (x·y = 37 ∧ x>1 ∧ y>1)', false], ['∃x<50 ∃y<50 (x·y = 35 ∧ x>1 ∧ y>1)', true],
  ['∀x<15 (x<7 ∨ x>6)', true], ['∃x<4 ∀y<4 (x ≤ y)', true],
].map(Object.freeze));

/** Twenty true Σ1 sentences, each proved in Q by a numeral witness (Σ1-completeness; "e halts" has this shape). */
export const SIGMA1_SENTENCES = Object.freeze([
  ['∃y (y·y = 49)'], ['∃y (y+y = 18)'], ['∃p (Prime(p) ∧ 20<p)'], ['∃a ∃b (a·b = 91 ∧ 1<a ∧ 1<b)'], ['∃y (y·y·y = 27)'],
  ['∃s (s·s+s = 110)'], ['∃p (Prime(p) ∧ Prime(p+2) ∧ 30<p)'], ['∃x (x·x = 2·x+15)'], ['∃n (∃d<n (d·d = n) ∧ 10<n)'],
  ['∃y (3·y = 51)'], ['∃a ∃b (a·a+b·b = 25 ∧ 0<a ∧ 0<b)'], ['∃k (2·k+1 = 99)'], ['∃p (Prime(p) ∧ 100<p)'],
  ['∃y (y·y = 144)'], ['∃x ∃y (x+y = 10 ∧ x·y = 21)'], ['∃q (7·q+3 = 66)'], ['∃n (n·n·n = 8·n)'], ['∃y (y+5 = 2·y)'],
  ['∃a ∃b (a·a = b+7 ∧ 2<b)'], ['∃p ∃q (Prime(p) ∧ Prime(q) ∧ p+q = 40)'],
].map(Object.freeze));

/** The hold's five candidates for "x is even": two Δ0 and right, one Δ0 and wrong at 0, one unbounded, one Σ1. */
export const EVEN_CANDIDATES = Object.freeze([
  '∃y<x+1 (y+y = x)',
  '∃y≤x (x = 2·y)',
  '∃y<x (y+y = x)',
  '¬∃y (y+y+1 = x)',
  '∃y (y+y = x)',
]);

/** The graph r = β(c, d, i) as a Δ0 formula: the remainder of c on division by 1 + (i+1) d. */
export const BETA_GRAPH = '∃q<c+1 (c = q·(1+(i+1)·d)+r) ∧ r < 1+(i+1)·d';
