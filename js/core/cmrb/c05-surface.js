/**
 * Conscious Mind, Resonant Brain (book `cmrb`), station c05 (Chapter 3): the small computations its films draw with, beyond
 * js/core/cmrb/filling.js and boundary.js (which this file reuses and never edits).
 *
 *   polarity(s)                 split signed contrast into the two polarity cells and pool them (boundary.simple, complex)
 *   rimContrast(o)              the signed contrast around a gray disk on a checkerboard: 8 arcs alternating in sign
 *   runsOnRing(mask)            how many separate pieces a boundary on a ring has (1 = closed when every cell is on)
 *   fragments(edge, occluders)  the visible pieces of an edge after stabilized occluders fade
 *   rope(o)                     boundary completion as the bipole AND rule (boundary.bipoleAnd) on polarity-blind, tuned poles
 *   fill2d(o)                   the filling-in law of filling.js on a square grid, steady state solved exactly (conjugate gradient)
 *   featureContours2d(lum, n)   a polarity-sensitive centre-minus-surround contrast at every cell
 *   kanizsa(o) · ehrenstein(o) · neon(o)  the three illusory figures of the main film on that grid (our toy geometry)
 *   depthWebs(o)                multiple-scale webs over a shaded disk: which depth tray traps the gray at each radius
 *   groupings(points, tol)      proximity links between elements and their orientations (Beck; Grossberg and Mingolla)
 *   relLum(rgb) · lumContrast(a, b)   relative luminance (ITU-R BT.709 weights) and (Y1 - Y2)/(Y1 + Y2)
 *   localNormalize(I, o)        the shunting equilibrium x_i = B I_i/(A + Σ_window I) over a sliding window
 *   assimilation(o)             a walled patch's filled-in mean with and without a dark outline (filling.compartmentMean)
 *   shroudDwell(o)              how long an attentional shroud holds before its habituating signal falls below threshold
 *
 * [ours] marks our own toy parameters, each named where it is used (grid sizes, radii, the feature-contour gain at a line
 * end, the bipole's band, the depth toy's scales and threshold, the shroud's threshold). The book states these mechanisms in
 * words; every formula here is a toy rendering, labelled "our model" on screen.
 * Pure: no DOM, no clock, no randomness. Grid solutions are cached by their arguments.
 */
import { simple, complex, bipoleAnd } from './boundary.js';
import { compartmentMean } from './filling.js';
import { trajectory, steady as gateSteady } from './gate.js';

const sum = (xs) => { let s = 0; for (const v of xs) s += v; return s; };
const mean = (xs) => (xs.length ? sum(xs) / xs.length : 0);

// --- Polarity and pooling (ch03.C) ----------------------------------------------------------------------------------------

/**
 * The two polarity-specific cells and the pooling cell at each position: s+ = max(s, 0), s- = max(-s, 0), b = s+ + s- = |s|.
 * @param {number[]} s signed contrast (positive light-to-dark)
 * @returns {{ plus: number[], minus: number[], pooled: number[] }}
 */
export function polarity(s) {
  return { plus: s.map((v) => simple(v, 0)), minus: s.map((v) => simple(-v, 0)), pooled: s.map((v) => complex(v, 0)) };
}

/**
 * Signed contrast sampled round the rim of a gray disk centred where four checkerboard squares meet: the rim crosses `arcs`
 * arcs in turn, white squares (light outside, darker disk: positive) and black ones (negative), each of magnitude m.
 * @param {{ arcs?: number, magnitude?: number, samples?: number }} [o] defaults 8 arcs, 0.5, 96 samples
 * @returns {number[]}
 */
export function rimContrast({ arcs = 8, magnitude = 0.5, samples = 96 } = {}) {
  if (samples % arcs) throw new RangeError('rimContrast: samples must be a multiple of arcs');
  const per = samples / arcs;
  return Array.from({ length: samples }, (_, i) => (Math.floor(i / per) % 2 === 0 ? magnitude : -magnitude));
}

