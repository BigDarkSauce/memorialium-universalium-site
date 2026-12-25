/**
 * FlooP, the termination tester and GlooP (GEB chapter XIII, last sections; episode 11's deep dive ep11d7, plan s4.dv20).
 * Pure.
 *
 *   wondrousTest(n, rule, limit)   a MU-LOOP with a record of values seen: YES on reaching 1, NO on a cycle that misses 1,
 *                                  RUNNING when the limit is spent (the third branch: no answer can be read)
 *   RULES                          3n+1 (the book's), 3n-1 (a modified rule that does cycle), doubling (climbs for ever)
 *   machines2()                    every 2-state, 2-symbol Turing machine (12^4 = 20,736) run on a blank tape
 *   codons(text)                   900 + each character's place in the 56-character alphabet
 *   GREEN / RED                    a toy green language: N, S, D as before, W = a loop that never ends when the value is odd;
 *                                  in this toy, halting on every input is decidable (value a·n + b before each W must be even)
 *   twoWays(k)                     20 functions computed with bounded loops and with free MU-searches
 */
import { ALPHABET56, FIRST_BLUE } from './bluecat-cinema.js';
import { call } from './bloopi-cinema.js';

export const RULES = Object.freeze({
  '3n+1': (n) => (n % 2 ? 3 * n + 1 : n / 2),
  '3n-1': (n) => (n % 2 ? 3 * n - 1 : n / 2),
  double: (n) => 2 * n,
});
export function wondrousTest(n, rule = '3n+1', limit = 10000) {
  const f = RULES[rule]; const seen = new Set(); const path = [n]; let x = n;
  for (let k = 0; k < limit; k += 1) {
    if (x === 1) return { out: 'YES', steps: k, path };
    if (seen.has(x)) return { out: 'NO', steps: k, path, cycle: path.slice(path.indexOf(x), -1) };
    seen.add(x); x = f(x); path.push(x);
  }
  return { out: 'RUNNING', steps: limit, path: path.slice(0, 12) };
}

/** Every 2-state, 2-symbol machine: transitions for (A,0), (A,1), (B,0), (B,1), each (write, move, next) with next in A, B, H. */
export function machines2(limit = 100) {
  const opts = []; for (const w of [0, 1]) for (const m of [-1, 1]) for (const nx of ['A', 'B', 'H']) opts.push([w, m, nx]);
  const out = [];
  for (let i = 0; i < 12 ** 4; i += 1) {
    const t = [Math.floor(i / 1728) % 12, Math.floor(i / 144) % 12, Math.floor(i / 12) % 12, i % 12].map((k) => opts[k]);
    const tape = new Map(); let pos = 0; let st = 'A'; let steps = 0;
    while (st !== 'H' && steps < limit) { const s = tape.get(pos) ?? 0; const [w, m, nx] = t[(st === 'A' ? 0 : 2) + s]; tape.set(pos, w); pos += m; st = nx; steps += 1; }
    out.push({ halts: st === 'H', steps });
  }
  return out;
}

export const codons = (text) => [...text].map((c) => 901 + ALPHABET56.indexOf(c === '"' ? '´' : c));
export const FIRST_CODE = Object.freeze(codons(FIRST_BLUE.join(' ')));

// ---- the green toy ---------------------------------------------------------------------------------------------------
export const GREEN = Object.freeze(['N', 'S', 'D', 'W']);
/** Runs a green program on n: null when it would loop for ever (W met with an odd value). */
export function runGreen(p, n) { let v = 0; for (const c of p) { if (c === 'N') v += n; else if (c === 'S') v += 1; else if (c === 'D') v *= 2; else if (v % 2) return null; } return v; }
/** Halts on every input? Before each W the value is a·n + b; it is even for all n exactly when a and b are even. */
export function haltsEverywhere(p) { let a = 0; let b = 0; for (const c of p) { if (c === 'N') a += 1; else if (c === 'S') b += 1; else if (c === 'D') { a *= 2; b *= 2; } else if (a % 2 || b % 2) return false; } return true; }
function shortlex(alpha, count, keep = () => true) {
  const out = []; for (let len = 1; out.length < count; len += 1) {
    const total = alpha.length ** len;
    for (let i = 0; i < total && out.length < count; i += 1) { let s = ''; let x = i; for (let j = 0; j < len; j += 1) { s = alpha[x % alpha.length] + s; x = Math.floor(x / alpha.length); } if (keep(s)) out.push(s); }
  }
  return out;
}
export const greenCatalogue = (count) => shortlex(GREEN, count);
export const redCatalogue = (count) => shortlex(GREEN, count, haltsEverywhere);
export const greendiag = (cat, k) => { const v = runGreen(cat[k], k); return v === null ? null : v + 1; };

// ---- two languages, one set of functions -----------------------------------------------------------------------------
/** Bounded: MINUS and REMAINDER by the BlooP interpreter. Free: the least d with d + k >= n; n minus the largest multiple. */
export const FUNCS = Object.freeze([
  ...Array.from({ length: 10 }, (_, k) => ({ name: `MINUS[n, ${k + 1}]`, bounded: (n) => call('MINUS', [n, k + 1]).out,
    free: (n) => { let d = 0; while (d + k + 1 < n) d += 1; return n > k ? d : 0; } })),
  ...Array.from({ length: 10 }, (_, k) => ({ name: `REMAINDER[n, ${k + 1}]`, bounded: (n) => call('REMAINDER', [n, k + 1]).out,
    free: (n) => { let q = 0; while ((q + 1) * (k + 1) <= n) q += 1; return n - q * (k + 1); } })),
]);
