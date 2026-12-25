/**
 * Typographical number theory for the deep dives of episode 8 (pure; js/cinema/episodes/ep08-d3.js onward). It adds to
 * js/core/geb/tnt.js what the dives compute and show: the formation rules with the clause that refuses a string, a fast
 * evaluator whose quantifiers reach further the deeper they are nested (so ∃b:∀c: is not fooled by a short range), term
 * rewriting by the axioms alone, and the predicates the chapter spells out (even, square, power of two, prime).
 *
 * Every quantifier here is still checked over a finite, stated range: a computation never shows a universal claim.
 *
 *   wellFormed(text) -> { ok, why?, free[], bound[], kind? }       classify(text) -> 'open' | 'closed' | null
 *   compile(f) -> (env, bound(depth)) -> boolean                    holds(f, env?, { base, grow, cap })
 *   axiomSteps(term) -> [strings] (axioms 2 to 5 only)               POW2, NAIVE10, PRIME_ABOVE, powerOf(n, base)
 */
import { parse, parseTerm, show, freeVars, numeral, numberOf } from './tnt.js';

// ---- the formation rules ------------------------------------------------------------------------------------------
const varsOfTerm = (t, out = new Set()) => { if (t.t === 'var') out.add(t.name); if (t.a) varsOfTerm(t.a, out); if (t.b) varsOfTerm(t.b, out); return out; };
/** Free and quantified variables of a parsed formula, as sets. */
function scope(x) {
  if (x.f === 'eq') return { free: new Set([...varsOfTerm(x.a), ...varsOfTerm(x.b)]), bound: new Set() };
  if (x.f === 'not') return scope(x.a);
  if (x.f === 'all' || x.f === 'some') { const s = scope(x.a); const free = new Set(s.free); free.delete(x.v); return { free, bound: new Set([...s.bound, x.v]) }; }
  const a = scope(x.a); const b = scope(x.b);
  return { free: new Set([...a.free, ...b.free]), bound: new Set([...a.bound, ...b.bound]) };
}
/** The first clause of the formation rules a parsed formula breaks, or null. */
function refuse(x) {
  if (x.f === 'eq') return null;
  if (x.f === 'not') return refuse(x.a);
  if (x.f === 'all' || x.f === 'some') {
    const inner = refuse(x.a); if (inner) return inner;
    const s = scope(x.a);
    if (s.bound.has(x.v)) return `${x.v} is already quantified inside: a quantifier may only be put on a free variable`;
    if (!s.free.has(x.v)) return `${x.v} does not occur free: a vacuous quantifier is refused`;
    return null;
  }
  const ra = refuse(x.a) ?? refuse(x.b); if (ra) return ra;
  const a = scope(x.a); const b = scope(x.b);
  for (const v of a.free) if (b.bound.has(v)) return `${v} is free on one side and quantified on the other`;
  for (const v of b.free) if (a.bound.has(v)) return `${v} is free on one side and quantified on the other`;
  return null;
}
const KIND = { eq: 'atom', not: 'negation', and: 'compound', or: 'compound', imp: 'compound', all: 'quantification', some: 'quantification' };
/**
 * Is a string a well-formed formula of TNT? The grammar first (tnt.parse), then the two restrictions: a quantifier only
 * on a free variable, and a compound only when no variable free in one half is quantified in the other.
 */
export function wellFormed(text) {
  let x;
  try { x = parse(text); } catch (e) {
    let term = false; try { parseTerm(text); term = true; } catch { /* not a term either */ }
    return { ok: false, why: term ? 'a term, not a formula: it names a number and says nothing' : String(e.message), free: [], bound: [] };
  }
  const why = refuse(x); const s = scope(x);
  return { ok: !why, ...(why ? { why } : {}), free: [...s.free].sort(), bound: [...s.bound].sort(), kind: KIND[x.f] };
}
export const classify = (text) => { const w = wellFormed(text); return w.ok ? (w.free.length ? 'open' : 'closed') : null; };

// ---- evaluation ---------------------------------------------------------------------------------------------------
function termFn(t) {
  switch (t.t) {
    case 'zero': return () => 0;
    case 'S': { const a = termFn(t.a); return (e) => a(e) + 1; }
    case 'var': return (e) => { const v = e[t.name]; if (!Number.isInteger(v)) throw new RangeError(`the variable ${t.name} has no value`); return v; };
    default: { const a = termFn(t.a); const b = termFn(t.b); return t.t === '+' ? (e) => a(e) + b(e) : (e) => a(e) * b(e); }
  }
}
/**
 * The formula as a fast function (env, bound) -> boolean, where bound(depth) is the top of the range a quantifier at that
 * nesting depth runs over (from 0). Depth grows inward, so an inner quantifier can be given room to reach 2b or b·c.
 */
