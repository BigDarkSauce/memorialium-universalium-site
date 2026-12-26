/**
 * Primitive recursive functions as terms (GEB foundations, station gf13; read by gf18 and lesson u13). Pure: no DOM, no
 * clock, no randomness. Pairing is owned by cardinal.js and sequence codes by geb/godel.js: here the same functions are
 * built as terms, and the tests check that they agree.
 *
 * A term is a frozen object with an arity:
 *   Z(n) zero of n arguments (n = 0 is the constant 0)   S successor   P(i, n) the i-th of n arguments
 *   Comp(g, h1, ..., hm) g(h1(x), ..., hm(x))            Rec(f, g) h(x, 0) = f(x), h(x, y + 1) = g(x, y, h(x, y))
 *   Mu(r)  bounded search: (x, y) -> the least i < y with r(x, i) != 0, or y if there is none. It is primitive recursive
 *          (it equals the sum over j < y of the product over i <= j of 1 - sg r(x, i)); expand(term) writes that sum out,
 *          so isPure(expand(t)) holds for every term. Evaluation takes the search's early exit, which gives the same value.
 *   evaluate(term, args, { fast }) -> { value, successors, nodes }: successors counts applications of S (the mills' turns),
 *     nodes counts every term evaluated. With fast: true, a named library term is computed by its plain JS meaning; the
 *     tests check every such meaning against the faithful unfolding on small inputs, so fast mode only saves time.
 *   lib: add mul exp pred monus sign nsign fact eq lt and or divides isPrime nthPrime tri pair unpairX unpairY
 *        seqDecode seqLength          seqCode(k) -> the code of <a0, ..., a(k-1)> as a term of k arguments
 *   K(c, n) the constant c of n arguments   exists(r), forall(r) bounded quantifiers over the last argument (i < bound)
 *   euclidRows(K) -> for k = 1..K: { k, prime, tested, bound = p(k-1)! + 1 }   withoutPlusOne(seq)   fibByHistory(n)
 *   fromLoop(program) -> a term for a geb/loops.js bounded-loop program (registers kept as nested Cantor pairs)
 *   agreesOn(term, f, N) -> { agree, total, firstFail } on all x, y <= N   LISTING   diagonal(list, n)
 */
import { pair as cantorPair, unpair as cantorUnpair } from './cardinal.js';
import { isPrime as primeTest } from './induction.js';
import { exponents } from '../geb/godel.js';

/** @typedef {{ kind: 'Z'|'S'|'P'|'Comp'|'Rec'|'Mu', arity: number, i?: number, g?: Term, hs?: Term[], f?: Term, r?: Term, name?: string }} Term */

const freeze = (o) => Object.freeze(o);
const whole = (n) => Number.isInteger(n) && n >= 0;

/** @param {number} [n] @returns {Term} */
export const Z = (n = 1) => { if (!whole(n)) throw new RangeError(`Z takes an arity: ${n}`); return freeze({ kind: 'Z', arity: n }); };
export const S = freeze({ kind: 'S', arity: 1 });
/** @param {number} i @param {number} n @returns {Term} */
export function P(i, n) {
  if (!(Number.isInteger(i) && Number.isInteger(n) && i >= 1 && i <= n)) throw new RangeError(`P(i, n) needs 1 <= i <= n: ${i}, ${n}`);
  return freeze({ kind: 'P', i, arity: n });
}
/** @param {Term} g @param {...Term} hs @returns {Term} */
export function Comp(g, ...hs) {
  if (hs.length !== g.arity || !hs.length) throw new RangeError(`composition needs ${g.arity} inner functions, got ${hs.length}`);
  const n = hs[0].arity;
  if (!hs.every((h) => h.arity === n)) throw new RangeError('the inner functions of a composition take the same arguments');
  return freeze({ kind: 'Comp', arity: n, g, hs: freeze(hs) });
}
/** @param {Term} f @param {Term} g @returns {Term} */
export function Rec(f, g) {
  if (g.arity !== f.arity + 2) throw new RangeError(`recursion: g takes ${f.arity + 2} arguments, not ${g.arity}`);
  return freeze({ kind: 'Rec', arity: f.arity + 1, f, g });
}
/** @param {Term} r a relation of n + 1 arguments @returns {Term} of n + 1 arguments, the last the bound */
export function Mu(r) {
  if (r.arity < 1) throw new RangeError('a bounded search runs over a last argument');
  return freeze({ kind: 'Mu', arity: r.arity, r });
}
const named = (t, name) => freeze({ ...t, name });

/** @param {number} c @param {number} n @returns {Term} */
export const K = (c, n) => (c === 0 ? Z(n) : Comp(S, K(c - 1, n)));

