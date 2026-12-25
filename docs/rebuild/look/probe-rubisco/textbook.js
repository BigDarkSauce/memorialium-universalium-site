// The Rubisco textbook diagram as geometry, pure (no three.js, no DOM): shared by the page (through the 3D model's
// textbook option) and by build.mjs (which checks that every drawn shape sits on its own chain's atoms).
// The shapes are authored; every place and size comes from the measured `book` of the subunit (build.mjs):
//   large subunit: the N-terminal domain as one rounded body (its atoms' principal axes, 10th to 90th percentile extent),
//                  the C-terminal (beta/alpha)8 barrel as the textbook ring: eight straight strands (flat arrows, pointing to the
//                  catalytic face) on an inner ring and eight straight helices (cylinders) on an outer ring, each at the angle,
//                  height and length measured for its own SHEET or HELIX record, both rings at their measured mean radius.
//   small subunit: one rounded body (principal axes, 10th to 90th percentile extent).
import { tube, ribbon, roundedBox, superellipsoid } from '../../../../js/core/fold/geometry.js';

/** Sizes of the authored shapes, nm. Helix and strand sizes are the fold's (FOLD in js/core/fold/geometry.js) made a little bolder. */
export const RECIPE = Object.freeze({ helixR: 0.34, helixSides: 16, strandW: 0.52, strandT: 0.15, headW: 0.9, headLen: 0.5, strandLift: 0.4 });

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const mixHex = (a, b, t) => { const x = hexRgb(a); const y = hexRgb(b); return x.map((v, i) => v + (y[i] - v) * t); };
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const k3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function placed(part, c, ax) {
  const p = new Float32Array(part.p.length); const n = new Float32Array(part.n.length);
  for (let v = 0; v < part.p.length; v += 3) for (let k = 0; k < 3; k += 1) {
    p[v + k] = c[k] + ax[0][k] * part.p[v] + ax[1][k] * part.p[v + 1] + ax[2][k] * part.p[v + 2];
    n[v + k] = ax[0][k] * part.n[v] + ax[1][k] * part.n[v + 1] + ax[2][k] * part.n[v + 2];
  }
  return { p, n, i: part.i };
}
function push(sink, part, rgb, tag) {
  for (let k = 0; k < part.i.length; k += 1) {
    const v = part.i[k];
    sink.p.push(part.p[v * 3], part.p[v * 3 + 1], part.p[v * 3 + 2]); sink.n.push(part.n[v * 3], part.n[v * 3 + 1], part.n[v * 3 + 2]); sink.c.push(...rgb);
    if (sink.tag) sink.tag.push(tag);
  }
}

/** The barrel's frame: a point on the ring at angle `ang`, radius `r`, height `t` along the barrel axis. */
export function ringPoint(b, ang, r, t) {
  const w = cross(b.axis, b.u);
  return add(add(b.c, k3(b.axis, t)), add(k3(b.u, r * Math.cos(ang)), k3(w, r * Math.sin(ang))));
}
export function radialAt(b, ang) { const w = cross(b.axis, b.u); return add(k3(b.u, Math.cos(ang)), k3(w, Math.sin(ang))); }

/** Every authored shape of one subunit as primitives (for checks and label occlusion): boxes { c, ax, h } and capsules { a, b, r }. */
export function primitivesOf(book, f = RECIPE) {
  const boxes = []; const caps = [];
  if (book.ndom) boxes.push(book.ndom);
  if (book.body) boxes.push(book.body);
  if (book.barrel) {
    const b = book.barrel;
    for (const s of b.strands) caps.push({ a: ringPoint(b, s.ang, b.Rs, s.a0), b: ringPoint(b, s.ang, b.Rs, s.a1), r: f.strandW / 2, kind: 'strand' });
    for (const h of b.helices) caps.push({ a: ringPoint(b, h.ang, b.Rh, h.a0), b: ringPoint(b, h.ang, b.Rh, h.a1), r: f.helixR, kind: 'helix' });
  }
  return { boxes, caps };
}

/**
 * The textbook diagram of one subunit: { body: { p, n, c } } non-indexed triangles with per-vertex colour (0..1 RGB).
 * `fill` is the subunit's colour; strands are drawn in it lightened, so the inner ring reads inside the outer one.
 * With `tagged`, body.tag gives each vertex its shape: 0 body, 1 strand, 2 helix (for the build's checks).
 */
export function rubiscoArrays(book, fill, f = RECIPE, tagged = false) {
  const body = { p: [], n: [], c: [], tag: tagged ? [] : null };
  const fillRgb = hexRgb(fill); const strandRgb = mixHex(fill, '#ffffff', 0.45);
  if (book.ndom) { const d = book.ndom; push(body, placed(roundedBox(d.h, Math.min(d.r, ...d.h)), d.c, d.ax), fillRgb, 0); }
  if (book.body) { const d = book.body; push(body, placed(superellipsoid(d.h[0], d.h[1], d.h[2], 0.62, 0.62, 28, 16), d.c, d.ax), fillRgb, 0); }
  if (book.barrel) {
    const b = book.barrel;
    for (const s of b.strands) {
      const n = 6; const pts = []; for (let i = 0; i <= n; i += 1) pts.push(ringPoint(b, s.ang, b.Rs, s.a0 + ((s.a1 - s.a0) * i) / n));
      const L = Math.abs(s.a1 - s.a0); const head = Math.min(f.headLen, L * 0.45); const t0 = 1 - head / Math.max(L, 1e-6);
      const w = (t) => (t < t0 ? f.strandW : f.headW * (1 - (t - t0) / Math.max(1 - t0, 1e-6)) + 0.02);
      const up = radialAt(b, s.ang); push(body, ribbon(pts, w, f.strandT, pts.map(() => up)), strandRgb, 1);
    }
    for (const h of b.helices) {
      const pts = [ringPoint(b, h.ang, b.Rh, h.a0), ringPoint(b, h.ang, b.Rh, (h.a0 + h.a1) / 2), ringPoint(b, h.ang, b.Rh, h.a1)];
      push(body, tube(pts, f.helixR, f.helixSides), fillRgb, 2);
    }
  }
  return { body: { p: Float32Array.from(body.p), n: Float32Array.from(body.n), c: Float32Array.from(body.c), tag: body.tag ? Uint8Array.from(body.tag) : null } };
}
