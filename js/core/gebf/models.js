/**
 * Axioms and models (GEB foundations, station gf09; reused by gf10, gf22, gf23). Pure: no DOM, no clock, no randomness.
 *
 * A model of a list of axioms is a structure (fol.js) in which every axiom is true; finding one by exhaustive search
 * over operation tables is how the film shows groups of order 2 and 3 exist. Two geometries in which the parallel
 * postulate fails in opposite ways are computed here: the Poincaré disk (points as [x, y] with x² + y² < 1, curvature
 * −1) and, through geb/geometry.js, the unit sphere. Angles are in degrees, lengths and areas in the model's own metric.
 *
 *   GROUP_AXIOMS, GROUP_SIGNATURE · checkAxioms(axioms, M) -> [{ axiom, holds }] · findModels(axioms, n, sig)
 *     -> { searched, models, classes } (cached) · fourPoint() · cyclicGroup(n), symmetricGroup(n), asStructure(group)
 *   commutingPairs(group) -> { nonCommuting, total }
 *   diskDistance(z, w) · diskAngles(A, B, C) · diskTriangle(A, B, C) -> { sides, angles, sum, area } · diskLine(z, w)
 *   diskAreaByIntegration(A, B, C) · sphereAreaByIntegration([[lat, lon] x3])   (independent checks of the two)
 */
import * as F from './fol.js';
import * as geo from '../geb/geometry.js';

const DEG = 180 / Math.PI;

/** Group axioms in the signature {·} alone: associativity; an identity with inverses for every element. */
export const GROUP_AXIOMS = Object.freeze([
  '∀x ∀y ∀z (((x · y) · z) = (x · (y · z)))',
  '∃e (∀x ((e · x) = x ∧ (x · e) = x) ∧ ∀x ∃y ((x · y) = e ∧ (y · x) = e))',
]);
export const GROUP_SIGNATURE = Object.freeze({ constants: [], functions: Object.freeze({ '·': 2 }), predicates: {} });

/**
 * One lamp per axiom.
 * @param {(string|object)[]} axioms
 * @param {object} M a structure (fol.structure)
 * @returns {{ axiom: string, holds: boolean }[]}
 */
export function checkAxioms(axioms, M) {
  return axioms.map((a) => { const f = F.parse(a); return { axiom: F.show(f), holds: F.evaluate(f, M) }; });
}

const permutations = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));

/** A key for a structure on 0..n−1 that is the same for isomorphic structures (least relabelled table over all n! maps). */
function canonicalKey(M, sig, n) {
  const fns = Object.entries(sig.functions ?? {}); const preds = Object.entries(sig.predicates ?? {}); const consts = sig.constants ?? [];
  let best = null;
  for (const p of permutations(Array.from({ length: n }, (_, k) => k))) {
    const inv = []; p.forEach((v, k) => { inv[v] = k; });
    const parts = [];
    for (const c of consts) parts.push(p[M.constants[c]]);
    for (const [name, ar] of fns) for (const tp of F.assignments(Array.from({ length: ar }, (_, k) => String(k)), M.domain)) {
      const args = Object.values(tp).map((x) => inv[x]);
      parts.push(p[M.functions[name](...args)]);
    }
    for (const [name, ar] of preds) for (const tp of F.assignments(Array.from({ length: ar }, (_, k) => String(k)), M.domain)) {
      parts.push(M.predicates[name](...Object.values(tp).map((x) => inv[x])) ? 1 : 0);
    }
    const key = parts.join(',');
    if (best === null || key < best) best = key;
  }
  return best;
}

const modelCache = new Map();
/**
 * Every structure on {0..n−1} for the signature that satisfies all the axioms, and the isomorphism classes among them.
 * Exhaustive (n^(n^2) tables for one binary operation: 16 for n = 2, 19683 for n = 3). Cached: the same object returns.
 */
export function findModels(axioms, n, sig) {
  const fs = axioms.map((a) => F.parse(a));
  const key = `${fs.map(F.show).join('|')}|${n}|${JSON.stringify(sig)}`;
  if (modelCache.has(key)) return modelCache.get(key);
  let searched = 0; const models = []; const classes = new Map();
  for (const S of F.structures(sig, n)) {
    searched += 1;
    if (!fs.every((f) => F.evaluate(f, S))) continue;
    models.push(S);
    const k = canonicalKey(S, sig, n);
    if (!classes.has(k)) classes.set(k, S);
  }
  const out = Object.freeze({ searched, models: Object.freeze(models), classes: Object.freeze([...classes.values()]) });
  modelCache.set(key, out);
  return out;
}