// ---- evaluation ------------------------------------------------------------------------------------------------------
const safe = (v) => { if (!Number.isSafeInteger(v)) throw new RangeError('a value outgrew the safe integers'); return v; };
/** Plain meanings of the named library terms, for fast mode. */
const FAST = {
  add: (x, y) => safe(x + y), mul: (x, y) => safe(x * y), exp: (x, y) => safe(x ** y), pred: (x) => Math.max(x - 1, 0),
  monus: (x, y) => Math.max(x - y, 0), sign: (x) => +(x > 0), nsign: (x) => +(x === 0),
  fact: (x) => { let f = 1; for (let i = 2; i <= x; i += 1) f = safe(f * i); return f; },
  eq: (x, y) => +(x === y), lt: (x, y) => +(x < y), and: (x, y) => +(x > 0 && y > 0), or: (x, y) => +(x > 0 || y > 0),
  divides: (d, n) => +(n === 0 || (d > 0 && n % d === 0)), isPrime: (n) => +primeTest(n),
  nthPrime: (k) => { let p = 2; for (let i = 0; i < k; i += 1) { p += 1; while (!primeTest(p)) p += 1; } return p; },
  tri: (s) => safe((s * (s + 1)) / 2), pair: (x, y) => cantorPair(x, y),
  unpairX: (z) => cantorUnpair(z)[0], unpairY: (z) => cantorUnpair(z)[1],
};

function ev(t, args, ctx) {
  ctx.nodes += 1;
  if (ctx.fast && t.name && Object.hasOwn(FAST, t.name)) return FAST[t.name](...args);
  switch (t.kind) {
    case 'Z': return 0;
    case 'S': ctx.successors += 1; return safe(args[0] + 1);
    case 'P': return args[t.i - 1];
    case 'Comp': return ev(t.g, t.hs.map((h) => ev(h, args, ctx)), ctx);
    case 'Rec': {
      const x = args.slice(0, -1); const y = args.at(-1);
      let h = ev(t.f, x, ctx);
      for (let i = 0; i < y; i += 1) h = ev(t.g, [...x, i, h], ctx);
      return h;
    }
    case 'Mu': {
      const x = args.slice(0, -1); const y = args.at(-1);
      for (let i = 0; i < y; i += 1) if (ev(t.r, [...x, i], ctx) !== 0) return i;
      return y;
    }
    default: throw new RangeError(`not a term: ${t.kind}`);
  }
}

/** @param {Term} term @param {number[]} args @param {{ fast?: boolean }} [opts] */
export function evaluate(term, args, { fast = false } = {}) {
  if (!Array.isArray(args) || args.length !== term.arity || !args.every(whole)) throw new RangeError(`this term takes ${term.arity} natural numbers`);
  const ctx = { successors: 0, nodes: 0, fast };
  const value = ev(term, args, ctx);
  return { value, successors: ctx.successors, nodes: ctx.nodes };
}

// ---- the library -----------------------------------------------------------------------------------------------------
const add = named(Rec(P(1, 1), Comp(S, P(3, 3))), 'add');
const mul = named(Rec(Z(1), Comp(add, P(3, 3), P(1, 3))), 'mul');
const exp = named(Rec(Comp(S, Z(1)), Comp(mul, P(3, 3), P(1, 3))), 'exp');
const pred = named(Rec(Z(0), P(1, 2)), 'pred');
const monus = named(Rec(P(1, 1), Comp(pred, P(3, 3))), 'monus');
const sign = named(Rec(Z(0), Comp(S, Z(2))), 'sign');
const nsign = named(Comp(monus, K(1, 1), sign), 'nsign');
const fact = named(Rec(K(1, 0), Comp(mul, P(2, 2), Comp(S, P(1, 2)))), 'fact');
const eq = named(Comp(nsign, Comp(add, Comp(monus, P(1, 2), P(2, 2)), Comp(monus, P(2, 2), P(1, 2)))), 'eq');
const lt = named(Comp(sign, Comp(monus, P(2, 2), P(1, 2))), 'lt');
const and = named(Comp(sign, Comp(mul, P(1, 2), P(2, 2))), 'and');
const or = named(Comp(sign, Comp(add, P(1, 2), P(2, 2))), 'or');

/** @param {Term} r of n + 1 arguments @returns {Term} (x, b) -> 1 if some i < b has r(x, i) != 0 */
export const exists = (r) => Comp(lt, Mu(r), P(r.arity, r.arity));
/** @param {Term} r @returns {Term} (x, b) -> 1 if every i < b has r(x, i) != 0 */
export const forall = (r) => Comp(nsign, exists(Comp(nsign, r)));

