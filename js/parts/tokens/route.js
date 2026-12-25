/**
 * A token's route: polylines joined end to end into one arc-length path. Pure: no three.js, no DOM.
 *
 *   routeOf(polylines) -> { length, pointAt(s) -> [x, y, z], legs: [{ from, to }] }
 *
 * Each polyline is [[x, y, z], ...] in one common frame. Where one ends and the next begins somewhere else,
 * the gap is crossed in a straight line (a carrier moving through the membrane between two proteins).
 */

const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

export function routeOf(polylines) {
  if (!Array.isArray(polylines) || !polylines.length) throw new RangeError('a route needs at least one path');
  const points = [];
  const legs = [];
  let walked = 0;
  for (const line of polylines) {
    if (!Array.isArray(line) || line.length < 2) throw new RangeError('each path of a route needs at least two points');
    for (const p of line) {
      if (!Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite)) throw new TypeError('route points must be finite [x, y, z]');
    }
    const start = points.length ? walked + dist(points[points.length - 1], line[0]) : 0;
    let end = start;
    for (let i = 1; i < line.length; i += 1) end += dist(line[i - 1], line[i]);
    legs.push({ from: start, to: end });
    points.push(...line);
    walked = end;
  }
  const cumulative = [0];
  for (let i = 1; i < points.length; i += 1) cumulative.push(cumulative[i - 1] + dist(points[i - 1], points[i]));
  const length = cumulative[cumulative.length - 1];
  if (!(length > 0)) throw new RangeError('a route needs a length above zero');

  function pointAt(s) {
    const at = Math.max(0, Math.min(length, s));
    let lo = 0;
    let hi = cumulative.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cumulative[mid] <= at) lo = mid; else hi = mid; }
    const span = cumulative[hi] - cumulative[lo];
    const t = span > 0 ? (at - cumulative[lo]) / span : 0;
    const a = points[lo];
    const b = points[hi];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  return { length, pointAt, legs };
}

/** Which side of a membrane a point is on: the mid-plane is at y = y0, the head groups at y0 ± half. */
export function sideOf(y, membrane) {
  if (!membrane) return null;
  if (y > membrane.y0 + membrane.half) return membrane.above;
  if (y < membrane.y0 - membrane.half) return membrane.below;
  return 'membrane';
}

/** Where `count` tokens stand on a route of `length` at phase `phase`: evenly spaced arc lengths. */
export function stationsOf(length, count, phase) {
  const out = [];
  for (let i = 0; i < count; i += 1) out.push(((((i / count) * length + phase) % length) + length) % length);
  return out;
}
