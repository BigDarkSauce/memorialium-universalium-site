/**
 * Gödel numbering, computed exactly with BigInt. A sequence of symbol codes c1..cn becomes 2^c1 · 3^c2 · ... · pn^cn;
 * factoring gives the codes back. Pure.
 */

/** Our own code table for a small typographical number theory (not any book's table). Codes start at 1. */
export const TNT_CODES = Object.freeze({
  0: 1, S: 2, '=': 3, '+': 4, '·': 5, '(': 6, ')': 7, a: 8, "'": 9, '~': 10, '∧': 11, '∨': 12, '⊃': 13, '∃': 14, '∀': 15, ':': 16,
});

/** The first n primes. */
export function primes(n) {
  const out = [];
  for (let k = 2; out.length < n; k += 1) if (out.every((p) => p * p > k || k % p !== 0)) out.push(k);
  return out;
}

export function encode(symbols, codes) {
  const ps = primes(symbols.length);
  return symbols.reduce((acc, sym, i) => {
    const c = codes[sym];
    if (!Number.isInteger(c) || c < 1) throw new RangeError(`no positive code for symbol ${sym}`);
    return acc * BigInt(ps[i]) ** BigInt(c);
  }, 1n);
}

/** The exponents of 2, 3, 5, ... in n; refused when a prime is skipped (then n codes no sequence). */
export function exponents(n) {
  if (typeof n !== 'bigint' || n < 2n) throw new RangeError('a sequence code is a whole number above 1');
  const out = [];
  for (let k = 2n; n > 1n; k += 1n) {
    if (!isPrime(k)) continue;
    let e = 0;
    while (n % k === 0n) { n /= k; e += 1; }
    if (e === 0) throw new RangeError(`gap: prime ${k} is missing, so this number codes no sequence`);
    out.push(e);
  }
  return out;
}

function isPrime(k) { for (let d = 2n; d * d <= k; d += 1n) if (k % d === 0n) return false; return true; }

export function decode(n, codes) {
  const bySymbol = new Map(Object.entries(codes).map(([sym, c]) => [c, sym]));
  return exponents(n).map((e) => {
    if (!bySymbol.has(e)) throw new RangeError(`no symbol has code ${e}`);
    return bySymbol.get(e);
  });
}

/** Base-1000 numbering: each character's code padded to three digits, concatenated. */
export const ascii = (text) => [...text].map((c) => String(c.charCodeAt(0)).padStart(3, '0')).join('');
export function fromAscii(digits) {
  const padded = digits.padStart(Math.ceil(digits.length / 3) * 3, '0');
  return padded.match(/.{3}/g).map((g) => String.fromCharCode(Number(g))).join('');
}
