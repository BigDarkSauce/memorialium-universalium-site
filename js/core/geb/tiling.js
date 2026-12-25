/**
 * Figure and ground, and an impossible figure, as geometry the lessons can check. Original constructions:
 *  - interlock: a square cell cut by a curve that is symmetric under a half turn about the centre, so the figure and
 *    the ground are the same shape and together fill the cell exactly;
 *  - tribar: three straight bars of unit cubes along x, y and z, drawn in isometric view. The far end of the last bar
 *    projects onto the start of the first: the loop closes on paper and stays open in space.
 * Pure: the "seed" is a number that shapes the curve, not randomness.
 */

/** Shoelace area of a closed polygon [[x, y], ...]. */
export function area(points) {
  let twice = 0;
  for (let i = 0; i < points.length; i += 1) {
    const [x1, y1] = points[i]; const [x2, y2] = points[(i + 1) % points.length];
    twice += x1 * y2 - x2 * y1;
  }
  return Math.abs(twice) / 2;
}

/** The dividing curve from the left edge's midpoint to the right edge's, point-symmetric about the centre. */
export function interlock({ cell = 100, bump = 0.28, seed = 0, samples = 48 } = {}) {
  const c = cell; const twist = Math.cos(seed);
  const half = [];
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    half.push([c / 2 * t + 0.05 * c * Math.sin(2 * Math.PI * t), c / 2 - bump * c * (Math.sin(Math.PI * t) + 0.35 * twist * Math.sin(3 * Math.PI * t))]);
  }
  const turned = half.map(([x, y]) => [c - x, c - y]).reverse().slice(1);
  const curve = [...half, ...turned];
  return {
    cell: c, curve,
    figure: [...curve, [c, c], [0, c]],
    ground: [...curve, [c, 0], [0, 0]],
  };
}

/** How many pairs of non-adjacent segments of an open polyline cross (0 for a simple curve). */
export function selfCrossings(pts) {
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  let n = 0;
  for (let i = 0; i + 1 < pts.length; i += 1) for (let j = i + 2; j + 1 < pts.length; j += 1) {
    const [p, q, r, s] = [pts[i], pts[i + 1], pts[j], pts[j + 1]];
    if (cross(p, q, r) * cross(p, q, s) < 0 && cross(r, s, p) * cross(r, s, q) < 0) n += 1;
  }
  return n;
}

const SQ3 = Math.sqrt(3);
const AXES = { x: [1, 0], y: [-0.5, -SQ3 / 2], z: [-0.5, SQ3 / 2] };

/**
 * The tribar: n cubes per bar; rhombi in painter's order (far to near), each { tone, cube, points }. The default view is
 * isometric (the three axes 120 degrees apart, summing to zero); another view (axes, and the depth direction it looks
 * along, all components positive) shows the same cubes with the gap open.
 */
export function tribar({ n = 6, unit = 30, axes = AXES, depth = [1, 1, 1] } = {}) {
  const P = ([x, y, z]) => [unit * (x * axes.x[0] + y * axes.y[0] + z * axes.z[0]), unit * (x * axes.x[1] + y * axes.y[1] + z * axes.z[1])];
  const near = (c) => c[0] * depth[0] + c[1] * depth[1] + c[2] * depth[2];
  const cubes = [];
  for (let i = 0; i < n; i += 1) cubes.push([i, 0, 0]);
  for (let j = 1; j < n; j += 1) cubes.push([n - 1, j, 0]);
  for (let k = 1; k < n; k += 1) cubes.push([n - 1, n - 1, k]);
  const order = cubes.map((c, idx) => ({ c, idx })).sort((a, b) => near(a.c) - near(b.c) || a.idx - b.idx);
  const rhombi = [];
  for (const { c: [i, j, k] } of order) {
    rhombi.push({ tone: 'x', cube: [i, j, k], points: [[i + 1, j, k], [i + 1, j + 1, k], [i + 1, j + 1, k + 1], [i + 1, j, k + 1]].map(P) });
    rhombi.push({ tone: 'y', cube: [i, j, k], points: [[i, j + 1, k], [i + 1, j + 1, k], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]].map(P) });
    rhombi.push({ tone: 'z', cube: [i, j, k], points: [[i, j, k + 1], [i + 1, j, k + 1], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]].map(P) });
  }
  const first = cubes[0], last = cubes.at(-1);
  const [px, py] = P(last); const [qx, qy] = P(first);
  const xs = rhombi.flatMap((r) => r.points.map((p) => p[0])); const ys = rhombi.flatMap((r) => r.points.map((p) => p[1]));
  return {
    rhombi, cubes: cubes.length,
    ends: { start: P(first.map((v) => v + 0.5)), end: P(last.map((v) => v + 0.5)) }, // cube centres on paper
    closesOnPaper: Math.hypot(px - qx, py - qy) < 1e-9,
    closesInSpace: first.every((v, a) => v === last[a]),
    gapInSpace: Math.hypot(last[0] - first[0], last[1] - first[1], last[2] - first[2]),
    box: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) },
  };
}
