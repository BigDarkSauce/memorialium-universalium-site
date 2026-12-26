/**
 * Propositional logic II: a Hilbert system, the deduction theorem, soundness, Kalmar's completeness proof, Lindenbaum,
 * independence (GEB foundations, station gf04; reused by gf10). Pure: no DOM, no clock, no randomness.
 *
 * The system has three axiom schemas over → and ¬ and one rule:
 *   K  A → (B → A)        S  (A → (B → C)) → ((A → B) → (A → C))        N  (¬A → ¬B) → (B → A)        MP  from C and C → B, B
 * Formulas are geb/logic.js trees or text (atoms are single letters). Internally trees are interned, so equal formulas are
 * the same object and a derivation of thousands of lines checks quickly.
 *
 * A derivation is a list of lines { f, by: 'K' | 'S' | 'N' | 'hyp' | 'MP', from?: [i, j] } where, for MP, line i is C and
 * line j is C → f (lines counted from 1).
 *
 *   SCHEMAS   instance(schema, f) -> substitution { A, B, C } (texts) | null   check(lines, hyps) -> { ok, faults }
 *   idProof(A) -> the five lines of A → A          deduce(lines, A, { mode: 'plain' | 'lazy' }) -> lines of A → B
 *   lemma(name) -> a closed derivation (HS, EFQ, DNE, DNI, CONTRA, NIMP, CASES), over the atoms A, B, C
 *   kalmar(f) -> { lines, rows, folds } a checked derivation of any tautology in → and ¬ (cached)
 *   lindenbaum(list, base) -> { set, valuation }   independenceTables() -> { imps, pairs, checked, first }
 *   twoValuedN() -> how reading ¬ as "always true" keeps K, S, MP and refutes N    explode(A, B) -> 7 lines
 *   show(f) -> text (geb/logic.js style)
 */
import * as logic from '../geb/logic.js';

// ---- interned formulas --------------------------------------------------------------------------------------------
const TABLE = new Map();
const KEY = new WeakMap(); // node -> its number; equal formulas are one node, keyed by connective and part numbers
const make = (key, build) => { let n = TABLE.get(key); if (!n) { n = Object.freeze(build()); TABLE.set(key, n); KEY.set(n, TABLE.size); } return n; };
const atom = (name) => make(`a${name}`, () => ({ op: 'atom', name }));
const neg = (a) => make(`~${KEY.get(a)}`, () => ({ op: 'not', a }));
const OPK = Object.freeze({ imp: '>', and: '&', or: '|' });
const node2 = (op, a, b) => make(`${OPK[op]}${KEY.get(a)},${KEY.get(b)}`, () => ({ op, a, b }));
const imp = (a, b) => node2('imp', a, b);
const and = (a, b) => node2('and', a, b);
const or = (a, b) => node2('or', a, b);

/** The interned copy of a formula given as text or a logic.js tree. */
function F(x) {
  if (x && KEY.has(x)) return x;
  const go = (t) => {
    switch (t.op) {
      case 'atom': return atom(t.name);
      case 'not': return neg(go(t.a));
      case 'imp': return imp(go(t.a), go(t.b));
      case 'and': return and(go(t.a), go(t.b));
      case 'or': return or(go(t.a), go(t.b));
      default: throw new RangeError(`unknown connective ${t.op}`);
    }
  };
  return go(logic.parse(x));
}

export const show = (f) => logic.show(F(f));

function substitute(f, sub, memo = new Map()) {
  const go = (t) => {
    if (memo.has(t)) return memo.get(t);
    let r;
    if (t.op === 'atom') r = sub[t.name] ?? t;
    else if (t.op === 'not') r = neg(go(t.a));
    else r = node2(t.op, go(t.a), go(t.b));
    memo.set(t, r);
    return r;
  };
  return go(f);
}

// ---- schemas and checking -----------------------------------------------------------------------------------------
export const SCHEMAS = Object.freeze({ K: 'A → (B → A)', S: '(A → (B → C)) → ((A → B) → (A → C))', N: '(¬A → ¬B) → (B → A)' });
const SCHEMA_TREES = Object.fromEntries(Object.entries(SCHEMAS).map(([k, v]) => [k, F(v)]));

function match(schema, f) {
  const sub = {};
  const go = (s, x) => {
    if (s.op === 'atom') { if (sub[s.name]) return sub[s.name] === x; sub[s.name] = x; return true; }
    if (s.op !== x.op) return false;
    return go(s.a, x.a) && (s.b ? go(s.b, x.b) : true);
  };
  return go(schema, f) ? sub : null;
}

