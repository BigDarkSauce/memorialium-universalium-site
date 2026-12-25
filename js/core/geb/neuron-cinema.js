/**
 * The neuron and the grain at which brains match, computed (pure): the core of episode 10's deep dive "The neuron, and
 * the grain at which brains match" (ep10-d8.js). Every model is a toy and is called one on screen.
 *
 *   GAUGE: eight inputs, five that excite and three that inhibit; fires(bits) when excitation minus inhibition reaches
 *     the threshold · BRANCHES: three axon branches, arrival times · maxRate(refractory ms) over one simulated second
 *   tiny network with and without a modulating second cell type: outputs(inputs, glia)
 *   veinTree(seed, plan) -> branch tips by depth · overlay(a, b) -> share of tips that match at each depth
 *   eyes(pattern, merge: 'early' | 'late') -> the inner state; which eye saw a bar survives only late merging
 */
// ---- the tipping bucket -----------------------------------------------------------------------------------------
export const GAUGE = Object.freeze({ EXC: Object.freeze([0, 1, 2, 3, 4]), INH: Object.freeze([5, 6, 7]), THRESHOLD: 2 });
export const sumOf = (bits) => GAUGE.EXC.filter((k) => (bits >> k) & 1).length - GAUGE.INH.filter((k) => (bits >> k) & 1).length;
export const fires = (bits) => sumOf(bits) >= GAUGE.THRESHOLD;
/** Three branches of one axon: length (mm) and conduction speed (m/s, i.e. mm/ms): one pulse arrives three times. */
export const BRANCHES = Object.freeze([Object.freeze({ len: 12, speed: 10 }), Object.freeze({ len: 30, speed: 12 }), Object.freeze({ len: 45, speed: 8 })]);
export const arrivals = () => BRANCHES.map((b) => Math.round((b.len / b.speed) * 100) / 100);
/** Driven without pause for one second, a cell that rests `refractory` ms after each firing fires this often. */
export function maxRate(refractory = 1, step = 0.05) { let n = 0; let ready = 0; for (let t = 0; t < 1000 - 1e-9; t += step) if (t >= ready - 1e-9) { n += 1; ready = t + refractory; } return n; }

// ---- a second cell type -------------------------------------------------------------------------------------------
/** Two threshold cells feed an output; a glial cell (when present) lowers cell 2's threshold when inputs 0 and 3 are both on. */
export function outputs(inp, glia = false) {
  const b = (k) => (inp >> k) & 1;
  const c1 = b(0) + b(1) >= 2; const t2 = glia && b(0) && b(3) ? 1 : 2; const c2 = b(2) + b(3) >= t2;
  return Number(c1) + Number(c2) >= 1 ? (c1 && c2 ? 2 : 1) : 0;
}
export const COUNTS = Object.freeze({ neurons: 'about ten billion (the book, 1979)', today: 'about 86 billion neurons, and glia roughly as many (Wikipedia)' });

// ---- vein trees -----------------------------------------------------------------------------------------------------
const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
export const DEPTH = 5;
/** A binary branching tree; branches above depth `fixedTo` follow the species plan exactly, deeper ones turn by chance. */
export function veinTree(seed, fixedTo) {
  const r = rng(seed); const tips = []; const segs = [];
  const grow = (p, a, len, d) => {
    const jitter = d >= fixedTo ? (r() - 0.5) * 0.9 : 0;
    const q = [p[0] + len * Math.cos(a + jitter), p[1] + len * Math.sin(a + jitter)];
    segs.push({ a: p, b: q, d }); (tips[d] ??= []).push(q);
    if (d < DEPTH - 1) { grow(q, a + jitter + 0.5, len * 0.7, d + 1); grow(q, a + jitter - 0.5, len * 0.7, d + 1); }
  };
  grow([0, 0], Math.PI / 2, 1.0, 0);
  return { tips, segs };
}
/** At each depth, the share of tips of two trees that lie within `tol` of each other, tip for tip. */
export function overlay(A, B, tol = 0.05) { return A.tips.map((ts, d) => ts.filter((p, i) => Math.hypot(p[0] - B.tips[d][i][0], p[1] - B.tips[d][i][1]) < tol).length / ts.length); }
export const WORM = Infinity; export const LEAF = 2;

// ---- two eyes ---------------------------------------------------------------------------------------------------------
/** pattern: 4 bits, left eye (bits 0,1: bar on its left or right half), right eye (bits 2,3). */
export function eyes(pattern, merge) {
  const L = [pattern & 1, (pattern >> 1) & 1]; const R = [(pattern >> 2) & 1, (pattern >> 3) & 1];
  if (merge === 'early') return [L[0] | R[0], L[1] | R[1]].join('');
  return [...L, ...R].join('');
}
/** Pairs of different patterns that show the same bars to different eyes: are they told apart by the inner state? */
export function eyeConfusions(merge) {
  let same = 0; let pairs = 0;
  for (let p = 0; p < 16; p += 1) for (let q = p + 1; q < 16; q += 1) {
    const both = (x) => [(x & 1) | ((x >> 2) & 1), ((x >> 1) & 1) | ((x >> 3) & 1)].join('');
    if (both(p) !== both(q)) continue; pairs += 1; if (eyes(p, merge) === eyes(q, merge)) same += 1;
  }
  return { pairs, same };
}