/** Number of separate runs of `true` round a ring (0 if none; 1 if all are on: one closed boundary). */
export function runsOnRing(mask) {
  const n = mask.length; if (mask.every(Boolean)) return 1;
  let runs = 0;
  for (let i = 0; i < n; i += 1) if (mask[i] && !mask[(i - 1 + n) % n]) runs += 1;
  return runs;
}

// --- The noisy retina (ch03.E, ch03.H) -----------------------------------------------------------------------------------

/**
 * The pieces of an edge [a, b] left visible once occluders fixed to the retina (veins, the blind spot) have faded: the edge
 * minus the union of the occluder intervals.
 * @param {[number, number]} edge @param {[number, number][]} occluders
 * @returns {[number, number][]} visible intervals, in order
 */
export function fragments([a, b], occluders) {
  const occ = occluders.map(([c, d]) => [Math.max(a, Math.min(c, d)), Math.min(b, Math.max(c, d))]).filter(([c, d]) => d > c).sort((p, q) => p[0] - q[0]);
  const out = []; let x = a;
  for (const [c, d] of occ) { if (c > x) out.push([x, c]); x = Math.max(x, d); }
  if (x < b) out.push([x, b]);
  return out;
}

// --- Boundary completion as a rope between two posts (ch03.F) ------------------------------------------------------------

/** Orientation tuning of a pole [ours]: 1 for a perfectly aligned inducer, falling linearly to 0 at ±band degrees. */
export const tuning = (tilt, band) => Math.max(0, 1 - Math.abs(tilt) / band);

/**
 * Inward, oriented, polarity-blind completion [ours: band 40 deg, the AND rule's threshold 1.5 and bound 1]: each pole receives
 * |contrast| x tuning(tilt) (the sign of contrast is pooled away), and the bipole AND rule fires only when both poles are fed.
 * @param {{ left?: number, right?: number, tiltL?: number, tiltR?: number, band?: number }} o contrasts may be negative
 * @returns {{ poles: [number, number], sum: number, holds: boolean }}
 */
export function rope({ left = 0, right = 0, tiltL = 0, tiltR = 0, band = 40 } = {}) {
  const pl = Math.abs(left) * tuning(tiltL, band); const pr = Math.abs(right) * tuning(tiltR, band);
  const r = bipoleAnd(pl, pr, { threshold: 1.5, bound: 1 });
  return { poles: [pl, pr], sum: r.sum, holds: r.fires };
}

// --- Filling-in on a grid (ch03.G) ---------------------------------------------------------------------------------------

/**
 * The filling-in law of filling.js on an n x n grid (4 neighbours): at steady state (D + Σ_j P_ij) S_i - Σ_j P_ij S_j = X_i,
 * a symmetric positive definite system, solved by conjugate gradient to a residual below 1e-10 of the input.
 * Links: h[y*n + x] joins (x, y) and (x+1, y); v[y*n + x] joins (x, y) and (x, y+1). Their values are permeabilities.
 * @param {{ n: number, X: ArrayLike<number>, h: ArrayLike<number>, v: ArrayLike<number>, D: number }} o
 * @returns {Float64Array} S
 */
export function solveGrid({ n, X, h, v, D }) {
  const N = n * n;
  const diag = new Float64Array(N).fill(D);
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
    const k = y * n + x;
    if (x < n - 1) { diag[k] += h[k]; diag[k + 1] += h[k]; }
    if (y < n - 1) { diag[k] += v[k]; diag[k + n] += v[k]; }
  }
  const A = (p, out) => {
    for (let k = 0; k < N; k += 1) out[k] = diag[k] * p[k];
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
      const k = y * n + x;
      if (x < n - 1 && h[k]) { out[k] -= h[k] * p[k + 1]; out[k + 1] -= h[k] * p[k]; }
      if (y < n - 1 && v[k]) { out[k] -= v[k] * p[k + n]; out[k + n] -= v[k] * p[k]; }
    }
  };
  const S = new Float64Array(N); const r = Float64Array.from(X); const p = Float64Array.from(r); const Ap = new Float64Array(N);
  let rr = 0; for (let k = 0; k < N; k += 1) rr += r[k] * r[k];
  const stop = Math.max(1e-30, rr * 1e-20);
  for (let it = 0; it < 6 * N && rr > stop; it += 1) {
    A(p, Ap); let pAp = 0; for (let k = 0; k < N; k += 1) pAp += p[k] * Ap[k];
    const a = rr / pAp; let rn = 0;
    for (let k = 0; k < N; k += 1) { S[k] += a * p[k]; r[k] -= a * Ap[k]; rn += r[k] * r[k]; }
    const b = rn / rr; rr = rn;
    for (let k = 0; k < N; k += 1) p[k] = r[k] + b * p[k];
  }
  return S;
}