// d | n  iff  some q <= n has q·d = n
const divides = named(Comp(exists(Comp(eq, Comp(mul, P(3, 3), P(1, 3)), P(2, 3))), P(1, 2), P(2, 2), Comp(S, P(2, 2))), 'divides');
// n prime iff 1 < n and every d <= n dividing n is 1 or n
const primeStep = Comp(or, Comp(nsign, Comp(divides, P(2, 2), P(1, 2))), Comp(or, Comp(eq, P(2, 2), K(1, 2)), Comp(eq, P(2, 2), P(1, 2))));
const isPrime = named(Comp(and, Comp(lt, K(1, 1), P(1, 1)), Comp(forall(primeStep), P(1, 1), Comp(S, P(1, 1)))), 'isPrime');
// p(0) = 2, p(k + 1) = the least z <= p(k)! + 1 with p(k) < z and z prime (Euclid's bound)
const nextPrime = Comp(Mu(Comp(and, Comp(lt, P(1, 2), P(2, 2)), Comp(isPrime, P(2, 2)))), P(1, 1), Comp(S, Comp(S, Comp(fact, P(1, 1)))));
const nthPrime = named(Rec(K(2, 0), Comp(nextPrime, P(2, 2))), 'nthPrime');
const tri = named(Rec(Z(0), Comp(add, P(2, 2), Comp(S, P(1, 2)))), 'tri');
const pair = named(Comp(add, Comp(tri, Comp(add, P(1, 2), P(2, 2))), P(2, 2)), 'pair');
const hit = (xFirst) => Comp(eq, Comp(pair, xFirst ? P(2, 3) : P(3, 3), xFirst ? P(3, 3) : P(2, 3)), P(1, 3));
const unpairPart = (xFirst) => Comp(Mu(Comp(exists(hit(xFirst)), P(1, 2), P(2, 2), Comp(S, P(1, 2)))), P(1, 1), Comp(S, P(1, 1)));
const unpairX = named(unpairPart(true), 'unpairX');
const unpairY = named(unpairPart(false), 'unpairY');
// the exponent of p(i) in n is the least e < n with p(i)^(e+1) not dividing n; the entry is one less
const missing = Comp(nsign, Comp(divides, Comp(exp, Comp(nthPrime, P(2, 3)), Comp(S, P(3, 3))), P(1, 3)));
const seqDecode = named(Comp(monus, Comp(Mu(missing), P(1, 2), P(2, 2), P(1, 2)), K(1, 2)), 'seqDecode');
const seqLength = named(Comp(Mu(Comp(nsign, Comp(divides, Comp(nthPrime, P(2, 2)), P(1, 2)))), P(1, 1), P(1, 1)), 'seqLength');

export const lib = freeze({ add, mul, exp, pred, monus, sign, nsign, fact, eq, lt, and, or, divides, isPrime, nthPrime, tri, pair, unpairX, unpairY, seqDecode, seqLength });

const SEQ = new Map();
/** @param {number} k @returns {Term} of k arguments: the product of p(i)^(a_i + 1) */
export function seqCode(k) {
  if (!whole(k)) throw new RangeError(`seqCode takes a length: ${k}`);
  if (!SEQ.has(k)) {
    let t = K(1, k);
    for (let i = 0; i < k; i += 1) t = Comp(mul, t, Comp(exp, Comp(nthPrime, K(i, k)), Comp(S, P(i + 1, k))));
    SEQ.set(k, k === 0 ? K(1, 0) : t);
  }
  return SEQ.get(k);
}

// ---- expansion of bounded search -------------------------------------------------------------------------------------
const EXPANDED = new WeakMap();
const projs = (n, m) => Array.from({ length: n }, (_, i) => P(i + 1, m));

/** @param {Term} t @returns {Term} the same function with every Mu written as a sum of products */
export function expand(t) {
  if (EXPANDED.has(t)) return EXPANDED.get(t);
  let out;
  if (t.kind === 'Comp') out = Comp(expand(t.g), ...t.hs.map(expand));
  else if (t.kind === 'Rec') out = Rec(expand(t.f), expand(t.g));
  else if (t.kind === 'Mu') {
    const n = t.arity - 1; const notR = Comp(expand(nsign), expand(t.r));
    const base = n === 0 ? Comp(notR, Z(0)) : Comp(notR, ...projs(n, n), Z(n));
    const prod = Rec(base, Comp(expand(mul), P(n + 2, n + 2), Comp(notR, ...projs(n, n + 2), Comp(S, P(n + 1, n + 2)))));
    out = Rec(Z(n), Comp(expand(add), P(n + 2, n + 2), Comp(prod, ...projs(n, n + 2), P(n + 1, n + 2))));
  } else out = t;
  if (t.name && out !== t) out = named(out, t.name);
  EXPANDED.set(t, out);
  return out;
}

/** @param {Term} t @returns {boolean} built from Z, S, P, Comp and Rec alone */
export function isPure(t, seen = new Set()) {
  if (seen.has(t)) return true;
  seen.add(t);
  if (t.kind === 'Mu') return false;
  if (t.kind === 'Comp') return isPure(t.g, seen) && t.hs.every((h) => isPure(h, seen));
  if (t.kind === 'Rec') return isPure(t.f, seen) && isPure(t.g, seen);
  return true;
}

