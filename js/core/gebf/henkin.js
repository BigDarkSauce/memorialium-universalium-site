/**
 * Completeness and compactness made small (GEB foundations, station gf10). Pure: no DOM, no clock, no randomness.
 *
 * Henkin's proof on a finite fragment: add a witness constant for each ∃ sentence, extend the set sentence by sentence
 * (Lindenbaum), keeping it consistent, and read a model off the names it mentions (the term model). Consistency is decided
 * by truth tables, treating each closed atom and each quantified sentence as a propositional letter; the equality axioms
 * enter as their instances over the named constants (reflexivity, symmetry, and substitution into each unary predicate).
 * Only constants and predicates of arity 0 or 1 are handled by termModel, which is all the worked example needs.
 *
 *   addWitnesses(Γ, sig) -> { witnesses, henkinAxioms, constants, signature }
 *   consistent(sentences) · lindenbaum(start, sentences, consistent?, sig?) -> the extended list (throws on an inconsistent start)
 *   termModel(Γ, sig, { witnesses = true }) -> { domain, predicates, delta, atoms, structure, signature }
 *   atLeast(n) (λ_n: ∃x1 ... ∃xn with n(n−1)/2 disequalities) · disequalities(φ)
 *   compactWitness(signs) = 1 + max n · satisfiesFinite(signs, c) (the ruler hold: up to 8 signs, n ≤ 999)
 *   faultyDerivation() · guardDerivation(k, { violate }): TNT lines for geb/tnt-derive.js checkDerivation
 */
import * as F from './fol.js';

const norm = (s, sig) => F.show(F.parse(s, sig));
const negate = (s, sig) => F.show({ f: 'not', a: F.parse(s, sig) });

/** Fresh constant names: c, c1, c2, ... skipping names in use. */
function freshConstant(used) {
  if (!used.has('c')) return 'c';
  for (let k = 1; ; k += 1) if (!used.has(`c${k}`)) return `c${k}`;
}

/**
 * A witness constant and a Henkin axiom (∃x φ → φ[c/x]) for each sentence of Γ that begins with ∃.
 * @param {string[]} gamma
 * @param {{ constants?: string[], predicates?: object, functions?: object }} sig
 */
export function addWitnesses(gamma, sig = {}) {
  const used = new Set(sig.constants ?? []);
  const witnesses = []; const henkinAxioms = [];
  for (const s of gamma) {
    const x = F.parse(s, sig);
    if (x.f !== 'some') continue;
    const c = freshConstant(used); used.add(c);
    const body = F.substitute(x.a, x.v, { t: 'const', name: c });
    witnesses.push({ for: F.show(x), constant: c });
    henkinAxioms.push(F.show({ f: 'imp', a: x, b: body }));
  }
  const constants = [...(sig.constants ?? []), ...witnesses.map((w) => w.constant)];
  return { witnesses, henkinAxioms, constants, signature: { ...sig, constants } };
}

/** Satisfiable by some row of the truth table whose letters are the closed atoms and quantified parts of the sentences. */
export function consistent(sentences, sig) {
  const nodes = sentences.map((s) => F.parse(s, sig));
  const letters = new Map();
  const collect = (x) => {
    if (x.f === 'pred' || x.f === 'all' || x.f === 'some') { const k = F.show(x); if (!letters.has(k)) letters.set(k, letters.size); return; }
    collect(x.a); if (x.b) collect(x.b);
  };
  nodes.forEach(collect);
  const value = (x, row) => {
    switch (x.f) {
      case 'pred': case 'all': case 'some': return row[letters.get(F.show(x))];
      case 'not': return !value(x.a, row);
      case 'and': return value(x.a, row) && value(x.b, row);
      case 'or': return value(x.a, row) || value(x.b, row);
      case 'imp': return !value(x.a, row) || value(x.b, row);
      default: return value(x.a, row) === value(x.b, row);
    }
  };
  const n = letters.size;
  if (n > 20) throw new RangeError('too many letters for a truth table');
  for (let m = 0; m < 2 ** n; m += 1) {
    const row = Array.from({ length: n }, (_, k) => ((m >> k) & 1) === 1);
    if (nodes.every((x) => value(x, row))) return true;
  }
  return false;
}

