// Fusion of evidence (noisy-OR times anti-evidence) and the dynamic program that chooses boundaries
// under a size prior measured from the document itself.
import { median, sum } from './num.js';

export const THETA = 0.5;         // a gap is worth cutting when its fused score exceeds this
export const ALPHA = 0.3;         // strength of the size prior
export const SLACK = Math.LN2;    // sizes within [T/2, 2T] are free
export const CEILING_TOKENS = 1800; // policy: the most content tokens one unit may carry (about 3,000 words)
// Policy: the least target size of a long document, about 1,400 words. Half of it is still free,
// and a boundary the document marks is given up only where two neighbours are both under about a
// quarter of it: the sections of a textbook that run a page each are then taught two or three
// together, and a chapter of ten pages is four to six lessons, not twelve.
export const FLOOR_TOKENS = 800;
const FLOOR_PIECES = 8;           // a short document may be cut finer: the floor is never above an eighth of it
export const SLIVER = 2.5;       // a span under the target costs this many times a span over it
const RANK_BONUS = 0.5;           // extra worth of a boundary of chapter standing: it is never given up for a section's
const OVER_CEILING = 1;        // extra penalty per ceiling of excess: a span over the ceiling is always worth cutting
const HORIZON = 64;               // spans longer than this many target sizes are never optimal

/**
 * Noisy-OR of positive evidence times the product of anti-evidence.
 * @param {number[]} positive products w * r * e, each 0..1
 * @param {number[]} [negative] products v * a, each 0..1
 * @returns {number} 0..1
 */
export function noisyOr(positive, negative = []) {
  let miss = 1;
  for (const x of positive) miss *= 1 - x;
  let keep = 1;
  for (const x of negative) keep *= 1 - x;
  return (1 - miss) * keep;
}

/**
 * Fuse channels into one boundary score per gap.
 * @param {import('./channels.js').Channel[]} positive
 * @param {import('./channels.js').Anti[]} negative
 * @param {number} gaps
 * @param {(channel: import('./channels.js').Channel, gap: number) => boolean} [include] restrict which evidence counts
 * @returns {number[]}
 */
export function fuse(positive, negative, gaps, include = () => true) {
  const p = new Array(gaps);
  for (let g = 0; g < gaps; g++) {
    const pos = [];
    for (const c of positive) if (c.e[g] > 0 && include(c, g)) pos.push(c.w * c.r * c.e[g]);
    p[g] = noisyOr(pos, negative.map((n) => n.v * n.a[g]));
  }
  return p;
}

/**
 * The document's own unit size: the median span, in content tokens, between gaps that already
 * score above theta. With fewer than three such spans the document gives no size signal and the
 * target is the whole document, capped by the policy ceiling. A document that puts a heading over
 * every few lines would learn a size no lesson can be built on, so the target is never below the
 * policy floor (or an eighth of a short document): headings then group under the heading
 * above them until the group is worth teaching.
 * @param {number[]} p fused score per gap
 * @param {number[]} len size of every atom
 * @param {{ theta?: number, ceiling?: number, floor?: number }} [opts]
 * @returns {number}
 */
export function targetSize(p, len, { theta = THETA, ceiling = CEILING_TOKENS, floor = FLOOR_TOKENS } = {}) {
  const spans = [];
  let acc = 0;
  for (let i = 0; i < len.length; i++) {
    acc += len[i];
    if (i === len.length - 1 || p[i] >= theta) { spans.push(acc); acc = 0; }
  }
  const whole = sum(len);
  const T = spans.length >= 3 ? Math.max(median(spans), Math.min(floor, whole / FLOOR_PIECES)) : whole;
  return Math.max(1, T > ceiling ? ceiling / 2 : T);
}

/**
 * Choose the boundary set that maximises sum(p - theta) over chosen gaps minus the size penalty of
 * every resulting span: pen(L) = alpha * max(0, |ln(L / T)| - slack)^2, plus a linear charge for the
 * part of a span above the policy ceiling. One optimum replaces "threshold, then merge slivers, then
 * split giants": a sliver costs more than any boundary can earn, and a span over the ceiling is cut
 * at its best gaps even without evidence (the logarithmic prior alone never forces that).
 * @param {number[]} p fused score per gap (length n - 1)
 * @param {number[]} len size of every atom (length n)
 * @param {number} T target size
 * A span under the target is charged `sliver` times as much as one over it: a few lines under a
 * heading are not a unit, however certain the headings around them. Which neighbour they join is
 * decided by `rank`, a small bonus for boundaries of higher standing (the opening of a chapter is
 * kept, the first section under it gives way).
 * @param {number[]} p fused score per gap (length n - 1)
 * @param {number[]} len size of every atom (length n)
 * @param {number} T target size
 * @param {{ theta?: number, alpha?: number, slack?: number, ceiling?: number, sliver?: number, rank?: number[] }} [opts] ceiling in the units of `len`; rank is 0..1 per gap
 * @returns {number[]} chosen gap indices, ascending
 */
export function selectBoundaries(p, len, T, { theta = THETA, alpha = ALPHA, slack = SLACK, ceiling = CEILING_TOKENS, sliver = SLIVER, rank = null } = {}) {
  const n = len.length;
  if (n < 2) return [];
  const pre = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + len[i];
  const pen = (L) => {
    const ratio = Math.log(Math.max(L, 1) / T);
    const d = Math.abs(ratio) - slack;
    return (d > 0 ? (ratio < 0 ? sliver : 1) * alpha * d * d : 0) + (L > ceiling ? OVER_CEILING * (L / ceiling - 1) : 0);
  };
  const best = new Float64Array(n + 1).fill(-Infinity);
  const from = new Int32Array(n + 1);
  best[0] = 0;
  for (let j = 1; j <= n; j++) {
    const gain = j < n ? p[j - 1] - theta + (rank && p[j - 1] >= theta ? RANK_BONUS * rank[j - 1] : 0) : 0;
    for (let i = j - 1; i >= 0; i--) {
      const L = pre[j] - pre[i];
      const v = best[i] - pen(L) + gain;
      if (v > best[j]) { best[j] = v; from[j] = i; }
      if (L > HORIZON * T && i < j - 1) break;
    }
  }
  const cuts = [];
  for (let j = n; j > 0; j = from[j]) if (j < n) cuts.push(j - 1);
  return cuts.reverse();
}
