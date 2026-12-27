// The KcsA textbook diagram in 3D, pure (no three.js, no DOM): built FROM the 2D drawing of each subunit (kcsa.mjs bookOf), never
// re-authored. The drawing lives in the subunit's radial plane; the 3D view gives it depth across that plane, as the approved
// ATP-synthase ring stands each column facing out from its axis:
//   body   every row of the drawing (0.05 nm apart) becomes a cross-section across the plane: as deep as the subunit's measured half
//          depth, narrowed near the axis to a wedge of its quarter (so the four never meet), edges rounded 0.12 nm; the rows are
//          lofted into one closed body. Seen along the plane's normal, its outline is the drawing's outline exactly.
//   lines  the drawing's helix squiggles and its filter stroke, laid on both faces of the body (as the 2D proof draws them on it).
// Output: non-indexed triangles with per-vertex colour (0..1 RGB), in the complex frame, as probe-real/3d/model.js takes them.
import { tube } from '../../../../js/core/fold/geometry.js';
import { faceAt, RECIPE, U } from './kcsa.mjs';

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** A point of the subunit's plane coordinates (r out from the axis, y up, t across the plane) in the complex frame. */
export function place(book, r, y, t) {
  const c = Math.cos(book.phi); const s = Math.sin(book.phi); // e_r = (c, 0, s), e_t = (-s, 0, c)
  return [r * c - t * s, y, r * s + t * c];
}

/** The rounded cross-section of one row across the plane, M points counter-clockwise in (r, t), starting at the front middle. */
export function sectionOf(book, q, M = 32, f = RECIPE) {
  const rl = q.r0; const rr = q.r1; const K = 10; // the same K samples along the back face and back along the front, in every row
  const rs = Array.from({ length: K + 1 }, (_, i) => rl + ((rr - rl) * i) / K);
  const v = [...rs.map((r) => [r, faceAt(book, r, -1)]), ...[...rs].reverse().map((r) => [r, faceAt(book, r, 1)])];
  // round the corners by corner cutting (Chaikin, each cut at most rho, then rho / 2, rho / 4): it varies smoothly as a kink nears an end
  // of its row, so neighbouring rows round alike and the loft shows no seams
  let loop = v;
  for (const k of [1, 0.5, 0.25]) {
    const next = [];
    for (let i = 0; i < loop.length; i += 1) {
      const p = loop[i]; const q2 = loop[(i + 1) % loop.length]; const L = Math.hypot(q2[0] - p[0], q2[1] - p[1]); if (L < 1e-9) { next.push(p); continue; }
      const d = Math.min(0.25 * L, f.rho * k) / L; // short sample edges cut little, long ones at most rho
      next.push([p[0] + (q2[0] - p[0]) * d, p[1] + (q2[1] - p[1]) * d], [q2[0] - (q2[0] - p[0]) * d, q2[1] - (q2[1] - p[1]) * d]);
    }
    loop = next;
  }
  // resample by arc length from the same corner in every row (all rows have the same corners), so the rings line up
  const ring = [...loop, loop[0]];
  const cum = [0]; for (let i = 1; i < ring.length; i += 1) cum.push(cum[i - 1] + Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]));
  const L = cum[cum.length - 1] || 1e-9; const out = []; let j = 0;
  for (let k = 0; k < M; k += 1) {
    const s = (L * k) / M; while (j < cum.length - 2 && cum[j + 1] < s) j += 1;
    const t = (s - cum[j]) / Math.max(1e-12, cum[j + 1] - cum[j]); out.push([ring[j][0] + (ring[j + 1][0] - ring[j][0]) * t, ring[j][1] + (ring[j + 1][1] - ring[j][1]) * t]);
  }
  return out;
}