/**
 * Lindenbaum's extension over a finite list: each sentence is added if the set stays consistent, else its negation.
 * @returns {string[]} the start followed by one decision per sentence, all as fol.show text
 */
export function lindenbaum(start, sentences, isConsistent = consistent, sig) {
  const cur = start.map((s) => norm(s, sig));
  if (!isConsistent(cur, sig)) throw new RangeError('Lindenbaum starts from a consistent set');
  for (const s of sentences) {
    const t = norm(s, sig);
    cur.push(isConsistent([...cur, t], sig) ? t : negate(t, sig));
  }
  return cur;
}

/** The equality axioms as instances over the named constants: t = t, s = t → t = s, s = t → (P(s) → P(t)). */
function equalityInstances(constants, unary) {
  const out = constants.map((t) => `${t} = ${t}`);
  for (const s of constants) for (const t of constants) if (s !== t) out.push(`(${s} = ${t} → ${t} = ${s})`);
  for (const p of unary) for (const s of constants) for (const t of constants) if (s !== t) out.push(`(${s} = ${t} → (${p}(${s}) → ${p}(${t})))`);
  return out;
}

/**
 * The term model of Γ: witnesses added, Γ extended over its closed atoms, elements the constants modulo the equalities
 * decided, each predicate true of the elements whose atoms were decided true.
 */
export function termModel(gamma, sig = {}, { witnesses = true } = {}) {
  const preds = Object.entries(sig.predicates ?? {});
  if (preds.some(([, ar]) => ar > 1) || Object.keys(sig.functions ?? {}).length) throw new RangeError('termModel handles constants and predicates of arity 0 or 1');
  const w = witnesses ? addWitnesses(gamma, sig) : { witnesses: [], henkinAxioms: [], constants: [...(sig.constants ?? [])] };
  const constants = w.constants;
  const signature = { constants, functions: {}, predicates: { ...(sig.predicates ?? {}) } };
  const unary = preds.filter(([, ar]) => ar === 1).map(([p]) => p);
  const atoms = [
    ...preds.filter(([, ar]) => ar === 0).map(([p]) => p),
    ...unary.flatMap((p) => constants.map((c) => `${p}(${c})`)),
    ...constants.flatMap((s) => constants.map((t) => `${s} = ${t}`)),
  ].map((s) => norm(s, signature));
  const start = [...gamma, ...w.henkinAxioms, ...equalityInstances(constants, unary)];
  const delta = [...new Set(lindenbaum(start, atoms, consistent, signature))];
  const has = (s) => delta.includes(norm(s, signature));
  const rep = new Map();
  for (const c of constants) rep.set(c, constants.find((d) => has(`${d} = ${c}`) || d === c));
  const domain = [...new Set(constants.map((c) => rep.get(c)))];
  const predicates = {}; const interp = {};
  for (const [p, ar] of preds) {
    if (ar === 0) { const v = has(p); predicates[p] = v; interp[p] = () => v; continue; }
    predicates[p] = domain.filter((d) => constants.some((c) => rep.get(c) === d && has(`${p}(${c})`)));
    interp[p] = predicates[p];
  }
  const structure = F.structure({ domain, constants: Object.fromEntries(constants.map((c) => [c, rep.get(c)])), predicates: interp });
  return { domain, predicates, delta, atoms, structure, signature, witnesses: w.witnesses };
}

