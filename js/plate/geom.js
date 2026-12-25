// Clean geometry under the ink: outlines to be roughened, dense centre lines that tokens travel
// and labels hang from, boxes for hit targets and cameras. Pure; no randomness.
// A Box is centre-based, { x, y, w, h }, like the rectangles of js/core/layout.

/** @typedef {[number, number]} Pt */
/** @typedef {{ x: number, y: number, w: number, h: number }} Box */

/** Outline of a rounded rectangle as a ring of points, clockwise from the top-left arc. */
export function roundRectPoly(box, radius, perCorner = 3) {
  const r = Math.max(0, Math.min(radius, box.w / 2, box.h / 2));
  const [l, t, rt, b] = [box.x - box.w / 2, box.y - box.h / 2, box.x + box.w / 2, box.y + box.h / 2];
  if (r < 0.5) return [[l, t], [rt, t], [rt, b], [l, b]];
  const corners = [[l + r, t + r, Math.PI], [rt - r, t + r, -Math.PI / 2], [rt - r, b - r, 0], [l + r, b - r, Math.PI / 2]];
  const out = [];
  corners.forEach(([cx, cy, a0], c) => {
    for (let k = 0; k <= perCorner; k += 1) {
      const a = a0 + ((Math.PI / 2) * k) / perCorner;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    // a curve through unevenly spaced points bulges at the corners, so long straight sides get points of their own
    const from = out[out.length - 1];
    const [nx, ny, na] = corners[(c + 1) % 4];
    const to = [nx + Math.cos(na) * r, ny + Math.sin(na) * r];
    const extra = Math.floor(Math.hypot(to[0] - from[0], to[1] - from[1]) / Math.max(26, r * 2.4));
    for (let k = 1; k <= extra; k += 1) out.push([from[0] + ((to[0] - from[0]) * k) / (extra + 1), from[1] + ((to[1] - from[1]) * k) / (extra + 1)]);
  });
  return out;
}

/** Outline of an ellipse as n points, starting at the right and going clockwise on screen. */
export function ellipsePoly(cx, cy, rx, ry, n = 12) {
  return Array.from({ length: n }, (_, i) => [cx + Math.cos((2 * Math.PI * i) / n) * rx, cy + Math.sin((2 * Math.PI * i) / n) * ry]);
}

/** A hexagon with pointed left and right ends (an evidence plaque). */
export function lozengePoly(box, nose = 10) {
  const [l, t, r, b] = [box.x - box.w / 2, box.y - box.h / 2, box.x + box.w / 2, box.y + box.h / 2];
  return [[l + nose, t], [r - nose, t], [r, box.y], [r - nose, b], [l + nose, b], [l, box.y]];
}

/** Convex hull (monotone chain), counter-clockwise in mathematical axes. */
export function hull(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return pts;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => {
    const out = [];
    for (const p of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(pts), ...half(pts.reverse())];
}

/** The region a group of boxes occupies: the hull of their corners, grown by `pad`, corners rounded. */
export function regionOf(boxes, pad = 14) {
  const corners = boxes.flatMap((b) => roundRectPoly({ ...b, w: b.w + 2 * pad, h: b.h + 2 * pad }, pad * 1.4, 2));
  const ring = hull(corners);
  // thin the hull so that no two neighbours are closer than 9 units: a wash wants few, calm vertices
  const out = [];
  for (const p of ring) if (out.length === 0 || Math.hypot(p[0] - out[out.length - 1][0], p[1] - out[out.length - 1][1]) > 9) out.push(p);
  return out.length >= 3 ? out : ring;
}

/** Length of a polyline. */
export function lengthOf(poly) {
  let total = 0;
  for (let i = 1; i < poly.length; i += 1) total += Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]);
  return total;
}

/**
 * A dense polyline along the Catmull-Rom curve through `pts` (the same curve rough.curve inks).
 * @param {Pt[]} pts
 * @param {number} [step] approximate spacing of the samples
 * @returns {Pt[]}
 */
