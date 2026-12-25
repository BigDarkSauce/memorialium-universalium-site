// Segmentation metrics. A segmentation is a 0/1 array over gaps: mask[g] = 1 when a boundary lies
// between item g and item g+1. Lower is better for Pk and WindowDiff.

function check(ref, hyp) {
  if (ref.length !== hyp.length) throw new RangeError(`metrics: reference has ${ref.length} gaps, hypothesis ${hyp.length}`);
}

function count(mask) {
  let n = 0;
  for (const v of mask) if (v) n++;
  return n;
}

/**
 * Window size: half the mean reference segment length, in gaps, at least 1.
 * @param {ArrayLike<number>} ref
 * @returns {number}
 */
export function windowSize(ref) {
  return Math.max(1, Math.round((ref.length + 1) / (2 * (count(ref) + 1))));
}

function slide(ref, hyp, k, differs) {
  check(ref, hyp);
  let errors = 0, windows = 0;
  let r = 0, h = 0;
  for (let i = 0; i < ref.length; i++) {
    r += ref[i] ? 1 : 0;
    h += hyp[i] ? 1 : 0;
    if (i >= k) { r -= ref[i - k] ? 1 : 0; h -= hyp[i - k] ? 1 : 0; }
    if (i >= k - 1) { windows++; if (differs(r, h)) errors++; }
  }
  return windows ? errors / windows : 0;
}

/**
 * Pk (Beeferman, Berger and Lafferty 1999): share of windows in which reference and hypothesis
 * disagree on whether the window contains a boundary.
 * @param {ArrayLike<number>} ref
 * @param {ArrayLike<number>} hyp
 * @param {number} [k] window size in gaps
 * @returns {number} 0..1
 */
export function pk(ref, hyp, k = windowSize(ref)) {
  return slide(ref, hyp, k, (r, h) => (r > 0) !== (h > 0));
}

/**
 * WindowDiff (Pevzner and Hearst 2002): share of windows in which the number of boundaries differs.
 * @param {ArrayLike<number>} ref
 * @param {ArrayLike<number>} hyp
 * @param {number} [k]
 * @returns {number} 0..1
 */
export function windowDiff(ref, hyp, k = windowSize(ref)) {
  return slide(ref, hyp, k, (r, h) => r !== h);
}

/**
 * Gap mask from segment start indices: a start at item s (s > 0) puts a boundary at gap s - 1.
 * @param {number[]} starts start indices of segments (0 may be included)
 * @param {number} items number of items; the mask has items - 1 gaps
 * @returns {number[]}
 */
export function maskFromStarts(starts, items) {
  const mask = new Array(Math.max(0, items - 1)).fill(0);
  for (const s of starts) {
    if (!Number.isInteger(s) || s < 0 || s >= items) throw new RangeError(`metrics: start ${s} is outside 0..${items - 1}`);
    if (s > 0) mask[s - 1] = 1;
  }
  return mask;
}

/**
 * Baseline: `boundaries` boundaries spaced evenly over the gaps.
 * @param {number} gaps
 * @param {number} boundaries
 * @returns {number[]}
 */
export function evenMask(gaps, boundaries) {
  const mask = new Array(gaps).fill(0);
  for (let b = 1; b <= boundaries; b++) {
    const at = Math.round((b * (gaps + 1)) / (boundaries + 1)) - 1;
    if (at >= 0 && at < gaps) mask[at] = 1;
  }
  return mask;
}

/**
 * Boundary precision and recall with a tolerance in gaps; each reference boundary matches once.
 * @param {ArrayLike<number>} ref
 * @param {ArrayLike<number>} hyp
 * @param {number} [tolerance]
 * @returns {{ precision: number, recall: number, matched: number }}
 */
export function boundaryPR(ref, hyp, tolerance = 1) {
  check(ref, hyp);
  const used = new Set();
  let matched = 0;
  for (let i = 0; i < hyp.length; i++) {
    if (!hyp[i]) continue;
    for (let d = 0; d <= tolerance; d++) {
      const hit = [i - d, i + d].find((j) => j >= 0 && j < ref.length && ref[j] && !used.has(j));
      if (hit !== undefined) { used.add(hit); matched++; break; }
    }
  }
  const nh = count(hyp), nr = count(ref);
  return { precision: nh ? matched / nh : 1, recall: nr ? matched / nr : 1, matched };
}
