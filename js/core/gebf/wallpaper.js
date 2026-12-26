/**
 * Isometries, lattices, orbifolds and the seventeen wallpaper groups (GEB foundations, station gf23). Pure: no DOM, no
 * clock, no randomness (seeded helpers take their seed).
 *
 * An isometry of the plane is { M, v }: x ↦ Mx + v with M orthogonal (det ±1). compose(g, f) = g∘f, f first.
 * A Conway orbifold signature is a string: 'o' a wonder (cost 2), 'x' a crosscap (1), '*' a mirror boundary (1); a digit n
 * before any '*' is a gyration point ((n−1)/n), after a '*' a corner on that mirror ((n−1)/(2n)); '∞' costs 1 as a gyration
 * and ½ as a corner (friezes); an order of 10 or more is written in brackets, '(12)'.
 * Cost exactly 2: the Euclidean plane (wallpaper); below 2: the sphere, with |G| = 2/(2 − cost); above 2: the hyperbolic plane.
 *
 *   isometry(M, v)   apply(iso, p)   compose(g, f)   det(iso)   reflection(theta, d)   rotation(deg, centre)   halfTurn(p)
 *   kindOf(iso) -> identity | translation | rotation | reflection | glide   rotationAngle(iso) (degrees)
 *   halfTurns(p, q) -> the translation by 2(q − p)   seededMirrorProducts(count, seed)   tallyKinds(runs)
 *   traceOf(n) = 2cos(2π/n)   crystallographic(maxN) -> [1, 2, 3, 4, 6]   pentagonGap() -> 36
 *   LATTICES   matrixInBasis(n, basis)   preservesLattice(n, basis)
 *   costExact(sig) -> { num, den }   cost(sig)   geometryOf(sig)   sphereOrder(sig)
 *   signatures() -> the 17 of cost 2 (exhaustive search, cached)   searchedCount()
 *   identify(features) -> signature by the identification order   FLOWCHART   PATTERNS
 *   friezes() -> the 7 frieze signatures   penroseCounts(k)   deformTile(bumps, { copy })   seededDeformations(count, seed)
 *   colourReversing({ seed, cell, bump }) over geb/tiling.js interlock   area (geb/tiling.js)
 */
import { area as shoelace, interlock } from '../geb/tiling.js';

/** @typedef {{ M: number[][], v: number[] }} Isometry */

const EPS = 1e-9;
export const area = shoelace;

