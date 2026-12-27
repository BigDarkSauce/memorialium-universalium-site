/**
 * Station gf07 (GEB foundations, "Diagonals, paradoxes and levels"): the small computations its films show beyond
 * js/core/gebf/diagonal-pattern.js and the reused GEB cores (paradox-cinema.js, quine.js). Pure: no DOM, no clock.
 *
 *   table(fns, n) -> the n-by-n table T[i][j] = fns[i](j) (a list of functions read at columns 0..n-1)
 *   matchRow(rows, row) -> the index of the row equal to `row` (on its length), or -1
 *   shortEscape(rows, flip) -> for a table with more rows than columns: the flipped diagonal (as long as the columns) and
 *     the row it equals, if any (the escape fails when rows outnumber columns)
 *   labellings(says) -> how many truth values v in {true, false} agree with what the sentence then says: says(v) === v
 *   SENTENCES: the five-words, six-words, truth-teller and liar sentences with their labelling maps
 *   phraseBound(symbols, maxLen) -> BigInt: how many strings of length 0..maxLen over `symbols` symbols (Berry's count)
 *   ringByParity(n, dark) -> the links of a ring of n lanterns with `dark` "the next is dark" links spread round it
 *   parityHolds(maxN, lightings) -> { patterns, agree }: every link pattern with n = 1..maxN, lightings(links) === 0
 *     exactly when an odd number of links say "dark" (counted by hand, independently of the lightings function)
 */

export const table = (fns, n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => fns[i](j)));

export const matchRow = (rows, row) => rows.findIndex((r) => row.every((v, j) => r[j] === v));

export function shortEscape(rows, flip) {
  const cols = rows[0].length; const diagonal = Array.from({ length: Math.min(cols, rows.length) }, (_, i) => rows[i][i]);
  const row = diagonal.map(flip);
  return { diagonal, row, equals: matchRow(rows, row) };
}

export const labellings = (says) => [true, false].filter((v) => says(v) === v).length;

const words = (s) => s.trim().split(/\s+/).length;
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const countClaim = (s) => { const m = /(\w+) words$/.exec(s); return words(s) === NUM.indexOf(m[1]); };
/** Self-referring sentences: what each says, given its own truth value v. */
export const SENTENCES = Object.freeze([
  Object.freeze({ id: 'five', text: 'this sentence has five words', says: () => countClaim('this sentence has five words') }),
  Object.freeze({ id: 'six', text: 'this sentence has six words', says: () => countClaim('this sentence has six words') }),
  Object.freeze({ id: 'teller', text: 'this sentence is true', says: (v) => v }),
  Object.freeze({ id: 'liar', text: 'this sentence is false', says: (v) => !v }),
]);

export function phraseBound(symbols, maxLen) {
  let s = 0n; let p = 1n; const k = BigInt(symbols);
  for (let L = 0; L <= maxLen; L += 1) { s += p; p *= k; }
  return s;
}

export function ringByParity(n, dark) {
  if (!(Number.isInteger(n) && n >= 1 && Number.isInteger(dark) && dark >= 0 && dark <= n)) throw new RangeError(`a ring of ${n} with ${dark} dark links`);
  const links = new Array(n).fill(true);
  for (let k = 0; k < dark; k += 1) links[Math.floor((k * n) / dark)] = false;
  return links;
}

export function parityHolds(maxN, lightings) {
  let patterns = 0; let agree = 0;
  for (let n = 1; n <= maxN; n += 1) for (let m = 0; m < 2 ** n; m += 1) {
    const links = Array.from({ length: n }, (_, i) => ((m >> i) & 1) === 0); // bit set: "the next is dark"
    let dark = 0; for (const l of links) if (!l) dark += 1;
    // by hand: walk the ring from lantern 0 lit and from lantern 0 dark; a start survives when it comes back unchanged
    let fits = 0;
    for (const start of [true, false]) { let v = start; for (let i = n - 1; i >= 0; i -= 1) v = links[i] ? v : !v; if (v === start) fits += 1; }
    patterns += 1; const n0 = lightings(links);
    if (n0 === fits && (n0 === 0) === (dark % 2 === 1)) agree += 1;
  }
  return { patterns, agree };
}
