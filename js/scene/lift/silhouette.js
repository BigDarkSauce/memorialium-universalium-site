// The outline of a round form as the flat sketch sees it (research note 18, C.1; T 15 section 3.1).
// Feature strokes give a cylinder its two rims and nothing between them; a drawing also needs the
// two side lines. They are the edges where the surface turns away from the fixed cabinet-oblique
// view: found once per prop on the CPU, chained into polylines, and inked with the other strokes.
// Pure arithmetic over a triangle soup: no DOM, no three.js.
//
//   silhouetteLines(positions, from, count, view) -> [[x, y, z], ...][]

import { CABINET } from './phases.js';

/** The direction the flat sketch looks along (into the scene): the kernel of the oblique projection. */
export const SKETCH_VIEW = Object.freeze((() => { const l = Math.hypot(CABINET[0], 1, CABINET[1]); return [-CABINET[0] / l, 1 / l, -CABINET[1] / l]; })());

const Q = 4096;

/**
 * @param {ArrayLike<number>} positions triangle soup, 9 numbers per triangle
 * @param {number} from first vertex @param {number} count vertices (a multiple of 3)
 * @param {number[]} [view] unit vector the viewer looks along
 * @param {number} [cap] at most this many edges are kept (the longest first)
 * @returns {number[][][]} polylines
 */
export function silhouetteLines(positions, from, count, view = SKETCH_VIEW, cap = 260) {
  const ids = new Map();
  const pts = [];
  const idOf = (i) => {
    const x = positions[i * 3]; const y = positions[i * 3 + 1]; const z = positions[i * 3 + 2];
    const key = `${Math.round(x * Q)},${Math.round(y * Q)},${Math.round(z * Q)}`;
    let id = ids.get(key);
    if (id === undefined) { id = pts.length; ids.set(key, id); pts.push([x, y, z]); }
    return id;
  };
  const edges = new Map(); // "a,b" -> [facing of first face, facing of second face | undefined]
  for (let f = 0; f < count / 3; f += 1) {
    const i = from + f * 3;
    const [a, b, c] = [idOf(i), idOf(i + 1), idOf(i + 2)];
    if (a === b || b === c || a === c) continue;
    const [pa, pb, pc] = [pts[a], pts[b], pts[c]];
    const ux = pb[0] - pa[0]; const uy = pb[1] - pa[1]; const uz = pb[2] - pa[2];
    const vx = pc[0] - pa[0]; const vy = pc[1] - pa[1]; const vz = pc[2] - pa[2];
    const facing = (uy * vz - uz * vy) * view[0] + (uz * vx - ux * vz) * view[1] + (ux * vy - uy * vx) * view[2] < 0 ? 1 : -1;
    for (const [p, q] of [[a, b], [b, c], [c, a]]) {
      const key = p < q ? `${p},${q}` : `${q},${p}`;
      const e = edges.get(key);
      if (e) e.push(facing); else edges.set(key, [facing]);
    }
  }
  let found = [];
  for (const [key, faces] of edges) {
    if (faces.length !== 2 || faces[0] === faces[1]) continue;
    const [a, b] = key.split(',').map(Number);
    found.push({ a, b, len: Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1], pts[a][2] - pts[b][2]) });
  }
  if (found.length > cap) found = found.sort((x, y) => y.len - x.len).slice(0, cap);
  // chain the edges end to end, so the pen draws a side line in one movement
  const at = new Map();
  found.forEach((e, i) => { for (const v of [e.a, e.b]) { const l = at.get(v); if (l) l.push(i); else at.set(v, [i]); } });
  const used = new Array(found.length).fill(false);
  const lines = [];
  const walk = (start, v) => {
    const line = [];
    let cur = v;
    let e = start;
    while (e !== -1) {
      used[e] = true;
      cur = found[e].a === cur ? found[e].b : found[e].a;
      line.push(pts[cur]);
      e = (at.get(cur) ?? []).find((k) => !used[k]) ?? -1;
    }
    return line;
  };
  // open chains start at a vertex with one edge; what is left afterwards is closed loops
  for (const [v, list] of at) {
    if (list.length !== 1 || used[list[0]]) continue;
    lines.push([pts[v], ...walk(list[0], v)]);
  }
  found.forEach((e, i) => { if (!used[i]) lines.push([pts[e.a], ...walk(i, e.a)]); });
  return lines.filter((l) => l.length >= 2);
}