/** The residual of the steady-state equations at S (for tests and proofs): max over cells of |rate|. */
export function gridResidual({ n, X, h, v, D }, S) {
  let worst = 0;
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
    const k = y * n + x; let r = -D * S[k] + X[k];
    if (x < n - 1) r += h[k] * (S[k + 1] - S[k]);
    if (x > 0) r += h[k - 1] * (S[k - 1] - S[k]);
    if (y < n - 1) r += v[k] * (S[k + n] - S[k]);
    if (y > 0) r += v[k - n] * (S[k - n] - S[k]);
    worst = Math.max(worst, Math.abs(r));
  }
  return worst;
}

/**
 * Feature contours on a grid [ours: 4-neighbour centre minus surround mean, edges clamped]: X_k = lum_k - mean(neighbours), so a
 * light cell beside a dark one gets a positive (bright) contour and the dark cell a negative one; uniform regions get 0.
 */
export function featureContours2d(lum, n) {
  const X = new Float64Array(n * n);
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
    const k = y * n + x; const nb = [];
    if (x > 0) nb.push(lum[k - 1]); if (x < n - 1) nb.push(lum[k + 1]); if (y > 0) nb.push(lum[k - n]); if (y < n - 1) nb.push(lum[k + n]);
    X[k] = lum[k] - mean(nb);
  }
  return X;
}

/** Links with walls where luminance differs (every contrast makes a boundary) and wherever `extra(k, k2)` says so. */
function walledLinks(n, lum, delta, extra = () => 0) {
  const h = new Float64Array(n * n); const v = new Float64Array(n * n);
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
    const k = y * n + x;
    if (x < n - 1) h[k] = lum[k] !== lum[k + 1] ? 0 : delta / (1 + extra(k, k + 1));
    if (y < n - 1) v[k] = lum[k] !== lum[k + n] ? 0 : delta / (1 + extra(k, k + n));
  }
  return { h, v };
}

const cache = new Map();
const cached = (key, f) => { if (!cache.has(key)) cache.set(key, Object.freeze(f())); return cache.get(key); };

/** Cell centre of index k on an n-grid, in cell units about the centre. */
export const cellXY = (k, n) => [(k % n) - (n - 1) / 2, Math.floor(k / n) - (n - 1) / 2];

/**
 * A Kanizsa square on a grid [ours: n = 33, half side s = 7, pac-man radius r = 4, D = 0.02, delta = 1; luminance 1 white, 0 black,
 * 0.5 gray]. Pac-men sit at the square's corners with their mouths (the quarter inside the square) cut out. Variants:
 *   'plain'     black pac-men on white; the completed illusory square is a wall on every link crossing its sides
 *   'reverse'   on gray: the top two pac-men white, the bottom two black (like polarity along horizontal sides, opposite along vertical)
 *   'lines'     plain, plus a dark line outside each side whose end touches the side's midpoint; each end adds a bright
 *               contour of gain 1 in the cell beyond it, inside the square [ours, as at the Ehrenstein line ends]
 *   'crossing'  plain, but lines cross the sides: the square's own boundary is suppressed in this plane (no illusory wall)
 * @param {{ variant?: 'plain'|'reverse'|'lines'|'crossing', n?: number, s?: number, r?: number, D?: number }} [o]
 * @returns {{ n: number, lum: Float64Array, X: Float64Array, S: Float64Array, inside: number[], outside: number[],
 *   insideMean: number, outsideMean: number, contrast: number, lumInside: number, lumOutside: number, residual: number }}
 */