export function compile(f) {
  const go = (x, depth) => {
    switch (x.f) {
      case 'eq': { const a = termFn(x.a); const b = termFn(x.b); return (e) => a(e) === b(e); }
      case 'not': { const a = go(x.a, depth); return (e, B) => !a(e, B); }
      case 'and': { const a = go(x.a, depth); const b = go(x.b, depth); return (e, B) => a(e, B) && b(e, B); }
      case 'or': { const a = go(x.a, depth); const b = go(x.b, depth); return (e, B) => a(e, B) || b(e, B); }
      case 'imp': { const a = go(x.a, depth); const b = go(x.b, depth); return (e, B) => !a(e, B) || b(e, B); }
      default: {
        const a = go(x.a, depth + 1); const all = x.f === 'all'; const v = x.v;
        return (e, B) => {
          const top = B(depth); const env = { ...e };
          for (let n = 0; n <= top; n += 1) { env[v] = n; const r = a(env, B); if (all && !r) return false; if (!all && r) return true; }
          return all;
        };
      }
    }
  };
  return go(parse(f), 0);
}
/** Truth over nested ranges: a quantifier at depth d runs over 0..min(cap, base·grow^d). */
export function holds(f, env = {}, { base = 12, grow = 3, cap = 4000 } = {}) {
  return compile(f)(env, (d) => Math.min(cap, base * grow ** d));
}

// ---- the axioms as rewriting rules ----------------------------------------------------------------------------------
const isNum = (x) => x.t === 'zero' || (x.t === 'S' && isNum(x.a));
/** One step by axiom 2, 3, 4 or 5 at the innermost operation whose right side is a numeral; null when done. */
function axiomStep(x) {
  if (x.t === 'zero' || x.t === 'var') return null;
  if (x.t === 'S') { const a = axiomStep(x.a); return a ? { t: 'S', a } : null; }
  const a = axiomStep(x.a); if (a) return { ...x, a };
  const b = axiomStep(x.b); if (b) return { ...x, b };
  if (!isNum(x.b)) return null;
  if (x.t === '+') return x.b.t === 'zero' ? x.a : { t: 'S', a: { t: '+', a: x.a, b: x.b.a } };
  return x.b.t === 'zero' ? { t: 'zero' } : { t: '+', a: { t: '·', a: x.a, b: x.b.a }, b: x.a };
}
/** A closed term rewritten by the axioms alone ((a+0)=a, (a+Sb)=S(a+b), (a·0)=0, (a·Sb)=((a·b)+a)) to a numeral. */
export function axiomSteps(t) {
  let x = parseTerm(t); const out = [show(x)];
  for (let next = axiomStep(x); next; next = axiomStep(x)) { x = next; out.push(show(x)); if (out.length > 5000) throw new RangeError('too long'); }
  if (!isNum(x)) throw new RangeError(`${t} has a variable: the axioms cannot finish it`);
  return out;
}

// ---- predicates spelled in TNT --------------------------------------------------------------------------------------
/** b is a power of two: every divisor of b above one is even. (True of 1 = 2⁰; false of 0, whose divisors include 3.) */
export const POW2 = '∀c:<∃d:(c·d)=b⊃<c=S0∨∃e:(SS0·e)=c>>';
/** A tempting spelling of "power of ten" that is wrong: ten divides b, and every divisor above one is a multiple of 2 or 5. */
export const NAIVE10 = `<∃d:(${'S'.repeat(10)}0·d)=b∧∀c:<∃e:(c·e)=b⊃<c=S0∨<∃a:(SS0·a)=c∨∃a:(SSSSS0·a)=c>>>>`;
/** There is a prime above d (the book states such a claim in TNT; this spelling is checked, not quoted). */
export const PRIME_ABOVE = '∃c:<∃e:(d+Se)=c∧∀a:∀b:~(SSa·SSb)=c>';
export const powerOf = (n, base) => { if (n < 1) return false; while (n % base === 0) n /= base; return n === 1; };
/** A predicate with b free, checked for b by quantifiers over 0..b (enough: a divisor of b ≥ 1 is at most b). */
export const atB = (f) => { const g = compile(f); return (b) => g({ b }, () => Math.max(b, 1)); };

export { numeral, numberOf, freeVars };
