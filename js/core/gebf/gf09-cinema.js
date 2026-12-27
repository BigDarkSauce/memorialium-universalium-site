/**
 * Station gf09 of the GEB foundations (axioms and models): the few computations its films need beyond js/core/gebf/models.js,
 * js/core/gebf/hilbert.js and js/core/geb/geometry.js. Pure: no DOM, no clock, no randomness.
 *
 *   tableCount(n)            -> BigInt n^(n²), the binary operation tables on n elements
 *   sci(big, digits)         -> '2.98 × 10¹⁷' (half-up on the decimal value)
 *   meetHeight(ab)           -> the height of the point where the circles of Euclid's first proposition meet
 *   fanMisses(P, k)          -> the k disk lines through P (directions 0°, 180°/k, ...) and which miss the horizontal diameter
 *   orthogonalGap(z, w)      -> |c|² − R² − 1 for the disk line through z and w (0 when the arc meets the rim at right angles)
 *   crossings(a, b)          -> the two points where the great circles with poles a and b cross (antipodes)
 *   greatCirclesThrough(a, b)-> how many great circles pass through two points: 1, or Infinity for opposite points
 *   holdSums({ r, lat })     -> the hold's two triangles: the disk's 0, r, r·e^{iπ/3} and the globe's pole, (lat, 0°), (lat, 90°)
 *   dyadics(n), rationals(n) -> the first n dyadic rationals and the first n rationals in (0, 1), as [p, q], in list order
 *   backAndForth(A, B, steps)-> the back-and-forth matching of two lists of rationals, step by step (Cantor's argument)
 *   explosionDerivation()    -> from p and ¬p, q in seven lines, written for geb/logic.js checkDerivation
 */
import * as M from './models.js';
import * as H from './hilbert.js';
import * as geo from '../geb/geometry.js';
import { halfUp } from '../cmrb/round.js';

/** The number of binary operation tables on n elements, n^(n²), exactly. */
export const tableCount = (n) => BigInt(n) ** BigInt(n * n);

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** A large whole number in scientific form with `digits` significant figures, half up: 298023223876953125 -> '2.98 × 10¹⁷'. */
export function sci(big, digits = 3) {
  const s = BigInt(big).toString(); const e = s.length - 1;
  const lead = Number(`${s[0]}.${s.slice(1, digits + 2)}`);
  let m = halfUp(lead, digits - 1); let k = e;
  if (m >= 10) { m /= 10; k += 1; }
  return `${m.toFixed(digits - 1)} × 10${[...String(k)].map((c) => SUP[c]).join('')}`;
}

/** Circles about A = (0, 0) and B = (ab, 0) of radius ab meet at (ab/2, h): h and h². */
export function meetHeight(ab = 1) {
  const h2 = ab * ab - (ab / 2) ** 2;
  return { x: ab / 2, h: Math.sqrt(h2), h2 };
}

/**
 * The disk lines through P in k directions (0°, 180°/k, ...), and whether each misses the line y = 0 (a diameter) inside
 * the disk. An arc orthogonal to the rim with centre c and radius R crosses y = 0 where x² − 2cₓx + |c|² − R² = 0; the two
 * roots multiply to |c|² − R² = 1, so one lies inside the disk unless the roots are not real (R² < c_y²): then it misses.
 */
export function fanMisses(P, k = 12) {
  const lines = Array.from({ length: k }, (_, i) => {
    const a = (Math.PI * i) / k; const Q = [P[0] + 0.05 * Math.cos(a), P[1] + 0.05 * Math.sin(a)];
    const L = M.diskLine(P, Q);
    const misses = L.kind === 'diameter' ? Math.abs(Math.sin(L.direction)) < 1e-12 : L.radius ** 2 < L.center[1] ** 2;
    return { deg: (180 * i) / k, line: L, misses };
  });
  return { lines, misses: lines.filter((l) => l.misses).length, meets: lines.filter((l) => !l.misses).length };
}

/** How far the disk line through z and w is from meeting the rim at right angles: |c|² − R² − 1 (0 for a true line). */
export function orthogonalGap(z, w) {
  const L = M.diskLine(z, w);
  return L.kind === 'diameter' ? 0 : L.center[0] ** 2 + L.center[1] ** 2 - L.radius ** 2 - 1;
}

const crossV = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** The great circles whose poles are a and b ([lat, lon]) cross at ±(a × b)/|a × b|: returns both as [lat, lon]. */
export function crossings(a, b) {
  const n = crossV(geo.point(...a), geo.point(...b)); const l = Math.hypot(...n);
  if (l < 1e-12) throw new RangeError('the same great circle');
  const u = n.map((x) => x / l);
  const toLL = (v) => [Math.asin(Math.max(-1, Math.min(1, v[2]))) * (180 / Math.PI), Math.atan2(v[1], v[0]) * (180 / Math.PI)];
  return [toLL(u), toLL(u.map((x) => -x))];
}

