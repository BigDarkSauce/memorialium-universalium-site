/**
 * Flat strokes for the diagram pose: a schematic is drawn as ribbons lying on the paper (the x-z plane).
 * Pure: no three.js, no DOM. Points are plan pairs [x, z].
 */

const MITRE_LIMIT = 3;

const unit = (dx, dz) => { const l = Math.hypot(dx, dz); return l > 1e-12 ? [dx / l, dz / l] : [0, 0]; };

/** Unit direction of the run that leaves point i (or arrives at it, at an open end). */
function runs(pts, closed) {
  const n = pts.length;
  const dir = (a, b) => unit(pts[b][0] - pts[a][0], pts[b][1] - pts[a][1]);
  return pts.map((_, i) => {
    const before = closed ? dir((i - 1 + n) % n, i) : i > 0 ? dir(i - 1, i) : dir(0, 1);
    const after = closed ? dir(i, (i + 1) % n) : i < n - 1 ? dir(i, i + 1) : dir(n - 2, n - 1);
    return { before, after };
  });
}

/**
 * Positions of a ribbon of `width` along `pts`: two vertices per point (left, right), y = `y`.
 * Corners are mitred, with the mitre capped so a hairpin cannot throw a spike.
 */
export function ribbonPositions(pts, width, { closed = false, y = 0 } = {}) {
  if (!Array.isArray(pts) || pts.length < 2) throw new RangeError('a stroke needs at least two points');
  if (!Number.isFinite(width) || !(width > 0)) throw new RangeError('a stroke needs a positive width');
  const half = width / 2;
  const out = new Float32Array(pts.length * 6);
  runs(pts, closed).forEach(({ before, after }, i) => {
    const tangent = unit(before[0] + after[0], before[1] + after[1]);
    const t = tangent[0] === 0 && tangent[1] === 0 ? after : tangent;
    const normal = [-t[1], t[0]];
    const cos = normal[0] * -after[1] + normal[1] * after[0];
    const reach = half * Math.min(MITRE_LIMIT, 1 / Math.max(1e-6, Math.abs(cos)));
    out.set([pts[i][0] + normal[0] * reach, y, pts[i][1] + normal[1] * reach, pts[i][0] - normal[0] * reach, y, pts[i][1] - normal[1] * reach], i * 6);
  });
  return out;
}

/** Triangle indices for a ribbon of `count` points. */
export function ribbonIndices(count, closed = false) {
  const out = [];
  const last = closed ? count : count - 1;
  for (let i = 0; i < last; i += 1) {
    const a = i * 2;
    const b = ((i + 1) % count) * 2;
    out.push(a, b, a + 1, a + 1, b, b + 1);
  }
  return out;
}

/** A filled disc as a triangle fan (non-indexed positions), y = `y`. */
export function discPositions(centre, radius, segments = 20, y = 0) {
  if (!Number.isFinite(radius) || !(radius > 0)) throw new RangeError('a disc needs a positive radius');
  const out = new Float32Array(segments * 9);
  for (let i = 0; i < segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    const b = ((i + 1) / segments) * Math.PI * 2;
    out.set([
      centre[0], y, centre[1],
      centre[0] + radius * Math.cos(b), y, centre[1] + radius * Math.sin(b),
      centre[0] + radius * Math.cos(a), y, centre[1] + radius * Math.sin(a),
    ], i * 9);
  }
  return out;
}

/** Points of a circle, for a closed stroke. */
export function circle(centre, radius, segments = 40) {
  return Array.from({ length: segments }, (_, i) => {
    const a = (i / segments) * Math.PI * 2;
    return [centre[0] + radius * Math.cos(a), centre[1] + radius * Math.sin(a)];
  });
}

export function polylineLength(pts) {
  let total = 0;
  for (let i = 1; i < pts.length; i += 1) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return total;
}

/** `n` points spaced evenly by arc length along a polyline; the two ends are kept exactly. */
export function resample(pts, n) {
  if (!Number.isInteger(n) || n < 2) throw new RangeError('resample needs at least two points out');
  if (!Array.isArray(pts) || pts.length < 2) throw new RangeError('resample needs at least two points in');
  const total = polylineLength(pts);
  if (!(total > 0)) return Array.from({ length: n }, () => [...pts[0]]);
  const out = [[...pts[0]]];
  let k = 1;
  let walked = 0;
  for (let i = 1; i < n - 1; i += 1) {
    const want = (i / (n - 1)) * total;
    let seg = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    while (k < pts.length - 1 && walked + seg < want) {
      walked += seg;
      k += 1;
      seg = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    }
    const t = seg > 0 ? Math.min(1, Math.max(0, (want - walked) / seg)) : 0;
    out.push([pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * t, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * t]);
  }
  out.push([...pts[pts.length - 1]]);
  return out;
}
