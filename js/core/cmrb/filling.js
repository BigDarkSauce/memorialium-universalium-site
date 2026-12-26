/**
 * Conscious Mind, Resonant Brain (book `cmrb`): surface filling-in, computed.
 *
 * Implements Chapter 3, section G (Figure 3.7, the filling-in law the book refers to on PDF 161 but does not print) and
 * section V (lightness anchoring, HLAW and BHLAW); and Chapter 4, sections B (the Craik-O'Brien-Cornsweet effect), E (ratios
 * across patches, Fig. 4.4), F (the Grossberg-Todorovic four-stage simulations, Figs 4.7-4.11) and T (the Koffka-Benussi and
 * Kanizsa-Minguzzi rings, Fig. 4.40). Equations follow docs/rebuild/cmrb-study/phase3/ch03.md and ch04.md.
 *
 * The law is external [ext: Cohen and Grossberg 1984; Grossberg and Todorovic 1988]:
 *   dS_i/dt = -D S_i + Σ_{j neighbour of i} P_ij (S_j - S_i) + X_i,   P_ij = delta/(1 + epsilon (z_i + z_j)),
 * on a line (or a ring) of cells, so each cell has at most two neighbours and the steady state is a tridiagonal (or cyclic
 * tridiagonal) linear system, solved exactly.
 *
 * [ours] marks our own parameters: the 20-cell worked case (delta 1, D 0.01, sources 1, 1 and -0.5, leaky epsilon 100); the
 * COCE toy (f = 5, a = 10, D = 1); the mill's 120-cell stimuli, its kernels (widths 1 and 4, D = 0.25, reusing shunting.js),
 * its boundary threshold 0.05 on the neighbour difference-over-sum and its filling-in delta 1, D 0.01; the rings' luminances,
 * sizes and D; the BHLAW box width 4.
 *
 * Pure: no DOM, no clock, no randomness. Named worked cases are cached; everything else is a single linear pass.
 */

import { kernelNetwork } from './shunting.js';
import { rk4 } from './signal.js';

const sum = (xs) => { let s = 0; for (let i = 0; i < xs.length; i++) s += xs[i]; return s; };
const meanOf = (xs) => sum(xs) / xs.length;

// --- The law ------------------------------------------------------------------------------------------------------------

/**
 * Link permeabilities on a line: P[i] joins cells i and i+1, P[i] = delta/(1 + epsilon (z_i + z_{i+1})); links listed in
 * `walls` are perfect barriers (P = 0). With `ring`, one more link joins the last cell to the first.
 * @param {ArrayLike<number>} z boundary signal at each cell
 * @param {{ delta: number, epsilon: number, walls?: number[], ring?: boolean }} p
 * @returns {Float64Array} length n - 1 (n on a ring)
 */
export function permeability(z, { delta, epsilon, walls = [], ring = false }) {
  const n = z.length;
  const m = ring ? n : n - 1;
  const P = new Float64Array(m);
  for (let i = 0; i < m; i++) P[i] = delta / (1 + epsilon * (z[i] + z[(i + 1) % n]));
  for (const w of walls) P[w] = 0;
  return P;
}

/** Permeability to the left and right of cell i (0 at the ends of an open line). */
function sides(P, n, i) {
  const ring = P.length === n;
  const l = i > 0 ? P[i - 1] : ring ? P[n - 1] : 0;
  const r = i < n - 1 ? P[i] : ring ? P[n - 1] : 0;
  return [l, r];
}

/**
 * The filling-in law's rate dS/dt at S.
 * @param {ArrayLike<number>} S activity @param {ArrayLike<number>} P link permeabilities (from permeability)
 * @param {ArrayLike<number>} X feature contour inputs @param {number} D passive decay
 * @returns {Float64Array}
 */
export function rate(S, P, X, D) {
  const n = S.length;
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const [l, r] = sides(P, n, i);
    const left = i > 0 ? S[i - 1] : S[n - 1];
    const right = i < n - 1 ? S[i + 1] : S[0];
    out[i] = -D * S[i] + l * (left - S[i]) + r * (right - S[i]) + X[i];
  }
  return out;
}