/**
 * How many great circles pass through the points a and b ([lat, lon]): a great circle is a plane through the centre, so its
 * normal is perpendicular to both. If a × b ≠ 0 the normal is ±(a × b): exactly one circle. If a = −b (opposite points)
 * every normal perpendicular to a will do: endlessly many (normals gives twelve of them, 15° apart, for checking).
 */
export function greatCirclesThrough(a, b) {
  const A = geo.point(...a); const B = geo.point(...b); const n = crossV(A, B); const l = Math.hypot(...n);
  if (l > 1e-9) return { count: 1, normals: [n.map((x) => x / l)] };
  const dotAB = A[0] * B[0] + A[1] * B[1] + A[2] * B[2];
  if (dotAB > 0) throw new RangeError('the same point');
  const e = Math.abs(A[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]; const u0 = crossV(A, e); const lu = Math.hypot(...u0); const u = u0.map((x) => x / lu); const v = crossV(A, u);
  return { count: Infinity, normals: Array.from({ length: 12 }, (_, k) => { const t = (Math.PI * k) / 12; return u.map((x, i) => x * Math.cos(t) + v[i] * Math.sin(t)); }) };
}

/** The hold: the disk triangle 0, r, r·e^{iπ/3} and the globe triangle pole, (lat, 0°), (lat, 90°), each with its angles and sum. */
export function holdSums({ r, lat }) {
  const d = M.diskTriangle([0, 0], [r, 0], [r * Math.cos(Math.PI / 3), r * Math.sin(Math.PI / 3)]);
  const g = geo.sphericalAngles([[90, 0], [lat, 0], [lat, 90]]);
  return { disk: { angles: d.angles, sum: d.sum }, globe: { angles: g, sum: geo.angleSum(g) } };
}
export const HOLD_GOAL = Object.freeze({ diskBelow: 120, globeAbove: 240 });
export const holdWon = (s) => { const h = holdSums(s); return h.disk.sum < HOLD_GOAL.diskBelow && h.globe.sum > HOLD_GOAL.globeAbove; };

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** The first n dyadic rationals in (0, 1): 1/2, 1/4, 3/4, 1/8, 3/8, ... */
export function dyadics(n) {
  const out = [];
  for (let q = 2; out.length < n; q *= 2) for (let p = 1; p < q && out.length < n; p += 2) out.push([p, q]);
  return out;
}
/** The first n rationals in (0, 1) in lowest terms, by denominator: 1/2, 1/3, 2/3, 1/4, 3/4, 1/5, ... */
export function rationals(n) {
  const out = [];
  for (let q = 2; out.length < n; q += 1) for (let p = 1; p < q && out.length < n; p += 1) if (gcd(p, q) === 1) out.push([p, q]);
  return out;
}
export const cmp = (a, b) => a[0] * b[1] - b[0] * a[1];
const same = (a, b) => cmp(a, b) === 0;
export const showQ = ([p, q]) => `${p}/${q}`;

/**
 * Cantor's back-and-forth between two lists of rationals (both dense without endpoints in (0, 1)): at an even step take the
 * first element of A not yet matched and match it with the first element of B lying in the same gap of the matching so far
 * (above all, below all, or between two matched neighbours); at an odd step the same from B's side. Returns the steps.
 */
export function backAndForth(A, B, steps) {
  const pairs = []; const out = [];
  const gapOf = (x, side) => {
    const below = pairs.filter((p) => cmp(p[side], x) < 0).sort((u, v) => cmp(v[side], u[side]))[0];
    const above = pairs.filter((p) => cmp(p[side], x) > 0).sort((u, v) => cmp(u[side], v[side]))[0];
    return { below, above, kind: !below && !above ? 'first' : !below ? 'below all' : !above ? 'above all' : 'between' };
  };
  for (let s = 0; s < steps; s += 1) {
    const from = s % 2 === 0 ? 0 : 1; const to = 1 - from; const list = from === 0 ? A : B; const other = from === 0 ? B : A;
    const x = list.find((v) => !pairs.some((p) => same(p[from], v)));
    if (!x) throw new RangeError('the list ran out: lengthen it');
    const g = gapOf(x, from);
    const y = other.find((v) => !pairs.some((p) => same(p[to], v)) && (!g.below || cmp(g.below[to], v) < 0) && (!g.above || cmp(v, g.above[to]) < 0));
    if (!y) throw new RangeError(`no partner in the gap at step ${s + 1}: lengthen the lists`);
    const pair = from === 0 ? [x, y] : [y, x]; pairs.push(pair);
    out.push({ step: s + 1, side: from === 0 ? 'forth' : 'back', pair, gap: g.kind });
  }
  return out;
}

/** From p and ¬p, q, in seven lines of the ch04-style Hilbert system (hilbert.explode), in geb/logic.js checkDerivation's form. */
export function explosionDerivation(A = 'p', B = 'q') {
  const lines = H.explode(A, B).map((l) => ({ f: H.show(l.f), by: l.by === 'hyp' ? 'premise' : l.by === 'MP' ? 'mp' : l.by, ...(l.from ? { from: l.from } : {}) }));
  return { axioms: { K: H.SCHEMAS.K, N: H.SCHEMAS.N }, lines };
}
