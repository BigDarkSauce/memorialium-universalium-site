/**
 * Station c07 of Conscious Mind, Resonant Brain (book `cmrb`): the small computations its film and deep dives need beyond
 * js/core/cmrb/boundary.js, filling.js and gauss.js. Every model here is OURS (labelled so on screen); the book states these
 * results in words and figures (phase3/ch04.md, clusters ch04.J, K, O, P, Q, U, V, Y) and prints no equations for them:
 *
 *   orientationField(o)   odd simple cells (two rectangular lobes, length L, width W each) at 8 orientations over a dark
 *                         vertical line or bar ending at y = 0 on light paper; s = mean(light, + lobe) - mean(light, - lobe),
 *                         simple = [±s - Gamma]+, complex = [|s| - Gamma]+ (ch04.K.2, Figure 4.22 in spirit). A thick bar
 *                         gives a U of responses, a thin line two parallel bands and nothing across its end: the end gap.
 *   endResponse(w, o)     the horizontal complex cell centred on the end of a line of width w: [min(w, L)/L - Gamma]+;
 *                         gapWidth(o) = Gamma L, the width below which the end is left open.
 *   posterior(o)          Bayes' rule worked (ch04.O.4): p(D) = p(D|H)p(H) + p(D|not H)(1 - p(H)), p(H|D) = p(D|H)p(H)/p(D).
 *   fuse(xL, xR)          allelotropia's midpoint (ch04.V.2): fused x = (xL + xR)/2, disparity d = xL - xR.
 *   xJunction(o)          transparency at an X-junction (ch04.Y): a polarity-preserving edge is weakened by like-polarity,
 *                         like-oriented competition across the junction (strength J·like), a reversing one keeps J;
 *                         attention adds `a` to one edge; the weaker edge gets an end gap when strong >= weak/k (typeTwoGap).
 *   groupLinks(els, o)    bipole links among oriented texture elements (ch04.P): two elements group when they are within
 *                         range and the line joining them lies within the band of both orientations (relatable, collinear).
 *   impenetrable(o)       a bipole between two collinear inducers fires only if g(L) + g(R) - inh·X > threshold, X the
 *                         cross-oriented activity at its own position (ch04.Q: spatial impenetrability).
 *   closure(o)            filling-in on a ring of cells (filling.js steady state): a picture region walled on both sides
 *                         (closed) keeps a contrast at its border; with one wall gone (open), colour flows round and the two
 *                         sides of the remaining wall nearly equalize, so the contrast-sensitive output is nearly zero (ch04.V.1).
 *
 * Pure: no DOM, no clock, no randomness. The orientation field is computed once per parameter set and cached.
 */
import { typeTwoGap, bipoleAnd } from './boundary.js';
import { permeability, steady } from './filling.js';

const pos = (v) => (v > 0 ? v : 0);
function finite(name, v, { min = -Infinity, max = Infinity } = {}) {
  if (!Number.isFinite(v) || v < min || v > max) throw new RangeError(`${name} must be a number in [${min}, ${max}] (got ${v})`);
}

// --- The orientation field over a line end (ch04.K) ----------------------------------------------------------------------

/** Light at (x, y): a dark vertical line or bar of the given width, from y = 0 up to `top`, on light paper. */
export const lightAt = (x, y, width, top = 8) => (Math.abs(x) <= width / 2 && y >= 0 && y <= top ? 0 : 1);

const fieldCache = new Map();

/**
 * The orientation field: odd simple and complex cells at each lattice position and K orientations (k = 0 horizontal axis,
 * k = K/2 vertical). Each cell has two rectangular lobes of length L along its axis and width W on either side of it; the
 * light in each is averaged at nu x nv midpoints (exact for axis-aligned edges on the lattice used here).
 * @param {{ width: number, xs: number[], ys: number[], L?: number, W?: number, Gamma?: number, K?: number, nu?: number, nv?: number }} o
 * @returns {{ xs: number[], ys: number[], K: number, at: (i: number, j: number, k: number) => { s: number, on: number, off: number, c: number },
 *   cells: Array<{ x: number, y: number, k: number, theta: number, s: number, c: number }> }} cells lists every cell with c > 0
 */
