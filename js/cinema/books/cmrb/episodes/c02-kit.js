/**
 * Pieces station c02's films (c02 and its dives c02d1..c02d4) draw again and again, for the shared dive kit
 * (js/cinema/dive-kit.js): a text body with a modest grain count, a slab carrying lines, a column that rises (a bar, so
 * its height moves without rebuilding geometry), a bell, a lantern, a flat poly-line drawn as a thread, number formats.
 * Pure: every piece is a body spec plus the kit's fields.
 */
import { textWidth } from '../../../dive-kit.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { easel } from './c09-kit.js';
export { win, at, lab, set, cloud, trail, flame, ease } from '../../../episodes/ep01-parts.js';

const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const A = (alpha) => (alpha !== undefined ? { alpha } : {});

/** Two decimals (three when asked), the model's value rounded half up (js/core/cmrb/round.js). */
export const f2 = (v, d = 2) => fmt(v, d);

/** A text body of the given material; grains in proportion to its letters, capped. */
export function txt(text, pos, h, { mat = 'gold', font = 'mono', align, channel = 3, from, to, alpha, rot, g } = {}) {
  const n = [...text].filter((c) => c.trim()).length;
  return { kind: 'text', text, pos, height: h, font, material: mat, channel, g: g ?? Math.min(900, 22 * n), ...(align ? { align } : {}), ...(rot ? { rot } : {}), ...sh(from, to), ...A(alpha) };
}

/** A slab with lines on its face (gold letters on dark stone read best), letters 0.12 in front of the face. */
export function slate(pos, lines, { id, h = 0.22, gap = 1.55, font = 'mono', mat = 'stone', ink = 'gold', w = null, pad = 0.45, depth = 0.12, tint = '#2f2b28', from, to, alpha, alphas = [], g = 200, stand } = {}) {
  const width = w ?? Math.max(1, ...lines.map((t) => textWidth(t, h, font))) + pad;
  const height = lines.length * h * gap + pad * 0.6; const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  const ids = (k) => (id ? { id: `${id}-slate${k}` } : {}); // a named slate hangs by convention (js/core/cinema/contact.js)
  return [
    { kind: 'slab', material: mat, channel: 1, tint, pos, size: [width, height, depth], g, k: 0.45, ...sh(from, to), ...A(alpha), ...ids('') },
    ...lines.map((t, i) => (t ? { ...txt(t, [pos[0], top - i * h * gap, pos[2] + depth / 2 + 0.12], h, { mat: ink, font, from, to, alpha: alphas[i] ?? alpha }), ...ids(`-w${i}`) } : null)).filter(Boolean),
    ...(stand && id ? easelUnder(`${id}-ez`, pos, width, height, depth, stand, from, to) : []),
  ];
}

/** Station c09's easel (two wooden posts and a ledge) under a slate whose face is at pos: stand = the floor's top. */
function easelUnder(id, pos, width, height, depth, floorY, from, to) {
  return easel(id, { x: [pos[0] - width / 2, pos[0] + width / 2], y: [pos[1] - height / 2, pos[1] + height / 2], z: pos[2], d: depth, floorY, from, to });
}

/** A column from base y0 up to height hgt at (x, z): a bar, so a moving height costs no new geometry. */
export const column = (x, y0, hgt, z, { mat = 'brass', thick = 0.12, channel = 2, from, to, alpha, tint, g = 60 } = {}) => ({
  kind: 'bar', material: mat, channel, a: [x, y0, z], b: [x, y0 + Math.max(0.02, hgt), z], thick, g, ...(tint ? { tint } : {}), ...sh(from, to), ...A(alpha),
});

/** A bell: an upturned brass pan hung at pos, swinging by angle about the beam. */
export const bell = (pos, angle, { radius = 0.26, depth = 0.34, from, to, alpha, g = 70 } = {}) => ({
  kind: 'bowl', material: 'brass', channel: 2, pos, radius, depth, rot: [Math.PI, 0, angle], g, ...sh(from, to), ...A(alpha),
});

/** A flat poly-line drawn as a thread (or chalk) tube. */
export const line = (pts, { mat = 'thread', thick = 0.03, channel = 2, tint, from, to, alpha, g = 120 } = {}) => ({
  kind: 'tubes', material: mat, channel, paths: [pts], thick, g, ...(tint ? { tint } : {}), ...sh(from, to), ...A(alpha),
});

/** A plot of ys over xs into a box: x0..x1 wide, y0 + v*scale high, at depth z. */
export const plot = (vals, { x0, x1, y0, scale, z = 0 }) => vals.map((v, i) => [x0 + ((x1 - x0) * i) / Math.max(1, vals.length - 1), y0 + v * scale, z]);
