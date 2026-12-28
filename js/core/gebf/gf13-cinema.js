/**
 * Station gf13 (book gebf), "Primitive recursive functions": what its films show beyond js/core/gebf/primrec.js. Pure: no DOM,
 * no clock, no randomness. Every term is built from primrec.js, every program runs on js/core/geb/loops.js.
 *
 *   unfold(term, x, y) -> the values h(x, 0), h(x, 1), ..., h(x, y) of a recursion term of two arguments (the sluice steps)
 *   HOLD_F, HOLD_G: the tray of parts for the hold "Build multiplication" (f of one argument, g of three)
 *   holdTerm(fi, gi) -> Rec(f, g)   holdVerdict(fi, gi, N = 6) -> { agree, total, firstFail, said, won } against x·y, x, y <= N
 *   holdWinners() -> every [fi, gi] that wins
 *   muTerms(r, x, y) -> the sum-of-products terms of bounded μ: term j = product over i <= j of (1 ∸ r(x, i)); their sum is μ
 *   PROGS: bounded-loop programs the films run (factorial, doubling, 2ⁿ in two nested loops)   loopTrace(name, n) -> loops.run
 *   firstPrimeAfter(p) -> { found, tried: [candidates], bound } the search p(k + 1) runs, bounded by p! + 1
 *   historyCodes(n) -> the codes H(y) = ⟨h(0), ..., h(y − 1)⟩ of Fibonacci's history, as BigInt
 *   ledger(rows, cols) -> rows of LISTING values, the diagonal, d = diagonal + 1 and the cell where row k differs from d
 */
import { Z, S, P, Comp, Rec, Mu, lib, evaluate, LISTING, fibByHistory } from './primrec.js';
import { run, depth } from '../geb/loops.js';
import { isPrime } from './induction.js';

const freeze = (o) => Object.freeze(o);

/** @param {object} term a Rec term of two arguments @returns {number[]} h(x, 0..y) */
export function unfold(term, x, y) {
  return Array.from({ length: y + 1 }, (_, k) => evaluate(term, [x, k], { fast: true }).value);
}

// ---- the hold: build multiplication ------------------------------------------------------------------------------------
export const HOLD_F = freeze([
  freeze({ name: '0', says: 'zero', term: Z(1) }),
  freeze({ name: 'x', says: 'the first argument', term: P(1, 1) }),
  freeze({ name: '1', says: 'one', term: Comp(S, Z(1)) }),
]);
export const HOLD_G = freeze([
  freeze({ name: '0', term: Z(3) }),
  freeze({ name: 'z + 1', term: Comp(S, P(3, 3)) }),
  freeze({ name: 'x', term: P(1, 3) }),
  freeze({ name: 'y', term: P(2, 3) }),
  freeze({ name: 'z', term: P(3, 3) }),
  freeze({ name: 'z + x', term: Comp(lib.add, P(3, 3), P(1, 3)) }),
  freeze({ name: 'z + y', term: Comp(lib.add, P(3, 3), P(2, 3)) }),
  freeze({ name: 'x + y', term: Comp(lib.add, P(1, 3), P(2, 3)) }),
]);
export const holdTerm = (fi, gi) => Rec(HOLD_F[fi].term, HOLD_G[gi].term);
export function holdVerdict(fi, gi, N = 6) {
  const t = holdTerm(fi, gi); let agree = 0; let firstFail = null; let said = null;
  for (let x = 0; x <= N; x += 1) for (let y = 0; y <= N; y += 1) {
    const v = evaluate(t, [x, y]).value;
    if (v === x * y) agree += 1; else if (!firstFail) { firstFail = [x, y]; said = v; }
  }
  const total = (N + 1) ** 2;
  return freeze({ agree, total, firstFail, said, won: agree === total });
}
export function holdWinners() {
  const out = [];
  HOLD_F.forEach((_, fi) => HOLD_G.forEach((__, gi) => { if (holdVerdict(fi, gi).won) out.push([fi, gi]); }));
  return out;
}

// ---- bounded search -----------------------------------------------------------------------------------------------------
/** @param {object} r a relation term of two arguments (x, i) */
export function muTerms(r, x, y) {
  const out = []; let prod = 1;
  for (let j = 0; j < y; j += 1) { prod *= 1 - Math.sign(evaluate(r, [x, j], { fast: true }).value); out.push(prod); }
  return freeze({ terms: freeze(out), sum: out.reduce((a, b) => a + b, 0) });
}
const factBig = (n) => { let f = 1n; for (let i = 2n; i <= BigInt(n); i += 1n) f *= i; return f; };
/** The search for the next prime after p, as p(k + 1) runs it: candidates z = 0, 1, 2, ... until z > p is prime. */
export function firstPrimeAfter(p) {
  const tried = []; let z = 0;
  for (;; z += 1) { tried.push(z); if (z > p && isPrime(z)) break; }
  return freeze({ found: z, tried: freeze(tried), above: tried.filter((c) => c > p).length, bound: factBig(p) + 1n });
}