function pushTri(sink, a, b, c, na, nb, nc, rgb, ref = null) {
  // wind each triangle so its face looks outwards: along `ref` (the section's own outward direction) when given, else its vertex normals
  // its vertex normals decide (the hull ink is pushed out along them, so face and normals must agree); only where they are nearly
  // edge-on to the face does the section's own outward direction decide
  const fn = cross3(sub3(b, a), sub3(c, a)); const ns = [na[0] + nb[0] + nc[0], na[1] + nb[1] + nc[1], na[2] + nb[2] + nc[2]];
  const dn = dot3(norm3(fn), norm3(ns)); const flip = (Math.abs(dn) < 0.2 && ref ? dot3(fn, ref) : dn) < 0;
  const T = flip ? [[a, na], [c, nc], [b, nb]] : [[a, na], [b, nb], [c, nc]];
  for (const [p, nn] of T) { sink.p.push(p[0], p[1], p[2]); sink.n.push(nn[0], nn[1], nn[2]); sink.c.push(rgb[0], rgb[1], rgb[2]); }
}

/** The body of one subunit: its rows lofted into one closed, round-edged solid. */
export function bodyOf(book, sink, rgb, M = 32) {
  const rows = book.rows; if (rows.length < 2) return;
  // the rows, then at each end four more rings: the end section drawn in towards its middle in four steps (a quarter-round 0.065 nm
  // high), so the body closes in a low round dome instead of a flat cap whose fan could fold over a skewed section
  const base = rows.map((q) => ({ sec: sectionOf(book, q, M), y: q.y, q }));
  // drawn in towards the section's own mid-line (not its centroid): r towards the row's middle, t towards the middle of the body at that
  // r, so a skewed section shrinks without folding and the crown's fan never turns over
  const mid = (r) => (faceAt(book, r, 1) + faceAt(book, r, -1)) / 2; const halfAt = (r) => Math.max(1e-3, (faceAt(book, r, 1) - faceAt(book, r, -1)) / 2);
  const drawIn = (e, k, dy) => {
    const rc = (e.q.r0 + e.q.r1) / 2;
    return { q: e.q, y: e.y + dy, sec: e.sec.map(([r, t]) => { const rq = Math.min(e.q.r1, Math.max(e.q.r0, r)); const sgn = Math.max(-1, Math.min(1, (t - mid(rq)) / halfAt(rq))); const r2 = rc + (r - rc) * k; return [r2, mid(r2) + sgn * halfAt(r2) * k]; }) };
  };
  const first = base[0]; const last = base[base.length - 1];
  const DOME = [[0.9, 0.025], [0.7, 0.045], [0.45, 0.058], [0.15, 0.064]]; // a quarter-round of height 0.065 nm over the end section
  const all = [...[...DOME].reverse().map(([k, dy]) => drawIn(first, k, -dy)), ...base, ...DOME.map(([k, dy]) => drawIn(last, k, dy))];
  const secs = all.map((e) => e.sec);
  const rings = all.map((e) => e.sec.map(([r, t]) => place(book, r, e.y, t)));
  // the section's own outward normal (its loop runs counter-clockwise in (r, t)), carried into the frame: it decides which way is out
  const c = Math.cos(book.phi); const s = Math.sin(book.phi);
  const out2 = (sec, k) => { const a = sec[(k - 1 + M) % M]; const b = sec[(k + 1) % M]; const nr = b[1] - a[1]; const nt = -(b[0] - a[0]); return [nr * c - nt * s, 0, nr * s + nt * c]; };
  const J = rings.length;
  const normalAt = (j, k) => {
    const tr = sub3(rings[j][(k + 1) % M], rings[j][(k - 1 + M) % M]); const tc = sub3(rings[Math.min(J - 1, j + 1)][k], rings[Math.max(0, j - 1)][k]);
    let nn = norm3(cross3(tr, tc)); if (dot3(nn, out2(secs[j], k)) < 0) nn = nn.map((x) => -x);
    if (j === 0 || j === J - 1) nn = norm3([nn[0] * 0.3, j === 0 ? -1 : 1, nn[2] * 0.3]); // the dome's crown looks up (or down)
    return nn;
  };
  const N = rings.map((ring, j) => ring.map((_, k) => normalAt(j, k)));
  for (let j = 0; j < J - 1; j += 1) for (let k = 0; k < M; k += 1) {
    const k1 = (k + 1) % M; const a = rings[j][k]; const b = rings[j][k1]; const cc = rings[j + 1][k]; const d = rings[j + 1][k1];
    const o = out2(secs[j], k); const lift = j < DOME.length ? -3 : j >= J - 1 - DOME.length ? 3 : 0; const ref = [o[0], lift * Math.hypot(o[0], o[2]), o[2]];
    pushTri(sink, a, b, cc, N[j][k], N[j][k1], N[j + 1][k], rgb, ref); pushTri(sink, b, d, cc, N[j][k1], N[j + 1][k1], N[j + 1][k], rgb, ref);
  }
  for (const [j, sgn] of [[0, -1], [J - 1, 1]]) { // flat caps on the first and last rows (tiny: the drawing's corners are round there)
    const ring = rings[j]; const e = all[j]; const rc = (e.q.r0 + e.q.r1) / 2; const ctr = place(book, rc, e.y, mid(rc)); const nn = [0, sgn, 0];
    for (let k = 0; k < M; k += 1) pushTri(sink, ctr, ring[k], ring[(k + 1) % M], nn, nn, nn, rgb);
  }
}