export function kanizsa({ variant = 'plain', n = 33, s = 7, r = 4, D = 0.02 } = {}) {
  return cached(`k:${variant}:${n}:${s}:${r}:${D}`, () => {
    const c = (n - 1) / 2; const bg = variant === 'reverse' ? 0.5 : 1;
    const lum = new Float64Array(n * n).fill(bg); const inSq = new Uint8Array(n * n); const pac = new Uint8Array(n * n);
    const corners = [[c - s, c - s], [c + s, c - s], [c - s, c + s], [c + s, c + s]];
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
      const k = y * n + x; const inside = Math.abs(x - c) < s && Math.abs(y - c) < s; inSq[k] = inside ? 1 : 0;
      corners.forEach(([cx, cy], q) => {
        if (inside || (x - cx) ** 2 + (y - cy) ** 2 > r * r) return;
        pac[k] = 1; lum[k] = variant === 'reverse' ? (q < 2 ? 1 : 0) : 0;
      });
    }
    if (variant === 'lines' || variant === 'crossing') {
      const len = 5; const reach = variant === 'crossing' ? 3 : 0;
      for (let d = 0; d < len; d += 1) {
        for (const [x, y] of [[c, c - s - d + reach], [c, c + s + d - reach], [c - s - d + reach, c], [c + s + d - reach, c]]) lum[y * n + x] = 0;
      }
    }
    const X = featureContours2d(lum, n);
    // A line end touching a side adds a bright contour of gain 1 in the cell beyond it, inside the square (as at Ehrenstein ends).
    if (variant === 'lines') for (const [x, y] of [[c, c - s + 1], [c, c + s - 1], [c - s + 1, c], [c + s - 1, c]]) X[y * n + x] += 1;
    const wall = variant === 'crossing' ? () => 0 : (k, k2) => (inSq[k] !== inSq[k2] ? Infinity : 0);
    const { h, v } = walledLinks(n, lum, 1, wall);
    const S = solveGrid({ n, X, h, v, D });
    const inside = []; const outside = [];
    for (let k = 0; k < n * n; k += 1) { if (lum[k] !== bg) continue; (inSq[k] ? inside : outside).push(k); }
    const insideMean = mean(inside.map((k) => S[k])); const outsideMean = mean(outside.map((k) => S[k]));
    return { n, lum, X, S, inside, outside, insideMean, outsideMean, contrast: insideMean - outsideMean,
      lumInside: mean(inside.map((k) => lum[k])), lumOutside: mean(outside.map((k) => lum[k])), residual: gridResidual({ n, X, h, v, D }, S) };
  });
}

/**
 * The hold's Kanizsa square [ours: n = 33, pac-man radius 4, D = 0.02]: the learner sets the half side s (cells), turns the
 * pac-men by `turn` degrees, and may open one side. Turning acts only through the bipoles [ours: the mouths' feature contours
 * are kept where they were]: each side's wall has strength epsilon = 30 x tuning(turn, 40), so past 40 deg it is gone; an
 * opened side has no wall at all, and the square's filled-in level runs out through it.
 * @param {{ s?: number, turn?: number, open?: boolean, n?: number, r?: number, D?: number }} [o]
 * `seen` = inside mean minus the mean of the paper ring within 3 cells outside: the square against what surrounds it.
 * `step` is the local jump: the mean jump in S across its sides (cells just inside minus just outside, on the
 * paper between the pac-men); `steps` gives it per side (top, bottom, left, right). A wall holds a step; with no wall S runs on.
 * @returns {{ support: number, insideMean: number, outsideMean: number, contrast: number, step: number, steps: number[],
 *   lumInside: number, lumOutside: number }}
 */
