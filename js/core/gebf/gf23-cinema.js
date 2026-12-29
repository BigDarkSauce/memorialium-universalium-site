/**
 * Station gf23 of the GEB foundations (isometries, tilings and the seventeen wallpaper groups): the computations its films need
 * beyond wallpaper.js. Pure: no DOM, no clock, no randomness (seeded helpers take their seed).
 *
 *   FOOT, moved(iso, pts), ccw(pts)        a left foot's sole (plane units) and its image under an isometry, wound anticlockwise
 *   pinsOf(basis, R), landing(n, basis, R) the pins of a lattice within R of the centre; turned by 2π/n, which land on pins
 *   shrink(n)                               the shortest-vector argument: |v − Rv| / |v| (n ≥ 7) and |v + R²v| / |v| (n = 5)
 *   gyrationSolutions(k, maxN)              every multiset of k orders 2..maxN with Σ (1 − 1/n) = 2, exact
 *   costText(sig)                           a signature's cost as a mixed number: '2', '1 59/60', '2 1/2'
 *   FRIEZE_RULES, friezeCopies(sig)         the copies of a motif that each frieze group makes in one period (x mod 1)
 *   friezeOf(points)                        the frieze group of a pattern read back from its symmetries (independent of the maker)
 *   penroseTable(k), fib(n)                 kites and darts after 0..k inflations from one kite, their ratio
 *   WANG, wangFits(grid)                    our own four Wang tiles (colours on N E S W) and the matching check of a patch
 *   trace3(n), crystallographic3(maxN)      in space a turn's trace is 1 + 2cos θ: the same orders survive
 */
import * as W from './wallpaper.js';

const EPS = 1e-9;
const range = (n) => Array.from({ length: n }, (_, i) => i);

// ---- the footprint -------------------------------------------------------------------------------------------------------
/** A left foot's sole with five toes, heel at the origin, toes towards +y, the big toe on the right (inner) side: plane units, 0.76 long. */
export const FOOT = Object.freeze([[0, 0], [0.08, 0.01], [0.12, 0.08], [0.12, 0.25], [0.15, 0.42], [0.18, 0.55], [0.19, 0.62], [0.2, 0.7],
  [0.17, 0.76], [0.12, 0.76], [0.1, 0.69], [0.08, 0.72], [0.05, 0.74], [0.02, 0.72], [0.02, 0.67], [0, 0.69], [-0.03, 0.7], [-0.05, 0.67],
  [-0.05, 0.63], [-0.07, 0.64], [-0.1, 0.63], [-0.11, 0.59], [-0.1, 0.56], [-0.12, 0.55], [-0.14, 0.53], [-0.15, 0.49], [-0.13, 0.46],
  [-0.13, 0.4], [-0.1, 0.26], [-0.11, 0.12], [-0.07, 0.02]].map((p) => Object.freeze(p)));
const signed = (pts) => pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return s + x * v - u * y; }, 0) / 2;
/** The same polygon wound anticlockwise. */
export const ccw = (pts) => (signed(pts) < 0 ? [...pts].reverse() : [...pts]);
/** The points moved by an isometry. */
export const moved = (iso, pts) => pts.map((p) => W.apply(iso, p));
/** Whether the image keeps the foot's handedness (det +1) or makes it a right foot (det −1), read from the winding. */
export const handed = (pts) => (signed(pts) > 0 ? 'left' : 'right');

// ---- pins and turns ------------------------------------------------------------------------------------------------------
/** The pins m·a + n·b within R of the origin. */
export function pinsOf(basis, R) {
  const [[ax, ay], [bx, by]] = basis; const out = []; const K = Math.ceil(R / Math.min(Math.hypot(ax, ay), Math.hypot(bx, by)) * 2) + 2;
  for (let m = -K; m <= K; m += 1) for (let n = -K; n <= K; n += 1) { const p = [m * ax + n * bx, m * ay + n * by]; if (Math.hypot(...p) <= R + EPS) out.push(p); }
  return out;
}
/** Turn the pins within R by 2π/n about the centre: which turned pins sit on a pin of the lattice. */
export function landing(n, basis, R) {
  const pins = pinsOf(basis, R); const t = (2 * Math.PI) / n; const C = Math.cos(t); const S = Math.sin(t);
  const all = pinsOf(basis, R + 2);
  const turned = pins.map(([x, y]) => [C * x - S * y, S * x + C * y]);
  const on = turned.map((q) => all.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6));
  return { pins, turned, on, landed: on.filter(Boolean).length, all: on.every(Boolean) };
}
/** The shortest-vector argument's ratio: for n ≥ 7, |v − Rv| = 2|v| sin(π/n); for n = 5, |v + R²v| = 2|v| cos(2π/5). */
export function shrink(n) {
  const t = (2 * Math.PI) / n; const v = [1, 0]; const R = (k) => [Math.cos(k * t), Math.sin(k * t)];
  if (n === 5) { const w = R(2); return Math.hypot(v[0] + w[0], v[1] + w[1]); }
  const w = R(1); return Math.hypot(v[0] - w[0], v[1] - w[1]);
}

