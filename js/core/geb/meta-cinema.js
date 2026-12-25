/**
 * The chapter's list of functions and the seven meta-tests (GEB chapter XIII; episode 11's deep dive ep11d6, plan s4.dv18).
 * Pure.
 *
 *   tortoisePair(m, n)          m and m + n both prime (bounded)
 *   tortoise(n, limit)          n is a difference of two primes: a search with no known bound, cut at limit
 *   miuWellFormed(n)            n's digits are all MIU codons (M = 3, I = 1, U = 0) and decode to a string beginning with M
 *   miuDecode(n) · miuProofPair(m, n)   m's digits split at each 3 into lines; the first is MI and each follows by a rule; the last is n
 *   miuTheorem(n)               the known criterion (Chapter IX, Wikipedia "MU puzzle")
 *   tntDecode(n)                codons 666 = 0, 123 = S, 111 = =, 223 = ~ (the few the examples use), or null
 *   closedTruth(s)              truth of a closed equation of numerals, possibly negated: 0=0, S0=0, ~0=0
 *   perfect(k)                  the kth perfect number by search (no ceiling known)
 */
import { apply, derivable } from './miu.js';

export const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
export const tortoisePair = (m, n) => isPrime(m) && isPrime(m + n);
export function tortoise(n, limit = 10000) { for (let a = 2; a <= limit; a += 1) if (isPrime(a) && isPrime(a + n)) return { found: true, a }; return { found: false }; }

const MIU = { 3: 'M', 1: 'I', 0: 'U' };
export function miuDecode(n) { const s = String(n); if (![...s].every((c) => c in MIU)) return null; return [...s].map((c) => MIU[c]).join(''); }
export const miuWellFormed = (n) => miuDecode(n) !== null;
export function miuProofPair(m, n) {
  const s = String(m); if (!s.startsWith('3')) return false;
  const lines = s.split(/(?=3)/).map(miuDecode); const last = miuDecode(n);
  if (lines.some((x) => x === null || !/^M[IU]*$/.test(x)) || last === null) return false;
  if (lines[0] !== 'MI' || lines.at(-1) !== last) return false;
  for (let i = 1; i < lines.length; i += 1) if (![1, 2, 3, 4].some((r) => apply(lines[i - 1], r).some((x) => x.result === lines[i]))) return false;
  return true;
}
export const miuTheorem = (n) => { const s = miuDecode(n); return s !== null && derivable(s); };

const CODON = { 666: '0', 123: 'S', 111: '=', 223: '~' };
export function tntDecode(n) { const s = String(n); if (s.length % 3) return null; let out = ''; for (let i = 0; i < s.length; i += 3) { const c = CODON[s.slice(i, i + 3)]; if (!c) return null; out += c; } return out; }
const numeral = (t) => (/^S*0$/.test(t) ? t.length - 1 : null);
/** A closed equation a=b of numerals (or its negation): true, false, or null when it is not one. */
export function closedTruth(s) {
  if (s === null) return null; const neg = s.startsWith('~'); const body = neg ? s.slice(1) : s; const parts = body.split('=');
  if (parts.length !== 2) return null; const a = numeral(parts[0]); const b = numeral(parts[1]); if (a === null || b === null) return null;
  return neg ? a !== b : a === b;
}

export function perfect(k) { let found = 0; for (let n = 2; ; n += 1) { let s = 1; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) s += d + (d * d === n ? 0 : n / d); if (s === n) { found += 1; if (found === k) return n; } } }