export function orientationField({ width, xs, ys, L = 3, W = 0.5, Gamma = 0.2, K = 8, nu = 24, nv = 4 }) {
  finite('width', width, { min: 0 }); finite('L', L, { min: 1e-9 }); finite('W', W, { min: 1e-9 });
  const key = JSON.stringify([width, xs, ys, L, W, Gamma, K, nu, nv]);
  const hit = fieldCache.get(key); if (hit) return hit;
  const S = new Float64Array(xs.length * ys.length * K);
  const idx = (i, j, k) => (j * xs.length + i) * K + k;
  for (let k = 0; k < K; k++) {
    const th = (k * Math.PI) / K; const ax = [Math.cos(th), Math.sin(th)]; const nx = [-Math.sin(th), Math.cos(th)];
    for (let j = 0; j < ys.length; j++) for (let i = 0; i < xs.length; i++) {
      let plus = 0; let minus = 0;
      for (let a = 0; a < nu; a++) {
        const u = -L / 2 + ((a + 0.5) * L) / nu;
        for (let b = 0; b < nv; b++) {
          const v = ((b + 0.5) * W) / nv;
          plus += lightAt(xs[i] + ax[0] * u + nx[0] * v, ys[j] + ax[1] * u + nx[1] * v, width);
          minus += lightAt(xs[i] + ax[0] * u - nx[0] * v, ys[j] + ax[1] * u - nx[1] * v, width);
        }
      }
      S[idx(i, j, k)] = (plus - minus) / (nu * nv);
    }
  }
  const at = (i, j, k) => { const s = S[idx(i, j, k)]; return { s, on: pos(s - Gamma), off: pos(-s - Gamma), c: pos(Math.abs(s) - Gamma) }; };
  const cells = [];
  for (let j = 0; j < ys.length; j++) for (let i = 0; i < xs.length; i++) for (let k = 0; k < K; k++) {
    const r = at(i, j, k); if (r.c > 0) cells.push(Object.freeze({ x: xs[i], y: ys[j], k, theta: (k * 180) / K, s: r.s, c: r.c }));
  }
  const out = Object.freeze({ xs, ys, K, at, cells: Object.freeze(cells) });
  fieldCache.set(key, out);
  return out;
}

/**
 * The horizontal complex cell centred exactly on a line's end: its upper lobe holds min(w, L) of dark over its length L, its
 * lower lobe none, so |s| = min(w, L)/L and c = [min(w, L)/L - Gamma]+.
 * @param {number} w line width @param {{ L?: number, Gamma?: number }} [o]
 * @returns {number}
 */
export function endResponse(w, { L = 3, Gamma = 0.2 } = {}) { finite('w', w, { min: 0 }); return pos(Math.min(w, L) / L - Gamma); }

/** The width below which a line's end is left open (an end gap): w < Gamma L. */
export const gapWidth = ({ L = 3, Gamma = 0.2 } = {}) => Gamma * L;

// --- Bayes' rule worked (ch04.O.4) ---------------------------------------------------------------------------------------

/**
 * p(H|D) from a prior and two likelihoods: p(D) = p(D|H) p(H) + p(D|not H) (1 - p(H)); p(H|D) = p(D|H) p(H) / p(D).
 * @param {{ prior: number, hit: number, false: number }} o
 * @returns {{ joint: number, pD: number, post: number }} 0.01, 0.9, 0.1: joint 0.009, p(D) 0.108, p(H|D) 0.0833.
 */
