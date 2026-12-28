/**
 * Station gf18 (book gebf, "Arithmetization: Gödel numbering"): the computations its films show that arith.js, godel.js and
 * godelnum-cinema.js do not already make. Pure: no DOM, no clock, no randomness; BigInt where numbers grow.
 *
 *   rawExponents(n) -> exponents of 2, 3, 5, ... up to n's largest prime, zeros kept (10 -> [1, 0, 1])
 *   factorSteps(n) -> [{ p, before, after }]: n divided by its primes one at a time, smallest first
 *   factorisations(n) -> every multiset of primes with product n (each sorted list once): uniqueness, counted
 *   uniqueUpTo(N) -> { numbers, unique } for 2..N · euclidLemma(P, B) -> { cases, holds } and its negative for 6
 *   NORM5: elements a + b√−5 by their norm a² + 5b²; sqrtMinus5() -> the two factorisations of 6 and that no norm is 2 or 3
 *   isVariableCode(x) -> x = 2^8 · 3^9 · ... · p^9 (a, a′, a″, ...), by its exponents alone
 *   lcmWitness(seq) -> the Open Logic Project's choice d = lcm(1..j), j = max(n, a + 1): its moduli, c (β-lemma)
 *   readings(moduli) -> how many remainder tuples ever appear as c runs (lcm of the moduli) against how many there are
 *   realign(moduli) -> the first c > 0 at which every wheel reads 0 again
 *   powerWitness(x, n) -> c, d storing 1, x, ..., xⁿ, read back
 *   codonOf(text) / primeOf(text) and their inverses through the string: the recoding between GEB's codons and our primes
 *   sepCode(text) -> the code under a third table (0 → 1, = → 5, S → 3: SEP's symbol numbers), for the same strings
 *   keyRing(n, depths) -> MIU numbers tried by the cut-off search for a partner of n, depth by depth (godelnum-cinema)
 */
import { primes, encode } from '../geb/godel.js';
import { CODON, codeOf } from '../geb/incompleteness-cinema.js';
import { searchPartner } from '../geb/godelnum-cinema.js';
import { code, decode, crt, beta, coprime, exponents } from './arith.js';

const big = (x) => BigInt(x);
const isPrime = (k) => { if (k < 2) return false; for (let d = 2; d * d <= k; d += 1) if (k % d === 0) return false; return true; };

/** Exponents of the primes in order up to n's largest prime factor, zeros kept: a zero inside is a gap. */
export function rawExponents(n) {
  let m = big(n); const out = [];
  for (let p = 2n; m > 1n; p += 1n) {
    if (!isPrime(Number(p))) continue;
    let e = 0; while (m % p === 0n) { m /= p; e += 1; }
    out.push(e);
  }
  return out;
}

/** n divided by its primes one at a time, smallest first: each step one knot untied. */
export function factorSteps(n) {
  let m = big(n); const out = [];
  for (let p = 2n; m > 1n; p += 1n) {
    if (!isPrime(Number(p))) continue;
    while (m % p === 0n) { out.push({ p: Number(p), before: m, after: m / p }); m /= p; }
  }
  return out;
}

/** Every way of writing n as a product of primes p₁ ≤ p₂ ≤ ... (searched over all primes, not by trial division). */
export function factorisations(n) {
  const ps = []; for (let k = 2; k <= n; k += 1) if (isPrime(k)) ps.push(k);
  const out = [];
  const go = (rest, from, acc) => {
    if (rest === 1) { if (acc.length) out.push(acc); return; }
    for (let i = from; i < ps.length && ps[i] <= rest; i += 1) if (rest % ps[i] === 0) go(rest / ps[i], i, [...acc, ps[i]]);
  };
  go(n, 0, []);
  return out;
}

/** For n = 2..N: how many have exactly one factorisation into primes. */
export function uniqueUpTo(N) {
  let unique = 0;
  for (let n = 2; n <= N; n += 1) if (factorisations(n).length === 1) unique += 1;
  return { numbers: N - 1, unique };
}

/** Euclid's lemma checked: for p prime below P and 1 ≤ a, b < B with p | ab, p | a or p | b. With p = 6 it fails. */
export function euclidLemma(P = 30, B = 30, p0 = null) {
  let cases = 0; let holds = 0; const fails = [];
  const ps = p0 ? [p0] : Array.from({ length: P }, (_, k) => k).filter(isPrime);
  for (const p of ps) for (let a = 1; a < B; a += 1) for (let b = 1; b < B; b += 1) {
    if ((a * b) % p !== 0) continue;
    cases += 1;
    if (a % p === 0 || b % p === 0) holds += 1; else if (fails.length < 3) fails.push([p, a, b]);
  }
  return { cases, holds, fails };
}