export function smooth(pts, step = 6) {
  if (pts.length < 3) return pts.map((p) => [p[0], p[1]]);
  const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const out = [[pts[0][0], pts[0][1]]];
  for (let s = 0; s < pts.length - 1; s += 1) {
    const [p0, p1, p2, p3] = [at(s - 1), at(s), at(s + 1), at(s + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 1; k <= n; k += 1) {
      const t = k / n;
      const m = 1 - t;
      out.push([m * m * m * p1[0] + 3 * m * m * t * c1[0] + 3 * m * t * t * c2[0] + t * t * t * p2[0], m * m * m * p1[1] + 3 * m * m * t * c1[1] + 3 * m * t * t * c2[1] + t * t * t * p2[1]]);
    }
  }
  return out;
}

/**
 * The point a fraction u of the way along a polyline, with the direction of travel there.
 * @param {Pt[]} poly
 * @param {number} u 0..1 (clamped)
 * @returns {{ x: number, y: number, angle: number }}
 */
export function along(poly, u) {
  if (poly.length === 0) throw new RangeError('geom.along: empty polyline');
  if (poly.length === 1) return { x: poly[0][0], y: poly[0][1], angle: 0 };
  let left = lengthOf(poly) * Math.max(0, Math.min(1, u));
  for (let i = 1; i < poly.length; i += 1) {
    const [a, b] = [poly[i - 1], poly[i]];
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (seg >= left && seg > 0) return { x: a[0] + ((b[0] - a[0]) * left) / seg, y: a[1] + ((b[1] - a[1]) * left) / seg, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
    left -= seg;
  }
  const [a, b] = [poly[poly.length - 2], poly[poly.length - 1]];
  return { x: b[0], y: b[1], angle: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}

/** The part of a polyline between fractions u0 and u1 of its length. */
export function slice(poly, u0, u1) {
  const total = lengthOf(poly);
  const [from, to] = [total * Math.max(0, u0), total * Math.min(1, u1)];
  const out = [];
  let run = 0;
  const start = along(poly, u0);
  out.push([start.x, start.y]);
  for (let i = 1; i < poly.length; i += 1) {
    run += Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]);
    if (run > from + 1e-6 && run < to - 1e-6) out.push([poly[i][0], poly[i][1]]);
  }
  const end = along(poly, u1);
  out.push([end.x, end.y]);
  return out;
}

/** About n points spread evenly along a polyline (control points for one flowing stroke). */
export function thin(poly, n) {
  const count = Math.max(2, n);
  return Array.from({ length: count }, (_, i) => { const p = along(poly, i / (count - 1)); return [p.x, p.y]; });
}

/** A polyline moved sideways by d (positive = to the right of travel). */
export function offset(poly, d) {
  return poly.map((p, i) => {
    const [a, b] = [poly[Math.max(0, i - 1)], poly[Math.min(poly.length - 1, i + 1)]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - ((b[1] - a[1]) / len) * d, p[1] + ((b[0] - a[0]) / len) * d];
  });
}

/** Smallest centre-based box around points. */
export function boxOf(points) {
  if (points.length === 0) return { x: 0, y: 0, w: 0, h: 0 };
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: b - t };
}

/** Smallest box around boxes. */
export function unionBox(boxes) {
  return boxOf(boxes.flatMap((b) => [[b.x - b.w / 2, b.y - b.h / 2], [b.x + b.w / 2, b.y + b.h / 2]]));
}

/** Overlap area of two boxes, with an optional margin around the first. */
export function overlap(a, b, margin = 0) {
  const w = Math.min(a.x + a.w / 2 + margin, b.x + b.w / 2) - Math.max(a.x - a.w / 2 - margin, b.x - b.w / 2);
  const h = Math.min(a.y + a.h / 2 + margin, b.y + b.h / 2) - Math.max(a.y - a.h / 2 - margin, b.y - b.h / 2);
  return w > 0 && h > 0 ? w * h : 0;
}

/** Where the ray from a box's centre towards a point leaves the box. @returns {Pt} */
export function exitPoint(box, towards) {
  const dx = towards[0] - box.x;
  const dy = towards[1] - box.y;
  if (dx === 0 && dy === 0) return [box.x, box.y - box.h / 2];
  const s = Math.min(dx === 0 ? Infinity : box.w / 2 / Math.abs(dx), dy === 0 ? Infinity : box.h / 2 / Math.abs(dy));
  return [box.x + dx * s, box.y + dy * s];
}

/**
 * How a centre-based box sits in a camera (a top-left based view box): wholly "in", wholly "out",
 * or "cut" by its edge. `slack` forgives a box that pokes out by less than that.
 * @param {{ x: number, y: number, w: number, h: number }} cam
 * @param {Box} box
 * @param {number} [slack]
 * @returns {'in'|'out'|'cut'}
 */
export function seenIn(cam, box, slack = 1) {
  const [l, t, r, b] = [box.x - box.w / 2, box.y - box.h / 2, box.x + box.w / 2, box.y + box.h / 2];
  if (r <= cam.x || l >= cam.x + cam.w || b <= cam.y || t >= cam.y + cam.h) return 'out';
  return l >= cam.x - slack && r <= cam.x + cam.w + slack && t >= cam.y - slack && b <= cam.y + cam.h + slack ? 'in' : 'cut';
}

/**
 * Fit a camera to a box: grow it to the aspect of the frame, keep a margin, never zoom past
 * `maxZoom`, and stay inside the frame.
 * @param {Box} target what must be in view
 * @param {{ w: number, h: number }} frame the full figure
 * @param {{ pad?: number, maxZoom?: number, centred?: boolean }} [opts] centred: keep the target in
 *   the middle of the view even where that shows bare paper beyond the frame's edge (a drawing
 *   that sits in a corner of the figure is then still seen in the middle of the plate)
 * @returns {{ x: number, y: number, w: number, h: number }} top-left based view box
 */
export function fitCamera(target, frame, opts = {}) {
  const { pad = 48, maxZoom = 2.2, centred = false } = opts;
  const aspect = frame.w / frame.h;
  let w = Math.max(target.w + 2 * pad, frame.w / maxZoom);
  let h = Math.max(target.h + 2 * pad, frame.h / maxZoom);
  if (w / h > aspect) h = w / aspect; else w = h * aspect;
  if (w >= frame.w || h >= frame.h) [w, h] = [frame.w, frame.h];
  // a view as large as the figure is the figure: sliding it would only push one edge off the plate
  if (w >= frame.w) return { x: 0, y: 0, w, h };
  if (centred) return { x: target.x - w / 2, y: target.y - h / 2, w, h };
  const x = Math.max(0, Math.min(frame.w - w, target.x - w / 2));
  const y = Math.max(0, Math.min(frame.h - h, target.y - h / 2));
  return { x, y, w, h };
}