function pushPart(sink, part, rgb) {
  for (let k = 0; k < part.i.length; k += 1) { const v = part.i[k]; sink.p.push(part.p[v * 3], part.p[v * 3 + 1], part.p[v * 3 + 2]); sink.n.push(part.n[v * 3], part.n[v * 3 + 1], part.n[v * 3 + 2]); sink.c.push(rgb[0], rgb[1], rgb[2]); }
}
/** The 2D proof's squiggle between two plane points, as plane points (one wave per 0.54 nm, 0.2 nm amplitude, eased at the ends). */
export function squigglePoints(a, b, pitch = 0.54, amp = 0.2) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.05) return [];
  const nx = -(b[1] - a[1]) / len; const ny = (b[0] - a[0]) / len; const waves = Math.max(2, Math.round(len / pitch)); const steps = waves * 8; const pts = [];
  for (let i = 0; i <= steps; i += 1) { const u = i / steps; const s = Math.sin(u * waves * 2 * Math.PI) * amp * Math.min(1, u * 6, (1 - u) * 6); pts.push([a[0] + (b[0] - a[0]) * u + nx * s, a[1] + (b[1] - a[1]) * u + ny * s]); }
  return pts;
}
const onFace = (book, pts, side, lift = RECIPE.faceLift) => pts.map(([r, y]) => place(book, r, y, faceAt(book, r, side) + side * lift));

/**
 * The textbook diagram of one subunit: { body, lines } ({ p, n, c } each). `fill` overrides the drawing's own fill (the night tone);
 * lines keep the drawing's own colours worked out from it.
 */
export function kcsaArrays(book, fill = book?.fill) {
  if (!book) return null;
  const body = { p: [], n: [], c: [] }; const lines = { p: [], n: [], c: [] };
  bodyOf(book, body, hexRgb(fill));
  const line = hexRgb(book.line); const ink = hexRgb(book.filterInk); const r = RECIPE.squiggleSw / U / 2;
  for (const side of [1, -1]) {
    for (const s of book.squiggles) pushPart(lines, tube(onFace(book, squigglePoints(s.a, s.b), side), r, 5), line);
    pushPart(lines, tube(onFace(book, book.filter, side, RECIPE.faceLift + 0.02), RECIPE.filterW / 2, 8), ink);
  }
  const pack = (q) => ({ p: Float32Array.from(q.p), n: Float32Array.from(q.n), c: Float32Array.from(q.c) });
  return { body: pack(body), lines: pack(lines) };
}
