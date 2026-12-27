// The KcsA marks, crisp, at the file's atom positions: each K+ ion as a sphere of the ionic radius (0.138 nm), the one water as a
// smaller pale sphere, and per subunit the oxygens that line the filter (the backbone O of Thr75 to Tyr78 and the Thr75 side-chain O)
// as small dots. ms = 1 is that size; the panel can enlarge them x1.5. Only what the file holds is drawn.
import { superellipsoid, basis } from '../probe-real/3d/geo.js';

export const MARK = Object.freeze({ k: '#c99a2e', alt: '#7a5c1b', water: '#9cc4c8', oxygen: '#b5482f' }); // css/tokens.css ochre; probe-real's water tone; madder
const at = (c) => basis(c, [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const ball = (p, r, color) => ({ part: superellipsoid(r, r, r, 1, 1, 16, 10), m: at(p), color });

/** [{ part, m, color }] for probe-real/3d/model.js (opts.marks). */
export function kcsaMarks(data, meta, ms) {
  const out = [];
  for (const q of data.marks.ions) {
    if (q.s !== meta.i) continue;
    if (q.k !== 'K') out.push(ball(q.p, 0.1 * ms, MARK.water));
    else if (q.role === 'alt') continue; // the inner ion's other position: a flat dashed circle that faces the viewer (app.js altRing), not an ion
    else out.push(ball(q.p, 0.138 * ms, MARK.k));
  }
  for (const q of data.marks.oxygens) if (q.s === meta.i) out.push(ball(q.p, 0.055 * ms, MARK.oxygen));
  return out;
}
