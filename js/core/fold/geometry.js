// Cartoon geometry of a protein chain, pure (no three.js, no DOM): helices as round tubes on their measured axes,
// strands as flat arrows (width across the sheet, from the sheet normal the data carries), loops as thin tubes on the
// C-alpha trace. Input is one subunit of an mu-fold/1 file (assets/parts/<id>.fold.json); output is plain arrays.
// Shared with the 3D proof (docs/rebuild/look/probe-real/3d/geo.js), which the owner approved on 2026-11-17.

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

/** Sizes in nm. A helix tube is about the radius of the backbone with its side-chain bases; a loop is a thread. */
export const FOLD = Object.freeze({ helixR: 0.3, helixSides: 7, coilR: 0.07, coilSides: 4, strandW: 0.44, strandT: 0.11, headW: 0.78, headLen: 0.42 });

/** Expand an indexed part into flat triangle arrays, appended to sink { p: number[], n: number[] }. */
function append(sink, part) {
  for (let k = 0; k < part.i.length; k += 1) {
    const v = part.i[k];
    sink.p.push(part.p[v * 3], part.p[v * 3 + 1], part.p[v * 3 + 2]);
    sink.n.push(part.n[v * 3], part.n[v * 3 + 1], part.n[v * 3 + 2]);
  }
}

/**
 * The cartoon of one subunit as non-indexed triangles: { solid: { p, n }, loops: { p, n } } (Float32Array each).
 * `solid` is helices and strands (the shape of the fold); `loops` are the threads between them.
 * @param {{ cartoon: { k: 'H'|'E'|'C', p: number[][], nrm?: number[][] }[] }} sub
 */
export function cartoonArrays(sub, f = FOLD) {
  const solid = { p: [], n: [] }; const loops = { p: [], n: [] };
  for (const g of sub.cartoon ?? []) {
    if (!Array.isArray(g.p) || g.p.length < 2) continue;
    if (g.k === 'H') append(solid, tube(g.p, f.helixR, f.helixSides));
    else if (g.k === 'E') {
      const { pts, vecs } = spline(g.p, 1, g.nrm ?? g.p.map(() => [0, 1, 0])); // strand points are a residue apart already
      let L = 0; for (let i = 1; i < pts.length; i += 1) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      const head = Math.min(f.headLen, L * 0.45); const t0 = 1 - head / Math.max(L, 1e-6);
      const w = (t) => (t < t0 ? f.strandW : f.headW * (1 - (t - t0) / Math.max(1 - t0, 1e-6)) + 0.02);
      append(solid, ribbon(pts, w, f.strandT, vecs));
    } else append(loops, tube(g.p, f.coilR, f.coilSides));
  }
  const pack = (s) => ({ p: Float32Array.from(s.p), n: Float32Array.from(s.n) });
  return { solid: pack(solid), loops: pack(loops) };
}

// ---- the textbook diagram: authored shapes placed and sized from measurements (owner-approved, 2026-11-17) ----------
const sgn = (v) => (v < 0 ? -1 : 1);
const cr = (w, e) => sgn(w) * Math.abs(w) ** e;

/** Superellipsoid (indexed): e near 1 an ellipsoid, small values approach a rounded box. */
export function superellipsoid(hx, hy, hz, e1 = 0.4, e2 = 0.4, nu = 24, nv = 14) {
  const p = []; const n = []; const idx = [];
  for (let j = 0; j <= nv; j += 1) {
    const v = -Math.PI / 2 + (Math.PI * j) / nv; const cv = Math.cos(v); const sv = Math.sin(v);
    for (let i = 0; i <= nu; i += 1) {
      const u = -Math.PI + (2 * Math.PI * i) / nu; const cu = Math.cos(u); const su = Math.sin(u);
      p.push(hx * cr(cv, e1) * cr(cu, e2), hy * cr(sv, e1), hz * cr(cv, e1) * cr(su, e2));
      let nx = cr(cv, 2 - e1) * cr(cu, 2 - e2) / hx; let ny = cr(sv, 2 - e1) / hy; let nz = cr(cv, 2 - e1) * cr(su, 2 - e2) / hz;
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; n.push(nx, ny, nz);
    }
  }
  for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = j * (nu + 1) + i; idx.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); }
  return { p: Float32Array.from(p), n: Float32Array.from(n), i: Uint32Array.from(idx) };
}