/** Thomas algorithm for a[i] S[i-1] + b[i] S[i] + c[i] S[i+1] = d[i]. */
function thomas(a, b, c, d) {
  const n = d.length;
  const cp = new Float64Array(n); const dp = new Float64Array(n); const S = new Float64Array(n);
  cp[0] = c[0] / b[0]; dp[0] = d[0] / b[0];
  for (let i = 1; i < n; i++) {
    const m = b[i] - a[i] * cp[i - 1];
    cp[i] = c[i] / m; dp[i] = (d[i] - a[i] * dp[i - 1]) / m;
  }
  S[n - 1] = dp[n - 1];
  for (let i = n - 2; i >= 0; i--) S[i] = dp[i] - cp[i] * S[i + 1];
  return S;
}

/**
 * The steady state: set dS_i/dt = 0, so (D + P_left + P_right) S_i - P_left S_{i-1} - P_right S_{i+1} = X_i, and solve the
 * (cyclic) tridiagonal system exactly (a ring by Sherman-Morrison on the corner links).
 * @param {ArrayLike<number>} X @param {ArrayLike<number>} P @param {number} D (> 0)
 * @returns {Float64Array}
 */
export function steady(X, P, D) {
  const n = X.length;
  const ring = P.length === n && n > 2;
  const a = new Float64Array(n); const b = new Float64Array(n); const c = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const [l, r] = sides(P, n, i);
    a[i] = -l; c[i] = -r; b[i] = D + l + r;
  }
  const d = Float64Array.from(X);
  if (!ring) { a[0] = 0; c[n - 1] = 0; return thomas(a, b, c, d); }
  // cyclic: corner coefficients alpha = c[n-1] (row n-1, col 0) and beta = a[0] (row 0, col n-1)
  const alpha = c[n - 1]; const beta = a[0];
  const gamma = -b[0];
  const bb = Float64Array.from(b);
  bb[0] = b[0] - gamma; bb[n - 1] = b[n - 1] - (alpha * beta) / gamma;
  a[0] = 0; c[n - 1] = 0;
  const x = thomas(a, bb, c, d);
  const u = new Float64Array(n); u[0] = gamma; u[n - 1] = alpha;
  const zz = thomas(a, bb, c, u);
  const fact = (x[0] + (beta * x[n - 1]) / gamma) / (1 + zz[0] + (beta * zz[n - 1]) / gamma);
  for (let i = 0; i < n; i++) x[i] -= fact * zz[i];
  return x;
}

/**
 * Filling-in in time by fixed-step RK4 (Paradiso and Nakayama's spreading caught on the fly, ch04.F.4).
 * @param {ArrayLike<number>} S0 start @param {ArrayLike<number>} P @param {ArrayLike<number>} X @param {number} D
 * @param {{ dt: number, steps: number, onStep?: (S: Float64Array, step: number) => void }} o
 * @returns {Float64Array} the state after `steps` steps
 */
export function diffuse(S0, P, X, D, { dt, steps, onStep }) {
  const deriv = (S, out) => out.set(rate(S, P, X, D));
  return rk4(deriv, S0, dt, steps, onStep);
}

/**
 * Mean of a perfectly walled compartment at equilibrium (ch03.G.2): summing the N steady-state equations, every internal flow
 * appears twice with opposite signs (P_ij = P_ji) and cancels, border flows are zero, so 0 = -D Σ S + Σ X:
 *   mean(S) = Σ X/(D N).
 * @param {ArrayLike<number>} X the compartment's sources @param {number} D
 * @returns {number}
 */
export function compartmentMean(X, D) { return sum(X) / (D * X.length); }

// --- The worked line (ch03.G.2) -----------------------------------------------------------------------------------------

const lineCache = new Map();

/**
 * The 20-cell worked case: delta = 1, D = 0.01; cells 0-9 a compartment with bright sources X = 1 at cells 0 and 9; a dark
 * source X = -0.5 at cell 10, just outside; the border is the link between cells 9 and 10.
 *   'walled': P = 0 across the border (inside 19.22..21.17, mean 20.000 = 2/(0.01 x 10); outside -5.000);
 *   'open':   no boundary, epsilon = 0 (inside slopes 12.26 -> 7.95, mean 9.544; outside 5.456; global mean 7.5);
 *   'leaky':  epsilon = 100, z = 1 on the two border cells 9 and 10 (inside mean 17.25).
 * @param {'walled' | 'open' | 'leaky'} kind
 * @returns {{ S: Float64Array, X: number[], P: Float64Array,
 *   inside: { min: number, max: number, mean: number }, outside: { min: number, max: number, mean: number },
 *   globalMean: number, predicted: { inside: number, outside: number } }}
 */
