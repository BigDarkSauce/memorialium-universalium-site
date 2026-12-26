/**
 * Seeing in depth in Conscious Mind, Resonant Brain (book `cmrb`), Chapter 11 (pp. 370-403). Equations and worked numbers
 * follow docs/rebuild/cmrb-study/phase3/ch11.md; the book states most mechanisms in words and figures, so standard forms are
 * marked [ext] and our toy settings [ours].
 *
 *   ch11.C  (Figs 11.4-11.9) disparity delta = I/Z - I/(Z + dZ) = I dZ/(Z(Z + dZ)) ~ I dZ/Z^2 [ext, small-angle geometry];
 *           smallest depth step dZ_min ~ eta Z^2/I; n identical features admit n^2 pairings, n correct.
 *   ch11.D  (Fig 11.6) obligate binocular cell: interneurons n_L, n_R inhibit each other and the cell [ours, one reading].
 *   ch11.E  (Figs 11.9-11.10) disparity filter: a match at cyclopean x and disparity d uses x_L = x + d/2, x_R = x - d/2 and
 *           competes with every match sharing x_L or x_R (line-of-sight inhibition); discrete rule and a recurrent shunting
 *           network dx/dt = -x + (1 - x)(I + 1.5 x^2) - 6 x sum_competitors x^2 [ours].
 *   ch11.G  (Fig 11.13) DaVinci stereopsis (Nakayama-Shimojo): binocular matches, monocular copies added to every depth plane
 *           along their lines of sight (V2 layer 4), the disparity filter (V2 layer 2/3), closure of rectangles per plane.
 *   ch11.I  (Fig 11.17) Venetian blind: 2 p_L = 3 p_R; fixation-plane bias; Panum's limiting case (equals do not suppress).
 *   ch11.L  (Fig 11.27) size-disparity correlation: two Gaussians of width sigma at +-D/2 make one summit iff D <= 2 sigma
 *           (fusion) and two (rivalry) otherwise (reusing gauss.js twoPeaks).
 *   ch11.M  (Fig 11.30) scale-to-depth voting: scale s (1 finest) connects to depths 1..s (1 farthest).
 *   ch11.O-P (Figs 11.36-11.39) rivalry by the habituative gate dz/dt = A(B - z) - lambda S z (reusing gate.js); the
 *           Flicker-and-Swap arithmetic and a two-eye, two-grouping toy that gives stimulus and eye rivalry [ours].
 *
 * [ours]: the three-rectangle strengths (count of matches in a depth plane), the network gains 1.5 and 6 and input 0.3 per unit
 * strength; the obligate cell w = 0.9, g = 1.2, theta = 0.3; the Nakayama-Shimojo geometry (thick [0, 4] in the left eye,
 * thick [-1, 3] and thin [3.5, 5] in the right, five planes -2..2, |d| <= 2); the gate A = 0.5/s, B = 1, lambda = 1; the
 * rivalry toy parameters (tau_m 0.2 s, tau_b 0.03 s, K 0.8, F 0.25, C 1.6, A 0.4, lambda 3); the scale-depth penetration rule.
 *
 * Pure: no DOM, no clock, no randomness. RK4 takes its step from the caller; finished runs are cached.
 */
import { twoPeaks, midpointCurvature, sumAt, peaksOf } from './gauss.js';
import { steady as gateSteady, yAt as gateYAt } from './gate.js';

const ARCMIN = Math.PI / (180 * 60);
const ARCSEC = ARCMIN / 60;
const CACHE_LIMIT = 64;

function cached(map, key, make) {
  const hit = map.get(key);
  if (hit) return hit;
  const v = make();
  if (map.size >= CACHE_LIMIT) map.delete(map.keys().next().value);
  map.set(key, v);
  return v;
}
function positive(name, v) {
  if (!Number.isFinite(v) || v <= 0) throw new RangeError(`${name} must be a positive number (got ${v})`);
}
const pos = (v) => (v > 0 ? v : 0);

// --- Disparity and the correspondence count (ch11.C) ------------------------------------------------------------------