/** Place an indexed part by an oriented frame (centre c, unit axes ax[0..2]). */
function placed(part, c, ax) {
  const p = new Float32Array(part.p.length); const n = new Float32Array(part.n.length);
  for (let v = 0; v < part.p.length; v += 3) {
    for (let k = 0; k < 3; k += 1) {
      p[v + k] = c[k] + ax[0][k] * part.p[v] + ax[1][k] * part.p[v + 1] + ax[2][k] * part.p[v + 2];
      n[v + k] = ax[0][k] * part.n[v] + ax[1][k] * part.n[v + 1] + ax[2][k] * part.n[v + 2];
    }
  }
  return { p, n, i: part.i };
}

/** Rounding of a lobe by its kind: a membrane body is a rounded slab, an extrinsic domain softer, a thin whole subunit softest. */
function roundingOf(l) {
  if (l.kind === 'tm') return [0.3, 0.3];
  if (l.kind === 'whole') return Math.min(l.h[0], l.h[2]) < 0.7 ? [0.75, 0.75] : [0.6, 0.6];
  return [0.42, 0.42];
}

/** Sizes of the textbook diagram, nm: the 2D proof's vocabulary (docs/rebuild/look/probe-real/diagram.js). */
export const TEXTBOOK = Object.freeze({ pitch: 0.54, amp: 0.2, squiggleR: 0.045, faceLift: 0.03, spineSides: 14 });

/**
 * A rounded box (the Minkowski sum of a box and a sphere of radius r), indexed, centred on the origin. Half extents h.
 * Each face is a grid whose nodes put k samples on every rounded edge, so the flat faces stay flat and the edges round.
 */
export function roundedBox(h, r, k = 3) {
  const rr = Math.max(0.01, Math.min(r, h[0], h[1], h[2]));
  const nodes = (hh) => { const inner = hh - rr; const out = []; for (let i = 0; i <= k; i += 1) out.push(-inner - rr * Math.cos((Math.PI / 2) * (i / k))); out.push(...out.slice(0, -1).map((v) => -v).reverse()); return out; };
  const N = [nodes(h[0]), nodes(h[1]), nodes(h[2])];
  const p = []; const n = []; const idx = [];
  const put = (P) => {
    const q = P.map((v, i) => Math.max(-(h[i] - rr), Math.min(h[i] - rr, v)));
    let d = P.map((v, i) => v - q[i]); const l = Math.hypot(...d) || 1; d = d.map((v) => v / l);
    p.push(q[0] + rr * d[0], q[1] + rr * d[1], q[2] + rr * d[2]); n.push(...d);
  };
  // six faces: axis a fixed at +-h[a], the other two axes u, v run over their nodes
  for (const [ax, sgn] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
    const u = (ax + 1) % 3; const v = (ax + 2) % 3; const base = p.length / 3; const nu = N[u].length; const nv = N[v].length;
    for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const P = [0, 0, 0]; P[ax] = sgn * h[ax]; P[u] = N[u][i]; P[v] = N[v][j]; put(P); }
    for (let j = 0; j < nv - 1; j += 1) for (let i = 0; i < nu - 1; i += 1) {
      const a0 = base + j * nu + i; const a1 = a0 + 1; const b0 = a0 + nu; const b1 = b0 + 1;
      if (sgn > 0) idx.push(a0, a1, b1, a0, b1, b0); else idx.push(a0, b1, a1, a0, b0, b1);
    }
  }
  return { p: Float32Array.from(p), n: Float32Array.from(n), i: Uint32Array.from(idx) };
}

/** A helix squiggle as the 2D proof draws it: a sine of one wave per 0.54 nm, 0.2 nm amplitude, eased in at both ends. */
function squiggle(x, y0, y1, z, t) {
  const len = y1 - y0; const waves = Math.max(2, Math.round(len / t.pitch)); const steps = waves * 8; const pts = [];
  for (let i = 0; i <= steps; i += 1) { const u = i / steps; pts.push([x + Math.sin(u * waves * 2 * Math.PI) * t.amp * Math.min(1, u * 6, (1 - u) * 6), y0 + len * u, z]); }
  return tube(pts, t.squiggleR, 5);
}

/**
 * The textbook diagram of one subunit as non-indexed triangles: { body, lines } ({ p, n } Float32Array each).
 * body: its rounded boxes (sub.book, measured by the build with the 2D proof's rules) or its spine tube.
 * lines: its helices as squiggles on the front and back faces of its membrane body, evenly spaced, as in the 2D proof.
 */