export function posterior({ prior, hit, false: fa }) {
  finite('prior', prior, { min: 0, max: 1 }); finite('hit', hit, { min: 0, max: 1 }); finite('false', fa, { min: 0, max: 1 });
  const joint = hit * prior; const pD = joint + fa * (1 - prior);
  if (!(pD > 0)) throw new RangeError('p(D) must be positive');
  return { joint, pD, post: joint / pD };
}

// --- Allelotropia (ch04.V.2) ---------------------------------------------------------------------------------------------

/** Fused position and disparity of a feature seen at xL by the left eye and xR by the right. 1.0, 0.6: 0.8 and 0.4. */
export function fuse(xL, xR) { finite('xL', xL); finite('xR', xR); return { x: (xL + xR) / 2, d: xL - xR }; }

// --- Transparency at an X-junction (ch04.Y) ------------------------------------------------------------------------------

/**
 * Boundary strengths at an X-junction and the percept they imply (our toy). An edge that preserves its polarity across the
 * junction has like-polarity, like-oriented segments on both sides that compete: strength J·like; a reversing edge keeps J.
 * Attention adds `a` to the attended edge ('v' or 'h'). Then the weaker edge gets an end gap on both sides of the junction
 * when the stronger one reaches weaker/k (typeTwoGap), and the square with the unbroken (stronger) boundary is in front.
 * @param {{ vPreserves: boolean, hPreserves: boolean, attend?: 'v' | 'h' | null, J?: number, like?: number, k?: number, a?: number }} o
 * @returns {{ v: number, h: number, gapIn: 'v' | 'h' | null, front: 'v' | 'h' | null }}
 *   unique (v keeps, h reverses): v 0.5, h 1, gap in v; bistable: 0.5 and 0.5, no gap, attention 0.25 opens one;
 *   both reverse: 1 and 1, attention cannot (1.25 < 1/0.7).
 */
export function xJunction({ vPreserves, hPreserves, attend = null, J = 1, like = 0.5, k = 0.7, a = 0.25 }) {
  let v = vPreserves ? J * like : J; let h = hPreserves ? J * like : J;
  if (attend === 'v') v += a; else if (attend === 'h') h += a;
  const vWeak = v < h; const weak = vWeak ? v : h; const strong = vWeak ? h : v;
  const gap = v !== h && typeTwoGap({ Jred: weak, Jblack: strong, k }).gap;
  const gapIn = gap ? (vWeak ? 'v' : 'h') : null;
  return { v, h, gapIn, front: gapIn ? (gapIn === 'v' ? 'h' : 'v') : null };
}

// --- Texture: bipole links among oriented elements (ch04.P) --------------------------------------------------------------

const angDiff = (a, b) => { const d = Math.abs(((a - b) % 180) + 180) % 180; return Math.min(d, 180 - d); };

/**
 * Pairs of texture elements a bipole would group: within `range`, and the joining line within `band` degrees of both
 * elements' orientations (orientations in degrees, mod 180).
 * @param {Array<{ x: number, y: number, theta: number }>} els @param {{ range: number, band: number }} o
 * @returns {Array<[number, number]>} index pairs i < j
 */
export function groupLinks(els, { range, band }) {
  const out = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const dx = els[j].x - els[i].x; const dy = els[j].y - els[i].y; const d = Math.hypot(dx, dy);
    if (d > range || d === 0) continue;
    const line = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (angDiff(line, els[i].theta) <= band && angDiff(line, els[j].theta) <= band) out.push([i, j]);
  }
  return out;
}

// --- Spatial impenetrability (ch04.Q) ------------------------------------------------------------------------------------

/**
 * A bipole between two collinear inducers, inhibited by cross-oriented activity X at its own position:
 * sum = min(L, 1) + min(R, 1) - inh X; it fires iff sum > threshold (the AND rule of bipoleAnd, then the inhibition).
 * @param {{ L: number, R: number, X?: number, inh?: number, threshold?: number }} o
 * @returns {{ sum: number, fires: boolean }} L = R = 0.8: 1.6 fires; with a fence X = 1: 0.6, it does not.
 */
