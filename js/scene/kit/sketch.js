// The 2D sketch of a prop (research note 18, C.1): its feature strokes and its outline, projected
// by the fixed cabinet-oblique matrix and with hidden lines removed against the prop's own solid.
// Pure arithmetic over plain arrays, so it runs at build time anywhere (js/core/scene/sketch.js of
// the kernels package is the lesson-side home of the same projection; this is the prop-side one).
//
//   project([x, y, z]) -> [sx, sy, depth]     sx = x + k cos(a) y,  sy = z + k sin(a) y,  depth = y
//   sketch({ positions, opaque?, strokes })   -> { lines: [{ part, pts: [[sx, sy], ...] }], box }
//
// The viewer stands in front (-y), to the right and above: receding lines run up and to the right.

/** Cabinet oblique: depth is drawn at 0.4 of its length, 35 degrees above the horizontal. */
export const OBLIQUE = Object.freeze({ k: 0.4, deg: 35 });
const KX = OBLIQUE.k * Math.cos((OBLIQUE.deg * Math.PI) / 180);
const KZ = OBLIQUE.k * Math.sin((OBLIQUE.deg * Math.PI) / 180);
/** The direction the viewer looks along (into the scene), unit length. */
export const VIEW = Object.freeze((() => { const l = Math.hypot(KX, 1, KZ); return [-KX / l, 1 / l, -KZ / l]; })());

/** @param {number[]} p [x, y, z] @returns {[number, number, number]} screen x, screen y (up), depth */
export const project = (p) => [p[0] + KX * p[1], p[2] + KZ * p[1], p[1]];

/** The same projection as a column-major 4 x 4 (for an orthographic camera or a CSS matrix). */
export const obliqueMatrix = () => [1, 0, 0, 0, KX, KZ, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1];

const GRID = 40;

/**
 * @param {object} input
 * @param {Float32Array} input.positions triangle soup, 9 numbers per triangle
 * @param {Float32Array} [input.opaque] one number per vertex; a triangle whose first vertex is
 *   below 1 (glass) hides nothing
 * @param {{ part: string, pts: number[][] }[]} input.strokes 3D polylines
 * @param {(tri: number) => string} [input.partOf] names the part of a triangle, for the outline
 * @param {number} [input.step] sampling step along a line, in units (default: 1/160 of the drawing)
 * @returns {{ lines: { part: string, pts: number[][] }[], box: [number, number, number, number] }}
 */
export function sketch({ positions, opaque, strokes, partOf, step }) {
  const tris = positions.length / 9;
  const P = new Float32Array(tris * 9);
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < tris * 3; i += 1) {
    const s = project([positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]]);
    P.set(s, i * 3);
    if (s[0] < x0) x0 = s[0]; if (s[0] > x1) x1 = s[0]; if (s[1] < y0) y0 = s[1]; if (s[1] > y1) y1 = s[1];
  }
  for (const s of strokes) for (const p of s.pts) {
    const q = project(p);
    if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1];
  }
  if (!Number.isFinite(x0)) return { lines: [], box: [0, 0, 1, 1] };
  const [w, h] = [Math.max(x1 - x0, 1e-6), Math.max(y1 - y0, 1e-6)];
  const diag = Math.hypot(w, h);
  const eps = diag * 0.006;
  const cellOf = (x, y) => [Math.min(GRID - 1, Math.max(0, Math.floor(((x - x0) / w) * GRID))), Math.min(GRID - 1, Math.max(0, Math.floor(((y - y0) / h) * GRID)))];

  // occluders binned by their projected box; facing and edge adjacency for the outline
  const bins = Array.from({ length: GRID * GRID }, () => []);
  const facing = new Int8Array(tris);
  const edges = new Map();
  const key = (i) => `${Math.round(positions[i * 3] * 1024)},${Math.round(positions[i * 3 + 1] * 1024)},${Math.round(positions[i * 3 + 2] * 1024)}`;
  for (let t = 0; t < tris; t += 1) {
    const o = t * 9;
    const [ax, ay, bx, by, cx, cy] = [P[o], P[o + 1], P[o + 3], P[o + 4], P[o + 6], P[o + 7]];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    // screen y is up and x right, so a counter-clockwise projection faces the viewer
    facing[t] = Math.abs(area) < 1e-10 ? 0 : area > 0 ? 1 : -1;
    const solid = !opaque || opaque[t * 3] >= 0.999;
    if (solid && facing[t] !== 0) {
      const [c0, r0] = cellOf(Math.min(ax, bx, cx), Math.min(ay, by, cy));
      const [c1, r1] = cellOf(Math.max(ax, bx, cx), Math.max(ay, by, cy));
      for (let r = r0; r <= r1; r += 1) for (let c = c0; c <= c1; c += 1) bins[r * GRID + c].push(t);
    }
    const ks = [key(t * 3), key(t * 3 + 1), key(t * 3 + 2)];
    for (let e = 0; e < 3; e += 1) {
      const [ka, kb] = [ks[e], ks[(e + 1) % 3]];
      if (ka === kb) continue;
      const k = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
      const rec = edges.get(k);
      if (rec) rec.f.push(facing[t]); else edges.set(k, { f: [facing[t]], a: t * 3 + e, b: t * 3 + ((e + 1) % 3), t });
    }
  }

  const hidden = (sx, sy, depth) => {
    const [c, r] = cellOf(sx, sy);
    for (const t of bins[r * GRID + c]) {
      const o = t * 9;
      const [ax, ay, bx, by, cx, cy] = [P[o], P[o + 1], P[o + 3], P[o + 4], P[o + 6], P[o + 7]];
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      const u = ((by - cy) * (sx - cx) + (cx - bx) * (sy - cy)) / den;
      const v = ((cy - ay) * (sx - cx) + (ax - cx) * (sy - cy)) / den;
      if (u < 0 || v < 0 || u + v > 1) continue;
      if (u * P[o + 2] + v * P[o + 5] + (1 - u - v) * P[o + 8] < depth - eps) return true;
    }
    return false;
  };

  const lines = [];
  const ds = step ?? diag / 160;
  const trace = (part, pts) => {
    // a visible run keeps only its corners and the points where it appears and disappears
    let run = [];
    let last = null;
    const flush = () => {
      if (last && run.length > 0 && run[run.length - 1] !== last) run.push(last);
      if (run.length > 1) lines.push({ part, pts: run });
      run = []; last = null;
    };
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [a, b] = [project(pts[i]), project(pts[i + 1])];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / ds));
      for (let k = i === 0 ? 0 : 1; k <= n; k += 1) {
        const f = k / n;
        const q = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
        if (hidden(q[0], q[1], q[2])) { flush(); continue; }
        const pt = [q[0], q[1]];
        if (run.length === 0 || k === n) run.push(pt);
        last = pt;
      }
    }
    flush();
  };

  for (const s of strokes) if (s.pts.length > 1) trace(s.part, s.pts);
  const vert = (i) => [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
  for (const rec of edges.values()) {
    const outline = rec.f.length === 1 ? rec.f[0] !== 0 : rec.f.some((f) => f > 0) && rec.f.some((f) => f < 0);
    if (outline) trace(partOf ? partOf(rec.t) : '', [vert(rec.a), vert(rec.b)]);
  }
  return { lines, box: [x0, y0, x1, y1] };
}