/** @param {number[][]} M @param {number[]} v @returns {Isometry} */
export const isometry = (M, v) => ({ M: M.map((r) => [...r]), v: [...v] });
/** @param {Isometry} I @param {number[]} p */
export const apply = (I, p) => [I.M[0][0] * p[0] + I.M[0][1] * p[1] + I.v[0], I.M[1][0] * p[0] + I.M[1][1] * p[1] + I.v[1]];
const mul = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
  [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
/** g∘f: f first. @param {Isometry} g @param {Isometry} f @returns {Isometry} */
export const compose = (g, f) => ({ M: mul(g.M, f.M), v: apply(g, f.v) });
export const det = (I) => I.M[0][0] * I.M[1][1] - I.M[0][1] * I.M[1][0];

/** The reflection in the line at angle theta whose signed distance from the origin is d. */
export function reflection(theta, d) {
  const c = Math.cos(2 * theta); const s = Math.sin(2 * theta);
  const M = [[c, s], [s, -c]];
  const p = [-d * Math.sin(theta), d * Math.cos(theta)]; // a point of the line
  return { M, v: [p[0] - (M[0][0] * p[0] + M[0][1] * p[1]), p[1] - (M[1][0] * p[0] + M[1][1] * p[1])] };
}
/** The rotation by deg degrees about centre. */
export function rotation(deg, centre) {
  const t = (deg * Math.PI) / 180; const C = Math.cos(t); const S = Math.sin(t);
  return { M: [[C, -S], [S, C]], v: [centre[0] - (C * centre[0] - S * centre[1]), centre[1] - (S * centre[0] + C * centre[1])] };
}
/** The half turn about p: x ↦ 2p − x. */
export const halfTurn = (p) => ({ M: [[-1, 0], [0, -1]], v: [2 * p[0], 2 * p[1]] });
/** The half turn about q after the half turn about p: the translation by 2(q − p). */
export const halfTurns = (p, q) => compose(halfTurn(q), halfTurn(p));

/** Classify: det +1 is the identity, a translation or a rotation; det −1 is a reflection when it squares to the identity, else a glide. */
export function kindOf(I) {
  if (det(I) > 0) {
    const linearId = Math.abs(I.M[0][0] - 1) < EPS && Math.abs(I.M[0][1]) < EPS;
    if (linearId) return Math.hypot(I.v[0], I.v[1]) < EPS ? 'identity' : 'translation';
    return 'rotation';
  }
  const II = compose(I, I);
  return Math.hypot(II.v[0], II.v[1]) < 1e-7 ? 'reflection' : 'glide';
}
/** The turning angle of a direct isometry, in degrees, in (−180, 180]. */
export const rotationAngle = (I) => (Math.atan2(I.M[1][0], I.M[0][0]) * 180) / Math.PI;

// The linear congruential sequence of the study's scratch scripts, kept with its float arithmetic so the counts agree.
const lcg = (seed) => { let s = seed; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; };

/** count products of random mirrors, alternately two and three of them (mirror angle in [0, π), distance in [−2, 2)). */
export function seededMirrorProducts(count, seed = 7) {
  const rnd = lcg(seed); const out = [];
  for (let i = 0; i < count; i += 1) {
    const mirrors = i % 2 ? 3 : 2;
    let I = reflection(rnd() * Math.PI, rnd() * 4 - 2);
    for (let j = 1; j < mirrors; j += 1) I = compose(reflection(rnd() * Math.PI, rnd() * 4 - 2), I);
    out.push({ mirrors, kind: kindOf(I), det: det(I) });
  }
  return out;
}
/** { '<mirrors> <kind>': count }. */
export function tallyKinds(runs) {
  const t = {};
  for (const { mirrors, kind } of runs) t[`${mirrors} ${kind}`] = (t[`${mirrors} ${kind}`] ?? 0) + 1;
  return t;
}

/** The trace of the turn by 2π/n; in a lattice basis that turn is an integer matrix, so the trace must be an integer. */
export const traceOf = (n) => 2 * Math.cos((2 * Math.PI) / n);
/** The orders n ≤ maxN whose trace is an integer. */
export function crystallographic(maxN = 12) {
  const out = [];
  for (let n = 1; n <= maxN; n += 1) if (Math.abs(traceOf(n) - Math.round(traceOf(n))) < EPS) out.push(n);
  return out;
}
/** Three regular pentagons round a point leave 360 − 3·108 = 36 degrees. */
export const pentagonGap = () => 360 - 3 * ((5 - 2) * 180) / 5;

/** Plates of pins: each basis is [e1, e2]. */
export const LATTICES = Object.freeze({
  square: Object.freeze([[1, 0], [0, 1]]),
  hexagonal: Object.freeze([[1, 0], [0.5, Math.sqrt(3) / 2]]),
  rectangular: Object.freeze([[1, 0], [0, 2]]),
  oblique: Object.freeze([[1, 0], [0.3, 1.2]]),
});
/** The turn by 2π/n written in the basis (B⁻¹ R B, B's columns the basis vectors). */
export function matrixInBasis(n, basis) {
  const [[ax, ay], [bx, by]] = basis;
  const B = [[ax, bx], [ay, by]]; const d = ax * by - bx * ay;
  const Binv = [[by / d, -bx / d], [-ay / d, ax / d]];
  const t = (2 * Math.PI) / n;
  return mul(Binv, mul([[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]], B));
}
/** The turn by 2π/n sends every pin to a pin: its matrix in the basis has integer entries. */
export const preservesLattice = (n, basis) => matrixInBasis(n, basis).flat().every((x) => Math.abs(x - Math.round(x)) < EPS);

// ---------- orbifold costs, exact ----------
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const add = ([a, b], [c, d]) => { const n = a * d + c * b; const m = b * d; const g = gcd(n, m); return [n / g, m / g]; };

function tokens(sig) {
  const out = []; let i = 0;
  while (i < sig.length) {
    if (sig[i] === '(') { const j = sig.indexOf(')', i); out.push(Number(sig.slice(i + 1, j))); i = j + 1; continue; }
    const ch = sig[i];
    out.push(ch === '∞' ? Infinity : /\d/.test(ch) ? Number(ch) : ch);
    i += 1;
  }
  return out;
}
/** The cost of a signature as a reduced fraction. @param {string} sig @returns {{ num: number, den: number }} */
export function costExact(sig) {
  let c = [0, 1]; let mirror = false;
  for (const t of tokens(sig)) {
    if (t === 'o') c = add(c, [2, 1]);
    else if (t === 'x') c = add(c, [1, 1]);
    else if (t === '*') { c = add(c, [1, 1]); mirror = true; } else if (t === Infinity) c = add(c, mirror ? [1, 2] : [1, 1]);
    else if (typeof t === 'number') c = add(c, mirror ? [t - 1, 2 * t] : [t - 1, t]);
    else throw new SyntaxError(`cannot read ${t} in the signature ${sig}`);
  }
  return { num: c[0], den: c[1] };
}
export const cost = (sig) => { const { num, den } = costExact(sig); return num / den; };
/** sphere (cost < 2), plane (= 2), hyperbolic (> 2). */
export function geometryOf(sig) {
  const { num, den } = costExact(sig);
  return num < 2 * den ? 'sphere' : num === 2 * den ? 'plane' : 'hyperbolic';
}
/** The order of a spherical group, 2/(2 − cost); null when the cost is not below 2. */
export function sphereOrder(sig) {
  const { num, den } = costExact(sig);
  if (num >= 2 * den) return null;
  return (2 * den) / (2 * den - num);
}

// ---------- the exhaustive search for cost exactly 2 ----------
const ORDERS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const L = 27720; // lcm(1..12): every cost times L is a whole number
const gyr = (n) => (L * (n - 1)) / n;
const cor = (n) => (L * (n - 1)) / (2 * n);
const write = (n) => (n >= 10 ? `(${n})` : String(n));
const LIMITS = { gyrations: 4, mirrors: 2, corners: 4, crosscaps: 2, wonders: 1 };

function multisets(maxLen, budget, price, start = 0, cur = [], out = []) {
  out.push([...cur]);
  if (cur.length === maxLen) return out;
  for (let i = start; i < ORDERS.length; i += 1) {
    if (price(ORDERS[i]) > budget) continue;
    cur.push(ORDERS[i]); multisets(maxLen, budget - price(ORDERS[i]), price, i, cur, out); cur.pop();
  }
  return out;
}
const sumBy = (xs, price) => xs.reduce((a, n) => a + price(n), 0);
const desc = (xs) => [...xs].sort((a, b) => b - a);

function sortKey(sig) {
  const t = tokens(sig); const star = t.indexOf('*');
  const nums = t.filter((x) => typeof x === 'number');
  const gyrations = (star < 0 ? t : t.slice(0, star)).filter((x) => typeof x === 'number').length;
  return [nums.length ? Math.max(...nums) : 0, t.filter((x) => x === '*').length, -gyrations, t.filter((x) => x === 'x').length];
}
const byKey = (a, b) => { const ka = sortKey(a); const kb = sortKey(b); for (let i = 0; i < ka.length; i += 1) if (ka[i] !== kb[i]) return ka[i] - kb[i]; return 0; };

let SEARCH = null;
function search() {
  if (SEARCH) return SEARCH;
  const found = new Set(); let searched = 0; const target = 2 * L;
  for (let o = 0; o <= LIMITS.wonders; o += 1) for (let x = 0; x <= LIMITS.crosscaps; x += 1) for (let m = 0; m <= LIMITS.mirrors; m += 1) {
    const base = (2 * o + x + m) * L;
    if (base > target) continue;
    for (const g of multisets(LIMITS.gyrations, target - base, gyr)) {
      const rest = target - base - sumBy(g, gyr);
      const head = 'o'.repeat(o) + desc(g).map(write).join(''); const tail = 'x'.repeat(x);
      // corners: one multiset per mirror boundary (on a boundary the order is cyclic; for every cost-2 case all arrangements agree)
      const blockChoices = m === 0 ? [[]] : m === 1 ? multisets(LIMITS.corners, rest, cor).map((c) => [c])
        : multisets(LIMITS.corners, rest, cor).flatMap((c1) => multisets(LIMITS.corners - c1.length, rest, cor).map((c2) => [c1, c2]));
      for (const blocks of blockChoices) {
        searched += 1;
        if (blocks.flat().reduce((a, n) => a + cor(n), 0) !== rest) continue;
        found.add(head + blocks.map((c) => `*${desc(c).map(write).join('')}`).sort().join('') + tail);
      }
    }
  }
  SEARCH = { list: Object.freeze([...found].sort(byKey)), searched };
  return SEARCH;
}
/** Every signature of cost exactly 2 within the limits (four gyrations, two mirrors, four corners, two crosscaps, one wonder, orders ≤ 12). */
export const signatures = () => [...search().list];
/** How many candidate signatures the search priced. */
export const searchedCount = () => search().searched;

/**
 * The identification order: the largest rotation order first, then mirrors (0, 1 or 2 directions), then
 * whether every rotation centre of that order lies on a mirror, then glides whose axes are not mirrors.
 * @param {{ rotation: 1|2|3|4|6, mirrors: 0|1|2, allCentresOnMirrors?: boolean, glide?: boolean }} f
 */
export function identify({ rotation: n, mirrors, allCentresOnMirrors = false, glide = false }) {
  if (n === 1) return mirrors ? (glide ? '*x' : '**') : glide ? 'xx' : 'o';
  if (n === 2) {
    if (mirrors === 2) return allCentresOnMirrors ? '*2222' : '2*22';
    if (mirrors === 1) return '22*';
    return glide ? '22x' : '2222';
  }
  if (n === 3) return mirrors ? (allCentresOnMirrors ? '*333' : '3*3') : '333';
  if (n === 4) return mirrors ? (allCentresOnMirrors ? '*442' : '4*2') : '442';
  if (n === 6) return mirrors ? '*632' : '632';
  throw new RangeError(`a wallpaper pattern has no turn of order ${n}`);
}
/** One feature set for each leaf of the identification order. */
export const FLOWCHART = Object.freeze([
  { rotation: 1, mirrors: 0 }, { rotation: 1, mirrors: 0, glide: true }, { rotation: 1, mirrors: 1, glide: true }, { rotation: 1, mirrors: 1 },
  { rotation: 2, mirrors: 0 }, { rotation: 2, mirrors: 0, glide: true }, { rotation: 2, mirrors: 1 },
  { rotation: 2, mirrors: 2, allCentresOnMirrors: false }, { rotation: 2, mirrors: 2, allCentresOnMirrors: true },
  { rotation: 3, mirrors: 0 }, { rotation: 3, mirrors: 1 }, { rotation: 3, mirrors: 1, allCentresOnMirrors: true },
  { rotation: 4, mirrors: 0 }, { rotation: 4, mirrors: 2 }, { rotation: 4, mirrors: 2, allCentresOnMirrors: true },
  { rotation: 6, mirrors: 0 }, { rotation: 6, mirrors: 2, allCentresOnMirrors: true },
].map(Object.freeze));
/** Everyday patterns read by eye (colours ignored). The running-bond brick wall has half turns on the mortar lines, off every mirror. */
export const PATTERNS = Object.freeze({
  chessboard: Object.freeze({ rotation: 4, mirrors: 2, allCentresOnMirrors: true }),
  honeycomb: Object.freeze({ rotation: 6, mirrors: 2, allCentresOnMirrors: true }),
  brick: Object.freeze({ rotation: 2, mirrors: 2, allCentresOnMirrors: false }),
});

/** The seven frieze groups (one translation direction). */
export const friezes = () => ['∞∞', '∞x', '*∞∞', '∞*', '22∞', '2*∞', '*22∞'];

/** Penrose kites and darts after k inflations from one kite: kite → 2 kites + 1 dart, dart → 1 kite + 1 dart. */
export function penroseCounts(k) {
  let kites = 1; let darts = 0;
  for (let i = 0; i < k; i += 1) [kites, darts] = [2 * kites + darts, kites + darts];
  return { kites, darts, ratio: kites / darts };
}

/**
 * A unit square whose bottom edge is pushed by bumps [x, dy]; with copy the top edge gets the same bumps (the pairing
 * translation), so what the tile loses below it gains above. Without copy the top edge stays straight.
 */
export function deformTile(bumps, { copy = true } = {}) {
  const top = copy ? bumps.map(([x, y]) => [x, 1 + y]).reverse() : [];
  return [[0, 0], ...bumps.map(([x, y]) => [x, y]), [1, 0], [1, 1], ...top, [0, 1]];
}
/** Areas of count tiles deformed by four seeded bumps each (heights in [−0.3, 0.3)). */
export function seededDeformations(count, seed = 7) {
  const rnd = lcg(seed); const out = [];
  for (let t = 0; t < count; t += 1) {
    const bumps = [0, 1, 2, 3].map((i) => [0.15 + 0.17 * i, rnd() * 0.6 - 0.3]);
    out.push(area(deformTile(bumps)));
  }
  return out;
}

/** The half turn about the cell's centre sends the interlocking figure (geb/tiling.js) onto the ground, vertex for vertex. */
export function colourReversing({ seed = 0, cell = 100, bump = 0.28 } = {}) {
  const t = interlock({ cell, bump, seed });
  const turn = ([x, y]) => [cell - x, cell - y];
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6;
  const onto = (A, B) => A.every((p) => B.some((q) => near(turn(p), q)));
  return {
    swaps: onto(t.figure, t.ground) && onto(t.ground, t.figure),
    figureArea: area(t.figure), groundArea: area(t.ground), cellArea: cell * cell,
  };
}