export function textbookArrays(sub, half, t = TEXTBOOK) {
  void half;
  const body = { p: [], n: [] }; const lines = { p: [], n: [] }; const book = sub.book ?? {};
  if (book.spine) append(body, tube(book.spine.p, book.spine.r, t.spineSides));
  for (const b of book.boxes ?? []) append(body, placed(roundedBox(b.h, b.r), b.c, b.ax ?? [[1, 0, 0], [0, 1, 0], [0, 0, 1]]));
  const rows = book.rows;
  if (rows && rows.squiggle) {
    const b = book.boxes[rows.box]; const x0 = b.c[0] - b.h[0]; const w = 2 * b.h[0];
    for (let i = 0; i < rows.n; i += 1) {
      const x = x0 + (w * (i + 0.5)) / rows.n;
      for (const side of [1, -1]) append(lines, squiggle(x, b.c[1] - b.h[1] + 0.3, b.c[1] + b.h[1] - 0.3, b.c[2] + side * (b.h[2] + t.faceLift), t));
    }
  }
  const pack = (q) => ({ p: Float32Array.from(q.p), n: Float32Array.from(q.n) });
  return { body: pack(body), lines: pack(lines) };
}

/** The schematic half-channels (ATP synthase subunit a): a water tube along each path, an arrowhead where protons leave. */
export function channelArrays(channels) {
  const out = { p: [], n: [] };
  for (const c of channels?.paths ?? []) {
    const { pts } = spline(c.p, 8);
    append(out, tube(pts, 0.16, 10));
    const e = c.p[c.p.length - 1]; const f = c.p[c.p.length - 2];
    const L = Math.hypot(e[0] - f[0], e[1] - f[1], e[2] - f[2]) || 1;
    const at = (k) => e.map((v, i) => v + ((e[i] - f[i]) / L) * k);
    append(out, tube([at(-0.02), at(0.13), at(0.27), at(0.4)], (q) => 0.3 * (1 - q) + 0.01, 10));
  }
  return { p: Float32Array.from(out.p), n: Float32Array.from(out.n) };
}

// ---- the approved 2D drawing, extruded (docs/rebuild/look/probe-real/diagram.js drawingOf) ---------------------------
// Every shape comes from the drawing the owner approved; only depth is added, from the chain's own atoms (depth[chain]:
// { zc, zh } the centre and half of its 10th-90th percentile z range; cx, cz its centroid). Nothing is re-authored here.
const U2D = 20; // drawing units per nm in diagram.js: stroke widths there are in drawing units
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

function pushPart(sink, part, rgb) {
  for (let k = 0; k < part.i.length; k += 1) {
    const v = part.i[k];
    sink.p.push(part.p[v * 3], part.p[v * 3 + 1], part.p[v * 3 + 2]);
    sink.n.push(part.n[v * 3], part.n[v * 3 + 1], part.n[v * 3 + 2]);
    sink.c.push(rgb[0], rgb[1], rgb[2]);
  }
}
const sinkOf = () => ({ p: [], n: [], c: [] });
const packed = (q) => ({ p: Float32Array.from(q.p), n: Float32Array.from(q.n), c: Float32Array.from(q.c) });

/** A tube of varying radius along y: rows { y, x0, x1 } give the centre (x0 + x1) / 2 and radius (x1 - x0) / 2 at z. */
function lathe(rows, z, sides = 18) {
  const pts = rows.map((q) => [(q.x0 + q.x1) / 2, q.y, z]);
  const R = rows.map((q) => Math.max(0.05, (q.x1 - q.x0) / 2));
  return tube(pts, (t) => { const f = t * (R.length - 1); const i = Math.min(R.length - 2, Math.floor(f)); const u = f - i; return R[i] * (1 - u) + R[i + 1] * u; }, sides);
}

/**
 * The drawing of one complex as 3D triangles per chain: { byChain: Map(chain -> { body, lines, ghost }), still } where each
 * is { p, n, c }; ghost holds the shapes the drawing marks as behind another (dashed) (c: linear-free 0..1 RGB of the drawing's own fills). `still` holds shapes of no chain (the collar).
 */
