/**
 * Conscious Mind, Resonant Brain (book `cmrb`): the shunting on-centre off-surround network, computed.
 *
 * Implements Chapter 2, sections O-S (Figures 2.17-2.36): brightness constancy and contrast (Fig. 2.17-2.18), the uncoupled
 * cell and its saturation (Fig. 2.20-2.21), the feedforward shunting network x_i = B I_i/(A + I) (Fig. 2.22-2.23), the shift
 * property and Weber law (Fig. 2.25), hyperpolarisation and the adaptation level (Fig. 2.28-2.33) and the distance-dependent
 * Difference-of-Gaussians over Sum-of-Gaussians network (Fig. 2.34-2.36); and the single-cell membrane form and time to
 * threshold that Chapter 10 (ch10.C.2, ch10.E) builds on Figure 2.28. Equations follow docs/rebuild/cmrb-study/phase3/ch02.md
 * and ch10.md (corrected against the printed pages).
 *
 * [ours] marks values that are our own toy parameters, not the book's: the additive comparison network's weights, the
 * Gaussian kernel widths 1 and 4 and D = 0.25 of the contour-detector simulation, its clamped boundary, and the kernel cut-off.
 *
 * Pure: no DOM, no clock, no randomness. Every function is closed form or a single pass over the cells.
 */

const sum = (xs) => { let s = 0; for (let i = 0; i < xs.length; i++) s += xs[i]; return s; };

/**
 * Feedforward shunting on-centre off-surround network at equilibrium (Fig. 2.23):
 *   dx_i/dt = -A x_i + (B - x_i) I_i - x_i Σ_{k≠i} I_k  ⇒  x_i = B I_i/(A + I) = θ_i · B I/(A + I).
 * @param {number[]} I inputs I_i ≥ 0
 * @param {{ A: number, B: number }} p decay A, ceiling B
 * @returns {{ x: number[], total: number, inputTotal: number, theta: number[], factor: number, rate: number }}
 *   x the activities, total Σ x_i = B I/(A + I) (< B), theta the ratios I_i/I, factor B I/(A + I), rate A + I (approach rate).
 */
export function equilibrium(I, { A, B }) {
  const total = sum(I);
  const x = I.map((v) => (B * v) / (A + total));
  return {
    x,
    total: (B * total) / (A + total),
    inputTotal: total,
    theta: I.map((v) => (total > 0 ? v / total : 0)),
    factor: (B * total) / (A + total),
    rate: A + total,
  };
}

/**
 * The uncoupled cell (Fig. 2.20): dx_i/dt = -A x_i + (B - x_i) I_i ⇒ x_i = B I_i/(A + I_i), which saturates at B as the input
 * grows whatever its ratio: the noise-saturation dilemma.
 * @param {number | number[]} Ii one input, or a pattern (mapped cell by cell)
 * @param {{ A: number, B: number }} p
 * @returns {number | number[]}
 */
export function uncoupled(Ii, { A, B }) {
  if (Array.isArray(Ii)) return Ii.map((v) => (B * v) / (A + v));
  return (B * Ii) / (A + Ii);
}

/**
 * The additive (non-shunting) network with the same anatomy, for contrast [ours]:
 *   dx_i/dt = -A x_i + B I_i - C Σ_{k≠i} I_k  ⇒  x_i = (B I_i - C Σ_{k≠i} I_k)/A.
 * Nothing bounds it: scaling the input scales every activity, so it bursts through the ceiling (C = 0) or falls through the floor.
 * @param {number[]} I
 * @param {{ A: number, B?: number, C?: number }} p excitatory weight B (default 1), surround weight C (default 1)
 * @returns {number[]}
 */
export function additive(I, { A, B = 1, C = 1 }) {
  const total = sum(I);
  return I.map((v) => (B * v - C * (total - v)) / A);
}

/**
 * Shunting network whose inhibition can push activity below rest, down to -C (Fig. 2.28):
 *   dx_i/dt = -A x_i + (B - x_i) I_i - (x_i + C) Σ_{k≠i} I_k  ⇒  x_i = [(B + C) I/(A + I)] [θ_i - C/(B + C)].
 * @param {number[]} I
 * @param {{ A: number, B: number, C: number }} p
 * @returns {{ x: number[], factor: number, level: number, theta: number[] }} factor the Weber factor (B + C) I/(A + I),
 *   level the adaptation level C/(B + C).
 */
export function hyperpolarizing(I, { A, B, C }) {
  const total = sum(I);
  const factor = ((B + C) * total) / (A + total);
  const level = C / (B + C);
  const theta = I.map((v) => (total > 0 ? v / total : 0));
  return { x: theta.map((t) => factor * (t - level)), factor, level, theta };
}

