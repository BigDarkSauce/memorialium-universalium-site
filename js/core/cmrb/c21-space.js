/**
 * Station c21 of Conscious Mind, Resonant Brain (book `cmrb`), "Learning maps to navigate space": computations its films need
 * beyond js/core/cmrb/grid.js (Chapter 16, ch16.G, ch16.K, ch16.J). Pure: no DOM, no clock, no Math.random.
 *
 *   runCount(θ, { K, tol })        walking along fence A (pickets every l on direction 0), at which of its first K pickets does a
 *                                  picket line of fence B (period l, direction θ) cross the walker too? |k cos θ − round| ≤ tol
 *                                  (tol in periods: the thickness of a picket) [ours: the picket thickness].
 *   bestRunAngle(from, to, o)      the whole-degree angle in [from, to] with the most crossings (a cosine near 0 excluded: there
 *                                  the second count never moves, n = 0, so it either always or never fires).
 *   pairCount(θ, s, L)             points of the box [0, L)² on a line of the 0° family AND a line of the θ family.
 *   tripleCount(θ, s, L)           those that also lie on a line of the 2θ family (for θ = 60: the 0/60/120 lattice).
 *   firstJoint(scales)             the first positive whole-cm position where every cog has finished whole turns, by stepping
 *                                  one centimetre at a time (an independent count for the LCM of grid.js).
 *   mapPeaks(map, frac)            local maxima of a rate map at or above frac of its peak (where a map cell would win).
 *   vote(preds, weights)           SOVEREIGN's fork [ours]: weighted pebbles per branch, the largest pile chosen.
 */
import { onStripe } from './grid.js';

const RAD = Math.PI / 180;

/**
 * @param {number} thetaDeg @param {{ K?: number, tol?: number }} [o]
 * @returns {{ hits: number[], count: number, first: number | null, cos: number }}
 */
export function runCount(thetaDeg, { K = 60, tol = 0.05 } = {}) {
  const cos = Math.cos(thetaDeg * RAD);
  const hits = [];
  for (let k = 1; k <= K; k += 1) {
    const d = k * cos;
    if (Math.abs(d - Math.round(d)) <= tol + 1e-12) hits.push(k);
  }
  return { hits, count: hits.length, first: hits.length ? hits[0] : null, cos };
}

/**
 * @param {number} from whole degrees @param {number} to whole degrees @param {{ K?: number, tol?: number }} [o]
 * @returns {{ theta: number, count: number, counts: Array<[number, number]> }}
 */
export function bestRunAngle(from, to, o = {}) {
  const tol = o.tol ?? 0.05;
  const counts = [];
  let best = { theta: NaN, count: -1 };
  for (let a = from; a <= to; a += 1) {
    const cos = Math.cos(a * RAD);
    if (Math.abs(cos) <= tol) continue;
    const c = runCount(a, o).count;
    counts.push([a, c]);
    if (c > best.count) best = { theta: a, count: c };
  }
  return { ...best, counts };
}

function inBox(v, L) { return v >= -1e-9 && v < L - 1e-9; }

function intersections(thetaDeg, s, L) {
  const c = Math.cos(thetaDeg * RAD); const sn = Math.sin(thetaDeg * RAD);
  if (Math.abs(sn) < 1e-12) throw new RangeError('the two families must not be parallel');
  const pts = [];
  const K = Math.ceil(L / s) + 1; const N = Math.ceil((2 * L) / s) + 2;
  for (let k = 0; k <= K; k += 1) {
    const x = k * s;
    if (!inBox(x, L)) continue;
    for (let n = -N; n <= N; n += 1) {
      const y = (n * s - x * c) / sn;
      if (inBox(y, L)) pts.push([x, y]);
    }
  }
  return pts;
}

/** @param {number} thetaDeg @param {number} s @param {number} L @returns {number} */
export function pairCount(thetaDeg, s, L) { return intersections(thetaDeg, s, L).length; }

