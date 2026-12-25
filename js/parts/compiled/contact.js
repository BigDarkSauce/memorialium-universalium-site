/**
 * Contact shade between the subunits of one body, baked per vertex when the part is built. Pure.
 *
 * Where two subunits meet, light does not reach: each vertex is darkened by how close the nearest surface of
 * ANOTHER subunit is. That draws the seam between subunits without a line and without a post pass.
 *
 *   contactShade(own, others, { reach, floor }) -> Float32Array, one factor in floor..1 per vertex of `own`
 *   own, others[i]: flat [x, y, z, ...] vertex positions (any array-like), same units as `reach`
 */

const key = (i, j, k) => `${i},${j},${k}`;

function gridOf(sets, cell) {
  const grid = new Map();
  for (const positions of sets) {
    for (let v = 0; v < positions.length; v += 3) {
      const k = key(Math.floor(positions[v] / cell), Math.floor(positions[v + 1] / cell), Math.floor(positions[v + 2] / cell));
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(positions[v], positions[v + 1], positions[v + 2]);
    }
  }
  return grid;
}

export function contactShade(own, others, { reach = 0.9, floor = 0.5 } = {}) {
  if (!Number.isFinite(reach) || !(reach > 0)) throw new RangeError('contactShade needs a positive reach');
  if (!Number.isFinite(floor) || floor < 0 || floor > 1) throw new RangeError('contactShade floor must lie in 0..1');
  const out = new Float32Array(own.length / 3).fill(1);
  if (!others.length) return out;
  const grid = gridOf(others, reach);
  for (let v = 0; v < own.length; v += 3) {
    const [x, y, z] = [own[v], own[v + 1], own[v + 2]];
    const [ci, cj, ck] = [Math.floor(x / reach), Math.floor(y / reach), Math.floor(z / reach)];
    let nearest = reach;
    for (let i = ci - 1; i <= ci + 1; i += 1) for (let j = cj - 1; j <= cj + 1; j += 1) for (let k = ck - 1; k <= ck + 1; k += 1) {
      const cell = grid.get(key(i, j, k));
      if (!cell) continue;
      for (let p = 0; p < cell.length; p += 3) nearest = Math.min(nearest, Math.hypot(cell[p] - x, cell[p + 1] - y, cell[p + 2] - z));
    }
    const t = nearest / reach;
    out[v / 3] = floor + (1 - floor) * t * t * (3 - 2 * t);
  }
  return out;
}
