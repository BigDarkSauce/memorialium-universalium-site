/**
 * Information, codes and description length (GEB foundations, station gf25). Pure: no DOM, no clock, no randomness
 * (seeded helpers take their seed).
 *
 * A code is { symbol: word } (words of 0 and 1) or a plain array of words. Probabilities are arrays summing to 1.
 *   bits(n) = log2 n   questions(n) = ⌈log2 n⌉   surprise(p) = −log2 p
 *   parses(code, s) -> every decoding, as arrays of symbols   isPrefix(code)   isSuffixFree(code)
 *   isUniquelyDecodable(code) (Sardinas-Patterson)   ambiguousUpTo(code, n) -> { count, first }   seededStrings(count, seed)
 *   kraft(lengths)   codeFromLengths(lengths) -> a prefix code (null when Kraft's sum exceeds 1)
 *   huffman(probs) -> { lengths, average }   average(probs, lengths)   bestAverage(probs, maxLen) (brute force)
 *   entropy(probs)   shannonLengths(probs)   seededDistributions(count, seed)   blockBitsPerSymbol(probs, k)
 *   hamming74.{ encode, syndrome, decode, codewords }   singleErrors()   doubleErrors()   minDistance(words)
 *   withParity(bits)   parityOk(word)   bscCapacity(p) = 1 − H(p)   incompressibleBound(n, c)
 */

/** @typedef {Record<string, string> | string[]} Code */

const range = (n) => Array.from({ length: n }, (_, i) => i);
const wordsOf = (code) => (Array.isArray(code) ? code : Object.values(code));
const entriesOf = (code) => (Array.isArray(code) ? code.map((w, i) => [String(i), w]) : Object.entries(code));

export const bits = (n) => Math.log2(n);
export const questions = (n) => Math.ceil(Math.log2(n));
export const surprise = (p) => -Math.log2(p);

/** Every way to cut s into code words, symbols in the code's order at each cut. @param {Code} code @param {string} s */
export function parses(code, s) {
  const out = []; const entries = entriesOf(code);
  (function go(i, acc) {
    if (i === s.length) { out.push(acc); return; }
    for (const [k, w] of entries) if (w.length && s.startsWith(w, i)) go(i + w.length, [...acc, k]);
  })(0, []);
  return out;
}

/** No word is the start of another. */
export function isPrefix(code) {
  const w = wordsOf(code);
  return w.every((a, i) => w.every((b, j) => i === j || !b.startsWith(a)));
}
/** No word is the end of another. */
export function isSuffixFree(code) {
  const w = wordsOf(code);
  return w.every((a, i) => w.every((b, j) => i === j || !b.endsWith(a)));
}

/** Sardinas-Patterson: uniquely decodable iff no dangling suffix is itself a code word. */
export function isUniquelyDecodable(code) {
  const C = [...new Set(wordsOf(code))];
  if (C.length !== wordsOf(code).length) return false;
  const dangling = (A, B) => {
    const out = new Set();
    for (const a of A) for (const b of B) if (b.length > a.length && b.startsWith(a)) out.add(b.slice(a.length));
    return out;
  };
  let S = new Set([...dangling(C, C)]); const seen = new Set();
  while (S.size) {
    for (const s of S) if (C.includes(s)) return false;
    const key = [...S].sort().join('|');
    if (seen.has(key)) return true;
    seen.add(key);
    S = new Set([...dangling(C, S), ...dangling(S, C)]);
    if (S.has('')) return false;
  }
  return true;
}

function parseCount(words, s) { // number of parses, capped at 2
  const ways = Array(s.length + 1).fill(0); ways[0] = 1;
  for (let i = 0; i < s.length; i += 1) {
    if (!ways[i]) continue;
    for (const w of words) if (w.length && s.startsWith(w, i)) ways[i + w.length] = Math.min(2, ways[i + w.length] + ways[i]);
  }
  return ways[s.length];
}
/** Strings of length 1..n with two or more parses: how many, and the first in length-then-binary order. */
export function ambiguousUpTo(code, n) {
  const words = wordsOf(code); let count = 0; let first = null;
  for (let len = 1; len <= n; len += 1) for (let m = 0; m < 2 ** len; m += 1) {
    const s = m.toString(2).padStart(len, '0');
    if (parseCount(words, s) > 1) { count += 1; first ??= s; }
  }
  return { count, first };
}

// The linear congruential sequence of the study's scratch scripts, kept with its float arithmetic.
const lcg = (seed) => { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; };
/** count binary strings of lengths 3..12. */
export function seededStrings(count, seed = 5) {
  const rnd = lcg(seed);
  return range(count).map(() => range(3 + Math.floor(rnd() * 10)).map(() => (rnd() < 0.5 ? '0' : '1')).join(''));
}

/** Σ 2^(−ℓ): the shares of a binary chute the words take. */
export const kraft = (lengths) => lengths.reduce((a, l) => a + 2 ** -l, 0);
/** The canonical prefix code with the given lengths (shortest first, counting up), in the input's order. */
export function codeFromLengths(lengths) {
  if (kraft(lengths) > 1) return null;
  const order = range(lengths.length).sort((a, b) => lengths[a] - lengths[b] || a - b);
  const out = []; let value = 0; let prev = lengths[order[0]];
  order.forEach((i, k) => {
    if (k > 0) value = (value + 1) * 2 ** (lengths[i] - prev);
    prev = lengths[i];
    out[i] = value.toString(2).padStart(lengths[i], '0');
  });
  return out;
}

