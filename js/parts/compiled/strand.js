/**
 * A beta strand as a textbook cartoon draws it: a flat ribbon along the C-alpha trace that ends in an
 * arrowhead pointing to the C terminus. Pure maths (no three.js), nanometres.
 *
 *   strandRibbon(points, { width, head, headLength }) -> { centre, left, right, normals }
 *
 * The ribbon's flat side faces `normals` (the plane of the local bend, kept continuous along the strand),
 * so a sheet of strands reads as flat arrows side by side.
 */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const l = len(a); return l > 1e-9 ? mul(a, 1 / l) : [0, 0, 0]; };

/** Any unit vector perpendicular to `t`. */
function anyPerp(t) {
  const helper = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  return unit(cross(t, helper));
}

/** Tangent at each point (central differences). */
function tangents(points) {
  return points.map((p, i) => unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)])));
}

/**
 * The side direction at each point: in the plane of the local bend where there is one, else carried over from
 * the previous point (parallel transport), flipped to stay on the same side.
 */
function sides(points, tans) {
  const out = [];
  let previous = anyPerp(tans[0]);
  for (let i = 0; i < points.length; i += 1) {
    const t = tans[i];
    let s = null;
    if (i > 0 && i < points.length - 1) {
      const bend = sub(add(points[i - 1], points[i + 1]), mul(points[i], 2));
      const along = sub(bend, mul(t, dot(bend, t)));
      if (len(along) > 1e-4) s = unit(along);
    }
    if (!s) s = unit(sub(previous, mul(t, dot(previous, t))));
    if (len(s) < 0.5) s = anyPerp(t);
    if (dot(s, previous) < 0) s = mul(s, -1);
    out.push(s);
    previous = s;
  }
  return out;
}

/**
 * @param {number[][]} points the strand's trace, N to C, at least two points
 * @param {{ width?: number, head?: number, headLength?: number }} [o]
 */
export function strandRibbon(points, { width = 0.34, head = 0.62, headLength = 0.45 } = {}) {
  if (!Array.isArray(points) || points.length < 2) throw new RangeError('a strand needs at least two points');
  const tans = tangents(points);
  const side = sides(points, tans);
  // Arc length, to place the arrowhead's base headLength before the end.
  const at = [0];
  for (let i = 1; i < points.length; i += 1) at.push(at[i - 1] + len(sub(points[i], points[i - 1])));
  const total = at[at.length - 1];
  const base = Math.max(total - headLength, total * 0.5);
  const centre = [];
  const halfs = [];
  const normals = [];
  for (let i = 0; i < points.length; i += 1) {
    const before = at[i] < base;
    centre.push(points[i]);
    halfs.push(side[i]);
    normals.push(unit(cross(tans[i], side[i])));
    // Insert the arrowhead's base (the wide shoulder) between the last point before it and the first after.
    if (before && i + 1 < points.length && at[i + 1] >= base) {
      const k = (base - at[i]) / Math.max(at[i + 1] - at[i], 1e-9);
      const p = add(points[i], mul(sub(points[i + 1], points[i]), k));
      centre.push(p, p);
      halfs.push(side[i], side[i]);
      normals.push(normals[normals.length - 1], normals[normals.length - 1]);
    }
  }
  // Widths: the ribbon, then at the shoulder (the second of the two inserted points) the head, narrowing to 0.
  const widthAt = [];
  let shoulder = -1;
  for (let i = 0; i < centre.length; i += 1) {
    if (shoulder < 0 && i > 0 && centre[i] === centre[i - 1]) shoulder = i;
  }
  for (let i = 0; i < centre.length; i += 1) {
    if (shoulder < 0 || i < shoulder) { widthAt.push(width); continue; }
    const span = centre.length - 1 - shoulder;
    widthAt.push(span > 0 ? head * (1 - (i - shoulder) / span) : 0);
  }
  const left = centre.map((p, i) => add(p, mul(halfs[i], widthAt[i] / 2)));
  const right = centre.map((p, i) => add(p, mul(halfs[i], -widthAt[i] / 2)));
  return { centre, left, right, normals };
}
