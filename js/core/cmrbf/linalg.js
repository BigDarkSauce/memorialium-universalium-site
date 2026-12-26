/**
 * Vectors and matrices of the CMRB foundations book (stations rf06 `vectors`, rf07 `matrices`, rf08 `phase`; imported by
 * rf09 to rf24). Pure: no DOM, no random source, no clock; inputs are never mutated.
 *
 *   add, scale, dot, norm(v, p), normalize(v, p), cosine, project(u, d), fuzzyAnd     vectors (rf06)
 *   matVec, matMul, transpose, det2, trace2, eig2, solve2                              matrices (rf07)
 *   classify2(M), jacobian(f, x, h)                                                   rest points (rf08)
 *   symEigen(M), powerIteration(M)                                                    symmetric n x n spectra (Jacobi
 *                                                                                      rotations; power iteration as
 *                                                                                      the independent check)
 *
 * Vectors are number arrays, matrices arrays of rows. Lengths are checked: a mismatch throws a RangeError rather than
 * reading undefined as NaN.
 */

/** @typedef {number[]} Vec */
/** @typedef {number[][]} Mat */

function sameLength(u, v, what) {
  if (!Array.isArray(u) || !Array.isArray(v) || u.length !== v.length) {
    throw new RangeError(`${what}: lengths differ (${u?.length} and ${v?.length})`);
  }
}

function square2(M, what) {
  if (!Array.isArray(M) || M.length !== 2 || M[0].length !== 2 || M[1].length !== 2) throw new RangeError(`${what}: needs a 2 x 2 matrix`);
}

// ---------------------------------------------------------------- vectors (rf06)

/** u + v. @param {Vec} u @param {Vec} v @returns {Vec} */
export function add(u, v) {
  sameLength(u, v, 'add');
  return u.map((x, i) => x + v[i]);
}

/** k v. @param {number} k @param {Vec} v @returns {Vec} */
export function scale(k, v) {
  return v.map((x) => k * x);
}

/** u . v = sum u_i v_i ((3, 4).(1, 2) = 11). @param {Vec} u @param {Vec} v @returns {number} */
export function dot(u, v) {
  sameLength(u, v, 'dot');
  let s = 0;
  for (let i = 0; i < u.length; i++) s += u[i] * v[i];
  return s;
}

/**
 * The p-length (sum |v_i|^p)^(1/p); p = Infinity is the largest |v_i|. (1, 2, 1): 4, 2.449, 2 for p = 1, 2, Infinity.
 * Values of p below 1 are allowed so that a film can show they break the triangle inequality (they are not norms).
 * @param {Vec} v @param {number} [p] @returns {number}
 */
export function norm(v, p = 2) {
  if (p === Infinity) return v.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  if (!(p > 0)) throw new RangeError(`norm: p must be positive, got ${p}`);
  if (p === 2) return Math.sqrt(dot(v, v));
  if (p === 1) return v.reduce((s, x) => s + Math.abs(x), 0);
  return Math.pow(v.reduce((s, x) => s + Math.abs(x) ** p, 0), 1 / p);
}

/**
 * v divided by its p-length: unit sum for p = 1 ((0.25, 0.5, 0.25)), unit length for p = 2 ((0.408, 0.816, 0.408)).
 * The zero vector has no direction and throws.
 * @param {Vec} v @param {number} [p] @returns {Vec}
 */
export function normalize(v, p = 2) {
  const n = norm(v, p);
  if (n === 0) throw new RangeError('normalize: the zero vector has no direction');
  return v.map((x) => x / n);
}

/** cos of the angle between u and v (0.9839 for (3, 4) and (1, 2)); throws on a zero vector. @param {Vec} u @param {Vec} v @returns {number} */
export function cosine(u, v) {
  const nu = norm(u), nv = norm(v);
  if (nu === 0 || nv === 0) throw new RangeError('cosine: a zero vector has no angle');
  return dot(u, v) / (nu * nv);
}

/** The component of u along d: (u.d / d.d) d ((3, 4) onto (1, 1) is (3.5, 3.5)). @param {Vec} u @param {Vec} d @returns {Vec} */
export function project(u, d) {
  const dd = dot(d, d);
  if (dd === 0) throw new RangeError('project: cannot project onto the zero vector');
  return scale(dot(u, d) / dd, d);
}

/** The fuzzy AND: (u AND v)_i = min(u_i, v_i); the set intersection for binary vectors. @param {Vec} u @param {Vec} v @returns {Vec} */
export function fuzzyAnd(u, v) {
  sameLength(u, v, 'fuzzyAnd');
  return u.map((x, i) => Math.min(x, v[i]));
}

