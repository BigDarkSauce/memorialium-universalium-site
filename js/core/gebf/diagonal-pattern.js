/**
 * The diagonal pattern: one move that yields a contradiction, a limit theorem or a fixed point (GEB foundations, station
 * gf07; Board 5's "fixed.js" is this module). Pure: no DOM, no clock; seeded where a sample is drawn.
 *
 * A table is a list of rows indexed by the same set as its columns; a row is an array or a function of the column.
 *
 *   diagonalEscape(rows, flip) -> { diagonal, row, firstDifference (column from 1 per row, 0 if none), escapes }
 *   escapes(rows, flip)   flipHasFixedPoint(flip, values)   seededRows(library, k, seed)
 *   russellCheck(maxJars) -> { tables, fits } over every membership table on 1..maxJars jars (cached)
 *   lawvereCheck(nA, nY, t) -> { maps, missed }: every g: A -> (A -> Y), and how many miss h(a) = t(g(a)(a)) (cached)
 *   fixedPointFrom(g, t, a0?) -> { a0, h, value } with t(value) = value when g is onto at h, else null
 *   ringLightings(links) -> consistent lightings of a ring where link i says "the next is lit" (true) or "dark" (false)
 *   wordCount(sentence)   wordClaim(sentence) -> { words, claimed, true } for "... has <number> words"
 */
import * as paradox from '../geb/paradox-cinema.js';

const at = (row, i) => (typeof row === 'function' ? row(i) : row[i]);

/** The diagonal, its flip, and where the flipped row first differs from each row. */
export function diagonalEscape(rows, flip) {
  const n = rows.length;
  const diagonal = rows.map((r, i) => at(r, i));
  const row = diagonal.map(flip);
  const firstDifference = rows.map((r) => { for (let j = 0; j < n; j += 1) if (at(r, j) !== row[j]) return j + 1; return 0; });
  return { diagonal, row, firstDifference, escapes: firstDifference.every((c) => c > 0) };
}

export const escapes = (rows, flip) => diagonalEscape(rows, flip).escapes;
export const flipHasFixedPoint = (flip, values) => values.some((v) => flip(v) === v);

/** k functions drawn from the library by a fixed linear congruential generator. */
export function seededRows(library, k, seed = 1) {
  let s = seed >>> 0 || 1;
  return Array.from({ length: k }, () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return library[Math.floor((s / 2 ** 32) * library.length)]; });
}

const RUSSELL = new Map();
/** Every membership table on 1..maxJars jars, and how many have a jar whose row is R's (none can). */
export function russellCheck(maxJars) {
  if (!(Number.isInteger(maxJars) && maxJars >= 1 && maxJars <= 4)) throw new RangeError(`russellCheck is exhaustive for 1..4 jars: ${maxJars}`);
  if (!RUSSELL.has(maxJars)) {
    let tables = 0; let fits = 0;
    for (let k = 1; k <= maxJars; k += 1) for (const t of paradox.tables(k)) { tables += 1; if (paradox.russellFits(t) >= 0) fits += 1; }
    RUSSELL.set(maxJars, Object.freeze({ tables, fits }));
  }
  return RUSSELL.get(maxJars);
}

const LAWVERE = new WeakMap();
/** Every g: A -> (A -> Y) with |A| = nA, |Y| = nY; h(a) = t(g(a)(a)); counted: maps and those whose rows miss h. */
export function lawvereCheck(nA, nY, t) {
  const key = `${nA},${nY}`;
  const memo = LAWVERE.get(t) ?? new Map();
  if (memo.has(key)) return memo.get(key);
  const rowsCount = nY ** nA; const maps = rowsCount ** nA;
  if (maps > 2 ** 22) throw new RangeError(`lawvereCheck is exhaustive only for small A and Y: ${maps} maps`);
  const digit = (row, a) => Math.floor(row / nY ** a) % nY;
  let missed = 0;
  for (let m = 0; m < maps; m += 1) {
    const g = []; let x = m;
    for (let a = 0; a < nA; a += 1) { g.push(x % rowsCount); x = Math.floor(x / rowsCount); }
    let h = 0;
    for (let a = 0; a < nA; a += 1) h += t(digit(g[a], a)) * nY ** a;
    if (!g.includes(h)) missed += 1;
  }
  const out = Object.freeze({ maps, missed });
  memo.set(key, out); LAWVERE.set(t, memo);
  return out;
}

/** With h(a) = t(g[a][a]): the a0 whose row is h, and h(a0), which t fixes; null when no row is h. */
export function fixedPointFrom(g, t, a0) {
  const h = g.map((row, a) => t(row[a]));
  const same = (row) => row.every((v, i) => v === h[i]);
  const i = a0 ?? g.findIndex(same);
  if (i < 0 || !same(g[i])) return null;
  return { a0: i, h, value: h[i] };
}

/** Consistent lightings of the ring (geb/paradox-cinema.js chainFits): 0 exactly when an odd number of links say "dark". */
export const ringLightings = (links) => paradox.chainFits(links);

export const wordCount = (sentence) => String(sentence).trim().split(/\s+/).filter(Boolean).length;

const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** For "... has <number> words": the words it has, the number it claims, and whether the claim is true. */
export function wordClaim(sentence) {
  const m = /(\w+)\s+words?\s*$/i.exec(String(sentence));
  const claimed = m ? NUMBERS.indexOf(m[1].toLowerCase()) : -1;
  if (claimed < 0) throw new RangeError('the sentence does not end with "<number> words"');
  const words = wordCount(sentence);
  return { words, claimed, true: words === claimed };
}