// ---- solving cost = 2 by hand -----------------------------------------------------------------------------------------------
/** Every multiset n₁ ≤ ... ≤ n_k of orders 2..maxN with Σ (1 − 1/nᵢ) = 2, in exact integers. */
export function gyrationSolutions(k, maxN = 12) {
  const L = range(maxN + 1).slice(2).reduce((a, n) => { const g = (x, y) => (y ? g(y, x % y) : x); return (a * n) / g(a, n); }, 1);
  const out = [];
  const go = (start, left, cur) => {
    if (cur.length === k) { if (left === 0) out.push([...cur]); return; }
    for (let n = start; n <= maxN; n += 1) { const c = L - L / n; if (c <= left) { cur.push(n); go(n, left - c, cur); cur.pop(); } }
  };
  go(2, 2 * L, []);
  return out;
}
/** A signature's cost as a mixed number. */
export function costText(sig) {
  const { num, den } = W.costExact(sig); const w = Math.floor(num / den); const r = num - w * den;
  if (!r) return String(w);
  return w ? `${w} ${r}/${den}` : `${r}/${den}`;
}

// ---- friezes ---------------------------------------------------------------------------------------------------------------
/**
 * The copies of a motif in one period of each frieze group (axis y = 0, period 1): each copy is [sx, sy, dx] for the map
 * (x, y) ↦ (sx·x + dx, sy·y). Hop: translations; step: a glide by ½; sidle: vertical mirrors; jump: the mirror along the axis;
 * spinning hop: half turns; spinning sidle: vertical mirrors and a glide; spinning jump: all mirrors.
 */
export const FRIEZE_RULES = Object.freeze({
  '∞∞': [[1, 1, 0]],
  '∞x': [[1, 1, 0], [1, -1, 0.5]],
  '*∞∞': [[1, 1, 0], [-1, 1, 0]],
  '∞*': [[1, 1, 0], [1, -1, 0]],
  '22∞': [[1, 1, 0], [-1, -1, 0]],
  '2*∞': [[1, 1, 0], [-1, 1, 0], [1, -1, 0.5], [-1, -1, 0.5]],
  '*22∞': [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0]],
});
/** The motif's points copied by the group over `periods` periods from x = 0. */
export function friezeCopies(sig, motif, periods = 4) {
  const out = [];
  for (let k = 0; k < periods; k += 1) for (const [sx, sy, dx] of FRIEZE_RULES[sig]) out.push(motif.map(([x, y]) => [sx * x + dx + k, sy * y]));
  return out;
}
const wrap = (x) => ((x % 1) + 1) % 1;
/**
 * Read a frieze's group back from a pattern of points (one period's worth, x taken mod 1): which of the candidate symmetries
 * (vertical mirrors at x = 0 or ¼, the axis mirror, a glide by ½, half turns about (0, 0) or (¼, 0)) map the points onto
 * themselves, then the classical table (Wikipedia, "Frieze group"): glide or axis mirror or neither, times vertical mirrors.
 */
export function friezeOf(points) {
  const key = ([x, y]) => `${Math.round(wrap(x) * 1e6) % 1000000},${Math.round(y * 1e6)}`;
  const have = new Set(points.map(key));
  const maps = (f) => points.every((p) => have.has(key(f(p))));
  const vmirror = maps(([x, y]) => [-x, y]) || maps(([x, y]) => [0.5 - x, y]);
  const hmirror = maps(([x, y]) => [x, -y]);
  const glide = maps(([x, y]) => [x + 0.5, -y]);
  const half = maps(([x, y]) => [-x, -y]) || maps(([x, y]) => [0.5 - x, -y]);
  if (hmirror) return vmirror ? '*22∞' : '∞*';
  if (glide) return vmirror ? '2*∞' : '∞x';
  if (vmirror) return '*∞∞';
  return half ? '22∞' : '∞∞';
}

// ---- Penrose -----------------------------------------------------------------------------------------------------------------
export const fib = (n) => { let a = 0; let b = 1; for (let i = 0; i < n; i += 1) [a, b] = [b, a + b]; return a; };
/** Kites and darts after 0..k inflations from one kite, with their ratio (darts 0 gives no ratio). */
export const penroseTable = (k) => range(k + 1).map((i) => { const c = W.penroseCounts(i); return { step: i, kites: c.kites, darts: c.darts, ratio: c.darts ? c.kites / c.darts : null }; });
export const PHI = (1 + Math.sqrt(5)) / 2;

// ---- Wang tiles (our own set: a model, not Berger's) ----------------------------------------------------------------------------
/** Four tiles, colours [north, east, south, west]: 0 red, 1 blue, 2 green. Copies may not be turned or flipped. */
export const WANG = Object.freeze([[0, 1, 1, 2], [1, 2, 0, 1], [1, 1, 0, 2], [0, 2, 1, 1]].map((t) => Object.freeze(t)));
/** A patch (rows from the top, each a list of tile numbers) fits when every shared edge has one colour on both sides. */
export function wangFits(grid, tiles = WANG) {
  for (let r = 0; r < grid.length; r += 1) for (let c = 0; c < grid[r].length; c += 1) {
    const t = tiles[grid[r][c]];
    if (c + 1 < grid[r].length && t[1] !== tiles[grid[r][c + 1]][3]) return false;
    if (r + 1 < grid.length && t[2] !== tiles[grid[r + 1][c]][0]) return false;
  }
  return true;
}

// ---- space -----------------------------------------------------------------------------------------------------------------------
/** The trace of a turn by 2π/n about an axis in space: 1 + 2cos(2π/n). */
export const trace3 = (n) => 1 + 2 * Math.cos((2 * Math.PI) / n);
export const crystallographic3 = (maxN = 12) => range(maxN).map((i) => i + 1).filter((n) => Math.abs(trace3(n) - Math.round(trace3(n))) < EPS);
