/**
 * Episode 2's Chapter II dives: a pq-string as glass beads on a table (pure). Hyphens are beads, p a brass post, q a
 * brass post with a crossbar; the string itself lies in gold letters in front of the row, so it reads at 390.
 */
import { string } from '../../core/geb/pq.js';

export const BEAD = 0.15;
/** Pieces for any string of -, p and q laid from x0 along +x at depth zr on a table whose top is at `top`. */
export function beadString(id, s, x0, zr, top, { from, to, label = true, tint, text = 'gold' } = {}) {
  const pts = []; const ps = []; const qs = [];
  [...s].forEach((c, i) => { const x = x0 + i * BEAD; if (c === '-') pts.push([x, top + 0.07, zr]); else (c === 'p' ? ps : qs).push(x); });
  const span = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  const out = [];
  if (pts.length) out.push({ id: `${id}b`, kind: 'spheres', material: 'glass', channel: 2, points: pts, radius: 0.062, ...(tint ? { tint } : {}), ...span, g: 30 * pts.length });
  ps.forEach((x, k) => out.push({ id: `${id}p${k}`, kind: 'bar', material: 'brass', channel: 2, a: [x, top, zr], b: [x, top + 0.28, zr], thick: 0.022, ...span, g: 40 }));
  qs.forEach((x, k) => {
    out.push({ id: `${id}q${k}`, kind: 'bar', material: 'brass', channel: 2, a: [x, top, zr], b: [x, top + 0.28, zr], thick: 0.022, ...span, g: 40 });
    out.push({ id: `${id}x${k}`, kind: 'bar', material: 'brass', channel: 2, a: [x - 0.06, top + 0.28, zr], b: [x + 0.06, top + 0.28, zr], thick: 0.018, ...span, g: 20 });
  });
  if (label) out.push({ id: `${id}t`, kind: 'text', text: s, font: 'mono', height: 0.25, material: text, channel: 3, align: 'left', pos: [x0 - BEAD / 2, top + 0.13, zr + 0.22], rot: [-Math.PI / 2, 0, 0], ...span, g: 25 * s.length });
  return out;
}
export const beadRow = (id, [a, b, c], x0, zr, top, opts) => beadString(id, string(a, b, c), x0, zr, top, opts);
