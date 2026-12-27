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
import { balance, chain } from '../../../../core/cinema/props.js';
import { floor, slate as stoneSlate, FLOOR_Y, phonedAt } from './c04-parts.js';
import { FLOOR_TOP, easel, shelf, plinth } from './c09-kit.js';

export { floor, FLOOR_Y, FLOOR_TOP, easel, shelf, plinth, phonedAt, balance, chain };

/**
 * A derivation slate (station c04's: the slab is named `...-slate-slab`, so it hangs by convention): texts are its lines, froms
 * the shot each line arrives with; the slab arrives with its first line, never empty.
 */
export const slab = (id, pos, texts, { froms = [], from = 0, to, h = 0.2, ink = 'gold', inks = [] } = {}) => {
  const lines = texts.map((text, i) => ({ text, from: froms[i] ?? from, ...(inks[i] ? { ink: inks[i] } : {}) }));
  return stoneSlate(`${id}-slate`, pos, lines, { h, ink, from: Math.min(...lines.map((l) => l.from)), ...(to !== undefined ? { to } : {}) });
};

export { slate, txt, curve, win, lab, set, clamp01, ease, fx, cloud, trail };

const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });

/** Where balance i of n stands (its pivot), spread over width w. */
export const pivotOf = (i, n, { x0 = 0, w = 7, y = 0.25, z = 0 } = {}) => [n > 1 ? x0 - w / 2 + (w * i) / (n - 1) : x0, y, z];

/** Tilt of a beam for a cell activity x (radians, right pan down for excitation winning). */
export const tiltOf = (x) => -0.55 * x;

/** Where the lamp of balance i hangs (the end of its chain), for threads tied to it. */
export const lampOf = (i, n, { x0 = 0, w = 7, y = -0.1, z = 0 } = {}) => { const p = pivotOf(i, n, { x0, w, y, z }); return [p[0], p[1] + 0.5, p[2] - 0.2]; };

/**
 * A row of cast balances (js/core/cinema/props.js balance) for a row of cells (c08-matching.row cells, or any { b, t, E, N, x }),
 * standing on a wooden bench (or on the floor when the bench would be lower than it). Right pan: excitation stones (bottom-up
 * grey, top-down pale); left pan: the off-surround's iron counterweight; a lamp hung on a chain from a rail above, lit when
 * x > 0; a plaque on the bench's edge with the value. y is the pivots' height, post the stands' height, L the beam's arm.
 * `xs` may override the drawn activity (for a move in progress). Every balance is its own object (ids `${id}${i}-...`).
 */
export function balanceRow(cells, { id = 'br', x0 = 0, w = 7, y = -0.1, z = 0, L = 0.36, post = 0.85, from, to, values = true, xs = null, alpha, lamps = true } = {}) {
  const n = cells.length; const out = []; const bu = []; const td = []; const lit = []; const dark = [];
  const t = { ...sh(from, to), ...(alpha !== undefined ? { alpha } : {}) };
  const top = y - post; const bench = top > FLOOR_TOP + 0.05; const s = L / 1.4; const left = x0 - w / 2 - 0.5; const right = x0 + w / 2 + 0.5;
  if (bench) {
    out.push({ id: `${id}b-top`, kind: 'slab', material: 'wood', channel: 1, pos: [x0, top - 0.05, z], size: [right - left, 0.1, 0.7], g: 80, ...t });
    [left + 0.12, right - 0.12].forEach((x, k) => out.push({ id: `${id}b-leg${k}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, (FLOOR_TOP + top - 0.1) / 2, z], size: [0.12, top - 0.1 - FLOOR_TOP, 0.6], g: 30, ...t }));
  }
  const railY = y + 0.78; const base = bench ? top : FLOOR_TOP;
  if (lamps) {
    [left + 0.12, right - 0.12].forEach((x, k) => out.push({ id: `${id}l-post${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x, base, z - 0.2], b: [x, railY + 0.03, z - 0.2], thick: 0.035, g: 20, ...t }));
    out.push({ id: `${id}l-rail`, kind: 'bar', material: 'iron', channel: 1, a: [left + 0.12, railY, z - 0.2], b: [right - 0.12, railY, z - 0.2], thick: 0.035, g: 40, ...t });
  }
  cells.forEach((c, i) => {
    const p = pivotOf(i, n, { x0, w, y, z }); const x = xs ? xs[i] : c.x; const d = tiltOf(Math.max(-1, Math.min(1, x)));
    const b = balance(`${id}${i}`, { pivot: p, arm: L, tilt: d, floorY: base, ...t });
    out.push(...b.pieces);
    if (c.N > 0) { const k = 0.075 * Math.min(1.4, c.N); out.push({ id: `${id}${i}-cw`, kind: 'slab', material: 'iron', channel: 2, pos: [b.at.left[0], b.at.left[1] + 0.035, b.at.left[2]], size: [k, 0.07, 0.07], g: 14, ...t }); }
    const r = b.at.right; const two = c.b > 0 && c.t > 0 ? 0.04 : 0;
    if (c.b > 0) bu.push([r[0] - two, r[1] + 0.04, r[2]]);
    if (c.t > 0) td.push([r[0] + two, r[1] + 0.04, r[2]]);
    if (lamps) {
      const lp = [p[0], p[1] + 0.5, p[2] - 0.2];
      out.push({ ...chain(`${id}l-ch${i}`, [p[0], railY - 0.025, p[2] - 0.2], [lp[0], lp[1] + 0.085, lp[2]], { link: 0.06, thick: 0.007, material: 'iron', channel: 1 }), ...t });
      (x > 1e-9 ? lit : dark).push(lp);
    }
    if (values) {
      const pl = bench ? [p[0], top - 0.24, z + 0.375] : [p[0], FLOOR_TOP + 0.13, z + 0.45];
      out.push({ id: `${id}${i}p-plaque`, kind: 'slab', material: 'stone', channel: 1, tint: '#26232a', pos: pl, size: [0.62, 0.26, 0.05], g: 18, ...t });
      out.push({ ...txt(f3(x), [pl[0], pl[1], pl[2] + 0.08], { h: 0.15, ink: x > 1e-9 ? 'gold' : x < -1e-9 ? 'rust' : 'chalk', from, to }), id: `${id}-v${i}`, ...(alpha !== undefined ? { alpha } : {}) });
    }
  });
  const rs = Math.max(0.035, 0.15 * s);
  if (bu.length) out.push({ id: `${id}-bu`, kind: 'spheres', material: 'stone', channel: 2, tint: '#8d8780', radius: rs, points: bu, g: 40, ...t });
  if (td.length) out.push({ id: `${id}-td`, kind: 'spheres', material: 'stone', channel: 2, tint: '#efe6cf', radius: rs, points: td, g: 40, ...t });
  if (lit.length) out.push({ id: `${id}l-lit`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.085, points: lit, g: 40, ...t });
  if (dark.length) out.push({ id: `${id}l-dark`, kind: 'spheres', material: 'glass', channel: 3, tint: '#3a3a44', radius: 0.075, points: dark, g: 30, ...t });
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