/** @param {number} thetaDeg @param {number} s @param {number} L @returns {{ count: number, points: Array<[number, number]> }} */
export function tripleCount(thetaDeg, s, L) {
  const points = intersections(thetaDeg, s, L).filter(([x, y]) => onStripe(x, y, 2 * thetaDeg, s, 1e-7));
  return { count: points.length, points };
}

/**
 * @param {number[]} scales whole centimetres @param {number} [limit] stop after this many centimetres
 * @returns {number | null}
 */
export function firstJoint(scales, limit = 2e5) {
  for (let x = 1; x <= limit; x += 1) if (scales.every((s) => x % s === 0)) return x;
  return null;
}

/**
 * Local maxima of a rate map (grid.js gridMap shape) at or above `frac` of its peak, as box positions (cm) of the bin centres.
 * @param {{ n: number, L: number, data: Float64Array, peak: number }} map @param {number} [frac]
 * @returns {Array<[number, number]>}
 */
export function mapPeaks({ n, L, data, peak }, frac = 0.8) {
  const out = [];
  for (let j = 0; j < n; j += 1) for (let i = 0; i < n; i += 1) {
    const v = data[j * n + i]; if (v < frac * peak) continue;
    let top = true;
    for (let dj = -1; dj <= 1 && top; dj += 1) for (let di = -1; di <= 1; di += 1) {
      if (!di && !dj) continue; const a = i + di; const b = j + dj;
      if (a >= 0 && b >= 0 && a < n && b < n && data[b * n + a] > v) { top = false; break; }
    }
    if (top) out.push([((i + 0.5) * L) / n, ((j + 0.5) * L) / n]);
  }
  return out;
}

/**
 * SOVEREIGN's vote at a fork [ours: the simplest reading]: each scout spreads its prediction over the branches, motivation
 * weighs each scout, the branch with the most weighted pebbles wins (the lowest index on a tie).
 * @param {number[][]} preds one row per scout, one entry per branch @param {number[]} weights one per scout
 * @returns {{ piles: number[], choice: number }}
 */
export function vote(preds, weights) {
  const piles = preds[0].map((_, b) => preds.reduce((s, row, k) => s + weights[k] * row[b], 0));
  let choice = 0; piles.forEach((v, b) => { if (v > piles[choice] + 1e-12) choice = b; });
  return { piles, choice };
}

/**
 * How many fields a place cell fed by grids of these whole-centimetre scales has on a straight track of `track` cm: it fires
 * where every grid peaks together, at 0 and at each multiple of their least common multiple P (ch16.J), so floor(track/P) + 1.
 * Coprime scales give one field over a whole town; scales with shared factors repeat inside a large room (ch16.B, ch16.C).
 * @param {number[]} scales whole cm @param {number} track cm @returns {{ period: number, fields: number }}
 */
export function placeFields(scales, track) {
  if (!Array.isArray(scales) || !scales.length || !scales.every((s) => Number.isInteger(s) && s > 0)) throw new RangeError('scales must be positive whole cm');
  const g = (a, b) => (b ? g(b, a % b) : a);
  const period = scales.reduce((a, b) => (a / g(a, b)) * b, 1);
  return { period, fields: Math.floor(track / period) + 1 };
}

/**
 * Dead reckoning (ch16.A, ch16.D): runs given as a turn (degrees, counter-clockwise, relative to the heading so far; the first
 * relative to heading 0) and a distance; returns the distance from the start after each run and the final home vector.
 * @param {Array<[number, number]>} runs [turn, distance] @returns {{ away: number[], home: number, bearing: number }}
 *   bearing: the direction (degrees, counter-clockwise from heading 0, in (-180, 180]) that points back to the start
 */
export function homeVector(runs) {
  let h = 0; let x = 0; let y = 0; const away = [];
  for (const [a, d] of runs) { h += a; x += d * Math.cos(h * RAD); y += d * Math.sin(h * RAD); away.push(Math.hypot(x, y)); }
  let b = Math.atan2(-y, -x) / RAD; if (b <= -180) b += 360;
  return { away, home: Math.hypot(x, y), bearing: b };
}