export function drawingArrays(drawing, depth, layouts = [{}]) {
  const byChain = new Map(); const still = { body: sinkOf(), lines: sinkOf(), ghost: sinkOf() };
  const slot = (ch) => { if (!ch) return still; if (!byChain.has(ch)) byChain.set(ch, { body: sinkOf(), lines: sinkOf(), ghost: sinkOf() }); return byChain.get(ch); };
  const dz = (ch) => depth[ch] ?? { zc: 0, zh: 0.6, cx: 0, cz: 0 };
  const shapes = drawing.shapes ?? [];
  // the ring's columns stand at their measured places, 80 % of the spacing between neighbours wide, so the 14 stay 14
  const at = placement(shapes, dz, layouts);
  const faceOf = (s) => at.rectOf(s) ?? { lo: dz(s.chain).zc - Math.max(0.3, dz(s.chain).zh), hi: dz(s.chain).zc + Math.max(0.3, dz(s.chain).zh) };
  let colIndex = 0;
  for (const [si, s] of shapes.entries()) {
    const o = slot(s.chain); const d = dz(s.chain);
    if (s.k === 'rect') {
      const zb = at.rects.get(si) ?? { lo: d.zc - Math.max(0.3, d.zh), hi: d.zc + Math.max(0.3, d.zh), y0: s.y0, y1: s.y1 };
      const y0 = zb.y0 ?? s.y0; const y1 = zb.y1 ?? s.y1; const x0 = zb.x0 ?? s.x0; const x1 = zb.x1 ?? s.x1;
      const h = [(x1 - x0) / 2, (y1 - y0) / 2, (zb.hi - zb.lo) / 2];
      const zc = (zb.lo + zb.hi) / 2;
      // a shape the drawing marks as behind another is what the drawing shows: a dashed outline, hiding nothing
      if (s.hidden) { for (const seg of dashedRoundRect(s.x0, s.y0, s.x1, s.y1, Math.min(s.r, h[0], h[1]), zb.hi)) pushPart(o.lines, tube(seg, 0.035, 5), hexRgb(s.stroke)); continue; }
      pushPart(o.body, placed(roundedBox(h, Math.min(s.r, h[0], h[1], Math.max(0.05, h[2]))), [(x0 + x1) / 2, (y0 + y1) / 2, zc], [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), hexRgb(s.fill));
    } else if (s.k === 'squiggle') {
      const fz = faceOf(s); const zf = fz.hi + TEXTBOOK.faceLift; const zb = fz.lo - TEXTBOOK.faceLift;
      const r = (s.sw / U2D) / 2;
      for (const z of [zf, zb]) pushPart(o.lines, squiggleAlong(s.a, s.b, z, r), hexRgb(s.color));
    } else if (s.k === 'tube') {
      const rows = at.tubes.get(si) ?? s.rows;
      if (rows.length >= 2) pushPart(o.body, lathe(rows, d.zc), hexRgb(s.fill));
    } else if (s.k === 'channel') {
      const z = faceOf(s).hi + 0.06;
      pushPart(o.lines, tube(s.pts.map(([x, y]) => [x, y, z]), s.w / 2, 10), hexRgb(s.color));
    } else if (s.k === 'column') {
      const foot = at.cols.get(si); const er = [foot.er[0], 0, foot.er[1]]; const et = [foot.et[0], 0, foot.et[1]];
      const h = [foot.hw, (s.y1 - s.y0) / 2, foot.hr];
      const tone = colIndex % 2 ? s.fill : '#58649a'; colIndex += 1; // two tones, so neighbouring columns read apart
      // a right-handed frame (tangent, up, inward): a mirrored one would turn the box inside out
      pushPart(o.body, placed(roundedBox(h, Math.min(0.5, h[0])), [d.cx, (s.y0 + s.y1) / 2, d.cz], [et, [0, 1, 0], er.map((v) => -v)]), hexRgb(tone));
    } else if (s.k === 'disc') {
      pushPart(o.body, tube([[0, s.y0, 0], [0, (s.y0 + s.y1) / 2, 0], [0, s.y1, 0]], s.r, 40), hexRgb(s.fill));
    }
  }
  const out = new Map(); for (const [k, v] of byChain) out.set(k, { body: packed(v.body), lines: packed(v.lines), ghost: packed(v.ghost) });
  return { byChain: out, still: { body: packed(still.body), lines: packed(still.lines), ghost: packed(still.ghost) } };
}

/**
 * Placement of the textbook's solids, so that no two bodies of different subunits pass through each other in any layout given
 * (layouts: [{ chain: [dx, dy, dz] }], the exact one first). The drawing paints overlapping shapes over each other; in 3D:
 *   1. against the ring's collar (a horizontal disc) a box or a tube gives way along y, as the drawing stacks them (the stalk ends
 *      at the collar's underside, epsilon sits under it);
 *   2. two shapes that overlap in x and y in a layout are kept apart in z, the one the drawing paints first behind, the one it
 *      paints later in front (diagram.js draws back to front), the same in every layout. Boxes give way; tubes, ring columns and the collar are
 *      fixed. A box gives way by trimming its facing side, or, where that would leave it too thin, by moving whole.
 * Iterated until no constraint is violated (or 120 sweeps). Returns { rects: Map(index -> { x0, x1, y0, y1, lo, hi }),
 * tubes: Map(index -> rows), cols: Map(index -> footprint), rectOf(shape) }.
 */
function placement(shapes, dz, layouts = [{}]) {
  const GAP = 0.03;
  const dlt = (L, ch) => (L[ch] ?? [0, 0, 0]);
  const discs = shapes.filter((s) => s.k === 'disc');
  const cols = shapes.filter((q) => q.k === 'column');
  const ringR = cols.length ? cols.reduce((acc, q) => acc + Math.hypot(dz(q.chain).cx, dz(q.chain).cz), 0) / cols.length : 0;
  const colW = cols.length ? 0.8 * ((2 * Math.PI * ringR) / cols.length) : 0;
  const ringChain = cols[0]?.chain ?? null;
  const items = []; const rects = new Map(); const tubes = new Map(); const colsOut = new Map();
  for (const [i, s] of shapes.entries()) {
    const d = dz(s.chain);
    if (s.k === 'rect' && !s.hidden) {
      const h = Math.max(0.3, d.zh); const it = { i, chain: s.chain, fixed: false, c: d.zc, lo: d.zc - h, hi: d.zc + h, t0: 2 * h, x0: s.x0, x1: s.x1, y0: s.y0, y1: s.y1 };
      items.push(it); rects.set(i, it);
    } else if (s.k === 'tube' && s.rows.length >= 2) {
      let rows = s.rows.map((q) => ({ ...q }));
      for (const dc of discs) { // 1. a tube that runs into the collar from below stops at its underside (or from above, at its top)
        const ys = rows.map((q) => q.y); const below = (Math.min(...ys) + Math.max(...ys)) / 2 < (dc.y0 + dc.y1) / 2;
        const near = rows.some((q) => Math.abs((q.x0 + q.x1) / 2) < dc.r && q.y > dc.y0 - 0.5 && q.y < dc.y1 + 0.5);
        if (!near) continue;
        const lim = below ? dc.y0 - GAP : dc.y1 + GAP; const keep = rows.filter((q) => (below ? q.y <= lim : q.y >= lim));
        if (keep.length >= 2) rows = keep;
      }
      tubes.set(i, rows);
      const R = Math.max(...rows.map((q) => (q.x1 - q.x0) / 2));
      items.push({ i, chain: s.chain, fixed: true, c: d.zc, lo: d.zc - R, hi: d.zc + R, x0: Math.min(...rows.map((q) => q.x0)), x1: Math.max(...rows.map((q) => q.x1)), y0: Math.min(...rows.map((q) => q.y)), y1: Math.max(...rows.map((q) => q.y)) });
    } else if (s.k === 'column') {
      const rad = Math.hypot(d.cx, d.cz) || 1; const er = [d.cx / rad, d.cz / rad]; const et = [-er[1], er[0]]; const hw = Math.min(s.width, colW) / 2; const hr = 0.45;
      const xs = []; const zs = []; for (const u of [-1, 1]) for (const v of [-1, 1]) { xs.push(d.cx + et[0] * hw * u + er[0] * hr * v); zs.push(d.cz + et[1] * hw * u + er[1] * hr * v); }
      colsOut.set(i, { cx: d.cx, cz: d.cz, hw, hr, er, et });
      items.push({ i, chain: s.chain, fixed: true, c: d.cz, lo: Math.min(...zs), hi: Math.max(...zs), x0: Math.min(...xs), x1: Math.max(...xs), y0: s.y0, y1: s.y1 });
    } else if (s.k === 'disc') {
      items.push({ i, chain: s.chain ?? ringChain, fixed: true, disc: true, c: 0, lo: -s.r, hi: s.r, x0: -s.r, x1: s.r, y0: s.y0, y1: s.y1 });
    }
  }
  // 1. boxes against the collar: give way along y (a box mostly under it ends at its underside; mostly over it, starts at its top)
  for (const dc of items.filter((q) => q.disc)) for (const it of rects.values()) {
    if (it.chain === dc.chain || it.y1 <= dc.y0 || it.y0 >= dc.y1) continue;
    if (it.x1 <= dc.x0 || it.x0 >= dc.x1 || it.hi <= dc.lo || it.lo >= dc.hi) continue;
    if ((it.y0 + it.y1) / 2 < (dc.y0 + dc.y1) / 2) { if (dc.y0 - GAP - it.y0 >= 0.3) it.y1 = dc.y0 - GAP; } else if (it.y1 - (dc.y1 + GAP) >= 0.3) it.y0 = dc.y1 + GAP;
  }
  // a box that only grazes a fixed solid (under 0.12 nm in x) gives up that sliver of its width instead of a whole depth slot
  for (const it of rects.values()) for (const fx of items) {
    if (!fx.fixed || fx.disc || fx.chain === it.chain || it.y1 <= fx.y0 || it.y0 >= fx.y1) continue;
    const left = fx.x1 - it.x0; const right = it.x1 - fx.x0;
    if (left > 0 && left < 0.12 && it.x0 > fx.x0) it.x0 = fx.x1 + 0.03; else if (right > 0 && right < 0.12 && it.x1 < fx.x1) it.x1 = fx.x0 - 0.03;
  }
  // 2. z order in every layout
  const minT = (it) => Math.max(0.25, 0.4 * it.t0);
  const giveFront = (X, amount) => { if (X.hi - X.lo - amount >= minT(X)) X.hi -= amount; else { X.hi -= amount; X.lo -= amount; } }; // X is behind: its front comes back
  const giveBack = (X, amount) => { if (X.hi - X.lo - amount >= minT(X)) X.lo += amount; else { X.lo += amount; X.hi += amount; } }; // X is in front: its back goes forward
  for (let sweep = 0; sweep < 120; sweep += 1) {
    let worst = 0;
    for (const L of layouts) {
      for (let p = 0; p < items.length; p += 1) for (let q = p + 1; q < items.length; q += 1) {
        const P = items[p]; const Q = items[q];
        if (P.chain === Q.chain || (P.fixed && Q.fixed)) continue;
        const dp = dlt(L, P.chain); const dq = dlt(L, Q.chain);
        if (!(P.x0 + dp[0] < Q.x1 + dq[0] - GAP && Q.x0 + dq[0] < P.x1 + dp[0] - GAP && P.y0 + dp[1] < Q.y1 + dq[1] - GAP && Q.y0 + dq[1] < P.y1 + dp[1] - GAP)) continue;
        const [A, da, B, db] = P.i < Q.i ? [P, dp, Q, dq] : [Q, dq, P, dp]; // A behind B: the drawing paints A first, in every layout
        const v = A.hi + da[2] - (B.lo + db[2]) + GAP; if (v <= 0) continue;
        worst = Math.max(worst, v);
        if (A.fixed) giveBack(B, v); else if (B.fixed) giveFront(A, v); else { giveFront(A, v / 2); giveBack(B, v / 2); }
      }
    }
    if (worst < 1e-4) break;
  }
  const rectOf = (s) => {
    const pts = s.k === 'squiggle' ? [s.a, s.b] : s.pts; const mx = pts.reduce((acc, p) => acc + p[0], 0) / pts.length; const my = pts.reduce((acc, p) => acc + p[1], 0) / pts.length;
    const hit = [...rects.values()].find((it) => it.chain === s.chain && mx >= it.x0 - 0.05 && mx <= it.x1 + 0.05 && my >= it.y0 - 0.05 && my <= it.y1 + 0.05);
    return hit ? { lo: hit.lo, hi: hit.hi } : null;
  };
  return { rects, tubes, cols: colsOut, rectOf };
}

/** The outline of a rounded rectangle at depth z, cut into the 2D proof's dashes (5 on, 3.5 off, in its drawing units). */
function dashedRoundRect(x0, y0, x1, y1, r, z) {
  const path = []; const arc = (cx, cy, a0) => { for (let i = 0; i <= 6; i += 1) { const a = a0 + (Math.PI / 2) * (i / 6); path.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]); } };
  arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, Math.PI / 2); arc(x0 + r, y0 + r, Math.PI); arc(x1 - r, y0 + r, 1.5 * Math.PI); path.push(path[0]);
  const on = 5 / U2D; const off = 3.5 / U2D; const segs = []; let cur = []; let pos = 0;
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1]; const b = path[i]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = 0;
    while (L - t > 1e-9) { // a tolerance: floating steps must end the segment
      const phase = pos % (on + off); const drawing = phase < on; const left = Math.max(1e-6, (drawing ? on : on + off) - phase); const step = Math.min(left, L - t);
      const p0 = [a[0] + ((b[0] - a[0]) * t) / L, a[1] + ((b[1] - a[1]) * t) / L, z]; const p1 = [a[0] + ((b[0] - a[0]) * (t + step)) / L, a[1] + ((b[1] - a[1]) * (t + step)) / L, z];
      if (drawing) { if (!cur.length) cur.push(p0); cur.push(p1); } else if (cur.length) { segs.push(cur); cur = []; }
      t += step; pos += step;
    }
  }
  if (cur.length > 1) segs.push(cur);
  return segs.filter((q) => q.length >= 2);
}

