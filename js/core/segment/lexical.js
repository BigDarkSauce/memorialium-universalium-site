// The lexical channel: cohesion between token windows on either side of every gap (TextTiling's
// depth score), computed on stems with document-derived stop words. No sentences, no dictionaries.
import { median, meanSd, clamp01 } from './num.js';

const MIN_ATOMS_FOR_DF_STOP = 20;
const DF_STOP_SHARE = 0.5;

/**
 * Remove stems that occur in more than half of the atoms (only when there are enough atoms for
 * that to mean something) and weight the rest by inverse atom frequency.
 * @param {string[][]} stems stems per atom
 * @param {{ unitIdf?: boolean }} [opts] unitIdf: ln(N/df), which is 0 for a stem present everywhere
 * @returns {{ content: string[][], idf: Map<string, number>, len: number[], stop: Set<string> }}
 */
export function prepare(stems, { unitIdf = false } = {}) {
  const n = stems.length;
  const df = new Map();
  for (const list of stems) for (const t of new Set(list)) df.set(t, (df.get(t) ?? 0) + 1);
  const stop = new Set();
  if (!unitIdf && n >= MIN_ATOMS_FOR_DF_STOP) for (const [t, d] of df) if (d / n > DF_STOP_SHARE) stop.add(t);
  const content = stop.size ? stems.map((list) => list.filter((t) => !stop.has(t))) : stems;
  const idf = new Map();
  for (const [t, d] of df) idf.set(t, unitIdf ? Math.log(n / d) : Math.log(1 + n / d));
  return { content, idf, len: content.map((c) => c.length), stop };
}

/**
 * Window size in tokens: three median atoms, held between 60 and 120 so that the absolute level
 * of the cosine stays comparable from one document to the next.
 * @param {number[]} len tokens per atom
 * @returns {number}
 */
export function windowTokens(len) {
  return Math.max(60, Math.min(120, Math.round(3 * median(len))));
}

/**
 * Cosine similarity between the K tokens before and the K tokens after every gap, under tf*idf.
 * Windows are counted in tokens, so uneven atom sizes do not matter. A gap with an empty side
 * scores 1 (no evidence means continuity).
 * @param {string[][]} content
 * @param {Map<string, number>} idf
 * @param {number} K
 * @returns {number[]} one value per gap
 */
export function gapSimilarity(content, idf, K) {
  const stream = [];
  const start = [];
  for (const c of content) { start.push(stream.length); for (const t of c) stream.push(t); }
  const sims = [];
  for (let g = 0; g + 1 < content.length; g++) {
    const mid = start[g + 1];
    const a = new Map(), b = new Map();
    for (let i = Math.max(0, mid - K); i < mid; i++) a.set(stream[i], (a.get(stream[i]) ?? 0) + 1);
    for (let i = mid; i < Math.min(stream.length, mid + K); i++) b.set(stream[i], (b.get(stream[i]) ?? 0) + 1);
    let dot = 0, na = 0, nb = 0;
    for (const [t, x] of a) {
      const w = idf.get(t) ?? 1;
      na += (x * w) ** 2;
      const y = b.get(t);
      if (y) dot += x * w * y * w;
    }
    for (const [t, y] of b) nb += (y * (idf.get(t) ?? 1)) ** 2;
    sims.push(na && nb ? dot / Math.sqrt(na * nb) : 1);
  }
  return sims;
}

/**
 * Depth of the valley at every gap: how far similarity climbs on the left plus on the right.
 * The windows are already K tokens wide, so no further smoothing is applied by default (on real
 * prose a moving average moved the valleys off the true boundaries).
 * @param {number[]} sims
 * @param {number} [smooth] half-width of a moving average (0 = none)
 * @returns {number[]}
 */
export function depthScores(sims, smooth = 0) {
  const s = smooth <= 0 ? sims : sims.map((_, i) => {
    let total = 0, n = 0;
    for (let j = i - smooth; j <= i + smooth; j++) if (j >= 0 && j < sims.length) { total += sims[j]; n++; }
    return total / n;
  });
  return s.map((v, i) => {
    let left = v, right = v;
    for (let j = i - 1; j >= 0 && s[j] >= left; j--) left = s[j];
    for (let j = i + 1; j < s.length && s[j] >= right; j++) right = s[j];
    return left - v + (right - v);
  });
}