export function inducers({ s = 7, turn = 0, open = false, n = 33, r = 4, D = 0.02 } = {}) {
  return cached(`i:${s}:${turn}:${open}:${n}:${r}:${D}`, () => {
    const c = (n - 1) / 2; const lum = new Float64Array(n * n).fill(1); const inSq = new Uint8Array(n * n);
    const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
      const k = y * n + x; inSq[k] = Math.abs(x - c) < s && Math.abs(y - c) < s ? 1 : 0;
      for (const [sx, sy] of corners) {
        const ox = x - (c + sx * s); const oy = y - (c + sy * s);
        if (ox * ox + oy * oy > r * r) continue;
        const inMouth = -sx * ox > 0 && -sy * oy > 0;
        if (!inMouth) lum[k] = 0;
      }
    }
    const support = tuning(turn, 40);
    const X = featureContours2d(lum, n);
    const side = (k, k2) => { const top = Math.floor(k / n) < c - s + 0.5 || Math.floor(k2 / n) < c - s + 0.5; return open && top && Math.abs((k % n) - c) < s - r; };
    const { h, v } = walledLinks(n, lum, 1, (k, k2) => (inSq[k] !== inSq[k2] && !side(k, k2) ? 30 * support : 0));
    const S = solveGrid({ n, X, h, v, D });
    const inside = []; const outside = [];
    for (let k = 0; k < n * n; k += 1) { if (lum[k] !== 1) continue; (inSq[k] ? inside : outside).push(k); }
    const insideMean = mean(inside.map((k) => S[k])); const outsideMean = mean(outside.map((k) => S[k]));
    // the jump across each side, over paper cells clear of the pac-men: (inside cell, outside cell) pairs
    const lo = Math.ceil(c - s + r + 1); const hi = Math.floor(c + s - r - 1); const a0 = Math.ceil(c - s + 0.5); const b0 = Math.floor(c + s - 0.5);
    const jump = (pairs) => mean(pairs.filter(([p, q]) => lum[p] === 1 && lum[q] === 1).map(([p, q]) => S[p] - S[q]));
    const span = []; for (let q = lo; q <= hi; q += 1) span.push(q);
    const steps = [jump(span.map((q) => [a0 * n + q, (a0 - 1) * n + q])), jump(span.map((q) => [b0 * n + q, (b0 + 1) * n + q])),
      jump(span.map((q) => [q * n + a0, q * n + a0 - 1])), jump(span.map((q) => [q * n + b0, q * n + b0 + 1]))];
    // the ring of paper just outside the square (within 3 cells of its sides): what the square is seen against
    const near = outside.filter((k) => { const x = Math.abs((k % n) - c); const y = Math.abs(Math.floor(k / n) - c); return Math.max(x, y) < s + 3; });
    const nearMean = mean(near.map((k) => S[k]));
    return { support, insideMean, outsideMean, nearMean, contrast: insideMean - outsideMean, seen: insideMean - nearMean, step: mean(steps), steps, lumInside: mean(inside.map((k) => lum[k])), lumOutside: mean(outside.map((k) => lum[k])) };
  });
}

/** The 12 line angles of the Ehrenstein figure in the order a hand draws them, spreading round [ours]. */
export const EHRENSTEIN_ORDER = Object.freeze([0, 6, 3, 9, 1, 7, 4, 10, 2, 8, 5, 11].map((k) => k * 30));

/** Largest angular gap (deg) between consecutive directions on a circle (360 for fewer than two). */
export function largestGap(angles) {
  if (angles.length < 2) return 360;
  const a = [...angles].map((x) => ((x % 360) + 360) % 360).sort((p, q) => p - q);
  let g = 360 - a.at(-1) + a[0];
  for (let i = 1; i < a.length; i += 1) g = Math.max(g, a[i] - a[i - 1]);
  return g;
}

/**
 * The Ehrenstein figure on a grid [ours: n = 41, ring radius R = 6.5, line length 7, D = 0.02, a bright feature contour of gain 1 in
 * the cell just beyond each inner line end (the brightness the book defers to Chapter 4), bipole reach 60 deg, band 40 deg,
 * a supported wall of strength epsilon = 1000 x support]. The ring boundary forms only once no gap between line ends exceeds the
 * reach; tilting the lines about their fixed inner ends lowers each end's support by tuning(tilt), so the wall leaks.
 * @param {{ count?: number, tilt?: number, n?: number, R?: number, D?: number }} [o] count: lines drawn (in EHRENSTEIN_ORDER)
 * @returns {{ angles: number[], complete: boolean, support: number, ends: number[][], insideMean: number, outsideMean: number,
 *   contrast: number, lumInside: number, lumOutside: number, S: Float64Array, n: number, inside: number[] }}
 */