// ---- primes, codes, histories ----------------------------------------------------------------------------------------
const factBig = (n) => { let f = 1n; for (let i = 2n; i <= BigInt(n); i += 1n) f *= i; return f; };
/** @param {number} K how many primes after p(0) */
export function euclidRows(K) {
  const out = []; let prev = 2;
  for (let k = 1; k <= K; k += 1) {
    const prime = FAST.nthPrime(k);
    out.push({ k, prime, tested: prime - prev, bound: factBig(prev) + 1n });
    prev = prime;
  }
  return out;
}

/** The product of p(i)^a_i, with no +1: zeros leave no trace. */
export const withoutPlusOne = (seq) => seq.reduce((c, a, i) => c * FAST.nthPrime(i) ** a, 1);

/** Course-of-values recursion: h(y) for y >= 2 reads h(y - 1) and h(y - 2) out of the coded history <h(0), ..., h(y-1)>. */
export function fibByHistory(n) {
  let H = 1n; const out = [];
  for (let y = 0; y < n; y += 1) {
    const hist = H === 1n ? [] : exponents(H).map((e) => e - 1);
    const h = y < 2 ? y : hist[y - 1] + hist[y - 2];
    out.push(h);
    H *= BigInt(FAST.nthPrime(y)) ** BigInt(h + 1);
  }
  return out;
}

// ---- bounded loops as terms ------------------------------------------------------------------------------------------
function registersOf(program) {
  const regs = [...program.inputs];
  const walk = (body) => body.forEach(([op, r, x]) => { if (!regs.includes(r)) regs.push(r); if (op === 'loop') walk(x); });
  walk(program.body);
  if (!regs.includes('out')) regs.push('out');
  return regs;
}
const tuple = (m) => { let t = P(m, m); for (let i = m - 1; i >= 1; i -= 1) t = Comp(pair, P(i, m), t); return t; };
const proj = (i, m) => {
  if (m === 1) return P(1, 1);
  let t = P(1, 1);
  for (let k = 1; k < i; k += 1) t = Comp(unpairY, t);
  return i < m ? Comp(unpairX, t) : t;
};

/** @param {{ inputs: string[], body: any[] }} program @returns {Term} */
export function fromLoop(program) {
  const regs = registersOf(program); const m = regs.length; const at = (r) => regs.indexOf(r) + 1;
  const replace = (i, e) => Comp(tuple(m), ...regs.map((_, k) => (k + 1 === i ? e : proj(k + 1, m))));
  const block = (body) => body.reduce((T, [op, r, x]) => {
    let step;
    if (op === 'set') step = replace(at(r), K(x, 1));
    else if (op === 'copy') step = replace(at(r), proj(at(x), m));
    else if (op === 'inc') step = replace(at(r), Comp(S, proj(at(r), m)));
    else if (op === 'loop') step = Comp(Rec(P(1, 1), Comp(block(x), P(3, 3))), P(1, 1), proj(at(r), m));
    else throw new RangeError(`not a bounded-loop instruction: ${op}`);
    return Comp(step, T);
  }, P(1, 1));
  const n = program.inputs.length;
  const init = Comp(tuple(m), ...regs.map((_, k) => (k < n ? P(k + 1, n) : Z(n))));
  return Comp(proj(at('out'), m), Comp(block(program.body), init));
}

// ---- checks and the diagonal -----------------------------------------------------------------------------------------
/** @param {Term} term of two arguments @param {(x: number, y: number) => number} f @param {number} N */
export function agreesOn(term, f, N) {
  let agree = 0; let firstFail = null;
  for (let x = 0; x <= N; x += 1) for (let y = 0; y <= N; y += 1) {
    if (evaluate(term, [x, y]).value === f(x, y)) agree += 1; else if (!firstFail) firstFail = [x, y];
  }
  return { agree, total: (N + 1) ** 2, firstFail };
}

const id = P(1, 1);
/** Ten one-argument functions in a fixed order: 0, n + 1, n + n, n·n, 2^n, n!, pred, sg, n ∸ 1, n². */
export const LISTING = freeze([Z(1), S, Comp(add, id, id), Comp(mul, id, id), Comp(exp, K(2, 1), id), fact, pred, sign, Comp(monus, id, K(1, 1)), Comp(mul, id, id)]);

/** @param {Term[]} list one-argument terms @param {number} n rows used */
export function diagonal(list, n = list.length) {
  const diag = list.slice(0, n).map((t, k) => evaluate(t, [k]).value);
  const d = diag.map((v) => v + 1);
  return { diagonal: diag, d, differs: d.filter((v, k) => v !== evaluate(list[k], [k]).value).length };
}