/** The substitution (as texts) that turns the schema (a name in SCHEMAS or a formula) into f, or null. */
export function instance(schema, f) {
  const s = SCHEMA_TREES[schema] ?? F(schema);
  const sub = match(s, F(f));
  return sub ? Object.fromEntries(Object.entries(sub).map(([k, v]) => [k, logic.show(v)])) : null;
}

const axiom = (name, sub) => substitute(SCHEMA_TREES[name], Object.fromEntries(Object.entries(sub).map(([k, v]) => [k, F(v)])));

/** Checks every line: an axiom instance, a listed hypothesis, or modus ponens from two earlier lines. */
export function check(lines, hyps = []) {
  const H = new Set(hyps.map(F)); const faults = []; const seen = new Set();
  const fs = [];
  lines.forEach((l, k) => {
    const n = k + 1;
    let f;
    try { f = F(l.f); } catch (e) { faults.push(`line ${n} is not a formula: ${e.message}`); fs.push(null); return; }
    fs.push(f);
    if (l.by === 'hyp') { if (!H.has(f)) faults.push(`line ${n} is not one of the hypotheses`); }
    else if (l.by === 'MP') {
      if (Array.isArray(l.from)) {
        const [i, j] = l.from;
        const ok = Number.isInteger(i) && Number.isInteger(j) && i >= 1 && j >= 1 && i < n && j < n && fs[j - 1] === imp(fs[i - 1], f);
        if (!ok) faults.push(`line ${n} does not follow by modus ponens from lines ${i} and ${j}`);
      } else if (!fs.slice(0, k).some((x) => x && x.op === 'imp' && x.b === f && seen.has(x.a))) faults.push(`line ${n} does not follow by modus ponens from earlier lines`);
    } else if (SCHEMA_TREES[l.by]) { if (!match(SCHEMA_TREES[l.by], f)) faults.push(`line ${n} is not an instance of ${l.by}`); }
    else faults.push(`line ${n} has an unknown justification "${String(l.by)}"`);
    seen.add(f);
  });
  return { ok: faults.length === 0, faults };
}

// ---- building derivations -----------------------------------------------------------------------------------------
function builder(start = []) {
  const lines = start.map((l) => ({ ...l, f: F(l.f) }));
  const push = (l) => { lines.push(l); return lines.length; };
  return {
    lines,
    hyp: (f) => push({ f: F(f), by: 'hyp' }),
    ax: (name, sub) => push({ f: axiom(name, sub), by: name }),
    mp(i, j) {
      const c = lines[i - 1].f; const cb = lines[j - 1].f;
      if (cb.op !== 'imp' || cb.a !== c) throw new RangeError(`modus ponens does not apply to lines ${i} and ${j}`);
      return push({ f: cb.b, by: 'MP', from: [i, j] });
    },
    use(name, sub) {
      const L = lemma(name); const off = lines.length;
      const s = Object.fromEntries(Object.entries(sub).map(([k, v]) => [k, F(v)]));
      const memo = new Map();
      for (const l of L) lines.push({ f: substitute(l.f, s, memo), by: l.by, ...(l.from ? { from: l.from.map((x) => x + off) } : {}) });
      return lines.length;
    },
    append(more) {
      const off = lines.length;
      for (const l of more) lines.push({ ...l, ...(l.from ? { from: l.from.map((x) => x + off) } : {}) });
      return lines.length;
    },
  };
}

/** The five lines of A → A: S, K, MP, K, MP. */
export function idProof(A) {
  const a = F(A); const b = builder();
  const s = b.ax('S', { A: a, B: imp(a, a), C: a });
  const k = b.ax('K', { A: a, B: imp(a, a) });
  const m = b.mp(k, s);
  const k2 = b.ax('K', { A: a, B: a });
  b.mp(k2, m);
  return b.lines;
}

const fromOf = (lines, k) => {
  const l = lines[k];
  if (Array.isArray(l.from)) return l.from.map((x) => x - 1);
  for (let j = 0; j < k; j += 1) { const x = lines[j].f; if (x.op === 'imp' && x.b === l.f) { const i = lines.findIndex((y, n) => n < k && y.f === x.a); if (i >= 0) return [i, j]; } }
  throw new RangeError(`line ${k + 1} has no modus ponens premises`);
};

/**
 * The deduction theorem as a transformer: a derivation of B from Γ ∪ {A} becomes one of A → B from Γ.
 * 'plain' is the textbook recipe (A itself: five lines; a hypothesis or axiom: three; modus ponens: three).
 * 'lazy' copies the lines that do not rest on A unchanged and wraps them in A → only where a later line needs it.
 */