export function ehrenstein({ count = 12, tilt = 0, n = 41, R = 6.5, D = 0.02 } = {}) {
  return cached(`e:${count}:${tilt}:${n}:${R}:${D}`, () => {
    const c = (n - 1) / 2; const angles = EHRENSTEIN_ORDER.slice(0, count);
    const complete = count >= 2 && largestGap(angles) <= 60; const support = complete ? tuning(tilt, 40) : 0;
    const lum = new Float64Array(n * n).fill(1); const X = new Float64Array(n * n); const ends = [];
    for (const a of angles) {
      const t = (a * Math.PI) / 180; const e = [c + R * Math.cos(t), c + R * Math.sin(t)]; ends.push(e);
      const dir = t + (tilt * Math.PI) / 180;
      for (let u = 0.5; u <= 7; u += 0.25) { const x = Math.round(e[0] + u * Math.cos(dir)); const y = Math.round(e[1] + u * Math.sin(dir)); if (x >= 0 && y >= 0 && x < n && y < n) lum[y * n + x] = 0; }
    }
    for (const [ex, ey] of ends) { const x = Math.round(c + (ex - c) * 0.85); const y = Math.round(c + (ey - c) * 0.85); if (lum[y * n + x] === 1) X[y * n + x] += 1; }
    const inR = (k) => { const x = (k % n) - c; const y = Math.floor(k / n) - c; return x * x + y * y < R * R; };
    const { h, v } = walledLinks(n, lum, 1, (k, k2) => (inR(k) !== inR(k2) ? 1000 * support : 0));
    const S = solveGrid({ n, X, h, v, D });
    const inside = []; const outside = [];
    for (let k = 0; k < n * n; k += 1) if (lum[k] === 1) (inR(k) ? inside : outside).push(k);
    const insideMean = mean(inside.map((k) => S[k])); const outsideMean = mean(outside.map((k) => S[k]));
    return { angles, complete, support, ends, insideMean, outsideMean, contrast: insideMean - outsideMean, lumInside: mean(inside.map((k) => lum[k])), lumOutside: mean(outside.map((k) => lum[k])), S, n, inside };
  });
}

/**
 * Neon spreading on a grid [ours: n = 41, a cross of lines through the centre, blue within half length s = 6 of it and black beyond;
 * colour contrast 0.3, k = 0.5; D = 0.02]. A blue boundary survives competition where w = max(0, J_blue - k J_black) > 0
 * (boundary.typeTwoGap); near the four junctions it is broken when J_black >= J_blue / k. The end cuts at the junctions join into
 * an illusory circle of radius s + 0.5, a wall. The blue channel's sources are the blue cells (+1 each).
 * @param {{ black?: number, blue?: number, k?: number, n?: number, s?: number, D?: number }} [o] black: the black arcs' contrast
 * @returns {{ gap: boolean, threshold: number, blueWall: number, circleMean: number, channelMean: number, S: Float64Array, n: number, circle: number[] }}
 */