/**
 * Informational noise suppression (Fig. 2.30, 2.33): a uniform pattern on n cells is silenced iff C/(B + C) = 1/n, i.e. B/C = n - 1.
 * @param {number} n cells
 * @param {{ B: number, C: number }} p
 * @returns {boolean}
 */
export function silencesUniform(n, { B, C }) {
  return Math.abs(C / (B + C) - 1 / n) < 1e-12;
}

/**
 * Equilibrium against the log of the centre input with a fixed surround J (Fig. 2.25): x(K, J) = B e^K/(A + e^K + J).
 * @param {number} K ln I_i
 * @param {number} J total surround Σ_{k≠i} I_k
 * @param {{ A: number, B: number }} p
 * @returns {number}
 */
export function shiftCurve(K, J, { A, B }) {
  const e = Math.exp(K);
  return (B * e) / (A + e + J);
}

/**
 * The shift property (Fig. 2.25). x(K + S, J2) = x(K, J1) for every K with S = ln((A + J2)/(A + J1)) (a rightward slide for the
 * larger surround). The book writes x(K + S, J1) = x(K, J2), which gives S = ln((A + J1)/(A + J2)): the same slide, opposite sign.
 * @param {{ A: number, J1: number, J2: number }} p
 * @returns {{ shift: number, bookShift: number, factor: number }} factor (A + J2)/(A + J1), the input multiple needed.
 */
export function weberShift({ A, J1, J2 }) {
  const factor = (A + J2) / (A + J1);
  return { shift: Math.log(factor), bookShift: -Math.log(factor), factor };
}

// --- Distance-dependent kernels (Fig. 2.34-2.36) ------------------------------------------------------------------------

/** Kernel cut-off in standard deviations [ours]: beyond 8σ a Gaussian is below e^-32 and changes nothing at four decimals. */
const CUTOFF_SIGMAS = 8;
const kernelCache = new Map();

/**
 * A kernel as weights by distance |k - i| (index 0 is the cell itself).
 * @param {{ amp: number, sigma: number } | number[]} spec Gaussian amp·e^{-d²/(2σ²)} (so μ = 1/(2σ²)), or explicit weights
 * @returns {Float64Array}
 */
function kernelWeights(spec) {
  if (Array.isArray(spec) || spec instanceof Float64Array) return Float64Array.from(spec);
  const key = `${spec.amp}|${spec.sigma}`;
  let w = kernelCache.get(key);
  if (!w) {
    const r = Math.ceil(CUTOFF_SIGMAS * spec.sigma);
    w = new Float64Array(r + 1);
    for (let d = 0; d <= r; d++) w[d] = spec.amp * Math.exp(-(d * d) / (2 * spec.sigma * spec.sigma));
    kernelCache.set(key, w);
  }
  return w;
}

/** Σ over the whole kernel (both sides) of weights by distance. */
function kernelSum(w) { let s = w[0]; for (let d = 1; d < w.length; d++) s += 2 * w[d]; return s; }

/**
 * Distance-dependent shunting network at equilibrium (Fig. 2.35):
 *   dx_i/dt = -A x_i + (B - x_i) Σ_k I_k C_ki - (x_i + D) Σ_k I_k E_ki
 *   ⇒ x_i = Σ_k I_k F_ki / (A + Σ_k I_k G_ki),  F = B C - D E (a DOG),  G = C + E (a SOG).
 * @param {number[]} I inputs along a line of cells
 * @param {{ amp: number, sigma: number } | number[]} C on-centre kernel (narrow)
 * @param {{ amp: number, sigma: number } | number[]} E off-surround kernel (broad)
 * @param {{ A: number, B: number, D: number, boundary?: 'clamp' | 'open' }} p boundary 'clamp' [ours, default] continues the
 *   end inputs beyond the line so its two ends are not false edges; 'open' counts only the cells that exist.
 * @returns {number[]}
 */
export function kernelNetwork(I, C, E, { A, B, D, boundary = 'clamp' }) {
  const wc = kernelWeights(C);
  const we = kernelWeights(E);
  const n = I.length;
  const r = Math.max(wc.length, we.length) - 1;
  const x = new Array(n);
  for (let i = 0; i < n; i++) {
    let num = 0; let den = 0;
    for (let d = -r; d <= r; d++) {
      let k = i + d;
      if (k < 0 || k >= n) {
        if (boundary === 'open') continue;
        k = k < 0 ? 0 : n - 1;
      }
      const ad = d < 0 ? -d : d;
      const c = ad < wc.length ? wc[ad] : 0;
      const e = ad < we.length ? we[ad] : 0;
      num += I[k] * (B * c - D * e);
      den += I[k] * (c + e);
    }
    x[i] = num / (A + den);
  }
  return x;
}

