/**
 * Pattern B8: what is measured from a compiled structure part (js/parts, mu-part/1). Pure.
 *
 * Every size the atlas shows is either quoted from the document or measured here from the part's own vertices
 * (themselves compiled from the PDB coordinates by tools/parts). The view is from the side: x along the
 * membrane, y the membrane normal (+y the lumen), z dropped. An outline is the convex hull of a group's surface
 * vertices so projected: an envelope, not a cartoon, and said so on the plate.
 *
 *   hullOf(points)               -> the convex hull, counter-clockwise from the lowest-left point
 *   extentOf(points)             -> { x: [min, max], y: [min, max], w, h }
 *   outlineArea(points)          -> the area inside a closed outline
 *   distanceOf(a, b)             -> Euclidean distance in three dimensions
 *   groupGeometry(positions, q)  -> { hull, extent } of one group's surface (Int16 quanta of q nm)
 */
const round = (v) => Math.round(v * 100) / 100 + 0;
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/** Andrew's monotone chain. Throws a RangeError when fewer than three points are not on one line. */
export function hullOf(points) {
  const pts = [...new Map(points.map((p) => [`${p[0]},${p[1]}`, [p[0], p[1]]])).values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) throw new RangeError('a hull needs three distinct points');
  const half = (list) => {
    const out = [];
    for (const p of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    return out;
  };
  const lower = half(pts);
  const upper = half([...pts].reverse());
  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
  if (hull.length < 3) throw new RangeError('the points lie on one line');
  return hull;
}

export function extentOf(points) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x = [Math.min(...xs), Math.max(...xs)];
  const y = [Math.min(...ys), Math.max(...ys)];
  return { x, y, w: round(x[1] - x[0]), h: round(y[1] - y[0]) };
}

/** The shoelace formula: positive for a counter-clockwise outline. */
export function outlineArea(points) {
  let s = 0;
  for (let i = 0; i < points.length; i += 1) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}

export function distanceOf(a, b) {
  return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
}

/**
 * The geometry an atlas lesson stores, from one compiled part: each group's side outline, the whole complex's
 * outline (the hull of the groups'), the membrane slab the part records, the named sites, and the sizes measured.
 * `positionsOf(groupId)` gives that group's surface vertices (Int16 quanta). Pure: tools/b8-geometry.mjs reads
 * the part's files and writes this into the lesson; tests recompute it from the same files.
 */
export function atlasGeometry(part, positionsOf) {
  const groups = part.groups.map((g) => ({ id: g.id, ...groupGeometry(positionsOf(g.id), part.quantum) }));
  const outline = hullOf(groups.flatMap((g) => g.hull)).map(([x, y]) => [round(x), round(y)]);
  const slab = part.membrane?.slabEstimate;
  const sites = Object.fromEntries(Object.entries(part.sites?.named ?? {}).map(([k, p]) => [k, p.map(round)]));
  const ext = extentOf(outline);
  const measured = {
    width: ext.w, height: ext.h, thickness: slab ? round(slab.thickness) : null,
    ...(sites.p680 && sites.oec ? { p680Oec: round(distanceOf(sites.p680, sites.oec)) } : {}),
  };
  return {
    part: part.id, entry: part.source?.entry ?? null, unit: part.unit,
    method: 'side view (x along the membrane, y its normal); outlines are convex hulls of each group\'s compiled surface; sizes are extents of the complex outline; the slab is the part\'s own estimate from its transmembrane helices',
    groups, outline, extent: ext, slab: slab ? { mid: round(slab.mid), thickness: round(slab.thickness) } : null, sites, measured,
  };
}

/** One group's side view: its surface vertices in nm, projected onto (x, y), the hull rounded to 0.01 nm. */
export function groupGeometry(positions, quantum) {
  const pts = [];
  for (let i = 0; i + 2 < positions.length; i += 3) pts.push([round(positions[i] * quantum), round(positions[i + 1] * quantum)]);
  const hull = hullOf(pts).map(([x, y]) => [round(x), round(y)]);
  return { hull, extent: extentOf(hull) };
}