/**
 * Binocular disparity of a point dZ behind the fixation distance Z for eyes I apart (metres; radians out).
 * @param {{ I: number, Z: number, dZ: number }} p
 * @returns {{ exact: number, approx: number, exactArcmin: number, approxArcmin: number, relError: number }}
 *   exact I dZ/(Z(Z + dZ)), approx I dZ/Z^2; approx/exact - 1 = dZ/Z
 */
export function disparity({ I, Z, dZ }) {
  positive('I (interocular distance)', I); positive('Z (fixation distance)', Z);
  if (!(Z + dZ > 0)) throw new RangeError('Z + dZ must be positive');
  const exact = (I * dZ) / (Z * (Z + dZ));
  const approx = (I * dZ) / (Z * Z);
  return { exact, approx, exactArcmin: exact / ARCMIN, approxArcmin: approx / ARCMIN, relError: approx / exact - 1 };
}

/**
 * Smallest depth step a disparity threshold eta can register: dZ_min ~ eta Z^2/I.
 * @param {{ etaArcsec: number, Z: number, I: number }} p @returns {number} metres
 */
export function depthThreshold({ etaArcsec, Z, I }) {
  positive('I', I);
  return (etaArcsec * ARCSEC * Z * Z) / I;
}

/** n identical features per eye: n^2 candidate pairings, n correct, n^2 - n false. @param {number} n */
export function candidates(n) {
  if (!Number.isInteger(n) || n < 0) throw new RangeError('n must be a non-negative integer');
  return { total: n * n, correct: n, false: n * n - n };
}

// --- Obligate binocular cell (ch11.D) ------------------------------------------------------------------------------------

/**
 * Obligate cell [ours]: interneurons n_L = [L - w n_R]+, n_R = [R - w n_L]+ (steady state), cell x = [L + R - g(n_L + n_R) - theta]+.
 * @param {number} L @param {number} R @param {{ w?: number, g?: number, theta?: number }} [p]
 * @returns {{ nL: number, nR: number, x: number, plain: number }} plain = [L + R - theta]+ without interneurons
 */
export function obligate(L, R, { w = 0.9, g = 1.2, theta = 0.3 } = {}) {
  let nL; let nR;
  if (R > w * L && L > w * R) { nL = (L - w * R) / (1 - w * w); nR = (R - w * L) / (1 - w * w); }
  else if (L >= R) { nL = L; nR = 0; } else { nL = 0; nR = R; }
  return { nL, nR, x: pos(L + R - g * (nL + nR) - theta), plain: pos(L + R - theta) };
}

/** Weakest matchable input in the unbalanced regime: R_min = (g - 1) L + theta. @param {number} L @param {{ g?: number, theta?: number }} [p] */
export function minMatchable(L, { g = 1.2, theta = 0.3 } = {}) { return (g - 1) * L + theta; }

/** Secant log-log slope of a function between a and b. @param {(x: number) => number} f @param {number} a @param {number} b */
export function logSlope(f, a, b) { return Math.log(f(b) / f(a)) / Math.log(b / a); }

// --- The (x, d) lattice and the disparity filter (ch11.E, I) --------------------------------------------------------------

/**
 * @typedef {{ i: number, j: number, xL: number, xR: number, x: number, d: number }} Match  d = xL - xR (> 0 crossed, near)
 */

/**
 * All pairings of left and right feature positions within |d| <= dmax.
 * @param {number[]} left @param {number[]} right @param {{ dmax?: number }} [opts] @returns {Match[]}
 */
export function matchLattice(left, right, { dmax = Infinity } = {}) {
  const out = [];
  left.forEach((xL, i) => right.forEach((xR, j) => {
    const d = xL - xR;
    if (Math.abs(d) <= dmax + 1e-12) out.push({ i, j, xL, xR, x: (xL + xR) / 2, d });
  }));
  return out;
}