export function neon({ black = 1, blue = 0.3, k = 0.5, n = 41, s = 6, D = 0.02 } = {}) {
  return cached(`n:${black}:${blue}:${k}:${n}:${s}:${D}`, () => {
    const c = (n - 1) / 2; const wNear = Math.max(0, blue - k * black); const gap = wNear === 0;
    const kind = new Uint8Array(n * n); // 0 paper, 1 blue, 2 black
    for (let i = 0; i < n; i += 1) {
      for (const [x, y] of [[i, c], [c, i]]) kind[y * n + x] = Math.abs(i - c) <= s ? 1 : 2;
    }
    const X = new Float64Array(n * n); for (let q = 0; q < n * n; q += 1) if (kind[q] === 1) X[q] = 1;
    const rad = (q) => Math.hypot((q % n) - c, Math.floor(q / n) - c);
    const nearJunction = (q) => Math.abs(rad(q) - s) <= 1.5;
    const h = new Float64Array(n * n); const v = new Float64Array(n * n);
    const link = (a, b) => {
      if (kind[a] === 2 || kind[b] === 2) return 0; // black lines are walled off by their own strong boundaries
      if ((rad(a) < s + 0.5) !== (rad(b) < s + 0.5)) return 0; // the illusory circle
      if (kind[a] !== kind[b]) return (nearJunction(a) || nearJunction(b)) && gap ? 1 : 0; // the blue boundary, broken only at end gaps
      return 1;
    };
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) { const q = y * n + x; if (x < n - 1) h[q] = link(q, q + 1); if (y < n - 1) v[q] = link(q, q + n); }
    const S = solveGrid({ n, X, h, v, D });
    const circle = []; const channel = [];
    for (let q = 0; q < n * n; q += 1) { if (kind[q] === 1) channel.push(q); else if (kind[q] === 0 && rad(q) < s + 0.5) circle.push(q); }
    return { gap, threshold: blue / k, blueWall: wNear, circleMean: mean(circle.map((q) => S[q])), channelMean: mean(channel.map((q) => S[q])), S, n, circle };
  });
}

// --- 3D from 2D: multiple-scale webs (ch03.P) ----------------------------------------------------------------------------

/**
 * Depth from multiple-scale boundary webs over a shaded disk [ours: L(r) = sqrt(1 - r^2), a sphere lit from the viewer; scales
 * 0.4, 0.2, 0.1, 0.05, 0.025; threshold 0.06; 40 radii]. A web of scale σ forms at r when |L(r) - L(min(r + σ, 1))| >= θ; the
 * gray at r is captured in the depth-selective domain (FIDO) of the finest scale that responds there (where none responds, in
 * the coarsest domain); tray k of 5 sits at
 * height (5 - k)/5 (coarsest highest, nearest). The what-if with only the outer rim: one compartment, filled flat at the
 * area-weighted mean gray, 2/3.
 * @param {{ scales?: number[], theta?: number, m?: number }} [o]
 * @returns {{ r: number[], lum: number[], tray: number[], height: number[], flat: number, scales: number[] }}
 */
export function depthWebs({ scales = [0.4, 0.2, 0.1, 0.05, 0.025], theta = 0.06, m = 40 } = {}) {
  const L = (r) => Math.sqrt(Math.max(0, 1 - r * r));
  const r = Array.from({ length: m }, (_, i) => (i + 0.5) / m);
  const tray = r.map((ri) => { let k = 0; scales.forEach((sg, j) => { if (Math.abs(L(ri) - L(Math.min(ri + sg, 1))) >= theta) k = j; }); return k; });
  const height = tray.map((k) => (scales.length - k) / scales.length);
  let num = 0; let den = 0; r.forEach((ri) => { num += L(ri) * ri; den += ri; });
  return { r, lum: r.map(L), tray, height, flat: num / den, scales };
}

// --- Groupings by proximity (ch03.O) -------------------------------------------------------------------------------------

/**
 * Proximity links: every pair of elements closer than (1 + tol) times the smallest spacing is linked; the orientations of the
 * links (0 horizontal, 90 vertical, 45 and 135 diagonal; rounded to 45) are the groupings that emerge.
 * @param {[number, number][]} pts @param {number} [tol] default 0.05
 * @returns {{ links: [number, number][], orientations: number[] }}
 */
