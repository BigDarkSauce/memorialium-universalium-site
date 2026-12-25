/**
 * Path morphing for the figure engine (plan 3.7): one shape becomes another, whatever their commands.
 *
 *   morphPath(dFrom, dTo, u) -> d      u <= 0 gives dFrom itself, u >= 1 gives dTo itself
 *
 * Both paths are flattened to polylines, each subpath resampled to the same number of points by length,
 * and matched in order. A path with fewer subpaths grows the missing ones from a point at the centre of
 * its last subpath. Which mark morphs into which is decided by ids, in frame.js, never by shape.
 */
import { parsePath, flatten } from './path.js';

const POINTS = 24;
const round = (n) => Math.round(n * 100) / 100;
const cache = new Map();   // d -> resampled subpaths; a pure memo, bounded
const CACHE_MAX = 512;

function resample({ points, closed }, n) {
  const pts = closed ? [...points, points[0]] : points;
  const lens = [0];
  for (let i = 1; i < pts.length; i += 1) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = lens[lens.length - 1];
  if (total === 0 || pts.length < 2) return { closed, points: Array.from({ length: n }, () => [pts[0][0], pts[0][1]]) };
  const out = []; let seg = 1;
  const last = closed ? n : n - 1;   // a closed shape does not repeat its first point
  for (let k = 0; k < n; k += 1) {
    const at = (k / last) * total;
    while (seg < lens.length - 1 && lens[seg] < at) seg += 1;
    const span = lens[seg] - lens[seg - 1];
    const t = span > 0 ? (at - lens[seg - 1]) / span : 0;
    out.push([pts[seg - 1][0] + (pts[seg][0] - pts[seg - 1][0]) * t, pts[seg - 1][1] + (pts[seg][1] - pts[seg - 1][1]) * t]);
  }
  return { closed, points: out };
}

function shapeOf(d) {
  let s = cache.get(d);
  if (!s) {
    s = flatten(parsePath(d)).filter((sub) => sub.points.length > 0).map((sub) => resample(sub, POINTS));
    if (cache.size >= CACHE_MAX) cache.clear();
    cache.set(d, s);
  }
  return s;
}

function seedOf(sub) {
  let x = 0; let y = 0;
  for (const p of sub.points) { x += p[0]; y += p[1]; }
  const c = [x / sub.points.length, y / sub.points.length];
  return { closed: sub.closed, points: sub.points.map(() => c) };
}

/** @param {string} from @param {string} to @param {number} u @returns {string} */
export function morphPath(from, to, u) {
  if (!(u > 0)) return from;
  if (u >= 1) return to;
  const a = shapeOf(from); const b = shapeOf(to);
  if (a.length === 0) return to;
  if (b.length === 0) return from;
  const n = Math.max(a.length, b.length);
  let d = '';
  for (let i = 0; i < n; i += 1) {
    // A piece that exists on one side only grows from, or shrinks to, the centre of the other side's last piece.
    const pa = a[i] ?? { ...seedOf(a[a.length - 1]), closed: b[i].closed };
    const pb = b[i] ?? { ...seedOf(b[b.length - 1]), closed: a[i].closed };
    for (let k = 0; k < POINTS; k += 1) {
      const x = pa.points[k][0] + (pb.points[k][0] - pa.points[k][0]) * u;
      const y = pa.points[k][1] + (pb.points[k][1] - pa.points[k][1]) * u;
      d += `${k === 0 ? 'M' : 'L'}${round(x)} ${round(y)}`;
    }
    if (pa.closed && pb.closed) d += 'Z';
  }
  return d;
}
