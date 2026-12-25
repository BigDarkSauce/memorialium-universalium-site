// The active-site marks of one large subunit, crisp and enlarged by default (ms = 1.5; 0.55 is about atom size), at the
// measured positions of the file's atoms: the Mg2+ ion as a sphere, carbamylated Lys201 as a stick along its side chain to the
// carbamate carbon, the bound 2-CABP as a stick through its five-carbon backbone with its two phosphates as octahedra and its
// carboxyl as a knob. Each part is built about its own centre so the ink hull (scaled about that centre) stays on it.
import { superellipsoid, octahedron, tube, basis } from '../probe-real/3d/geo.js';

export const MARK = Object.freeze({ mg: '#b5482f', kcx: '#6b7a3a', cap: '#f7f2e7', phosphate: '#c99a2e' }); // css/tokens.css: madder, sap, paper-lit, ochre
const at = (c, k = 1) => basis(c, [k, 0, 0], [0, k, 0], [0, 0, k]);
const meanOf = (pts) => pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length, a[2] + p[2] / pts.length], [0, 0, 0]);
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function stick(pts, r) { const c = meanOf(pts); return { part: tube(pts.map((p) => [p[0] - c[0], p[1] - c[1], p[2] - c[2]]), r, 8), m: at(c) }; }
const ball = (p, r) => ({ part: superellipsoid(r, r, r, 1, 1, 14, 10), m: at(p) });

/** [{ part, m, color }] for probe-real/3d/model.js (opts.marks). */
export function rubiscoMarks(data, meta, ms) {
  const out = [];
  for (const k of data.marks) {
    if (k.s !== meta.i) continue;
    if (k.k === 'mg') out.push({ ...ball(k.p, 0.16 * ms), color: MARK.mg });
    else if (k.k === 'kcx' && k.path.length >= 2) {
      out.push({ ...stick(k.path, 0.05 * ms), color: MARK.kcx });
      out.push({ ...ball(k.path[k.path.length - 1], 0.09 * ms), color: MARK.kcx });
    } else if (k.k === 'cap' && k.path.length >= 2) {
      out.push({ ...stick(k.path, 0.06 * ms), color: MARK.cap });
      for (const p of [k.p1, k.p2]) {
        const near = k.path.reduce((b, q) => (d(q, p) < d(b, p) ? q : b), k.path[0]);
        out.push({ ...stick([near, p], 0.035 * ms), color: MARK.cap });
        out.push({ part: octahedron(0.13 * ms, 0.13 * ms, 0.13 * ms), m: at(p), color: MARK.phosphate });
      }
      const near = k.path.reduce((b, q) => (d(q, k.carboxyl) < d(b, k.carboxyl) ? q : b), k.path[0]);
      out.push({ ...stick([near, k.carboxyl], 0.035 * ms), color: MARK.cap });
      out.push({ ...ball(k.carboxyl, 0.08 * ms), color: MARK.cap });
    }
  }
  return out;
}