/** The four-point geometry: every pair of points is a line; each axiom checked over its whole finite domain. */
export function fourPoint() {
  const points = [0, 1, 2, 3];
  const lines = [];
  for (let a = 0; a < 4; a += 1) for (let b = a + 1; b < 4; b += 1) lines.push([a, b]);
  const pairChecks = [];
  for (let a = 0; a < 4; a += 1) for (let b = a + 1; b < 4; b += 1) pairChecks.push({ pair: [a, b], lines: lines.filter((l) => l.includes(a) && l.includes(b)).length });
  const parallelChecks = lines.flatMap((l) => points.filter((p) => !l.includes(p)).map((p) => ({
    line: l, point: p, parallels: lines.filter((m) => m.includes(p) && !m.some((q) => l.includes(q))).length,
  })));
  return { points, lines, pairChecks, parallelChecks };
}

/** @typedef {{ elements: any[], op: (a: any, b: any) => any, name: string }} Group */
/** @returns {Group} */
export const cyclicGroup = (n) => ({ name: `Z${n}`, elements: Array.from({ length: n }, (_, k) => k), op: (a, b) => (a + b) % n });
/** The permutations of 0..n−1 as strings, composed as functions ((p∘q)(x) = p(q(x))). @returns {Group} */
export function symmetricGroup(n) {
  const elements = permutations(Array.from({ length: n }, (_, k) => k)).map((p) => p.join(''));
  const op = (p, q) => [...q].map((x) => p[Number(x)]).join('');
  return { name: `S${n}`, elements, op };
}
/** A group as a fol structure with its operation as the function '·'. */
export const asStructure = (g) => F.structure({ domain: g.elements, functions: { '·': g.op } });
/** Ordered pairs (a, b) with ab ≠ ba, of all n² pairs. */
export function commutingPairs(g) {
  let nonCommuting = 0;
  for (const a of g.elements) for (const b of g.elements) if (g.op(a, b) !== g.op(b, a)) nonCommuting += 1;
  return { nonCommuting, total: g.elements.length ** 2 };
}

// ---------- the Poincaré disk ----------
const norm2 = (z) => z[0] * z[0] + z[1] * z[1];
const inDisk = (z) => { if (!(norm2(z) < 1)) throw new RangeError(`the point ${z} is not inside the unit disk`); };

/** Hyperbolic distance in the disk (curvature −1): 2 asinh(|z − w| / √((1 − |z|²)(1 − |w|²))); from 0 to r it is 2 artanh r. */
export function diskDistance(z, w) {
  inDisk(z); inDisk(w);
  const d = Math.hypot(z[0] - w[0], z[1] - w[1]);
  return 2 * Math.asinh(d / Math.sqrt((1 - norm2(z)) * (1 - norm2(w))));
}

/** The angle opposite side z between sides x and y, by the hyperbolic law of cosines, in degrees. */
const lawAngle = (x, y, z) => Math.acos(Math.min(1, Math.max(-1, (Math.cosh(x) * Math.cosh(y) - Math.cosh(z)) / (Math.sinh(x) * Math.sinh(y))))) * DEG;

/** The three angles at A, B, C of the hyperbolic triangle, from its side lengths. */
export function diskAngles(A, B, C) {
  const a = diskDistance(B, C); const b = diskDistance(A, C); const c = diskDistance(A, B);
  return [lawAngle(b, c, a), lawAngle(a, c, b), lawAngle(a, b, c)];
}

/** Sides [a = |BC|, b = |AC|, c = |AB|], angles at A, B, C, their sum, and the area (the defect π − sum, in radians). */
export function diskTriangle(A, B, C) {
  const sides = [diskDistance(B, C), diskDistance(A, C), diskDistance(A, B)];
  const angles = diskAngles(A, B, C);
  const sum = angles[0] + angles[1] + angles[2];
  return { sides, angles, sum, area: Math.PI - sum / DEG };
}