export function line20(kind) {
  let r = lineCache.get(kind);
  if (r) return r;
  const n = 20; const D = 0.01;
  const X = new Array(n).fill(0); X[0] = 1; X[9] = 1; X[10] = -0.5;
  const z = new Array(n).fill(0);
  let P;
  if (kind === 'walled') P = permeability(z, { delta: 1, epsilon: 0, walls: [9] });
  else if (kind === 'open') P = permeability(z, { delta: 1, epsilon: 0 });
  else if (kind === 'leaky') { z[9] = 1; z[10] = 1; P = permeability(z, { delta: 1, epsilon: 100 }); }
  else throw new Error(`line20: unknown kind ${kind}`);
  const S = steady(X, P, D);
  const part = (xs) => ({ min: Math.min(...xs), max: Math.max(...xs), mean: meanOf(xs) });
  r = Object.freeze({
    S, X, P,
    inside: part(Array.from(S.subarray(0, 10))),
    outside: part(Array.from(S.subarray(10))),
    globalMean: meanOf(S),
    predicted: { inside: compartmentMean(X.slice(0, 10), D), outside: compartmentMean(X.slice(10), D) },
  });
  lineCache.set(kind, r);
  return r;
}

// --- The Craik-O'Brien-Cornsweet effect (ch04.B) ------------------------------------------------------------------------

/**
 * The COCE arithmetic (ch04.B.2 toy): two framed compartments of width a receive +f and -f of feature contour; walled, they
 * settle at ±f/(D a); joined into one region of width W, the total f - f = 0 averages to 0.
 * @param {{ f: number, a: number, D: number, joinedWidth: number }} p
 * @returns {{ closed: { raised: number, dipped: number }, joined: number }} f = 5, a = 10, D = 1: ±0.5 and 0.
 */
export function coceToy({ f, a, D, joinedWidth }) {
  return { closed: { raised: f / (D * a), dipped: -f / (D * a) }, joined: (f - f) / (D * joinedWidth) };
}

// --- Ratios across patches (ch04.E) -------------------------------------------------------------------------------------

/**
 * Comparing light across a patch border (ch04.E.2): reflectances A (left) and B (right), illumination I + eps and I - eps.
 *   ratio A(I + eps)/(B(I - eps)) → A/B;   difference over sum [(A - B) I + (A + B) eps]/[(A + B) I + (A - B) eps] → (A - B)/(A + B);
 *   within one patch (A = B) the difference over sum is exactly eps/I.
 * @param {{ A: number, B: number, I: number, eps: number }} p
 * @returns {{ exact: number, limit: number, within: number, ratio: number, ratioLimit: number, ratioMinusOne: number }}
 *   A = 0.8, B = 0.2, I = 100, eps = 1: 0.6064 against 0.6; within 0.0100; ratio 4.081 against 4; ratio - 1 = 3.081.
 */
export function borderRatio({ A, B, I, eps }) {
  const L = A * (I + eps); const R = B * (I - eps);
  const ratio = L / R;
  return {
    exact: (L - R) / (L + R),
    limit: (A - B) / (A + B),
    within: (2 * A * eps) / (2 * A * I),
    ratio,
    ratioLimit: A / B,
    ratioMinusOne: ratio - 1,
  };
}

/**
 * Polarity-blind contrast across each link, |L_{i+1} - L_i|/(L_{i+1} + L_i): the boundary signal the mill thresholds.
 * @param {ArrayLike<number>} lum @returns {Float64Array} length n - 1
 */
export function linkContrast(lum) {
  const out = new Float64Array(lum.length - 1);
  for (let i = 0; i < out.length; i++) {
    const s = lum[i] + lum[i + 1];
    out[i] = s > 0 ? Math.abs(lum[i + 1] - lum[i]) / s : 0;
  }
  return out;
}

/** The mill's balanced kernels [ours]: B Σ C = D Σ E, so uniform light gives zero (shunting.suppressesUniform). */
const FEATURE = Object.freeze({ C: { amp: 1, sigma: 1 }, E: { amp: 1, sigma: 4 }, p: { A: 0.01, B: 1, D: 0.25 } });

