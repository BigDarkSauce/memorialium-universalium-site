/**
 * Station rf07 of the CMRB foundations (book cmrbf), "Matrices, linear maps and eigenvalues": the few computations its films
 * need that linalg.js and the cmrb cores do not already provide. Pure: no DOM, no clock; the only random source is a seeded
 * generator, so every sample is the same on every run.
 *
 *   rng(seed)                                a seeded generator (mulberry32)
 *   rot(theta), scaling(a, d), shearX(k)     the three building maps as matrices
 *   rotatePolar(v, theta)                    a turn computed from the polar angle (atan2, cos, sin), not from a matrix
 *   lerpM(A, B, u)                           a map part way from A to B (the frame moving between two settings)
 *   imageArea(M)                             the signed area of the image of the unit square by the shoelace formula
 *   inverse2(M)                              (1/det) [[d, −b], [−c, a]]; throws when det = 0
 *   surround(n, a, b)                        the on-centre off-surround matrix: a on the diagonal, −b elsewhere
 *   powers(M, v, k)                          v, M v, M² v, …, Mᵏ v by repeated multiplication
 *   powerByEigen(M, v, k)                    Mᵏ v from the eigenbasis: v = Σ cᵢ vᵢ, then Σ cᵢ λᵢᵏ vᵢ (real distinct λ only)
 *   polarDeg(v)                              the direction of v in degrees, in (−180, 180]
 *   cross(r1, r2)                            where two lines a x + b y = c cross ([a, b, c] each), by solving the system
 *   recoverTotal(X, A, B)                    the shunting network's input total from its output total: I = A X/(B − X)
 *   normThenAdd(v, c), addThenNorm(v, c)     two stages in two orders (neither stage is linear)
 */
import { det2, solve2, matVec, eig2, scale, add, norm } from './linalg.js';

/** A seeded generator (mulberry32): the same seed gives the same numbers in [0, 1). @param {number} seed */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0; let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The anticlockwise turn by theta radians: columns (cos, sin) and (−sin, cos). */
export const rot = (theta) => [[Math.cos(theta), -Math.sin(theta)], [Math.sin(theta), Math.cos(theta)]];
/** Stretch x by a and y by d. */
export const scaling = (a, d) => [[a, 0], [0, d]];
/** Slide each point along x by k times its height. */
export const shearX = (k) => [[1, k], [0, 1]];

/** v turned by theta, computed from its length and polar angle (an independent way to turn, used to check matrices). */
export function rotatePolar(v, theta) {
  const r = Math.hypot(v[0], v[1]); const a = Math.atan2(v[1], v[0]) + theta;
  return [r * Math.cos(a), r * Math.sin(a)];
}

/** The map part way (u in 0..1) from A to B, entry by entry. */
export const lerpM = (A, B, u) => A.map((row, i) => row.map((x, j) => x + (B[i][j] - x) * u));

/** Signed area of the image of the unit square (corners 0, M e₁, M e₁ + M e₂, M e₂) by the shoelace formula. */
export function imageArea(M) {
  const c1 = [M[0][0], M[1][0]]; const c2 = [M[0][1], M[1][1]];
  const P = [[0, 0], c1, add(c1, c2), c2];
  let s = 0; for (let i = 0; i < 4; i += 1) { const p = P[i]; const q = P[(i + 1) % 4]; s += p[0] * q[1] - q[0] * p[1]; }
  return s / 2;
}

/** The inverse of a 2 × 2 matrix by the formula (1/det) [[d, −b], [−c, a]]; a singular matrix throws. */
export function inverse2(M) {
  const d = det2(M); if (d === 0) throw new RangeError('inverse2: the matrix is singular (det 0)');
  return [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]];
}

/** The on-centre off-surround matrix of n cells: each excites itself by a and inhibits every other by b. */
export function surround(n, a, b) {
  if (!(Number.isInteger(n) && n >= 2)) throw new RangeError('surround: needs a whole n ≥ 2');
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? a : -b)));
}

/** [v, M v, M² v, …, Mᵏ v], each by one more multiplication. */
export function powers(M, v, k) {
  const out = [v]; for (let i = 0; i < k; i += 1) out.push(matVec(M, out.at(-1))); return out;
}

/** Mᵏ v through the eigenbasis (real, distinct eigenvalues): solve v = c₁ v₁ + c₂ v₂, then c₁ λ₁ᵏ v₁ + c₂ λ₂ᵏ v₂. */
export function powerByEigen(M, v, k) {
  const e = eig2(M); if (!e.real || e.repeated) throw new RangeError('powerByEigen: needs two real, distinct eigenvalues');
  const [v1, v2] = e.vectors; const c = solve2([[v1[0], v2[0]], [v1[1], v2[1]]], v);
  return { coeffs: c, vectors: [v1, v2], values: e.values, result: add(scale(c[0] * e.values[0] ** k, v1), scale(c[1] * e.values[1] ** k, v2)) };
}

/** The direction of v in degrees, in (−180, 180]. */
export const polarDeg = (v) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;

/** Where the lines a₁x + b₁y = c₁ and a₂x + b₂y = c₂ cross; parallel lines (det 0) throw. */
export const cross = (r1, r2) => solve2([[r1[0], r1[1]], [r2[0], r2[1]]], [r1[2], r2[2]]);

/** The input total that gives a shunting output total X (A, B > 0, 0 ≤ X < B): I = A X/(B − X). */
export function recoverTotal(X, A, B) {
  if (!(X >= 0 && X < B)) throw new RangeError('recoverTotal: needs 0 ≤ X < B');
  return (A * X) / (B - X);
}

/** Normalise to unit sum, then add c to every component. */
export const normThenAdd = (v, c) => { const s = norm(v, 1); return v.map((x) => x / s + c); };
/** Add c to every component, then normalise to unit sum. */
export const addThenNorm = (v, c) => { const w = v.map((x) => x + c); const s = norm(w, 1); return w.map((x) => x / s); };
