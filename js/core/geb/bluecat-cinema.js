/**
 * The blue catalogue and the diagonal (GEB chapter XIII; episode 11's deep dive ep11d3, plan s4.dv19). Pure.
 *
 *   FIRST_BLUE, blueLength(lines)       the book's first Blue Program and its length with single blanks (54, not the book's 56)
 *   ALPHABET56                          the extended alphabet of BlooP's characters, blank last
 *   MINI, runMini(p, n), miniCatalogue(maxLen), miniIndex(p), volumeSize(k), miniDiag(k)
 *       a model: one-input programs over three letters N (add the input), S (add one), D (double), value starting at 0;
 *       ordered shortest first, then alphabetically in the order N, S, D. Every program halts; each has one index.
 *   fracDigits(name, k)                 first k decimals after the point of pi, 1/3, e, sqrt 2, 1/2 (exact, BigInt)
 *   CANTOR_ROWS, diagonal(rows), bookRule(d), safeRule(d), newRow(rows, rule), inRows(rows, row)
 *   GREATS, diagonalLetters(names), shiftBack(s)   De Morgan, Abel, ... -> Dboups -> Cantor
 *   insertRounds(rows, rounds, seed)    insert the missing row anywhere, diagonalize again, round after round
 */

export const FIRST_BLUE = Object.freeze(['DEFINE PROCEDURE "A" [B]:', 'BLOCK 0: BEGIN', 'BLOCK 0: END.']);
/** Characters with one blank between words and one blank for each line break. */
export const blueLength = (lines = FIRST_BLUE) => lines.join(' ').length;

export const ALPHABET56 = Object.freeze([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '+', 'x', ...'0123456789', '⇐', '=', '<', '>',
  '(', ')', '[', ']', '{', '}', '-', '´', '?', ':', ';', ',', '.', ' ']);

// ---- the mini catalogue (a model) ----------------------------------------------------------------------------------
export const MINI = Object.freeze(['N', 'S', 'D']);
export function runMini(p, n) {
  let v = 0; let steps = 0;
  for (const c of p) { steps += 1; if (c === 'N') v += n; else if (c === 'S') v += 1; else if (c === 'D') v *= 2; else throw new RangeError(`no letter ${c}`); }
  return { out: v, steps };
}
export const volumeSize = (k) => MINI.length ** k;
const CAT = [];
function grow(maxLen) {
  let len = CAT.length ? CAT.at(-1).length : 0;
  while (len < maxLen) {
    len += 1; const total = volumeSize(len);
    for (let i = 0; i < total; i += 1) { let s = ''; let x = i; for (let j = 0; j < len; j += 1) { s = MINI[x % 3] + s; x = Math.floor(x / 3); } CAT.push(s); }
  }
}
/** All programs of length 1 to maxLen, shortest first, then alphabetically (N < S < D). */
export function miniCatalogue(maxLen) { grow(maxLen); return CAT.filter((p) => p.length <= maxLen); }
/** A program's index: the programs in all shorter volumes, plus its place in its own volume. */
export function miniIndex(p) {
  let before = 0; for (let k = 1; k < p.length; k += 1) before += volumeSize(k);
  let within = 0; for (const c of p) within = within * 3 + MINI.indexOf(c);
  return before + within;
}
export const miniProgram = (k) => { let len = 1; let at = k; while (at >= volumeSize(len)) { at -= volumeSize(len); len += 1; } grow(len); return CAT[k]; };
/** The new row: program k run on its own index, plus one. */
export const miniDiag = (k) => 1 + runMini(miniProgram(k), k).out;
/** The first index whose program computes the same function as p on inputs 0..9. */
export function firstSame(p) { const sig = (q) => Array.from({ length: 10 }, (_, n) => runMini(q, n).out).join(','); const s = sig(p); for (let k = 0; ; k += 1) if (sig(miniProgram(k)) === s) return k; }

// ---- Cantor's courtyard --------------------------------------------------------------------------------------------
function isqrt(n) { if (n < 2n) return n; let x = n; let y = (x + 1n) / 2n; while (y < x) { x = y; y = (x + n / x) / 2n; } return x; }
function arctanInv(x, scale) { let sum = 0n; let term = scale / x; let k = 0n; const x2 = x * x; while (term !== 0n) { sum += (k % 2n === 0n ? 1n : -1n) * (term / (2n * k + 1n)); term /= x2; k += 1n; } return sum; }
/** The first k decimals of a number's fractional part, exact (guard digits dropped). */
export function fracDigits(name, k) {
  const g = 12; const scale = 10n ** BigInt(k + g); let v;
  if (name === 'pi') v = 4n * (4n * arctanInv(5n, scale) - arctanInv(239n, scale));
  else if (name === 'e') { v = 0n; let t = scale; let i = 1n; while (t) { v += t; t /= i; i += 1n; } }
  else if (name === 'sqrt2') v = isqrt(2n * scale * scale);
  else if (name === 'third') v = scale / 3n;
  else if (name === 'half') v = scale / 2n;
  else throw new RangeError(name);
  const s = (v % scale).toString().padStart(k + g, '0');
  return [...s.slice(0, k)].map(Number);
}
export const CANTOR_ROWS = Object.freeze(['pi', 'third', 'e', 'sqrt2', 'half']);
export const diagonal = (rows) => rows.map((r, i) => r[i]);
/** The chapter's rule: subtract one, 0 becoming 9. */
export const bookRule = (d) => (d === 0 ? 9 : d - 1);
/** A rule that never writes 0 or 9, so the new number has one decimal expansion: 5, or 4 where the digit is 5. */
export const safeRule = (d) => (d === 5 ? 4 : 5);
export const newRow = (rows, rule = bookRule) => diagonal(rows).map(rule);
/** Is row among rows, compared on its first rows.length digits? */
export const inRows = (rows, row) => rows.some((r) => row.every((d, i) => i >= rows.length || r[i] === d));

export const GREATS = Object.freeze(['De Morgan', 'Abel', 'Boole', 'Brouwer', 'Sierpinski', 'Weierstrass']);
export const diagonalLetters = (names) => names.map((s, i) => s.replace(/\s/g, '')[i]).join('');
export const shiftBack = (s) => [...s].map((c) => String.fromCharCode(c.charCodeAt(0) - 1)).join('');

/** A small deterministic generator for sampled tables. */
export function seeded(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32; }; }
/** Random square digit tables of size k. */
export const sampleTable = (k, seed) => { const r = seeded(seed); return Array.from({ length: k }, () => Array.from({ length: k + 4 }, () => Math.floor(r() * 10))); };

/**
 * Round after round: the missing row is inserted at some place, and the diagonal of the longer table gives a new row.
 * Returns each round's place and new row; every new row is in no row of its table.
 */
export function insertRounds(rows, rounds, seed = 7, rule = bookRule) {
  const r = seeded(seed); const width = rows.length + rounds + 2;
  let table = rows.map((row) => { const out = [...row]; while (out.length < width) out.push(Math.floor(r() * 10)); return out; });
  const out = [];
  for (let k = 0; k < rounds; k += 1) {
    const d = newRow(table, rule); const row = [...d]; while (row.length < width) row.push(Math.floor(r() * 10));
    out.push({ table, d, missing: !inRows(table, d) });
    const at = Math.floor(r() * (table.length + 1));
    table = [...table.slice(0, at), row, ...table.slice(at)];
    out[k].at = at;
  }
  return out;
}