/**
 * Feature contours (ch04.E.3): the contrast-sensitive shunting competition (DOG over SOG, shunting.kernelNetwork) discounts
 * the illuminant everywhere except near edges, leaving a dip on the dark side and a bump on the bright side.
 * @param {ArrayLike<number>} lum @param {{ C?: object, E?: object, A?: number, B?: number, D?: number }} [o]
 * @returns {number[]}
 */
export function featureContours(lum, o = {}) {
  const C = o.C ?? FEATURE.C; const E = o.E ?? FEATURE.E;
  return kernelNetwork(Array.from(lum), C, E, { A: o.A ?? FEATURE.p.A, B: o.B ?? FEATURE.p.B, D: o.D ?? FEATURE.p.D });
}

// --- The four-stage mill (ch04.F) ---------------------------------------------------------------------------------------

const N_MILL = 120;
const stimCache = new Map();

/**
 * Stimuli for the mill on 120 cells [ours] (a cross-section of luminance):
 *   'uniform':  bars of reflectance 0.8 at 30-44 and 75-89 on 0.4, light 1;
 *   'gradient': the same reflectances under light rising linearly from 0.5 to 1.5 (Fig. 4.8);
 *   'contrast': bars of equal luminance 0.6 on a background darkening from 0.55 to 0.25 (Fig. 4.9);
 *   'coce':     L0 = 0.5 with a mirror cusp at cell 60, dip 0.15 e^{-(59 - i)/6} left, rise 0.15 e^{-(i - 60)/6} right;
 *   'double':   a double step, 0.45 then 0.55 (Fig. 4.11).
 * @param {'uniform' | 'gradient' | 'contrast' | 'coce' | 'double'} kind
 * @returns {number[]} (frozen, cached)
 */
export function millStimulus(kind) {
  let s = stimCache.get(kind);
  if (s) return s;
  const bar = (i) => (i >= 30 && i < 45) || (i >= 75 && i < 90);
  const refl = (i) => (bar(i) ? 0.8 : 0.4);
  const f = {
    uniform: (i) => refl(i),
    gradient: (i) => refl(i) * (0.5 + i / (N_MILL - 1)),
    contrast: (i) => (bar(i) ? 0.6 : 0.55 - (0.3 * i) / (N_MILL - 1)),
    coce: (i) => (i < 60 ? 0.5 - 0.15 * Math.exp(-(59 - i) / 6) : 0.5 + 0.15 * Math.exp(-(i - 60) / 6)),
    double: (i) => (i < 60 ? 0.45 : 0.55),
  }[kind];
  if (!f) throw new Error(`millStimulus: unknown kind ${kind}`);
  s = Object.freeze(Array.from({ length: N_MILL }, (_, i) => f(i)));
  stimCache.set(kind, s);
  return s;
}

/**
 * The four-stage mill (Grossberg and Todorovic 1988, ch04.F): Stimulus -> Feature (feature contours) -> Boundary (links whose
 * contrast exceeds the threshold, polarity-blind; the line's two ends are the frame) -> Output (filling-in of the Feature
 * between boundaries, exact steady state). Each walled compartment's mean is Σ X/(D N).
 * @param {ArrayLike<number>} stimulus
 * @param {{ threshold?: number, delta?: number, D?: number, openCentre?: boolean }} [o] openCentre removes the wall nearest the
 *   middle (the Todorovic open variant collapsed onto one line)
 * @returns {{ stimulus: number[], feature: number[], contrast: Float64Array, walls: number[], output: Float64Array,
 *   compartments: { from: number, to: number, mean: number, bar: boolean }[] }} bar: the compartment's stimulus mean exceeds
 *   the whole line's
 */
