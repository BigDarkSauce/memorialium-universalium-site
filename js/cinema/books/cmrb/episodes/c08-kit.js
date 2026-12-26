/**
 * Pieces station c08's films (book cmrb) draw again and again, for the shared dive kit (js/cinema/dive-kit.js): a row of
 * brass balances that weigh a feature cell's excitation against its inhibition (the beam tilts by the cell's computed
 * activity, a lamp above lights when it fires, the value is cast on a plaque below), a bar chart of computed values, and the
 * slate of algebra borrowed from station c03. Pure: every position is a closed form of its arguments.
 */
import { slate, txt, curve, f as fx } from './c03-kit.js';
import { win, lab, set, clamp01, ease } from '../../../episodes/ep01-parts.js';
import { cloud, trail } from '../../../episodes/ep01-parts.js';
import { f3 } from './c08-values.js';

export { slate, txt, curve, win, lab, set, clamp01, ease, fx, cloud, trail };

const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
export const FLOOR_Y = -1.5;

/** Where balance i of n stands (its pivot), spread over width w. */
export const pivotOf = (i, n, { x0 = 0, w = 7, y = 0.25, z = 0 } = {}) => [n > 1 ? x0 - w / 2 + (w * i) / (n - 1) : x0, y, z];

/** Tilt of a beam for a cell activity x (radians, right pan down for excitation winning). */
export const tiltOf = (x) => -0.55 * x;

/**
 * A row of balances for a row of cells (c08-matching.row cells, or any { b, t, E, N, x }). Right pan: excitation stones
 * (bottom-up grey, top-down pale); left pan: the off-surround's iron counterweight; lamp above lit when x > 0; plaque below
 * with the value. `tilt(i)` may override the drawn activity (for a move in progress).
 */
export function balanceRow(cells, { id = 'br', x0 = 0, w = 7, y = 0.25, z = 0, L = 0.34, post = 1.6, from, to, values = true, xs = null, alpha } = {}) {
  const n = cells.length; const out = []; const bu = []; const td = []; const lit = []; const dark = [];
  const al = alpha !== undefined ? { alpha } : {};
  cells.forEach((c, i) => {
    const p = pivotOf(i, n, { x0, w, y, z }); const x = xs ? xs[i] : c.x; const d = tiltOf(Math.max(-1, Math.min(1, x)));
    const le = [p[0] - L * Math.cos(d), p[1] - L * Math.sin(d), p[2]]; const re = [p[0] + L * Math.cos(d), p[1] + L * Math.sin(d), p[2]];
    out.push({ id: `${id}-post${i}`, kind: 'bar', material: 'brass', channel: 1, a: [p[0], p[1] - post, p[2]], b: p, thick: 0.03, g: 20, ...sh(from, to), ...al });
    out.push({ id: `${id}-beam${i}`, kind: 'bar', material: 'brass', channel: 1, a: le, b: re, thick: 0.026, g: 24, ...sh(from, to), ...al });
    out.push({ id: `${id}-panL${i}`, kind: 'bowl', material: 'brass', channel: 2, pos: [le[0], le[1] - 0.2, le[2]], radius: 0.14, depth: 0.06, g: 24, ...sh(from, to), ...al });
    out.push({ id: `${id}-panR${i}`, kind: 'bowl', material: 'brass', channel: 2, pos: [re[0], re[1] - 0.2, re[2]], radius: 0.14, depth: 0.06, g: 24, ...sh(from, to), ...al });
    if (c.N > 0) out.push({ id: `${id}-cw${i}`, kind: 'slab', material: 'iron', channel: 2, pos: [le[0], le[1] - 0.12, le[2]], size: [0.13 * Math.min(1.4, c.N), 0.13, 0.13], g: 14, ...sh(from, to), ...al });
    if (c.b > 0) bu.push([re[0] - 0.06, re[1] - 0.1, re[2]]);
    if (c.t > 0) td.push([re[0] + 0.06, re[1] - 0.1 + (c.b > 0 ? 0.0 : 0), re[2]]);
    (x > 1e-9 ? lit : dark).push([p[0], p[1] + 0.62, p[2]]);
    if (values) {
      out.push({ id: `${id}-pl${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#26232a', pos: [p[0], p[1] - post - 0.02, p[2] + 0.18], size: [0.72, 0.3, 0.08], g: 18, ...sh(from, to), ...al });
      out.push({ ...txt(f3(x), [p[0], p[1] - post - 0.02, p[2] + 0.35], { h: 0.16, ink: x > 1e-9 ? 'gold' : x < -1e-9 ? 'rust' : 'chalk', from, to }), id: `${id}-v${i}`, ...al });
    }
  });
  if (bu.length) out.push({ id: `${id}-bu`, kind: 'spheres', material: 'stone', channel: 2, tint: '#8d8780', radius: 0.065, points: bu, g: 40, ...sh(from, to), ...al });
  if (td.length) out.push({ id: `${id}-td`, kind: 'spheres', material: 'stone', channel: 2, tint: '#efe6cf', radius: 0.065, points: td, g: 40, ...sh(from, to), ...al });
  if (lit.length) out.push({ id: `${id}-lit`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: lit, g: 40, ...sh(from, to), ...al });
  if (dark.length) out.push({ id: `${id}-dark`, kind: 'spheres', material: 'glass', channel: 3, tint: '#3a3a44', radius: 0.08, points: dark, g: 30, ...sh(from, to), ...al });
  return out;
}

/**
 * A bar chart: slabs standing on a stone board at pos, one per value (height scale per unit value), each in its tint.
 */
export function bars(id, pos, vals, { w = 2.4, scale = 1, tints = [], mat = 'gold', from, to, alpha, board = true } = {}) {
  const [x, y, z] = pos; const n = vals.length; const step = w / n; const out = [];
  const al = alpha !== undefined ? { alpha } : {};
  if (board) out.push({ id: `${id}-bd`, kind: 'slab', material: 'stone', channel: 1, tint: '#26232a', pos: [x, y - 0.05, z], size: [w + 0.3, 0.06, 0.5], g: 40, ...sh(from, to), ...al });
  vals.forEach((v, i) => {
    const h = Math.max(0.02, v * scale);
    out.push({ id: `${id}-${i}`, kind: 'slab', material: mat, channel: 2, ...(tints[i] ? { tint: tints[i] } : {}), pos: [x - w / 2 + step * (i + 0.5), y + h / 2, z], size: [step * 0.7, h, 0.3], g: 20, ...sh(from, to), ...al });
  });
  return out;
}

/** Grain-only cloud of a given material filling a box, shaped by a density function of x (ripples) [a picture]. */
export const ripples = (mat, c, size, { freq = 3, phase = 0, g = 500, k = 0.8, from, to, seed = 0, amp = 0.12 } = {}) => ({
  kind: 'cloud', material: mat, body: false, g, k, ...sh(from, to),
  points: (j) => {
    const r = (q) => { const v = Math.sin((j + 1) * (12.9898 + q * 7.13) + seed * 3.7) * 43758.5453; return v - Math.floor(v); };
    const u = r(1) - 0.5; const v = r(3) - 0.5; const xx = c[0] + u * size[0]; const zz = c[2] + v * size[2];
    return [xx, c[1] + amp * Math.sin(freq * xx + phase + 0.6 * zz) + (r(2) - 0.5) * size[1], zz];
  },
});