export function deduce(lines, A, { mode = 'plain' } = {}) {
  const a = F(A); const src = lines.map((l) => ({ ...l, f: F(l.f) }));
  const b = builder();
  const where = new Array(src.length); const copy = new Array(src.length); const dep = new Array(src.length);
  const wrap = (k) => {
    if (where[k]) return where[k];
    const f = src[k].f;
    const kk = b.ax('K', { A: f, B: a });
    where[k] = b.mp(copy[k], kk);
    return where[k];
  };
  src.forEach((l, k) => {
    const f = l.f;
    if (f === a) { b.append(idProof(a)); where[k] = b.lines.length; dep[k] = true; return; }
    if (l.by === 'MP') {
      const [i, j] = fromOf(src, k);
      dep[k] = dep[i] || dep[j];
      if (mode === 'lazy' && !dep[k]) { copy[k] = b.lines.push({ f, by: 'MP', from: [copy[i], copy[j]] }); return; }
      const ai = mode === 'lazy' ? wrap(i) : where[i]; const aj = mode === 'lazy' ? wrap(j) : where[j];
      const s = b.ax('S', { A: a, B: src[i].f, C: f });
      const m = b.mp(aj, s);
      where[k] = b.mp(ai, m);
      return;
    }
    dep[k] = false;
    copy[k] = b.lines.push({ f, by: l.by });
    if (mode !== 'lazy') wrap(k);
  });
  // the result must end in A → B, even when B did not rest on A or its wrap was made earlier for another line
  const last = src.length - 1;
  const at = wrap(last);
  if (at !== b.lines.length) b.lines.push({ ...b.lines[at - 1] });
  return b.lines;
}

// ---- lemmas (closed derivations over the atoms A, B, C) -------------------------------------------------------------
const LEMMAS = new Map();
const A_ = atom('A'); const B_ = atom('B'); const C_ = atom('C');
const BUILD = {
  HS() { // (A → B) → ((B → C) → (A → C))
    const b = builder(); const x = b.hyp(imp(A_, B_)); const y = b.hyp(imp(B_, C_)); const h = b.hyp(A_);
    b.mp(b.mp(h, x), y);
    const lazy = { mode: 'lazy' };
    return deduce(deduce(deduce(b.lines, A_, lazy), imp(B_, C_), lazy), imp(A_, B_), lazy);
  },
  EFQ() { // ¬A → (A → B)
    const b = builder(); const h = b.hyp(neg(A_));
    const k = b.ax('K', { A: neg(A_), B: neg(B_) }); const m = b.mp(h, k);
    b.mp(m, b.ax('N', { A: B_, B: A_ }));
    return deduce(b.lines, neg(A_));
  },
  DNE() { // ¬¬A → A
    const nnA = neg(neg(A_)); const b = builder(); const h = b.hyp(nnA);
    const m1 = b.mp(h, b.ax('K', { A: nnA, B: neg(neg(nnA)) }));
    const m2 = b.mp(m1, b.ax('N', { A: neg(nnA), B: neg(A_) }));
    const m3 = b.mp(m2, b.ax('N', { A: A_, B: nnA }));
    b.mp(h, m3);
    return deduce(b.lines, nnA);
  },
  DNI() { // A → ¬¬A
    const b = builder(); const d = b.use('DNE', { A: neg(A_) });
    b.mp(d, b.ax('N', { A: neg(neg(A_)), B: A_ }));
    return b.lines;
  },
  CONTRA() { // (A → B) → (¬B → ¬A)
    const b = builder(); const h = b.hyp(imp(A_, B_));
    const dne = b.use('DNE', { A: A_ });
    const hs1 = b.use('HS', { A: neg(neg(A_)), B: A_, C: B_ });
    const x = b.mp(h, b.mp(dne, hs1)); // ¬¬A → B
    const dni = b.use('DNI', { A: B_ });
    const hs2 = b.use('HS', { A: neg(neg(A_)), B: B_, C: neg(neg(B_)) });
    const y = b.mp(dni, b.mp(x, hs2)); // ¬¬A → ¬¬B
    b.mp(y, b.ax('N', { A: neg(A_), B: neg(B_) }));
    return deduce(b.lines, imp(A_, B_), { mode: 'lazy' });
  },
  NIMP() { // A → (¬B → ¬(A → B))
    const inner = builder(); const ha = inner.hyp(A_); const hab = inner.hyp(imp(A_, B_)); inner.mp(ha, hab);
    const b = builder(deduce(inner.lines, imp(A_, B_), { mode: 'lazy' })); // (A → B) → B from {A}
    const top = b.lines.length;
    b.mp(top, b.use('CONTRA', { A: imp(A_, B_), B: B_ }));
    return deduce(b.lines, A_, { mode: 'lazy' });
  },
  CASES() { // (B → A) → ((¬B → A) → A)
    const AA = imp(A_, A_);
    const b = builder(); const h1 = b.hyp(imp(B_, A_)); const h2 = b.hyp(imp(neg(B_), A_));
    const x = b.mp(h1, b.use('CONTRA', { A: B_, B: A_ })); // ¬A → ¬B
    const y = b.mp(h2, b.use('CONTRA', { A: neg(B_), B: A_ })); // ¬A → ¬¬B
    const h3 = b.hyp(neg(A_));
    const nb = b.mp(h3, x); const nnb = b.mp(h3, y);
    const efq = b.use('EFQ', { A: neg(B_), B: neg(AA) });
    b.mp(nb, b.mp(nnb, efq)); // ¬(A → A)
    const c = builder(deduce(b.lines, neg(A_), { mode: 'lazy' })); // ¬A → ¬(A → A)
    const t = c.lines.length;
    const m = c.mp(t, c.ax('N', { A: A_, B: AA })); // (A → A) → A
    const id = c.append(idProof(A_));
    c.mp(id, m);
    return deduce(deduce(c.lines, imp(neg(B_), A_), { mode: 'lazy' }), imp(B_, A_), { mode: 'lazy' });
  },
};