// ---- bounded loops ----------------------------------------------------------------------------------------------------------
export const PROGS = freeze({
  fact: freeze({ inputs: ['n'], body: [['set', 'out', 1], ['set', 'i', 0], ['loop', 'n', [['inc', 'i'], ['set', 't', 0], ['loop', 'out', [['loop', 'i', [['inc', 't']]]]], ['copy', 'out', 't']]]] }),
  double: freeze({ inputs: ['x'], body: [['loop', 'x', [['inc', 'x']]], ['copy', 'out', 'x']] }),
  pow2: freeze({ inputs: ['n'], body: [['set', 'out', 1], ['loop', 'n', [['copy', 't', 'out'], ['loop', 't', [['inc', 'out']]]]]] }),
});
export const loopTrace = (name, n) => run(PROGS[name], [n]);
export const loopDepth = (name) => depth(PROGS[name]);

// ---- course-of-values ------------------------------------------------------------------------------------------------------
const nth = (k) => { let p = 2; for (let i = 0; i < k; i += 1) { p += 1; while (!isPrime(p)) p += 1; } return p; };
export function historyCodes(n) {
  const h = fibByHistory(n); const out = [1n]; let H = 1n;
  h.forEach((v, y) => { H *= BigInt(nth(y)) ** BigInt(v + 1); out.push(H); });
  return freeze({ values: freeze(h), codes: freeze(out) });
}

// ---- the ledger -------------------------------------------------------------------------------------------------------------
export function ledger(rows = 10, cols = 10) {
  const cells = LISTING.slice(0, rows).map((t) => freeze(Array.from({ length: cols }, (_, x) => evaluate(t, [x], { fast: true }).value)));
  const diag = cells.map((r, k) => r[k]); const d = diag.map((v) => v + 1);
  return freeze({ cells: freeze(cells), diag: freeze(diag), d: freeze(d), differ: freeze(cells.map((r, k) => r[k] !== d[k])) });
}

// ---- definitions are listable ------------------------------------------------------------------------------------------------
/** The alphabet definitions are written in, in its shortlex order. */
export const ALPHABET = 'ZSPCRM(),:0123456789';
/** A term written out: Z<n>, S, P<i>:<n>, C(g,h1,...), R(f,g), M(r). */
export function termText(t) {
  switch (t.kind) {
    case 'Z': return `Z${t.arity}`;
    case 'S': return 'S';
    case 'P': return `P${t.i}:${t.arity}`;
    case 'Comp': return `C(${[t.g, ...t.hs].map(termText).join(',')})`;
    case 'Rec': return `R(${termText(t.f)},${termText(t.g)})`;
    case 'Mu': return `M(${termText(t.r)})`;
    default: throw new RangeError(`not a term: ${t.kind}`);
  }
}
/** Reads a written definition back into a term, or null when the string is not a well-formed definition. */
export function parseTerm(s) {
  let i = 0;
  const num = () => { const m = /^[0-9]+/.exec(s.slice(i)); if (!m || (m[0].length > 1 && m[0][0] === '0')) throw new RangeError('a number'); i += m[0].length; return Number(m[0]); };
  const want = (c) => { if (s[i] !== c) throw new RangeError(`expected ${c}`); i += 1; };
  const term = () => {
    const c = s[i]; i += 1;
    if (c === 'Z') return Z(num());
    if (c === 'S') return S;
    if (c === 'P') { const a = num(); want(':'); return P(a, num()); }
    if (c === 'C') { want('('); const parts = [term()]; while (s[i] === ',') { i += 1; parts.push(term()); } want(')'); return Comp(parts[0], ...parts.slice(1)); }
    if (c === 'R') { want('('); const f = term(); want(','); const g = term(); want(')'); return Rec(f, g); }
    if (c === 'M') { want('('); const r = term(); want(')'); return Mu(r); }
    throw new RangeError('a term');
  };
  try { const t = term(); return i === s.length ? t : null; } catch { return null; }
}
const K_ALPHA = BigInt(ALPHABET.length);
/** The place of a string in the shortlex list of all strings over ALPHABET (the empty string is 0). */
export function shortlexIndex(s) {
  let idx = 0n; let pow = 1n;
  for (let L = 0; L < s.length; L += 1) { idx += pow; pow *= K_ALPHA; }
  let v = 0n; for (const c of s) { const d = ALPHABET.indexOf(c); if (d < 0) throw new RangeError(`not in the alphabet: ${c}`); v = v * K_ALPHA + BigInt(d); }
  return idx + v;
}
/** The string at a place of the shortlex list. */
export function shortlexString(idx) {
  let L = 0; let pow = 1n; let n = BigInt(idx);
  while (n >= pow) { n -= pow; pow *= K_ALPHA; L += 1; }
  const out = []; for (let k = 0; k < L; k += 1) { out.push(ALPHABET[Number(n % K_ALPHA)]); n /= K_ALPHA; }
  return out.reverse().join('');
}
/** The interpreter: read the definition at a place of the list and evaluate it; null when that place holds no definition. */
export function interpret(idx, args) {
  const t = parseTerm(shortlexString(idx));
  if (!t || t.arity !== args.length) return null;
  return evaluate(t, args, { fast: true }).value;
}
/** The strings of length 1..maxLen that are definitions of one-argument functions, with their places (a mechanical check). */
export function countDefinitions(maxLen) {
  let total = 0n; const found = [];
  for (let idx = 1n; ; idx += 1n) { const s = shortlexString(idx); if (s.length > maxLen) break; total += 1n; const t = parseTerm(s); if (t && t.arity === 1) found.push(freeze({ s, idx })); }
  return freeze({ count: found.length, total, found: freeze(found) });
}