/** Indices of the matches sharing a line of sight (same xL or same xR) with match k. @param {Match[]} ms @param {number} k */
export function competitors(ms, k) {
  const m = ms[k]; const out = [];
  ms.forEach((o, n) => { if (n !== k && (o.xL === m.xL || o.xR === m.xR)) out.push(n); });
  return out;
}

/** Strength of each match = number of matches in its depth plane (a crude stand-in for bipole support) [ours]. @param {Match[]} ms */
export function planeSupport(ms) {
  return ms.map((m) => ms.filter((o) => Math.abs(o.d - m.d) < 1e-12).length);
}

/**
 * Discrete disparity filter: a match survives if no competitor on either line of sight is stronger (equals coexist).
 * @param {Match[]} ms @param {number[]} strength @returns {boolean[]}
 */
export function survivors(ms, strength) {
  return ms.map((_, k) => competitors(ms, k).every((n) => strength[n] <= strength[k]));
}

const netCache = new Map();

/**
 * Recurrent shunting network on the lattice [ours]: dx_k/dt = -x_k + (1 - x_k)(I_k + a x_k^2) - b x_k sum_{n in comp(k)} x_n^2,
 * RK4 from x = 0 to time T.
 * @param {Match[]} ms @param {number[]} inputs I_k @param {{ a?: number, b?: number, dt: number, T: number }} p
 * @returns {readonly number[]} activities at T
 */
export function filterNetwork(ms, inputs, { a = 1.5, b = 6, dt, T }) {
  positive('dt', dt); positive('T', T);
  return cached(netCache, JSON.stringify([ms, inputs, a, b, dt, T]), () => {
    const comp = ms.map((_, k) => competitors(ms, k));
    const n = ms.length;
    const f = (x) => {
      const out = new Float64Array(n);
      for (let k = 0; k < n; k++) {
        let s = 0; for (const c of comp[k]) s += x[c] * x[c];
        out[k] = -x[k] + (1 - x[k]) * (inputs[k] + a * x[k] * x[k]) - b * x[k] * s;
      }
      return out;
    };
    const axpy = (x, h, k) => x.map((v, i) => v + h * k[i]);
    let x = new Float64Array(n);
    const steps = Math.round(T / dt);
    for (let s = 0; s < steps; s++) {
      const k1 = f(x); const k2 = f(axpy(x, dt / 2, k1)); const k3 = f(axpy(x, dt / 2, k2)); const k4 = f(axpy(x, dt, k3));
      x = x.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    }
    return Object.freeze(Array.from(x));
  });
}

/**
 * The three-rectangle display of Figure 11.9 [ours toy]: features 0, 1, 2 per eye, strength = plane support, filtered.
 * @param {{ gain?: number, dt?: number, T?: number }} [opts] input = gain x strength
 * @returns {{ matches: Match[], strength: number[], keep: boolean[], activity: readonly number[] }}
 */
export function threeRectangles({ gain = 0.3, dt = 0.01, T = 60 } = {}) {
  const matches = matchLattice([0, 1, 2], [0, 1, 2]);
  const strength = planeSupport(matches);
  return { matches, strength, keep: survivors(matches, strength), activity: filterNetwork(matches, strength.map((s) => gain * s), { dt, T }) };
}

/**
 * Venetian blind (ch11.I.1): pairs each right bar with the nearest left bar(s); fixation matches (d = 0) inhibit every other
 * candidate on their lines of sight (fixation-plane bias).
 * @param {{ left?: number[], right?: number[], dmax?: number }} [p] defaults: left 0 3 6 9, right 0 2 4 6 8 10, |d| <= 2
 * @returns {{ periodRatio: number, nearest: { xR: number, xL: number, d: number }[], removed: Match[], kept: Match[] }}
 */