/** A closed derivation of the named lemma over the atoms A, B, C (built once, then cached). */
export function lemma(name) {
  if (!BUILD[name]) throw new RangeError(`no lemma ${name}`);
  if (!LEMMAS.has(name)) LEMMAS.set(name, Object.freeze(BUILD[name]()));
  return LEMMAS.get(name);
}
export const LEMMA_NAMES = Object.freeze(Object.keys(BUILD));

// ---- Kalmar -------------------------------------------------------------------------------------------------------
const atomsOf = (f) => { const s = new Set(); const go = (t) => { if (t.op === 'atom') s.add(t.name); else { go(t.a); if (t.b) go(t.b); } }; go(f); return [...s].sort(); };
const value = (f, env) => (f.op === 'atom' ? env[f.name] : f.op === 'not' ? !value(f.a, env) : f.op === 'imp' ? !value(f.a, env) || value(f.b, env)
  : f.op === 'and' ? value(f.a, env) && value(f.b, env) : value(f.a, env) || value(f.b, env));

/** Kalmar's lemma: from the literals of a row, a derivation of f or ¬f, whichever the row makes true. */
function rowDerivation(f, env) {
  const b = builder(); const memo = new Map();
  const go = (x) => {
    if (memo.has(x)) return memo.get(x);
    let n;
    if (x.op === 'atom') n = b.hyp(env[x.name] ? x : neg(x));
    else if (x.op === 'not') n = value(x.a, env) ? b.mp(go(x.a), b.use('DNI', { A: x.a })) : go(x.a);
    else if (x.op === 'imp') {
      if (!value(x.a, env)) n = b.mp(go(x.a), b.use('EFQ', { A: x.a, B: x.b }));
      else if (value(x.b, env)) n = b.mp(go(x.b), b.ax('K', { A: x.b, B: x.a }));
      else { const ya = go(x.a); const zb = go(x.b); n = b.mp(zb, b.mp(ya, b.use('NIMP', { A: x.a, B: x.b }))); }
    } else throw new RangeError('Kalmar\'s construction here uses only → and ¬');
    memo.set(x, n);
    return n;
  };
  go(f);
  return b.lines;
}

const KALMAR = new Map();
/** A derivation of the tautology f from no hypotheses: 2^n row derivations folded 2^n - 1 times by the CASES lemma. */
export function kalmar(f, { cache = true } = {}) {
  const t = F(f);
  if (KALMAR.has(t)) return KALMAR.get(t);
  const names = atomsOf(t);
  let rows = 0; let folds = 0;
  const derive = (env, k) => {
    if (k === names.length) {
      rows += 1;
      if (!value(t, env)) throw new RangeError(`${logic.show(t)} is not a tautology: it is false on a row`);
      return rowDerivation(t, env);
    }
    const p = atom(names[k]);
    const d1 = deduce(derive({ ...env, [names[k]]: true }, k + 1), p, { mode: 'lazy' });
    const d0 = deduce(derive({ ...env, [names[k]]: false }, k + 1), neg(p), { mode: 'lazy' });
    const b = builder(d1); const i1 = b.lines.length; const i0 = b.append(d0);
    const c = b.use('CASES', { B: p, A: t });
    b.mp(i0, b.mp(i1, c));
    folds += 1;
    return b.lines;
  };
  const lines = derive({}, 0);
  const out = Object.freeze({ lines: Object.freeze(lines), rows, folds });
  if (cache) KALMAR.set(t, out);
  return out;
}