export const average = (probs, lengths) => probs.reduce((a, p, i) => a + p * lengths[i], 0);
/** Huffman: tie the two lightest (stable order on ties), repeat; each tie adds a bit to every symbol beneath it. */
export function huffman(probs) {
  let nodes = probs.map((p, i) => ({ p, syms: [i] })); const lengths = probs.map(() => 0);
  while (nodes.length > 1) {
    nodes = [...nodes].sort((a, b) => a.p - b.p);
    const [a, b] = nodes;
    for (const s of [...a.syms, ...b.syms]) lengths[s] += 1;
    nodes = [...nodes.slice(2), { p: a.p + b.p, syms: [...a.syms, ...b.syms] }];
  }
  return { lengths, average: average(probs, lengths) };
}
/** The least average length over every length vector with entries 1..maxLen and Kraft sum ≤ 1 (brute force). */
export function bestAverage(probs, maxLen) {
  let best = Infinity;
  (function rec(i, cur) {
    if (i === probs.length) { if (kraft(cur) <= 1 + 1e-12) best = Math.min(best, average(probs, cur)); return; }
    for (let l = 1; l <= maxLen; l += 1) rec(i + 1, [...cur, l]);
  })(0, []);
  return best;
}

/** H = −Σ p log2 p (0 log 0 = 0). */
export const entropy = (probs) => -probs.reduce((a, p) => a + (p > 0 ? p * Math.log2(p) : 0), 0);
/** ⌈−log2 p⌉ for each p: these lengths always satisfy Kraft. */
export const shannonLengths = (probs) => probs.map((p) => Math.ceil(-Math.log2(p)));
/** count distributions of 3..6 symbols (the study's script, seed 5). */
export function seededDistributions(count, seed = 5) {
  const rnd = lcg(seed);
  return range(count).map((t) => {
    const q = range(3 + (t % 4)).map(() => rnd() + 0.01);
    const s = q.reduce((a, b) => a + b, 0);
    return q.map((x) => x / s);
  });
}
/** Huffman over blocks of k symbols of a two-symbol source: bits per symbol. */
export function blockBitsPerSymbol(probs, k) {
  const ps = range(2 ** k).map((m) => range(k).reduce((p, i) => p * ((m >> i) & 1 ? probs[1] : probs[0]), 1));
  return huffman(ps).average / k;
}

// ---------- Hamming(7,4): positions 1..7, parity at 1, 2, 4, data at 3, 5, 6, 7 ----------
const DATA_AT = [3, 5, 6, 7];
function encode(data) {
  const c = Array(8).fill(0);
  DATA_AT.forEach((pos, i) => { c[pos] = data[i]; });
  for (const p of [1, 2, 4]) { let x = 0; for (let i = 1; i <= 7; i += 1) if (i & p && i !== p) x ^= c[i]; c[p] = x; }
  return c.slice(1);
}
/** XOR of the positions holding a 1: 0 for a code word, the flipped position after one error. */
function syndrome(word) { let s = 0; for (let i = 1; i <= 7; i += 1) if (word[i - 1]) s ^= i; return s; }
function decode(word) {
  const s = syndrome(word); const fixed = [...word];
  if (s) fixed[s - 1] ^= 1;
  return { word: fixed, data: DATA_AT.map((p) => fixed[p - 1]), corrected: s };
}
const codewords = () => range(16).map((m) => encode([(m >> 3) & 1, (m >> 2) & 1, (m >> 1) & 1, m & 1]));
export const hamming74 = Object.freeze({ encode, syndrome, decode, codewords });

const same = (a, b) => a.every((x, i) => x === b[i]);
/** Every code word with every one of its 7 single errors, decoded (exhaustive). */
export function singleErrors() {
  let corrected = 0; let total = 0;
  for (const w of codewords()) for (let i = 0; i < 7; i += 1) {
    const e = [...w]; e[i] ^= 1; total += 1;
    if (same(decode(e).word, w)) corrected += 1;
  }
  return { corrected, total };
}
/** Every code word with every pair of errors: the decoder always lands on a wrong word. */
export function doubleErrors() {
  let miscorrected = 0; let total = 0;
  for (const w of codewords()) for (let i = 0; i < 7; i += 1) for (let j = i + 1; j < 7; j += 1) {
    const e = [...w]; e[i] ^= 1; e[j] ^= 1; total += 1;
    if (!same(decode(e).word, w)) miscorrected += 1;
  }
  return { miscorrected, total };
}
/** The least Hamming distance between two different words. */
export function minDistance(words) {
  let d = Infinity;
  for (let i = 0; i < words.length; i += 1) for (let j = i + 1; j < words.length; j += 1) d = Math.min(d, words[i].reduce((n, x, k) => n + (x !== words[j][k]), 0));
  return d;
}

export const withParity = (b) => [...b, b.reduce((a, x) => a ^ x, 0)];
export const parityOk = (w) => w.reduce((a, x) => a ^ x, 0) === 0;
/** The capacity of a binary symmetric channel that flips each bit with probability p: 1 − H(p, 1 − p). */
export const bscCapacity = (p) => 1 - entropy([p, 1 - p]);

/** Strings of length n against the programs at least c bits shorter (at most 2^(n−c) − 1 of them). */
export function incompressibleBound(n, c) {
  const strings = 2 ** n; const shorterPrograms = 2 ** (n - c) - 1;
  return { strings, shorterPrograms, fraction: shorterPrograms / strings };
}