/** The 2D proof's helix squiggle between two points of the drawing (one wave per 0.54 nm, 0.2 nm amplitude), at depth z. */
function squiggleAlong(a, b, z, r, t = TEXTBOOK) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 1e-3) return { p: new Float32Array(0), n: new Float32Array(0), i: new Uint32Array(0) };
  const nx = -(b[1] - a[1]) / len; const ny = (b[0] - a[0]) / len;
  const waves = Math.max(2, Math.round(len / t.pitch)); const steps = waves * 8; const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps; const s = Math.sin(u * waves * 2 * Math.PI) * t.amp * Math.min(1, u * 6, (1 - u) * 6);
    pts.push([a[0] + (b[0] - a[0]) * u + nx * s, a[1] + (b[1] - a[1]) * u + ny * s, z]);
  }
  return tube(pts, r, 5);
}

/**
 * The textbook's solid bodies as they are finally placed (for checks: tests/textbook-solids.test.mjs). box: an axis-aligned
 * box { x0, x1, y0, y1, z0, z1 }; tube: rows { y, xc, zc, r } (the stalk, the arm, the collar disc); column: the ring's
 * columns as their axis-aligned bounds. Dashed shapes hide nothing and are left out.
 */
export function textbookSolids(drawing, depth, layouts = [{}]) {
  const dz = (ch) => depth[ch] ?? { zc: 0, zh: 0.6, cx: 0, cz: 0 };
  const shapes = drawing.shapes ?? []; const at = placement(shapes, dz, layouts); const out = [];
  for (const [i, s] of shapes.entries()) {
    const d = dz(s.chain);
    if (s.k === 'rect' && !s.hidden) { const r = at.rects.get(i); out.push({ chain: s.chain, kind: 'box', x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1, z0: r.lo, z1: r.hi }); }
    else if (s.k === 'tube' && at.tubes.has(i)) out.push({ chain: s.chain, kind: 'tube', rows: at.tubes.get(i).map((q) => ({ y: q.y, xc: (q.x0 + q.x1) / 2, zc: d.zc, r: Math.max(0.05, (q.x1 - q.x0) / 2) })) });
    else if (s.k === 'disc') out.push({ chain: s.chain, kind: 'tube', disc: true, rows: [{ y: s.y0, xc: 0, zc: 0, r: s.r }, { y: s.y1, xc: 0, zc: 0, r: s.r }] });
    else if (s.k === 'column') {
      const c = at.cols.get(i); const xs = []; const zs = [];
      for (const u of [-1, 1]) for (const v of [-1, 1]) { xs.push(c.cx + c.et[0] * c.hw * u + c.er[0] * c.hr * v); zs.push(c.cz + c.et[1] * c.hw * u + c.er[1] * c.hr * v); }
      out.push({ chain: s.chain, kind: 'column', x0: Math.min(...xs), x1: Math.max(...xs), y0: s.y0, y1: s.y1, z0: Math.min(...zs), z1: Math.max(...zs), ...c });
    }
  }
  return out;
}
