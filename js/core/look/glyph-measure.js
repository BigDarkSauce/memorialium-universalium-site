/**
 * Measuring a part for its glyph: everything the diagram draws is read from the part's own coordinates (nm, the part's
 * frame, flat arrays of x, y, z triples). A box is the TRIM-ed box of the points, so a stray loop does not stretch it.
 * Pure.
 */
export const TRIM = 0.03;
/** Depth of a drawn shape (nm) is the part's depth there, kept between these so the drawing stays a drawing. */
export const MIN_DEPTH_NM = 0.8;
export const MAX_DEPTH_NM = 2.4;

const quantiles = (values, q) => {
  const sorted = Float64Array.from(values).sort();
  const at = (p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))))];
  return [at(q), at(1 - q)];
};

/** The points (flat array) of the groups `pick` accepts whose y lies in [lo, hi] and x passes `xOk`. */
export function pointsOf(groups, pick, { lo = -Infinity, hi = Infinity, xOk = () => true } = {}) {
  const out = [];
  for (const g of groups) {
    if (!pick(g)) continue;
    for (let i = 0; i + 2 < g.points.length; i += 3) {
      const [x, y] = [g.points[i], g.points[i + 1]];
      if (y >= lo && y <= hi && xOk(x)) out.push(x, y, g.points[i + 2]);
    }
  }
  return Float64Array.from(out);
}

/** The trimmed box of a flat point array (null for none) with its middle and sizes. */
export function boxOf(points, q = TRIM) {
  const n = Math.floor(points.length / 3);
  if (n < 6) return null;
  const axis = (k) => Float64Array.from({ length: n }, (_, i) => points[i * 3 + k]);
  const [x0, x1] = quantiles(axis(0), q);
  const [y0, y1] = quantiles(axis(1), q);
  const [z0, z1] = quantiles(axis(2), q);
  return { x0, x1, y0, y1, z0, z1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, cz: (z0 + z1) / 2, w: x1 - x0, h: y1 - y0, d: z1 - z0 };
}

/** The mean x, y, z of a flat point array. */
export function centroidOf(points) {
  const n = Math.floor(points.length / 3);
  const c = [0, 0, 0];
  for (let i = 0; i < n; i += 1) for (let k = 0; k < 3; k += 1) c[k] += points[i * 3 + k];
  return c.map((v) => v / Math.max(1, n));
}

/** The depth a drawn shape takes from a measured depth, and the z it is centred on. */
export const depthOf = (d) => Math.min(MAX_DEPTH_NM, Math.max(MIN_DEPTH_NM, d));

/** A drawn unit: an outline in its own frame, placed at `at` (nm), turned by `yaw` about y, `depth` thick. */
export function unit(fields) {
  return { tone: 0, yaw: 0, spin: false, mark: null, ...fields };
}