export function venetianBlind({ left = [0, 3, 6, 9], right = [0, 2, 4, 6, 8, 10], dmax = 2 } = {}) {
  const nearest = right.map((xR) => {
    const xL = left.reduce((a, b) => (Math.abs(b - xR) < Math.abs(a - xR) || (Math.abs(b - xR) === Math.abs(a - xR) && b < a) ? b : a));
    return { xR, xL, d: xL - xR };
  });
  // a right bar equidistant from two left bars keeps the lower; the ramps step at the bars matched to the next left bar
  const all = matchLattice(left, right, { dmax });
  const fix = all.filter((m) => m.d === 0);
  const onFixLine = (m) => m.d !== 0 && fix.some((f) => f.xL === m.xL || f.xR === m.xR);
  return {
    periodRatio: (left[1] - left[0]) / (right[1] - right[0]),
    nearest,
    removed: all.filter(onFixLine),
    kept: all.filter((m) => !onFixLine(m)),
  };
}

// --- DaVinci stereopsis (ch11.G) -----------------------------------------------------------------------------------------

/**
 * @typedef {{ x: number, pol: 1|-1 }} Edge  a vertical edge; pol -1 light-to-dark, +1 dark-to-light (left to right)
 * @typedef {{ edges: Edge[], spans: [number, number][] }} EyeImage  verticals and horizontal spans of one eye's image
 */

/** Nakayama-Shimojo display [ours geometry]: the left eye sees only the thick rectangle; the right eye sees it and a thin one. */
export const NAKAYAMA_SHIMOJO = Object.freeze({
  left: { edges: [{ x: 0, pol: -1 }, { x: 4, pol: 1 }], spans: [[0, 4]] },
  right: { edges: [{ x: -1, pol: -1 }, { x: 3, pol: 1 }, { x: 3.5, pol: -1 }, { x: 5, pol: 1 }], spans: [[-1, 3], [3.5, 5]] },
});

const eq = (a, b) => Math.abs(a - b) < 1e-9;

/**
 * DaVinci stereopsis, stage by stage: (1) binocular matches of like polarity within |d| <= dmax; (2) every monocular edge
 * copied to every plane along its line of sight (left copy at x = x_L - d/2, right at x_R + d/2), strengths adding where they
 * coincide (binocular 1 + two monocular copies = 3); (3) the disparity filter removes any boundary with a stronger one on either
 * of its lines of sight; (4) per plane, consecutive surviving verticals close a region when horizontals (copied like the
 * verticals) cover the gap between them.
 * @param {{ left: EyeImage, right: EyeImage, planes?: number[], dmax?: number }} display
 * @returns {{ matches: Match[], boundaries: { d: number, x: number, strength: number, binocular: boolean, kept: boolean }[],
 *   closed: { d: number, from: number, to: number }[] }}
 */
export function davinci({ left, right, planes = [-2, -1, 0, 1, 2], dmax = 2 }) {
  const matches = [];
  left.edges.forEach((l, i) => right.edges.forEach((r, j) => {
    const d = l.x - r.x;
    if (l.pol === r.pol && Math.abs(d) <= dmax + 1e-12) matches.push({ i, j, xL: l.x, xR: r.x, x: (l.x + r.x) / 2, d });
  }));
  /** @type {{ d: number, x: number, strength: number, binocular: boolean, kept: boolean }[]} */
  const bs = [];
  const add = (d, x, s, binocular) => {
    const b = bs.find((o) => eq(o.d, d) && eq(o.x, x));
    if (b) { b.strength += s; b.binocular ||= binocular; } else bs.push({ d, x, strength: s, binocular, kept: true });
  };
  for (const d of planes) {
    for (const m of matches) if (eq(m.d, d)) add(d, m.x, 1, true);
    for (const e of left.edges) add(d, e.x - d / 2, 1, false);
    for (const e of right.edges) add(d, e.x + d / 2, 1, false);
  }
  const lLos = (b) => b.x + b.d / 2; const rLos = (b) => b.x - b.d / 2;
  for (const b of bs) {
    b.kept = !bs.some((o) => o !== b && o.strength > b.strength && (eq(lLos(o), lLos(b)) || eq(rLos(o), rLos(b))));
  }
  const closed = [];
  for (const d of planes) {
    const spans = [...left.spans.map(([a, c]) => [a - d / 2, c - d / 2]), ...right.spans.map(([a, c]) => [a + d / 2, c + d / 2])];
    const covered = (a, c) => {
      let reach = a;
      for (const [s, e] of [...spans].sort((p, q) => p[0] - q[0])) if (s <= reach + 1e-9 && e > reach) reach = e;
      return reach >= c - 1e-9;
    };
    const xs = bs.filter((b) => eq(b.d, d) && b.kept).map((b) => b.x).sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k++) if (covered(xs[k], xs[k + 1])) closed.push({ d, from: xs[k], to: xs[k + 1] });
  }
  return { matches, boundaries: bs.map((b) => Object.freeze({ ...b })), closed };
}