/** In the numbers a + b√−5 the norm a² + 5b² multiplies; no element has norm 2 or 3, so 2, 3, 1 ± √−5 cannot be split. */
const norm = ([a, b]) => a * a + 5 * b * b;
const mul = ([a, b], [c, d]) => [a * c - 5 * b * d, a * d + b * c];
export function sqrtMinus5() {
  const small = []; for (let a = -3; a <= 3; a += 1) for (let b = -1; b <= 1; b += 1) small.push([a, b]);
  const normsHit = new Set(small.map(norm));
  const one = mul([2, 0], [3, 0]); const two = mul([1, 1], [1, -1]);
  return {
    first: one, second: two, same: one[0] === two[0] && one[1] === two[1],
    norms: [norm([2, 0]), norm([3, 0]), norm([1, 1]), norm([1, -1])],
    noNorm2or3: !normsHit.has(2) && !normsHit.has(3),
  };
}

/** a, a′, a″, ...: the first exponent is 8 (a), every later one 9 (′). Decided from the exponents, bounded by their count. */
export function isVariableCode(x) {
  let ex; try { ex = exponents(big(x)); } catch { return false; }
  return ex[0] === 8 && ex.slice(1).every((e) => e === 9);
}

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const lcm = (a, b) => (a / gcd(a, b)) * b;
/** The Open Logic Project's choice: j = max(n, a₀ + 1, ...), d = lcm(1, ..., j); c by the remainder theorem. */
export function lcmWitness(seq) {
  const j = Math.max(seq.length, ...seq.map((a) => a + 1));
  let d = 1; for (let i = 2; i <= j; i += 1) d = lcm(d, i);
  const moduli = seq.map((_, i) => 1 + (i + 1) * d);
  const r = crt(seq, moduli);
  return r && { j, d, moduli, c: r.c, M: r.M };
}

/** As c runs through 0 .. lcm - 1, how many tuples of remainders ever appear, of all the tuples there could be. */
export function readings(moduli) {
  const L = moduli.reduce((a, m) => lcm(a, m), 1); const all = moduli.reduce((a, m) => a * m, 1);
  const seen = new Set(); for (let c = 0; c < L; c += 1) seen.add(moduli.map((m) => c % m).join(','));
  return { appear: seen.size, possible: all, never: all - seen.size, period: L };
}
/** The first c > 0 at which every wheel reads 0 again. */
export function realign(moduli) { for (let c = 1; ; c += 1) if (moduli.every((m) => c % m === 0)) return c; }
/** The first c at which the wheels read seq (null if none below the period). */
export function firstClick(seq, moduli) {
  const L = moduli.reduce((a, m) => lcm(a, m), 1);
  for (let c = 0; c < L; c += 1) if (moduli.every((m, i) => c % m === seq[i])) return c;
  return null;
}

/** c and d storing 1, x, x², ..., xⁿ (the smallest d that works), and the values read back by β. */
export function powerWitness(x, n, witness) {
  const seq = Array.from({ length: n + 1 }, (_, i) => x ** i);
  const w = witness(seq);
  return { seq, ...w, back: seq.map((_, i) => beta(w.c, w.d, i)) };
}

/** The recoding between GEB's codons (three digits a symbol) and our prime powers, through the string. */
export const SYMBOLS = Object.freeze(['0', 'S', '=', '+', '·', '(', ')', 'a', "'", '~', '∧', '∨', '⊃', '∃', '∀', ':']);
const CODON_SYM = new Map(SYMBOLS.map((s) => [String(CODON[s]), s]));
export const codonOf = (text) => BigInt(codeOf(text));
export function fromCodon(n) {
  const d = String(n); if (d.length % 3) throw new RangeError('a codon number has a multiple of three digits');
  return Array.from({ length: d.length / 3 }, (_, i) => { const s = CODON_SYM.get(d.slice(3 * i, 3 * i + 3)); if (s === undefined) throw new RangeError(`no symbol has codon ${d.slice(3 * i, 3 * i + 3)}`); return s; }).join('');
}
/** codon number -> prime-power number, and back: each reads the string and writes it in the other code. */
export const codonToPrime = (n) => code(fromCodon(n));
export const primeToCodon = (x) => codonOf(decode(x));
/** A third table, with the symbol numbers of the Stanford Encyclopedia's example (0 → 1, = → 5) and S → 3. */
export const SEP_TABLE = Object.freeze({ 0: 1, S: 3, '=': 5 });
export const sepCode = (text) => encode([...text], SEP_TABLE);

/** Every string of length 1..maxLen over the alphabet. */
export function strings(alphabet, maxLen) {
  const out = []; const go = (s) => { if (s.length) out.push(s); if (s.length < maxLen) for (const c of alphabet) go(s + c); };
  go(''); return out;
}

/** The cut-off search for a partner of n, at each depth: how many numbers it has tried and whether it found one. */
export const keyRing = (n, depths) => depths.map((d) => { const r = searchPartner(big(n), d); return { depth: d, tried: r.tried, found: r.found }; });

export { coprime, primes };