// ---------------------------------------------------------------- matrices (rf07)

/** M v (rows times the vector; the shear [[1,1],[0,1]] sends (3, 4) to (7, 4)). @param {Mat} M @param {Vec} v @returns {Vec} */
export function matVec(M, v) {
  return M.map((row) => dot(row, v));
}

/** Transpose. @param {Mat} M @returns {Mat} */
export function transpose(M) {
  return M[0].map((_, j) => M.map((row) => row[j]));
}

/** A B, row by column ((AB) e_j = A (B e_j)). @param {Mat} A @param {Mat} B @returns {Mat} */
export function matMul(A, B) {
  if (A[0].length !== B.length) throw new RangeError(`matMul: ${A.length} x ${A[0].length} times ${B.length} x ${B[0].length}`);
  const cols = transpose(B);
  return A.map((row) => cols.map((c) => dot(row, c)));
}

/** ad - bc, the signed area of the image of the unit square. @param {Mat} M @returns {number} */
export function det2(M) {
  square2(M, 'det2');
  return M[0][0] * M[1][1] - M[0][1] * M[1][0];
}

/** a + d. @param {Mat} M @returns {number} */
export function trace2(M) {
  square2(M, 'trace2');
  return M[0][0] + M[1][1];
}

/** Solves M x = b by the inverse formula; a singular M (det 0, parallel rows) throws. @param {Mat} M @param {Vec} b @returns {Vec} */
export function solve2(M, b) {
  const d = det2(M);
  if (d === 0) throw new RangeError('solve2: the matrix is singular (det 0)');
  return [(b[0] * M[1][1] - M[0][1] * b[1]) / d, (M[0][0] * b[1] - b[0] * M[1][0]) / d];
}

/** Unit vector with its first non-negligible component positive (a fixed sign so that films and tests agree). */
function unitSigned(v) {
  const n = norm(v);
  const k = Math.abs(v[0]) > 1e-12 * n ? Math.sign(v[0]) : Math.sign(v[1]) || 1;
  return v.map((x) => (k * x) / n);
}

/**
 * Null direction of M - lambda I: perpendicular to its larger row, or null when M - lambda I vanishes (every direction).
 * @param {Mat} M @param {number} lambda @param {number} tol @returns {Vec | null}
 */
function nullDirection(M, lambda, tol) {
  const r0 = [M[0][0] - lambda, M[0][1]], r1 = [M[1][0], M[1][1] - lambda];
  const row = norm(r0) >= norm(r1) ? r0 : r1;
  if (norm(row) <= tol) return null;
  return unitSigned([row[1], -row[0]]);
}

/**
 * Eigenvalues of a 2 x 2 matrix from the characteristic polynomial lambda^2 - trace lambda + det, with unit eigenvectors.
 * Real: { real: true, values: [l1 >= l2], vectors: [v1, v2] }; a repeated root with a single direction (the shear) gives
 * vectors [v, null], a scalar matrix [e1, e2]. Complex: { real: false, re, im > 0, values: [{ re, im }, { re, im: -im }] }.
 * Q = [[2,1],[1,2]]: 3, 1; the rotation [[0,-1],[1,0]]: 0 ± 1i; the shear: 1, 1.
 * @param {Mat} M
 */
export function eig2(M) {
  const t = trace2(M), d = det2(M);
  const disc = t * t - 4 * d;
  const tol = 1e-12 * Math.max(1, t * t, Math.abs(d));
  if (Math.abs(disc) <= tol) {
    const l = t / 2;
    const v = nullDirection(M, l, Math.sqrt(tol));
    return { real: true, values: [l, l], vectors: v ? [v, null] : [[1, 0], [0, 1]], repeated: true };
  }
  if (disc > 0) {
    const s = Math.sqrt(disc);
    // the larger-magnitude root first by the stable formula, the other from the product of the roots
    const big = t >= 0 ? (t + s) / 2 : (t - s) / 2;
    const small = big !== 0 ? d / big : 0;
    const values = big >= small ? [big, small] : [small, big];
    return { real: true, values, vectors: values.map((l) => nullDirection(M, l, 0) ?? [1, 0]), repeated: false };
  }
  const re = t / 2, im = Math.sqrt(-disc) / 2;
  return { real: false, re, im, values: [{ re, im }, { re, im: -im }] };
}

/**
 * Type of the rest point of x' = M x by the trace-determinant plane: 'saddle'; 'stable node' / 'unstable node';
 * 'stable degenerate node' (a repeated eigenvalue with one direction) or 'stable star node' (every direction);
 * 'stable focus' / 'unstable focus'; 'centre'; 'degenerate' when det = 0 (a zero eigenvalue: a line of rest points).
 * Comparisons with zero use a relative tolerance eps, so a numerical Jacobian of a degenerate node is not called a focus.
 * @param {Mat} M @param {number} [eps] @returns {string}
 */