/** λ_n, "there are at least n things": ∃x1 ... ∃xn with ¬(xi = xj) for every i < j. */
export function atLeast(n) {
  if (!(Number.isInteger(n) && n >= 1)) throw new RangeError('λ_n is defined for n ≥ 1');
  const v = (k) => ({ t: 'var', name: `x${k}` });
  let body = null;
  for (let i = 1; i <= n; i += 1) for (let j = i + 1; j <= n; j += 1) {
    const d = { f: 'not', a: { f: 'pred', name: '=', args: [v(i), v(j)] } };
    body = body ? { f: 'and', a: body, b: d } : d;
  }
  if (!body) body = { f: 'pred', name: '=', args: [v(1), v(1)] };
  for (let k = n; k >= 1; k -= 1) body = { f: 'some', v: `x${k}`, a: body };
  return body;
}
/** How many ¬(s = t) parts a formula has. */
export function disequalities(phi) {
  const go = (x) => (x.f === 'pred' ? 0 : x.f === 'not' && x.a.f === 'pred' && x.a.name === '=' ? 1 : go(x.a) + (x.b ? go(x.b) : 0));
  return go(F.parse(phi));
}

const MAX_SIGNS = 8; const MAX_N = 999;
const checkSigns = (signs) => {
  if (!Array.isArray(signs) || signs.length > MAX_SIGNS) throw new RangeError(`the ruler takes up to ${MAX_SIGNS} signs`);
  for (const n of signs) if (!(Number.isInteger(n) && n >= 0 && n <= MAX_N)) throw new RangeError(`a sign reads c > n with n a whole number up to ${MAX_N}`);
};
/** The value that satisfies every sign c > n of a finite handful: 1 + the largest n (0 for no signs). */
export function compactWitness(signs) { checkSigns(signs); return signs.length ? Math.max(...signs) + 1 : 0; }
/** The bead at c satisfies the handful: c > n for every chosen n. */
export function satisfiesFinite(signs, c) { checkSigns(signs); return signs.every((n) => c > n); }

/**
 * The faulty derivation of S0 = 0 in TNT: line 3 generalizes a, which is free in the open fantasy's premise a = 0.
 * Every other line is legal. geb/tnt-derive.js checkDerivation flags line 3 alone.
 */
export function faultyDerivation() {
  return [
    { by: 'push' },
    { f: 'a=0', by: 'premise' },
    { f: '∀a:a=0', by: 'generalization', from: [2] },
    { by: 'pop' },
    { f: '<a=0⊃∀a:a=0>', by: 'fantasy' },
    { f: '∀a:<a=0⊃∀a:a=0>', by: 'generalization', from: [5] },
    { f: '<0=0⊃∀a:a=0>', by: 'specification', from: [6], v: 'a', term: '0' },
    { f: '∀a:(a+0)=a', by: 'axiom' },
    { f: '(0+0)=0', by: 'specification', from: [8], v: 'a', term: '0' },
    { f: '0=(0+0)', by: 'symmetry', from: [9] },
    { f: '0=0', by: 'transitivity', from: [10, 9] },
    { f: '∀a:a=0', by: 'detachment', from: [11, 7] },
    { f: 'S0=0', by: 'specification', from: [12], v: 'a', term: 'S0' },
  ].map(Object.freeze);
}

/**
 * A family for the checker's proof: inside a fantasy, (a+0)=a is obtained, repeated k times, and generalized at line
 * 5 + k. Legal when the premise is b=0; a guard violation when it is a=0.
 */
export function guardDerivation(k, { violate }) {
  const premise = violate ? 'a=0' : 'b=0';
  const lines = [
    { by: 'push' },
    { f: premise, by: 'premise' },
    { f: '∀a:(a+0)=a', by: 'axiom' },
    { f: '(a+0)=a', by: 'specification', from: [3], v: 'a', term: 'a' },
  ];
  for (let j = 0; j < k; j += 1) lines.push({ f: '(a+0)=a', by: 'specification', from: [3], v: 'a', term: 'a' });
  lines.push({ f: '∀a:(a+0)=a', by: 'generalization', from: [lines.length] });
  lines.push({ by: 'pop' });
  lines.push({ f: `<${premise}⊃∀a:(a+0)=a>`, by: 'fantasy' });
  return lines.map(Object.freeze);
}