// --- Size-disparity correlation (ch11.L) -------------------------------------------------------------------------------------

/**
 * Two eyes' Gaussian profiles of width sigma at +-D/2 (amplitudes ampL at -D/2, ampR at +D/2) after the adaptive filter.
 * @param {{ D: number, sigma: number, ampL?: number, ampR?: number }} p
 * @returns {{ fuses: boolean, peaks: number[], height: number, dip: number, curvature: number }} fuses = one summit
 */
export function sizeDisparity({ D, sigma, ampL = 1, ampR = 1 }) {
  positive('sigma', sigma);
  if (ampL === 1 && ampR === 1) {
    const t = twoPeaks(D, sigma);
    return { fuses: t.peaks.length === 1, ...t };
  }
  const comps = [{ mu: -D / 2, sigma, amp: ampL }, { mu: D / 2, sigma, amp: ampR }];
  const ps = peaksOf(comps, { lo: -D - 4 * sigma, hi: D + 4 * sigma, step: sigma / 200 });
  return {
    fuses: ps.length === 1,
    peaks: ps.map((p) => p.x),
    height: Math.max(...ps.map((p) => p.y)),
    dip: sumAt(comps, 0),
    curvature: midpointCurvature(D / 2, sigma),
  };
}

/** Largest disparity a scale of width sigma fuses: D_max = 2 sigma. @param {number} sigma */
export function fusionLimit(sigma) { positive('sigma', sigma); return 2 * sigma; }

/** Fourth derivative of the two-Gaussian sum at the midpoint: 2 He4(a/s) e^{-a^2/2s^2} / s^4, He4(u) = u^4 - 6u^2 + 3. */
export function midpointFourth(a, sigma) {
  const u = a / sigma;
  return (2 * (u ** 4 - 6 * u * u + 3) * Math.exp(-0.5 * u * u)) / sigma ** 4;
}

/**
 * The same sum on a discrete map of cells 0..n-1 with inputs at cells p and q.
 * @param {{ n: number, p: number, q: number, sigma: number }} m @returns {Float64Array}
 */
export function discreteProfile({ n, p, q, sigma }) {
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = Math.exp(-((i - p) ** 2) / (2 * sigma * sigma)) + Math.exp(-((i - q) ** 2) / (2 * sigma * sigma));
  return out;
}

// --- Scale-to-depth voting (ch11.M) ----------------------------------------------------------------------------------------

/**
 * Scale-to-depth map: scale s (1 finest) projects to depths 1..s (1 farthest).
 * @param {number} n scales = depths @returns {{ matrix: number[][], links: number }}
 */
export function scaleDepthMap(n) {
  const matrix = Array.from({ length: n }, (_, s) => Array.from({ length: n }, (_, k) => (k <= s ? 1 : 0)));
  return { matrix, links: (n * (n + 1)) / 2 };
}

/**
 * Votes of the active scales [ours]: each active scale s spreads its response r_s evenly over depths 1..s; the result is the
 * vote per depth and its mean depth (higher = nearer).
 * @param {number[]} responses r_1..r_n (0 = scale inactive) @returns {{ votes: number[], depth: number }}
 */
export function voteDepth(responses) {
  const n = responses.length; const votes = new Array(n).fill(0);
  responses.forEach((r, s) => { for (let k = 0; k <= s; k++) votes[k] += r / (s + 1); });
  const tot = votes.reduce((a, b) => a + b, 0);
  return { votes, depth: tot ? votes.reduce((a, v, k) => a + v * (k + 1), 0) / tot : NaN };
}