export function impenetrable({ L, R, X = 0, inh = 1, threshold = 1.5 }) {
  const sum = bipoleAnd(L, R, { threshold }).sum - inh * X;
  return { sum, fires: sum > threshold };
}

// --- Closed versus open boundaries (ch04.V.1) ----------------------------------------------------------------------------

/**
 * Filling-in on a ring of n cells (filling.js), a picture region of cells 0..m-1 with a feature source 1 in each, walled at
 * the link between m-1 and m and (if closed) at the link between n-1 and 0. Returns the activities on the two sides of the
 * first wall and their difference over sum (what a contrast-sensitive output network reads there).
 * @param {{ closed: boolean, n?: number, m?: number, D?: number }} o
 * @returns {{ S: Float64Array, inside: number, outside: number, contrast: number }}
 */
export function closure({ closed, n = 24, m = 8, D = 0.0005 }) {
  const X = new Float64Array(n); for (let i = 0; i < m; i++) X[i] = 1;
  const walls = closed ? [m - 1, n - 1] : [m - 1];
  const P = permeability(new Float64Array(n), { delta: 1, epsilon: 0, walls, ring: true });
  const S = steady(X, P, D);
  const inside = S[m - 1]; const outside = S[m];
  return { S, inside, outside, contrast: (inside - outside) / (inside + outside) };
}

// --- Boundary enrichment in DaVinci stereopsis (ch04.X.2) ----------------------------------------------------------------

/**
 * The far wall's surface on a line of n cells (filling.js steady state): cells 0..a-1 are AB, seen by both eyes, with a white
 * feature source 1 each; cells a..c-1 are BC, seen by the left eye only, with no source; cells c..n-1 lie behind the nearer
 * wall CD. With `enriched`, the nearer wall's boundary at C is added to the far depth (a wall on the link c-1, c), so the
 * white fills BC and stops at C; without it, the white flows on behind CD, which would then look transparent.
 * @param {{ enriched: boolean, n?: number, a?: number, c?: number, D?: number }} o
 * @returns {{ S: Float64Array, ab: number, bc: number, cd: number }} the mean activity over each stretch
 */
export function daVinci({ enriched, n = 20, a = 6, c = 10, D = 0.01 }) {
  const X = new Float64Array(n); for (let i = 0; i < a; i++) X[i] = 1;
  const P = permeability(new Float64Array(n), { delta: 1, epsilon: 0, walls: enriched ? [c - 1] : [] });
  const S = steady(X, P, D);
  const mean = (i0, i1) => { let s = 0; for (let i = i0; i < i1; i++) s += S[i]; return s / (i1 - i0); };
  return { S, ab: mean(0, a), bc: mean(a, c), cd: mean(c, n) };
}

// --- Seen and recognised surfaces (ch04.X.1) -----------------------------------------------------------------------------

/**
 * Surfaces along lines of sight (our toy for V2 against V4): each surface covers [x0, x1) at a depth (smaller is nearer).
 * At each sample position the nearest covering surface is the one seen (V4, reachable); the others are completed but hidden
 * (V2, recognised only). If the hidden ones were seen too, a position would show two surfaces: every occluder transparent.
 * @param {Array<{ x0: number, x1: number, depth: number }>} surfaces @param {number[]} xs sample positions
 * @returns {Array<{ x: number, seen: number, hidden: number[] }>} indices into surfaces (seen -1 where nothing covers)
 */
export function visibleSurfaces(surfaces, xs) {
  return xs.map((x) => {
    const here = surfaces.map((s, i) => [s, i]).filter(([s]) => x >= s.x0 && x < s.x1).sort((a, b) => a[0].depth - b[0].depth).map(([, i]) => i);
    return { x, seen: here.length ? here[0] : -1, hidden: here.slice(1) };
  });
}