/**
 * The condition for informational noise suppression with kernels (Fig. 2.36): B Σ_k C_ki ≤ D Σ_k E_ki, to a relative 1e-7.
 * The tolerance matters for the plan's toy: sampled on whole cells, Σ e^{-d²/2} = 2.5066282880 while 0.25 Σ e^{-d²/32} =
 * 2.5066282746 (the continuous integrals are equal, the cell sums differ by 1.3e-8), so D = 0.25 is an equality to eight digits,
 * which is what the simulation's "plateaus zero to four decimals" needs.
 * @param {{ amp: number, sigma: number } | number[]} C
 * @param {{ amp: number, sigma: number } | number[]} E
 * @param {{ B: number, D: number }} p
 * @returns {boolean}
 */
export function suppressesUniform(C, E, { B, D }) {
  const lhs = B * kernelSum(kernelWeights(C));
  const rhs = D * kernelSum(kernelWeights(E));
  return lhs <= rhs + 1e-7 * Math.max(Math.abs(lhs), Math.abs(rhs));
}

/**
 * A step input: lo on cells 0..at-1, hi on at..n-1.
 * @param {number} n @param {number} at @param {number} lo @param {number} hi
 * @returns {number[]}
 */
export function stepInput(n, at, lo, hi) {
  return Array.from({ length: n }, (_, i) => (i < at ? lo : hi));
}

/**
 * A luminance ramp: lo up to cell `start`, rising linearly over `len` cells, hi from cell start + len on.
 * @param {number} n @param {number} start @param {number} len @param {number} lo @param {number} hi
 * @returns {number[]}
 */
export function rampInput(n, start, len, lo, hi) {
  return Array.from({ length: n }, (_, i) => {
    if (i <= start) return lo;
    if (i >= start + len) return hi;
    return lo + ((hi - lo) * (i - start)) / len;
  });
}

/**
 * Most negative and most positive activity and where they sit (first occurrence).
 * @param {number[]} x
 * @returns {{ min: number, argmin: number, max: number, argmax: number }}
 */
export function extremes(x) {
  let argmin = 0; let argmax = 0;
  for (let i = 1; i < x.length; i++) {
    if (x[i] < x[argmin] - 1e-15) argmin = i;
    if (x[i] > x[argmax] + 1e-15) argmax = i;
  }
  return { min: x[argmin], argmin, max: x[argmax], argmax };
}

// --- One cell (Chapter 10 on Fig. 2.28; Chapter 10.C.2 on Fig. 2.23) ---------------------------------------------------

/**
 * One cell with excitatory input E and inhibitory input J, reconstructed from Fig. 2.28 (ch10.E):
 *   dx/dt = -A x + (B - x) E - (x + C) J  ⇒  x = (B E - C J)/(A + E + J).
 * @param {{ A: number, B: number, C: number, E: number, J: number }} p
 * @returns {number}
 */
export function singleCell({ A, B, C, E, J }) {
  return (B * E - C * J) / (A + E + J);
}

/**
 * Approach to equilibrium from rest with constant inputs (ch10.C.2): dx_i/dt = -(A + S) x_i + B I_i, so
 * x_i(t) = x* (1 - e^{-(A + S) t}), x* = B I_i/(A + S), S the total input (own input included).
 * @param {number} t time since onset
 * @param {{ A: number, B: number, Ii: number, S: number }} p
 * @returns {number}
 */
export function timeCourse(t, { A, B, Ii, S }) {
  return ((B * Ii) / (A + S)) * (1 - Math.exp(-(A + S) * t));
}

/**
 * Time for x_i(t) to reach an output threshold G: t = -ln(1 - G/x*)/(A + S), Infinity when x* ≤ G (never reached).
 * @param {number} G
 * @param {{ A: number, B: number, Ii: number, S: number }} p
 * @returns {number}
 */
export function timeToThreshold(G, { A, B, Ii, S }) {
  const xs = (B * Ii) / (A + S);
  if (xs <= G) return Infinity;
  return -Math.log(1 - G / xs) / (A + S);
}

/**
 * The disk's share of reflected light (ch02.O.3, Fig. 2.17-2.18): θ_d = R_d a_d L_d/(R_d a_d L_d + R_a a_a L_a).
 * Lighting the whole display scales both terms (constancy); lighting the disk alone, or darkening the annulus, raises θ_d.
 * @param {{ Rd: number, Ra: number, ad?: number, aa?: number, Ld?: number, La?: number }} p reflectances R, areas a (default
 *   equal), illuminants L (default 1)
 * @returns {number}
 */
export function reflectanceShare({ Rd, Ra, ad = 1, aa = 1, Ld = 1, La = 1 }) {
  const disk = Rd * ad * Ld;
  return disk / (disk + Ra * aa * La);
}