/**
 * Shaded-ellipse toy [ours]: scale s responds from the rim inward to radius 1 - s/n (bigger scales penetrate deeper);
 * depth at radius r is the vote of the scales active there.
 * @param {number} r radius in [0, 1] (0 centre, 1 rim) @param {number} [n] @returns {number}
 */
export function ellipseDepth(r, n = 5) {
  const resp = Array.from({ length: n }, (_, s) => (r >= 1 - (s + 1) / n - 1e-12 ? 1 : 0));
  return voteDepth(resp).depth;
}

// --- Rivalry by habituation (ch11.O, P) --------------------------------------------------------------------------------------

/**
 * Gate under a signal S: dz/dt = A(B - z) - lambda S z (gate.js with signal lambda S).
 * @param {number} S @param {{ A?: number, B?: number, lambda?: number }} [p]
 * @returns {{ z: number, T: number, tau: number, saturation: number, recoveryTau: number }} T = S z*; tau = 1/(A + lambda S)
 */
export function rivalryGate(S, { A = 0.5, B = 1, lambda = 1 } = {}) {
  const { y } = gateSteady(lambda * S, { A, B });
  return { z: y, T: S * y, tau: 1 / (A + lambda * S), saturation: (A * B) / lambda, recoveryTau: 1 / A };
}

/**
 * Gate advantage after a switch: both gates start at z0; the winner depletes under S = c, the loser recovers under S = 0.
 * @param {number} t @param {{ c: number, A?: number, B?: number, lambda?: number, z0?: number }} p @returns {number} loser - winner
 */
export function gateGap(t, { c, A = 0.5, B = 1, lambda = 1, z0 = 0.5 }) {
  return gateYAt(t, 0, z0, { A, B }) - gateYAt(t, lambda * c, z0, { A, B });
}

/** Time at which gateGap first reaches `gap` (bisection on [0, 100]). @param {number} gap @param {Parameters<typeof gateGap>[1]} p */
export function timeToGap(gap, p) {
  let a = 0; let b = 100;
  if (gateGap(b, p) < gap) return Infinity;
  for (let k = 0; k < 100; k++) { const m = (a + b) / 2; if (gateGap(m, p) >= gap) b = m; else a = m; }
  return (a + b) / 2;
}

/**
 * Flicker-and-Swap arithmetic (Logothetis, Leopold and Sheinberg 1996).
 * @param {{ flickerHz?: number, swapMs?: number, dominanceS?: number }} [p]
 */
export function flickerSwap({ flickerHz = 18, swapMs = 333, dominanceS = 2.35 } = {}) {
  const periodMs = 1000 / flickerHz;
  return { periodMs, cyclesPerSwap: swapMs / periodMs, swapsPerDominance: dominanceS / (swapMs / 1000) };
}

const rivalCache = new Map();

/**
 * Rivalry toy [ours, not the book's equations] (phase3 ch11.P.3), by RK4 with step dt:
 *   tau_m dm_e/dt = -m_e + [I_e (1 + F b_{o(e)}) - K m_other]+   (two eye units; I_e = contrast x 18 Hz on-off wave)
 *   tau_b db_o/dt = -b_o + [z_o u_o - C b_other]+               (two orientation groupings; u_o = eye activity carrying o)
 *   dz_o/dt = A(1 - z_o) - lambda b_o z_o                         (habituative gates)
 * The left eye shows vertical first; with swapMs the eyes exchange gratings every swap interval.
 * @param {{ contrast?: number, swapMs?: number|null, T?: number, dt?: number, flickerHz?: number, tauM?: number,
 *   tauB?: number, K?: number, F?: number, C?: number, A?: number, lambda?: number, window?: number, bias?: number }} [p]
 *   bias: initial vertical grouping activity, the symmetry breaker
 * @returns {{ switches: number[], phases: number[], meanDominance: number, swapsPerPhase: number|null,
 *   switchesAtSwaps: number }} switches = times the dominant grouping changes (read in `window` s bins); switchesAtSwaps =
 *   switches read within two windows after a swap (one run costs about 50 ms at dt = 0.5 ms; it is cached)
 */
