// Geometry helpers, pure (no three.js): parametric bodies and mark shapes as plain arrays, merged by a Builder.
// A part is { p: Float32Array (xyz), n: Float32Array, uv: Float32Array (2 per vertex), i: Uint32Array }.
// All shapes are smooth closed meshes (bodies, tubes, tori) or flat-shaded polyhedra (marks).

const sgn = (v) => (v < 0 ? -1 : 1);
const cr = (w, e) => sgn(w) * Math.abs(w) ** e;

/** Superellipsoid: e1 rounds the poles, e2 the equator. 1 is an ellipsoid, small values approach a box. uv = (height y in object units, angle u). */
export function superellipsoid(hx, hy, hz, e1 = 0.4, e2 = 0.4, nu = 28, nv = 18) {
  const p = []; const n = []; const uv = []; const idx = [];
  for (let j = 0; j <= nv; j += 1) {
    const v = -Math.PI / 2 + (Math.PI * j) / nv; const cv = Math.cos(v); const sv = Math.sin(v);
    for (let i = 0; i <= nu; i += 1) {
      const u = -Math.PI + (2 * Math.PI * i) / nu; const cu = Math.cos(u); const su = Math.sin(u);
      const x = hx * cr(cv, e1) * cr(cu, e2); const y = hy * cr(sv, e1); const z = hz * cr(cv, e1) * cr(su, e2);
      let nx = cr(cv, 2 - e1) * cr(cu, 2 - e2) / hx; let ny = cr(sv, 2 - e1) / hy; let nz = cr(cv, 2 - e1) * cr(su, 2 - e2) / hz;
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      p.push(x, y, z); n.push(nx, ny, nz); uv.push(y, u);
    }
  }
  for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) {
    const a = j * (nu + 1) + i; const b = a + 1; const c = a + nu + 1; const d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  return { p: Float32Array.from(p), n: Float32Array.from(n), uv: Float32Array.from(uv), i: Uint32Array.from(idx) };
}

/** Flat-shaded polyhedron from vertices and triangles (counter-clockwise from outside). */
export function polyhedron(verts, tris) {
  const p = []; const n = []; const idx = [];
  tris.forEach((t, k) => {
    const [a, b, c] = t.map((i) => verts[i]);
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const l = Math.hypot(...nn) || 1; nn = nn.map((v) => v / l);
    // every polyhedron here is convex and centred on the origin: a normal pointing inward means the winding is reversed
    const flip = nn[0] * (a[0] + b[0] + c[0]) + nn[1] * (a[1] + b[1] + c[1]) + nn[2] * (a[2] + b[2] + c[2]) < 0;
    if (flip) nn = nn.map((v) => -v);
    const tri = flip ? [a, c, b] : [a, b, c];
    for (const q of tri) { p.push(...q); n.push(...nn); }
    idx.push(k * 3, k * 3 + 1, k * 3 + 2);
  });
  return { p: Float32Array.from(p), n: Float32Array.from(n), uv: new Float32Array((p.length / 3) * 2), i: Uint32Array.from(idx) };
}
export function octahedron(hx, hy, hz) {
  const v = [[hx, 0, 0], [-hx, 0, 0], [0, hy, 0], [0, -hy, 0], [0, 0, hz], [0, 0, -hz]];
  return polyhedron(v, [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5]]);
}
export function box(hx, hy, hz) {
  const v = [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz], [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]];
  const q = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]];
  return polyhedron(v, q.flatMap(([a, b, c, d]) => [[a, b, c], [a, c, d]]));
}
/** Prism with a regular polygon base in the xz plane, axis along y. */
export function prism(sides, r, h, rot = 0) {
  const ring = (y) => Array.from({ length: sides }, (_, k) => [r * Math.cos(rot + (2 * Math.PI * k) / sides), y, r * Math.sin(rot + (2 * Math.PI * k) / sides)]);
  const top = ring(h / 2); const bot = ring(-h / 2); const v = [...top, ...bot, [0, h / 2, 0], [0, -h / 2, 0]]; const T = sides * 2; const tris = [];
  for (let k = 0; k < sides; k += 1) {
    const k1 = (k + 1) % sides;
    tris.push([k, sides + k, k1], [k1, sides + k, sides + k1]); // side (outward for counter-clockwise seen from +y... fixed by the winding test below)
    tris.push([T, k1, k], [T + 1, sides + k, sides + k1]);
  }
  return polyhedron(v, tris);
}
/** Torus about the y axis: ring radius R, tube radius t. */
export function torus(R, t, nu = 28, nv = 10) {
  const p = []; const n = []; const uv = []; const idx = [];
  for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) {
    const u = (2 * Math.PI * i) / nu; const v = (2 * Math.PI * j) / nv;
    const cx = Math.cos(u) * R; const cz = Math.sin(u) * R;
    p.push(cx + Math.cos(u) * Math.cos(v) * t, Math.sin(v) * t, cz + Math.sin(u) * Math.cos(v) * t); n.push(Math.cos(u) * Math.cos(v), Math.sin(v), Math.sin(u) * Math.cos(v)); uv.push(0, 0);
  }
  for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = j * (nu + 1) + i; const c = a + nu + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  return { p: Float32Array.from(p), n: Float32Array.from(n), uv: Float32Array.from(uv), i: Uint32Array.from(idx) };
}

