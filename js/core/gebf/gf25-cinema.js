/**
 * Station gf25 (book gebf): the pure helpers its films draw with, on top of info.js. No DOM, no clock, no randomness.
 *
 *   roomsLeft(target, k)            the rooms of 64 still possible after k yes/no answers about target's 6 bits
 *   gateBits(target)                target's six answers, highest bit first
 *   wordNode(word)                  { depth, lo, hi }: the share of a binary chute a word's outlet takes (lo, hi in [0, 1])
 *   treeNodes(words)                every node of the tree the words need (the root '' and every prefix of every word)
 *   blocked(words)                  the words that lie below another word (sand caught above never reaches them)
 *   greedy(lengths)                 the converse of Kraft: { len, start, word } in order of length (start = shares before it)
 *   huffmanSteps(probs)             Huffman's merges in order, and the code its tree gives (the lighter child takes 0)
 *   optimalLengthSets(probs, max)   every length vector (entries 1..max, Kraft sum ≤ 1) reaching the least average
 *   parseSpans(code, s)             every parse as spans { sym, from, to } over s
 *   checksOf(i)                     the Hamming(7,4) checks (1, 2, 4) position i takes part in
 *   ringing(word)                   the checks whose positions hold an odd number of 1s
 *   steelyard(probs, dist)          Σ p·d: the turning effect of weights p hung at distances d
 *   pigeon(n)                       2^n strings of length n against 2^n − 1 programs shorter than n
 *   berryFirst(c)                   the least N with c + (bits of N) < N: where the Berry program is shorter than N
 *   toyV(p), toyU(p)                our two toy machines (our model, not universal ones): V reads 3-bit groups (bit, run of 1..4);
 *                                   U prints what follows a leading 0, runs V on what follows the header 1111, else prints nothing
 *   shortestPrograms(run, maxLen)   every output of programs up to maxLen bits, with the length of its shortest program
 */
import { kraft, average, huffman } from './info.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** @param {number} target 0..63 @param {number} k answers so far (0..6) */
export function roomsLeft(target, k) {
  const shift = 6 - k; return range(64).filter((r) => (r >> shift) === (target >> shift));
}
export const gateBits = (target) => target.toString(2).padStart(6, '0').split('').map(Number);

/** A word's outlet: depth = its length; [lo, hi) the paths (as binary fractions) that pass through it. */
export function wordNode(word) {
  const d = word.length; const v = d ? parseInt(word, 2) : 0; return { depth: d, lo: v / 2 ** d, hi: (v + 1) / 2 ** d };
}
/** The tree's nodes: '' and every prefix of every word, shortest first, then in binary order. */
export function treeNodes(words) {
  const s = new Set(['']); for (const w of words) for (let k = 1; k <= w.length; k += 1) s.add(w.slice(0, k));
  return [...s].sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
}
/** Words with another word as a proper prefix: the sand is caught above them. */
export const blocked = (words) => words.filter((w) => words.some((u) => u !== w && u.length < w.length && w.startsWith(u)));

/** Kraft's converse, greedily: lengths sorted, each word the first len binary digits of the shares taken before it. */
export function greedy(lengths) {
  const order = range(lengths.length).sort((a, b) => lengths[a] - lengths[b] || a - b); let start = 0; const out = [];
  for (const i of order) {
    const len = lengths[i]; if (start >= 1) return null;
    const word = Math.round(start * 2 ** len).toString(2).padStart(len, '0');
    out.push({ i, len, start, word }); start += 2 ** -len;
  }
  return out;
}

/**
 * Huffman's merges (stable order on ties, as info.huffman): each step joins the two lightest; the first (lighter) takes 0.
 * Returns { steps: [{ a, b, p }], words, lengths } with a, b the merged groups (symbol lists) and p their sum.
 */
export function huffmanSteps(probs) {
  let nodes = probs.map((p, i) => ({ p, syms: [i] })); const words = probs.map(() => ''); const steps = [];
  while (nodes.length > 1) {
    nodes = [...nodes].sort((x, y) => x.p - y.p);
    const [a, b] = nodes;
    for (const s of a.syms) words[s] = `0${words[s]}`;
    for (const s of b.syms) words[s] = `1${words[s]}`;
    steps.push({ a: { p: a.p, syms: a.syms }, b: { p: b.p, syms: b.syms }, p: a.p + b.p });
    nodes = [...nodes.slice(2), { p: a.p + b.p, syms: [...a.syms, ...b.syms] }];
  }
  const lengths = words.map((w) => w.length);
  if (lengths.join() !== huffman(probs).lengths.join()) throw new Error('huffmanSteps disagrees with info.huffman');
  return { steps, words, lengths };
}

/** Every length vector with entries 1..max and Kraft sum ≤ 1 whose average is the least (to 1e-9), as strings "2,2,2,3,3". */
export function optimalLengthSets(probs, max) {
  let best = Infinity; let sets = [];
  (function rec(i, cur) {
    if (i === probs.length) {
      if (kraft(cur) > 1 + 1e-12) return; const a = average(probs, cur);
      if (a < best - 1e-9) { best = a; sets = [cur.join()]; } else if (Math.abs(a - best) <= 1e-9) sets.push(cur.join());
      return;
    }
    for (let l = 1; l <= max; l += 1) rec(i + 1, [...cur, l]);
  })(0, []);
  return { best, sets };
}

/** Every parse of s under code ({ sym: word }) as spans over s. */
export function parseSpans(code, s) {
  const out = []; const entries = Object.entries(code);
  (function go(i, acc) {
    if (i === s.length) { out.push(acc); return; }
    for (const [k, w] of entries) if (w.length && s.startsWith(w, i)) go(i + w.length, [...acc, { sym: k, from: i, to: i + w.length }]);
  })(0, []);
  return out;
}

export const checksOf = (i) => [1, 2, 4].filter((b) => i & b);
/** The checks (1, 2, 4) over whose positions the word (positions 1..7) holds an odd number of 1s. */
export const ringing = (word) => [1, 2, 4].filter((b) => word.reduce((x, v, k) => x ^ ((k + 1) & b ? v : 0), 0));

export const steelyard = (probs, dist) => probs.reduce((a, p, i) => a + p * dist[i], 0);

export const pigeon = (n) => ({ strings: 2 ** n, programs: 2 ** n - 1 });
/** The least N with c + bitLength(N) < N. */
export function berryFirst(c) {
  for (let N = 1; N < 1e7; N += 1) if (c + N.toString(2).length < N) return N;
  return null;
}

/** V: groups of 3 bits (b, r1, r0) print b, 2·r1 + r0 + 1 times; a program whose length is not a multiple of 3 prints nothing. */
export function toyV(p) {
  if (!p.length || p.length % 3) return null; let out = '';
  for (let i = 0; i < p.length; i += 3) out += p[i].repeat(2 * Number(p[i + 1]) + Number(p[i + 2]) + 1);
  return out;
}
export const HEADER = '1111';
/** U: '0' then x prints x; the header 1111 then a V program behaves as V; anything else prints nothing. */
export function toyU(p) {
  if (p[0] === '0') return p.slice(1);
  if (p.startsWith(HEADER)) return toyV(p.slice(HEADER.length));
  return null;
}
/** Every output (non-empty) of every program of 1..maxLen bits, with the length of its shortest program. */
export function shortestPrograms(run, maxLen) {
  const best = new Map();
  for (let len = 1; len <= maxLen; len += 1) for (let m = 0; m < 2 ** len; m += 1) {
    const out = run(m.toString(2).padStart(len, '0'));
    if (out && !best.has(out)) best.set(out, len);
  }
  return best;
}
