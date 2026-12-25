/**
 * The diagram of a part, measured from the part's own coordinates (nm, the part's frame: y across the
 * membrane, x along it). The part is read in three tiers, as a textbook draws a membrane protein: what stands
 * above the membrane, what spans it (always the membrane's full thickness), what hangs below. In each tier a
 * subunit group becomes one block: the box of its points there, with the outermost TRIM on each side left out,
 * and neighbours share the space between their middles so no two overlap. The blocks therefore stand where
 * the real shape stands, and the two looks register on each other. Pure.
 */
export const TRIM = 0.03;
/** The least size of a block (nm): a small subunit is still a drawable shape. */
export const MIN_SIZE = 0.9;
/** A group with fewer points than this in a tier is not drawn there: a stray loop is not a domain. */
export const MIN_POINTS = 12;

function range(values) {
  const sorted = Float64Array.from(values).sort();
  const n = sorted.length;
  const at = (q) => sorted[Math.min(n - 1, Math.max(0, Math.round(q * (n - 1))))];
  return [at(TRIM), at(1 - TRIM)];
}

function widened([a, b], least = MIN_SIZE) {
  if (b - a >= least) return [a, b];
  const mid = (a + b) / 2;
  return [mid - least / 2, mid + least / 2];
}

const axisOf = (points, k) => {
  const n = Math.floor(points.length / 3);
  const v = new Float64Array(n);
  for (let i = 0; i < n; i += 1) v[i] = points[i * 3 + k];
  return v;
};

/** The trimmed box of a flat array of x, y, z triples. */
export function blockOf(points) {
  const [x0, x1] = widened(range(axisOf(points, 0)));
  const [y0, y1] = widened(range(axisOf(points, 1)));
  const [z0, z1] = range(axisOf(points, 2));
  return { x0, x1, y0, y1, z0, z1 };
}

/** The points of a flat array whose y is in [lo, hi]. */
function within(points, lo, hi) {
  const out = [];
  for (let i = 0; i + 2 < points.length; i += 3) if (points[i + 1] >= lo && points[i + 1] <= hi) out.push(points[i], points[i + 1], points[i + 2]);
  return Float64Array.from(out);
}

/** How much of the narrower of two x ranges lies inside the other, 0..1. */
function shareOf(a, b) {
  const overlap = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  return overlap <= 0 ? 0 : overlap / Math.max(1e-9, Math.min(a.x1 - a.x0, b.x1 - b.x0));
}

const MERGE_SHARE = 0.4;

/**
 * Groups of one role that stand on each other above or below the membrane are one domain (the six subunits
 * of a head, the three caps): their points are drawn as one block. In the membrane each subunit stays its own.
 */
function mergedGroups(groups, tier, lo, hi) {
  const items = groups.map((g) => ({ id: g.id, role: g.role, points: within(g.points, lo, hi) })).filter((g) => g.points.length >= MIN_POINTS * 3);
  if (tier === 'membrane') return items;
  const out = [];
  for (const item of items) {
    const box = blockOf(item.points);
    const into = out.find((o) => o.role === item.role && shareOf(blockOf(o.points), box) >= MERGE_SHARE);
    if (into) into.points = Float64Array.from([...into.points, ...item.points]);
    else out.push({ ...item });
  }
  return out;
}

function tierBlocks(groups, tier, lo, hi, half) {
  const found = [];
  for (const g of mergedGroups(groups, tier, lo, hi)) {
    const pts = g.points;
    const b = blockOf(pts);
    const xs = axisOf(pts, 0);
    const centre = xs.reduce((s, v) => s + v, 0) / xs.length;
    // The membrane block always spans the membrane; the blocks above and below start at its faces.
    const y0 = tier === 'membrane' ? -half : tier === 'lumen' ? half : Math.min(b.y0, -half - MIN_SIZE);
    const y1 = tier === 'membrane' ? half : tier === 'lumen' ? Math.max(b.y1, half + MIN_SIZE) : -half;
    found.push({ id: g.id, role: g.role, tier, x0: b.x0, x1: b.x1, y0, y1, z0: b.z0, z1: b.z1, centre });
  }
  found.sort((p, q) => p.centre - q.centre || (p.id < q.id ? -1 : 1));
  // Where two neighbours overlap, the boundary is the midpoint of their middles.
  for (let i = 1; i < found.length; i += 1) {
    const a = found[i - 1];
    const b = found[i];
    if (a.x1 > b.x0) {
      const cut = (a.centre + b.centre) / 2;
      a.x1 = Math.min(a.x1, cut);
      b.x0 = Math.max(b.x0, cut);
    }
  }
  return found.map((b) => {
    const [x0, x1] = widened([b.x0, b.x1], MIN_SIZE / 2);
    return { ...b, x0, x1 };
  });
}

/**
 * @param {{ id: string, role: string, points: Float64Array|number[] }[]} groups
 * @param {number} half half the thickness of the membrane band, nm (the head planes)
 * @returns {{ id: string, role: string, tier: 'lumen'|'membrane'|'stroma', x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, order: number }[]}
 */
export function schematicOf(groups, half) {
  const usable = groups.filter((g) => g.points.length >= 3);
  const blocks = [
    ...tierBlocks(usable, 'lumen', half, Infinity, half),
    ...tierBlocks(usable, 'membrane', -half, half, half),
    ...tierBlocks(usable, 'stroma', -Infinity, -half, half),
  ];
  return blocks.map(({ centre, ...b }, order) => ({ ...b, order }));
}