// ---- 4x4 matrices as 16 arrays, column-major like three.js -----------------------------------------------------
export const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
/** Matrix with the given basis columns (ax, ay, az) and translation c. */
export const basis = (c, ax, ay, az) => [ax[0], ax[1], ax[2], 0, ay[0], ay[1], ay[2], 0, az[0], az[1], az[2], 0, c[0], c[1], c[2], 1];
/** Orthonormal basis whose y axis is n. */
export function frameFromY(n) {
  const l = Math.hypot(...n) || 1; const y = n.map((v) => v / l); const t = Math.abs(y[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let x = [t[1] * y[2] - t[2] * y[1], t[2] * y[0] - t[0] * y[2], t[0] * y[1] - t[1] * y[0]]; const xl = Math.hypot(...x); x = x.map((v) => v / xl);
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return [x, y, z];
}

/** Collects parts into one indexed geometry: positions and normals transformed, one colour per part. */
export class Builder {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.i = []; this.count = 0; }
  add(part, m, color = [1, 1, 1], uvFn = null) {
    const { p, n, uv, i } = part; const nv = p.length / 3; const base = this.count;
    for (let k = 0; k < nv; k += 1) {
      const x = p[k * 3]; const y = p[k * 3 + 1]; const z = p[k * 3 + 2];
      this.p.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
      const a = n[k * 3]; const b = n[k * 3 + 1]; const c = n[k * 3 + 2];
      this.n.push(m[0] * a + m[4] * b + m[8] * c, m[1] * a + m[5] * b + m[9] * c, m[2] * a + m[6] * b + m[10] * c);
      this.c.push(color[0], color[1], color[2]);
      if (uvFn) this.uv.push(...uvFn(this.p.slice(-3), uv[k * 2], uv[k * 2 + 1])); else this.uv.push(uv[k * 2], uv[k * 2 + 1]);
    }
    for (let k = 0; k < i.length; k += 1) this.i.push(i[k] + base);
    this.count += nv;
  }
  get empty() { return this.count === 0; }
  arrays() { return { p: Float32Array.from(this.p), n: Float32Array.from(this.n), uv: Float32Array.from(this.uv), c: Float32Array.from(this.c), i: (this.count > 65535 ? Uint32Array : Uint16Array).from(this.i) }; }
}

// ---- swept tubes and ribbons (the cartoon) ------------------------------------------------------------------------
const v3sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const v3add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const v3k = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const v3dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const v3x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const v3n = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Catmull-Rom (uniform) through the points, `sub` samples per span; carries a per-point vector (e.g. a strand normal) by linear blend. */
export function spline(points, sub = 4, vecs = null) {
  const n = points.length; const out = []; const ov = [];
  const P = (i) => points[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = P(i - 1); const p1 = P(i); const p2 = P(i + 1); const p3 = P(i + 2);
    for (let s = 0; s < sub; s += 1) {
      const t = s / sub; const t2 = t * t; const t3 = t2 * t;
      out.push([0, 1, 2].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
      if (vecs) ov.push(v3n(v3add(v3k(vecs[i], 1 - t), v3k(vecs[i + 1], t))));
    }
  }
  out.push(points[n - 1]); if (vecs) ov.push(vecs[n - 1]);
  return { pts: out, vecs: vecs ? ov : null };
}

/** Rotation-minimising frames along a polyline (double reflection, Wang et al. 2008); `ups` overrides the normal where given. */
function frames(pts, ups) {
  const n = pts.length; const T = pts.map((_, i) => v3n(v3sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])));
  const N = new Array(n); const B = new Array(n);
  if (ups) {
    for (let i = 0; i < n; i += 1) { let nn = v3sub(ups[i], v3k(T[i], v3dot(ups[i], T[i]))); nn = v3n(nn); N[i] = nn; B[i] = v3x(T[i], nn); }
    return { T, N, B };
  }
  const a = Math.abs(T[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  N[0] = v3n(v3sub(a, v3k(T[0], v3dot(a, T[0])))); B[0] = v3x(T[0], N[0]);
  for (let i = 0; i < n - 1; i += 1) {
    const v1 = v3sub(pts[i + 1], pts[i]); const c1 = v3dot(v1, v1) || 1e-9;
    const rL = v3sub(N[i], v3k(v1, (2 / c1) * v3dot(v1, N[i]))); const tL = v3sub(T[i], v3k(v1, (2 / c1) * v3dot(v1, T[i])));
    const v2 = v3sub(T[i + 1], tL); const c2 = v3dot(v2, v2) || 1e-9;
    N[i + 1] = v3n(v3sub(rL, v3k(v2, (2 / c2) * v3dot(v2, rL)))); B[i + 1] = v3x(T[i + 1], N[i + 1]);
  }
  return { T, N, B };
}

/**
 * Sweep a closed profile along a path, with flat end caps (closed, so the section cap shading works).
 * profile(t, k) -> [u, v] offset in the (N, B) plane for ring k of `sides`, at path fraction t; normalOf(t, k) -> [nu, nv].
 * uv = (arc length from the start in nm, angle around the axis).
 */
export function sweep(pts, sides, profile, normalOf, ups = null) {
  const n = pts.length; const { T, N, B } = frames(pts, ups);
  const p = []; const nm = []; const uv = []; const idx = [];
  let arc = 0;
  for (let i = 0; i < n; i += 1) {
    if (i) arc += Math.hypot(...v3sub(pts[i], pts[i - 1]));
    const t = n > 1 ? i / (n - 1) : 0;
    for (let k = 0; k <= sides; k += 1) {
      const kk = k % sides; const [u, v] = profile(t, kk); const [nu, nv] = normalOf(t, kk);
      p.push(...v3add(pts[i], v3add(v3k(N[i], u), v3k(B[i], v))));
      nm.push(...v3n(v3add(v3k(N[i], nu), v3k(B[i], nv)))); uv.push(arc, (2 * Math.PI * k) / sides);
    }
  }
  for (let i = 0; i < n - 1; i += 1) for (let k = 0; k < sides; k += 1) {
    const a = i * (sides + 1) + k; const b = a + 1; const c = a + sides + 1; const d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  // caps: a centre vertex and a ring with the cap normal
  for (const [i, sgn] of [[0, -1], [n - 1, 1]]) {
    const t = n > 1 ? i / (n - 1) : 0; const base = p.length / 3; const cn = v3k(T[i], sgn);
    p.push(...pts[i]); nm.push(...cn); uv.push(0, -1);
    for (let k = 0; k < sides; k += 1) { const [u, v] = profile(t, k); p.push(...v3add(pts[i], v3add(v3k(N[i], u), v3k(B[i], v)))); nm.push(...cn); uv.push(0, -1); }
    for (let k = 0; k < sides; k += 1) { const a = base + 1 + k; const b = base + 1 + ((k + 1) % sides); if (sgn > 0) idx.push(base, a, b); else idx.push(base, b, a); }
  }
  return { p: Float32Array.from(p), n: Float32Array.from(nm), uv: Float32Array.from(uv), i: Uint32Array.from(idx) };
}
/** Round tube of radius r (or r(t)). */
export function tube(pts, r, sides = 8, ups = null) {
  const R = typeof r === 'function' ? r : () => r;
  return sweep(pts, sides, (t, k) => { const a = (2 * Math.PI * k) / sides; return [Math.cos(a) * R(t), Math.sin(a) * R(t)]; }, (t, k) => { const a = (2 * Math.PI * k) / sides; return [Math.cos(a), Math.sin(a)]; }, ups);
}
/** Flat ribbon (strand): width w(t) along B, thickness th along N; a rounded-rectangle profile of 8 points. */
export function ribbon(pts, w, th, ups) {
  const W = typeof w === 'function' ? w : () => w;
  const prof = [[1, 0.6], [0.6, 1], [-0.6, 1], [-1, 0.6], [-1, -0.6], [-0.6, -1], [0.6, -1], [1, -0.6]]; // (u along N, v along B) unit square-ish
  const nrm = [[1, 0.25], [0.25, 1], [-0.25, 1], [-1, 0.25], [-1, -0.25], [-0.25, -1], [0.25, -1], [1, -0.25]];
  return sweep(pts, 8, (t, k) => [prof[k][0] * th / 2, prof[k][1] * W(t) / 2], (t, k) => nrm[k], ups);
}