// ---- Lindenbaum, independence, explosion --------------------------------------------------------------------------
function satisfiable(set) {
  const names = [...new Set(set.flatMap(atomsOf))].sort();
  for (let m = 0; m < 2 ** names.length; m += 1) {
    const env = Object.fromEntries(names.map((a, i) => [a, Boolean((m >> i) & 1)]));
    if (set.every((f) => value(f, env))) return true;
  }
  return false;
}

/**
 * Lindenbaum's construction on a finite enumeration: take each formula in turn if the set stays consistent with it,
 * else its negation (consistency decided by truth tables, which completeness licenses). The valuation sets an atom
 * true exactly when the atom is in the set.
 */
export function lindenbaum(list, base = []) {
  let set = base.map(F);
  if (!satisfiable(set)) throw new RangeError('the starting set is inconsistent');
  for (const x of list.map(F)) set = satisfiable([...set, x]) ? [...set, x] : [...set, neg(x)];
  const names = [...new Set([...list, ...base].map(F).flatMap(atomsOf))].sort();
  const valuation = Object.fromEntries(names.map((a) => [a, set.includes(atom(a))]));
  return { set: set.map((x) => logic.show(x)), valuation };
}

let INDEP = null;
/**
 * Every pair (→ table, ¬ table) over the values {0, 1, 2} with 0 designated such that K and S are always designated and
 * MP preserves designation, while N takes an undesignated value somewhere: exhaustive over 3^9 x 3^3 = 531441 pairs.
 */
export function independenceTables() {
  if (INDEP) return INDEP;
  const D = [0, 1, 2]; let imps = 0; let pairs = 0; let first = null;
  for (let code = 0; code < 3 ** 9; code += 1) {
    const tab = []; let x = code;
    for (let k = 0; k < 9; k += 1) { tab.push(x % 3); x = Math.floor(x / 3); }
    const I = (a, b) => tab[3 * a + b];
    let ok = true;
    for (const a of D) for (const b of D) {
      if (I(a, I(b, a)) !== 0 || (a === 0 && I(a, b) === 0 && b !== 0)) ok = false;
      for (const c of D) if (I(I(a, I(b, c)), I(I(a, b), I(a, c))) !== 0) ok = false;
    }
    if (!ok) continue;
    imps += 1;
    for (let n = 0; n < 27; n += 1) {
      const N = [n % 3, Math.floor(n / 3) % 3, Math.floor(n / 9)];
      let witness = null;
      for (const a of D) for (const b of D) if (!witness && I(I(N[a], N[b]), I(b, a)) !== 0) witness = { A: a, B: b };
      if (witness) { pairs += 1; if (!first) first = { neg: N, imp: D.map((a) => D.map((b) => I(a, b))), witness }; }
    }
  }
  INDEP = Object.freeze({ imps, pairs, checked: 3 ** 9 * 3 ** 3, first });
  return INDEP;
}

/** Read ¬ as "always true" (→ as usual): K, S and MP survive, N fails, at A = F, B = T only. */
export function twoValuedN() {
  const B = [true, false]; const I = (a, b) => !a || b; const N = () => true;
  const K = B.every((a) => B.every((b) => I(a, I(b, a))));
  const S = B.every((a) => B.every((b) => B.every((c) => I(I(a, I(b, c)), I(I(a, b), I(a, c))))));
  const MP = B.every((a) => B.every((b) => !(a && I(a, b)) || b));
  const fails = [];
  for (const a of B) for (const b of B) if (!I(I(N(a), N(b)), I(b, a))) fails.push({ A: a, B: b });
  return { K, S, MP, N: fails.length === 0, fails };
}

/** From A and ¬A, any B: ¬A, K, MP, N, MP, A, MP. */
export function explode(A, Bf) {
  const a = F(A); const bb = F(Bf); const b = builder();
  const h = b.hyp(neg(a));
  const m = b.mp(h, b.ax('K', { A: neg(a), B: neg(bb) }));
  const n = b.mp(m, b.ax('N', { A: bb, B: a }));
  b.mp(b.hyp(a), n);
  return b.lines;
}