export function rivalryRun({
  contrast = 1, swapMs = null, T = 30, dt = 0.0005, flickerHz = 18, tauM = 0.2, tauB = 0.03, K = 0.8, F = 0.25, C = 1.6,
  A = 0.4, lambda = 3, window = 0.1, bias = 0.01,
} = {}) {
  positive('dt', dt); positive('T', T);
  const key = JSON.stringify([contrast, swapMs, T, dt, flickerHz, tauM, tauB, K, F, C, A, lambda, window, bias]);
  return cached(rivalCache, key, () => {
    // state: mL, mR, bV, bH, zV, zH
    const orient = (eye, t) => { // 0 vertical, 1 horizontal
      const swapped = swapMs ? Math.floor((t * 1000) / swapMs + 1e-9) % 2 === 1 : false;
      return (eye === 0) !== swapped ? 0 : 1;
    };
    const input = (t) => (Math.floor(t * flickerHz * 2 + 1e-9) % 2 === 0 ? contrast : 0);
    const f = (s, t) => {
      const [mL, mR, bV, bH, zV, zH] = s;
      const oL = orient(0, t); const oR = orient(1, t); const I = input(t); const b = [bV, bH];
      const dmL = (-mL + pos(I * (1 + F * b[oL]) - K * mR)) / tauM;
      const dmR = (-mR + pos(I * (1 + F * b[oR]) - K * mL)) / tauM;
      const uV = (oL === 0 ? mL : 0) + (oR === 0 ? mR : 0);
      const uH = (oL === 1 ? mL : 0) + (oR === 1 ? mR : 0);
      const dbV = (-bV + pos(zV * uV - C * bH)) / tauB;
      const dbH = (-bH + pos(zH * uH - C * bV)) / tauB;
      return [dmL, dmR, dbV, dbH, A * (1 - zV) - lambda * bV * zV, A * (1 - zH) - lambda * bH * zH];
    };
    // a balanced display is symmetric: a small head start for the vertical grouping breaks the tie (any noise would)
    let s = [0, 0, bias, 0, 1, 1];
    const steps = Math.round(T / dt); const perWin = Math.max(1, Math.round(window / dt));
    let accV = 0; let accH = 0; let dom = null; const switches = [];
    for (let k = 0; k < steps; k++) {
      const t = k * dt;
      // the flicker and swap are piecewise constant: hold the input at the step's start time for all four stages
      const g = (st) => f(st, t);
      const k1 = g(s); const k2 = g(s.map((v, i) => v + (dt / 2) * k1[i]));
      const k3 = g(s.map((v, i) => v + (dt / 2) * k2[i])); const k4 = g(s.map((v, i) => v + dt * k3[i]));
      s = s.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
      accV += s[2]; accH += s[3];
      if ((k + 1) % perWin === 0) {
        const now = accV >= accH ? 'V' : 'H';
        if (dom !== null && now !== dom) switches.push(halfUpTime((k + 1) * dt));
        dom = now; accV = 0; accH = 0;
      }
    }
    const phases = [];
    for (let i = 1; i < switches.length; i++) phases.push(switches[i] - switches[i - 1]);
    const meanDominance = phases.length ? phases.reduce((a, b) => a + b, 0) / phases.length : Infinity;
    const swapS = swapMs ? swapMs / 1000 : null;
    // a switch read within two windows after a swap counts as following that swap
    const atSwap = (t) => swapS !== null && t >= swapS - 1e-9 && t - Math.floor(t / swapS + 1e-9) * swapS <= 2 * window + 1e-9;
    return Object.freeze({
      switches, phases, meanDominance,
      swapsPerPhase: swapS ? meanDominance / swapS : null,
      switchesAtSwaps: switches.filter(atSwap).length,
    });
  });
}

/** Window boundary times are multiples of the window; strip floating noise. */
function halfUpTime(t) { return Math.round(t * 1e6) / 1e6; }