export function mill(stimulus, { threshold = 0.05, delta = 1, D = 0.01, openCentre = false } = {}) {
  const lum = Array.from(stimulus);
  const n = lum.length;
  const feature = featureContours(lum);
  const contrast = linkContrast(lum);
  let walls = [];
  for (let i = 0; i < contrast.length; i++) if (contrast[i] > threshold) walls.push(i);
  if (openCentre && walls.length) {
    const mid = (n - 2) / 2;
    const k = walls.reduce((a, w) => (Math.abs(w - mid) < Math.abs(a - mid) ? w : a));
    walls = walls.filter((w) => w !== k);
  }
  const P = permeability(new Array(n).fill(0), { delta, epsilon: 0, walls });
  const output = steady(feature, P, D);
  const lineMean = meanOf(lum);
  const edges = [-1, ...walls, n - 1];
  const compartments = [];
  for (let k = 0; k + 1 < edges.length; k++) {
    const from = edges[k] + 1; const to = edges[k + 1];
    compartments.push({ from, to, mean: meanOf(output.subarray(from, to + 1)), bar: meanOf(lum.slice(from, to + 1)) > lineMean });
  }
  return { stimulus: lum, feature, contrast, walls, output, compartments };
}

// --- Rings (ch04.T) -----------------------------------------------------------------------------------------------------

/**
 * Koffka-Benussi ring (ch04.T.1) [ours]: the ring's circumference as a ring of n cells, the first half on a background of
 * luminance `left`, the second on `right`. Each ring cell receives the feature contour of its contrast with the abutting
 * background, (ring - bg)/(ring + bg). With `split` a thin line walls the two junctions, so each half fills to its own
 * contrast/D; without it the whole ring averages to one intermediate level.
 * @param {{ n: number, ring: number, left: number, right: number, D: number, delta?: number, split: boolean }} p
 * @returns {{ S: Float64Array, leftMean: number, rightMean: number }}
 */
export function koffkaBenussi({ n, ring, left, right, D, delta = 1, split }) {
  const h = n / 2;
  const X = Array.from({ length: n }, (_, i) => { const bg = i < h ? left : right; return (ring - bg) / (ring + bg); });
  const P = permeability(new Array(n).fill(0), { delta, epsilon: 0, ring: true, walls: split ? [h - 1, n - 1] : [] });
  const S = steady(X, P, D);
  return { S, leftMean: meanOf(S.subarray(0, h)), rightMean: meanOf(S.subarray(h)) };
}

/**
 * Rise of a sector that receives total feature contour F spread over relative area `area`: F/area (ch04.T.2).
 * @param {number} F @param {number} area @returns {number} 1 and 3: F and F/3, difference 2F/3.
 */
export function sectorRise(F, area) { return F / area; }

/**
 * Kanizsa-Minguzzi ring (ch04.T.2) [ours]: the bright annulus as a ring of n cells cut by two radial lines into a small sector
 * (cells 0..small-1) and a large one. Each line is both a wall and a source: it releases F/2 into the cell on each side, so
 * both sectors receive the same total F, diluted over unequal areas.
 * @param {{ n: number, small: number, F: number, D: number, delta?: number }} p
 * @returns {{ S: Float64Array, smallMean: number, largeMean: number }}
 */
export function kanizsaMinguzzi({ n, small, F, D, delta = 1 }) {
  const X = new Array(n).fill(0);
  X[small - 1] += F / 2; X[small] += F / 2; X[n - 1] += F / 2; X[0] += F / 2;
  const P = permeability(new Array(n).fill(0), { delta, epsilon: 0, ring: true, walls: [small - 1, n - 1] });
  const S = steady(X, P, D);
  return { S, smallMean: meanOf(S.subarray(0, small)), largeMean: meanOf(S.subarray(small)) };
}

// --- Lightness anchoring (ch03.V) ---------------------------------------------------------------------------------------

/**
 * HLAW and BHLAW (ch03.V): HLAW scales by the highest luminance; BHLAW blurs with a box of fixed width, takes the maximum of
 * the blurred pattern as white and scales the unblurred luminances by it, so a patch narrower than the box exceeds white.
 * @param {ArrayLike<number>} lum @param {{ width: number }} kernel box width in cells
 * @returns {{ anchor: number, lightness: number[], hlaw: number[] }} width 4: a width-1 patch of 10 on 1 has anchor 3.25 and
 *   lightness 3.08 (it glows); a width-4 patch has anchor 10 and lightness 1.
 */
export function anchor(lum, { width }) {
  const L = Array.from(lum);
  let best = -Infinity;
  for (let i = 0; i + width <= L.length; i++) best = Math.max(best, meanOf(L.slice(i, i + width)));
  const top = Math.max(...L);
  return { anchor: best, lightness: L.map((v) => v / best), hlaw: L.map((v) => v / top) };
}