export const LEVEL_FULL = 0.08;   // window cosine at or below which two sides share almost nothing
export const LEVEL_ZERO = 0.18;   // window cosine at or above which the sides are about the same thing
const MAX_SPAN_ATOMS = 80;        // longest segment the locator considers (keeps it linear in the document)

/**
 * Where the text would be cut if vocabulary were the only guide: the segmentation that minimises
 * description length (Utiyama and Isahara 2001), found by a dynamic program over atom gaps. Each
 * segment costs the code length of its tokens under its own smoothed unigram model plus
 * `prior` * ln(N). A global optimum places boundaries better than local valleys do, but it cuts
 * homogeneous text as readily as mixed text, so it only says where, never whether.
 * @param {string[][]} content stems per atom
 * @param {{ prior?: number, maxSpan?: number }} [opts]
 * @returns {number[]} gap indices, ascending
 */
export function likelihoodCuts(content, { prior = 2, maxSpan = MAX_SPAN_ATOMS } = {}) {
  const n = content.length;
  if (n < 2) return [];
  const vocab = new Set();
  let N = 0;
  for (const c of content) { N += c.length; for (const t of c) vocab.add(t); }
  if (!N) return [];
  const V = vocab.size, perSegment = prior * Math.log(N);
  const best = new Float64Array(n + 1).fill(Infinity);
  const from = new Int32Array(n + 1);
  best[0] = 0;
  for (let i = 0; i < n; i++) {
    if (best[i] === Infinity) continue;
    const freq = new Map();
    let len = 0, self = 0;
    for (let j = i; j < Math.min(n, i + maxSpan); j++) {
      for (const t of content[j]) {
        const f = freq.get(t) ?? 0;
        self += (f + 1) * Math.log(f + 2) - (f ? f * Math.log(f + 1) : 0);
        freq.set(t, f + 1);
        len++;
      }
      const cost = best[i] + len * Math.log(len + V) - self + perSegment;
      if (cost < best[j + 1]) { best[j + 1] = cost; from[j + 1] = i; }
    }
  }
  const cuts = [];
  for (let j = n; j > 0; j = from[j]) if (from[j] > 0) cuts.push(from[j] - 1);
  return cuts.reverse();
}

/**
 * Run the locator at several prior strengths and merge the answers. Cuts that fall on the same or
 * on neighbouring gaps are one boundary seen twice; it is placed on the gap of lowest similarity.
 * @param {string[][]} content
 * @param {number[]} sims window cosine per gap
 * @param {number[]} priors
 * @returns {Map<number, number>} gap -> number of priors that support a boundary there
 */
export function consensusCuts(content, sims, priors) {
  const support = new Map();
  priors.forEach((prior, k) => {
    for (const g of likelihoodCuts(content, { prior })) support.set(g, (support.get(g) ?? new Set()).add(k));
  });
  const gaps = [...support.keys()].sort((a, b) => a - b);
  const votes = new Map();
  for (let i = 0; i < gaps.length;) {
    let j = i;
    const voters = new Set(support.get(gaps[i]));
    let at = gaps[i];
    while (j + 1 < gaps.length && gaps[j + 1] - gaps[j] <= 1) {
      j++;
      for (const k of support.get(gaps[j])) voters.add(k);
      if (sims[gaps[j]] < sims[at]) at = gaps[j];
    }
    votes.set(at, voters.size);
    i = j + 1;
  }
  return votes;
}

/**
 * Whether a gap is a change of subject, from the absolute level of the window similarity:
 * 1 at or below LEVEL_FULL, 0 at or above LEVEL_ZERO.
 * @param {number} sim window cosine at the gap
 * @returns {number} 0..1
 */
export function levelEvidence(sim) {
  return clamp01((LEVEL_ZERO - sim) / (LEVEL_ZERO - LEVEL_FULL));
}

/**
 * Relative valley evidence (Hearst): local maxima of depth, 0 at mean - sd/2 and 1 one sd above.
 * Used between units, where the vocabulary left by unit-level idf is already chapter vocabulary.
 * @param {number[]} depth
 * @returns {number[]} 0..1 per gap
 */
export function lexicalEvidence(depth) {
  const [mean, sd] = meanSd(depth);
  if (!sd) return depth.map(() => 0);
  return depth.map((d, i) => {
    const peak = d > 0 && d >= (depth[i - 1] ?? -Infinity) && d >= (depth[i + 1] ?? -Infinity);
    return peak ? clamp01((d - (mean - sd / 2)) / sd) : 0;
  });
}