export function classify2(M, eps = 1e-9) {
  const t = trace2(M), d = det2(M);
  const disc = t * t - 4 * d;
  const tol = eps * Math.max(1, t * t, Math.abs(d));
  if (Math.abs(d) <= tol) return 'degenerate';
  if (d < 0) return 'saddle';
  if (Math.abs(t) <= tol) return 'centre';
  const st = t < 0 ? 'stable' : 'unstable';
  if (Math.abs(disc) <= tol) {
    const star = Math.abs(M[0][1]) <= Math.sqrt(tol) && Math.abs(M[1][0]) <= Math.sqrt(tol) && Math.abs(M[0][0] - M[1][1]) <= Math.sqrt(tol);
    return `${st} ${star ? 'star' : 'degenerate'} node`;
  }
  return `${st} ${disc > 0 ? 'node' : 'focus'}`;
}

/**
 * Jacobian of a field f: R^n -> R^n at x by central differences, J_ij = (f_i(x + h e_j) - f_i(x - h e_j)) / 2h.
 * f takes the state only (an autonomous field). Error O(h^2) plus rounding O(eps/h): h = 1e-5 balances them.
 * @param {(x: Vec) => Vec} f @param {Vec} x @param {number} [h] @returns {Mat}
 */
export function jacobian(f, x, h = 1e-5) {
  if (!(h > 0)) throw new RangeError(`jacobian: h must be positive, got ${h}`);
  const n = x.length;
  const cols = [];
  for (let j = 0; j < n; j++) {
    const xp = x.slice(), xm = x.slice();
    xp[j] += h; xm[j] -= h;
    const fp = f(xp), fm = f(xm);
    cols.push(fp.map((v, i) => (v - fm[i]) / (2 * h)));
  }
  return transpose(cols);
}

// ---------------------------------------------------------------- symmetric spectra

const JACOBI_SWEEPS = 100;

/**
 * Eigenvalues and orthonormal eigenvectors of a symmetric matrix by cyclic Jacobi rotations (each rotation zeroes one
 * off-diagonal pair). Values sorted from largest to smallest, vectors[i] belongs to values[i].
 * @param {Mat} M symmetric @returns {{ values: number[], vectors: Vec[] }}
 */
export function symEigen(M) {
  const n = M.length;
  for (let i = 0; i < n; i++) {
    if (M[i].length !== n) throw new RangeError('symEigen: needs a square matrix');
    for (let j = 0; j < i; j++) if (Math.abs(M[i][j] - M[j][i]) > 1e-12 * (1 + Math.abs(M[i][j]))) throw new RangeError('symEigen: the matrix is not symmetric');
  }
  const A = M.map((r) => r.slice());
  const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  const scaleOf = Math.sqrt(A.reduce((s, r) => s + r.reduce((t, x) => t + x * x, 0), 0)) || 1;
  for (let sweep = 0; sweep < JACOBI_SWEEPS; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
    if (Math.sqrt(off) <= 1e-15 * scaleOf) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (A[p][q] === 0) continue;
      const theta = (A[q][q] - A[p][p]) / (2 * A[p][q]);
      const tt = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
      const c = 1 / Math.sqrt(tt * tt + 1), s = tt * c;
      for (let k = 0; k < n; k++) {
        const akp = A[k][p], akq = A[k][q];
        A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq;
      }
      for (let k = 0; k < n; k++) {
        const apk = A[p][k], aqk = A[q][k];
        A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk;
      }
      for (let k = 0; k < n; k++) {
        const vkp = V[k][p], vkq = V[k][q];
        V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq;
      }
    }
  }
  const order = A.map((r, i) => i).sort((i, j) => A[j][j] - A[i][i]);
  return {
    values: order.map((i) => A[i][i]),
    vectors: order.map((i) => unitSigned(V.map((row) => row[i]))),
  };
}

/**
 * The eigenvalue of largest magnitude by repeated multiplication from a fixed start (an independent check of symEigen).
 * value is the Rayleigh quotient v.Mv of the final unit vector.
 * @param {Mat} M @param {{ iterations?: number, start?: Vec }} [o] @returns {{ value: number, vector: Vec }}
 */
export function powerIteration(M, { iterations = 1000, start } = {}) {
  let v = normalize(start ?? M.map((_, i) => 1 + i / M.length));
  for (let k = 0; k < iterations; k++) v = normalize(matVec(M, v));
  return { value: dot(v, matVec(M, v)), vector: v };
}