export function groupings(pts, tol = 0.05) {
  let dmin = Infinity;
  for (let i = 0; i < pts.length; i += 1) for (let j = i + 1; j < pts.length; j += 1) dmin = Math.min(dmin, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
  const links = []; const or = new Set();
  for (let i = 0; i < pts.length; i += 1) for (let j = i + 1; j < pts.length; j += 1) {
    const dx = pts[j][0] - pts[i][0]; const dy = pts[j][1] - pts[i][1];
    if (Math.hypot(dx, dy) <= dmin * (1 + tol) + 1e-12) { links.push([i, j]); or.add(((Math.round((Math.atan2(dy, dx) * 180) / Math.PI / 45) * 45) % 180 + 180) % 180); }
  }
  return { links, orientations: [...or].sort((a, b) => a - b) };
}

/** A 3 x 3 array of element centres with spacings dx, dy and every other row shifted by `shift`. */
export const array3 = (dx, dy, shift = 0) => Array.from({ length: 9 }, (_, i) => [(i % 3) * dx + (Math.floor(i / 3) % 2) * shift, Math.floor(i / 3) * dy]);

// --- Colour and light (ch03.Q, ch03.R, ch03.T) ---------------------------------------------------------------------------

/** Relative luminance of a linear sRGB colour, Y = 0.2126 R + 0.7152 G + 0.0722 B [ext: ITU-R BT.709]. */
export const relLum = ([R, G, B]) => 0.2126 * R + 0.7152 * G + 0.0722 * B;
/** Luminance contrast (Y1 - Y2)/(Y1 + Y2). */
export const lumContrast = (a, b) => { const y1 = relLum(a); const y2 = relLum(b); return (y1 - y2) / (y1 + y2); };

/**
 * The shunting equilibrium over a sliding window [ours: radius r]: x_i = B I_i / (A + Σ_{|j - i| <= r} I_j) (ch02, ch04.D), so
 * ratios inside each window are kept and no activity reaches B.
 * @param {number[]} I @param {{ A?: number, B?: number, r?: number }} [o]
 * @returns {number[]}
 */
export function localNormalize(I, { A = 1, B = 1, r = 2 } = {}) {
  return I.map((v, i) => { let s = 0; for (let j = Math.max(0, i - r); j <= Math.min(I.length - 1, i + r); j += 1) s += I[j]; return (B * v) / (A + s); });
}

/**
 * Assimilation by a dark outline [ours: a walled patch of N cells, a colour contour c at each of its two edge cells, an outline
 * adding a dark contour -d at each; D]: filled-in mean ΣX/(D N) (filling.compartmentMean), with and without the outline.
 * @param {{ N: number, c: number, d: number, D: number }} o
 * @returns {{ bare: number, outlined: number }}
 */
export function assimilation({ N, c, d, D }) {
  const X = new Array(N).fill(0); X[0] = c; X[N - 1] = c;
  const Y = X.map((v, i) => (i === 0 || i === N - 1 ? v - d : v));
  return { bare: compartmentMean(X, D), outlined: compartmentMean(Y, D) };
}

// --- Attention moving on (ch03.X) ----------------------------------------------------------------------------------------

/**
 * How long a shroud holds [ours: A = B = 1, signal S, threshold θ]: the habituative gate of js/core/cmrb/gate.js, fresh (y = B),
 * carries T = S y; the shroud collapses when T first falls below θ. Exact: y(t) = y* + (B - y*) e^{-(A + S) t}, so
 * t = ln((B - y*)/(θ/S - y*))/(A + S) when S y* < θ < S B (never, if θ <= S y*).
 * @param {{ S: number, theta: number, A?: number, B?: number }} o
 * @returns {{ dwell: number, start: number, floor: number }} dwell Infinity if the shroud never collapses
 */
export function shroudDwell({ S, theta, A = 1, B = 1 }) {
  const ys = gateSteady(S, { A, B }).y; const floor = S * ys; const start = S * B;
  if (theta <= floor) return { dwell: Infinity, start, floor };
  if (theta >= start) return { dwell: 0, start, floor };
  return { dwell: Math.log((B - ys) / (theta / S - ys)) / (A + S), start, floor };
}

/** The same dwell read off the gate's RK4 run (to check the closed form): first t with S y(t) < θ. */
export function shroudDwellRun({ S, theta, A = 1, B = 1, dt = 0.001, T = 10 }) {
  const run = trajectory([[0, S]], { A, B, dt, T, y0: B });
  for (let i = 0; i < run.y.length; i += 1) if (S * run.y[i] < theta) return i * dt;
  return Infinity;
}