/** The hyperbolic line through z and w: a diameter, or the circle arc through both that meets the rim at right angles. */
export function diskLine(z, w) {
  inDisk(z); inDisk(w);
  const cross = z[0] * w[1] - z[1] * w[0];
  if (Math.abs(cross) < 1e-12) {
    const p = norm2(z) > norm2(w) ? z : w;
    return { kind: 'diameter', direction: Math.atan2(p[1], p[0]) };
  }
  const zs = [z[0] / norm2(z), z[1] / norm2(z)]; // z reflected in the unit circle
  const [ax, ay] = z; const [bx, by] = w; const [cx, cy] = zs;
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
  const ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d;
  const uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d;
  return { kind: 'arc', center: [ux, uy], radius: Math.hypot(ax - ux, ay - uy) };
}

const mobius = (a) => (z) => { // z ↦ (z − a) / (1 − ā z), an isometry of the disk sending a to 0
  const nr = z[0] - a[0]; const ni = z[1] - a[1];
  const dr = 1 - (a[0] * z[0] + a[1] * z[1]); const di = -(a[0] * z[1] - a[1] * z[0]);
  const q = dr * dr + di * di;
  return [(nr * dr + ni * di) / q, (ni * dr - nr * di) / q];
};
const simpson = (f, a, b, n = 2000) => {
  const h = (b - a) / n; let s = f(a) + f(b);
  for (let k = 1; k < n; k += 1) s += (k % 2 ? 4 : 2) * f(a + k * h);
  return (s * h) / 3;
};

/**
 * The hyperbolic area of the triangle by integrating the area element 4 dx dy / (1 − |z|²)², after an isometry puts A
 * at the centre: the two sides from A become radii and the area is ∫ 2ρ(θ)² / (1 − ρ(θ)²) dθ to the third side.
 * Independent of diskAngles, so Gauss-Bonnet (area = defect) is a real check. The vertex put at the centre is the one
 * whose two radii span the narrowest angle there (a wide vertex makes rays graze the third side and slows the rule).
 */
export function diskAreaByIntegration(A, B, C) {
  const tries = [areaFrom(A, B, C), areaFrom(B, C, A), areaFrom(C, A, B)];
  return tries.reduce((best, t) => (t.span < best.span ? t : best)).area;
}

function areaFrom(A, B, C) {
  const m = mobius(A); const b = m(B); const c = m(C);
  const tb = Math.atan2(b[1], b[0]); let tc = Math.atan2(c[1], c[0]);
  if (tc - tb > Math.PI) tc -= 2 * Math.PI; if (tb - tc > Math.PI) tc += 2 * Math.PI;
  const L = diskLine(b, c);
  const rho = (t) => {
    const u = [Math.cos(t), Math.sin(t)];
    if (L.kind === 'diameter') return 0;
    const cu = L.center[0] * u[0] + L.center[1] * u[1];
    const k = L.center[0] ** 2 + L.center[1] ** 2 - L.radius ** 2; // = 1 for an orthogonal circle
    return k / (cu + Math.sqrt(cu * cu - k)); // the smaller root, without cancellation
  };
  return { span: Math.abs(tc - tb), area: Math.abs(simpson((t) => { const r = rho(t); return (2 * r * r) / (1 - r * r); }, tb, tc)) };
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crossV = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };

/**
 * The area of a spherical triangle on the unit sphere by integration: A turned to the pole, the sides from A become
 * meridians, and the area is ∫ (1 − cos φ(θ)) dθ to the great circle BC. Independent of the angles (Girard's check).
 */
export function sphereAreaByIntegration(vertices) {
  const [A, B, C] = vertices.map(([la, lo]) => geo.point(la, lo));
  const ez = A; const ex = unit(B.map((x, k) => x - A[k] * dot(A, B))); const ey = crossV(ez, ex);
  const loc = (p) => [dot(p, ex), dot(p, ey), dot(p, ez)];
  const b = loc(B); const c = loc(C);
  const tb = Math.atan2(b[1], b[0]); let tc = Math.atan2(c[1], c[0]);
  if (tc - tb > Math.PI) tc -= 2 * Math.PI; if (tb - tc > Math.PI) tc += 2 * Math.PI;
  const n = crossV(b, c);
  const phi = (t) => { let p = Math.atan2(-n[2], n[0] * Math.cos(t) + n[1] * Math.sin(t)); if (p < 0) p += Math.PI; return p; };
  return Math.abs(simpson((t) => 1 - Math.cos(phi(t)), tb, tc));
}
