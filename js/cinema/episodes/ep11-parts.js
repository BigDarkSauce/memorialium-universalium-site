/**
 * Pieces episode 11's planned deep dives (ep11-d3 onwards) draw again and again, for the shared dive kit
 * (js/cinema/dive-kit.js): a plate carrying lines of letters, a row of digit tiles, a candle with its flame, loose grains,
 * the camera key, a label, the scene set (stable ids by place) and the proof helper. Pure; every piece is a body spec
 * plus the kit's fields. Text stands 0.14 in front of its slab's face.
 */
import { textWidth } from '../dive-kit.js';
export { cloud, trail, flame, every, at, lab, win, ease, clamp01, lerp3 } from './ep01-parts.js';

const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const al = (alpha) => (alpha !== undefined ? { alpha } : {});

/** A scene's set: every piece gets a stable id by its place in the list (keep the list's shape fixed over time). */
export const set = (name, layout, labels) => ({ layout: (l) => layout(l).map((p, i) => (p.id ? p : { ...p, id: `${name}${i}` })), ...(labels ? { labels } : {}) });

/** A slab with lines of letters on its face. */
export function plate(pos, lines, { h = 0.28, gap = 1.45, font = 'mono', mat = 'iron', ink = 'gold', w = null, pad = 0.4, depth = 0.12, g = 220, from, to, alpha, alphas = [], inks = [], live = false } = {}) {
  const width = w ?? Math.max(1, ...lines.map((t) => textWidth(t, h, font))) + pad;
  const height = lines.length * h * gap + pad * 0.6; const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  return [
    { kind: 'slab', material: mat, channel: 1, pos, size: [width, height, depth], g, k: 0.5, ...sh(from, to), ...al(alpha) },
    ...lines.map((t, i) => ({ kind: 'text', text: t || ' ', pos: [pos[0], top - i * h * gap, pos[2] + depth / 2 + 0.14], height: h, font, material: inks[i] ?? ink, channel: 3, ...(live ? { grains: false } : {}), ...sh(from, to), ...al(alphas[i] ?? alpha) })),
  ];
}

/** One tile: a slab with a character on its face. */
export const tile = (pos, ch, { size = 0.5, mat = 'stone', ink = 'chalk', depth = 0.14, g = 36, from, to, alpha, inkAlpha, live = false, rot } = {}) => [
  { kind: 'slab', material: mat, channel: 1, pos, size: [size, size, depth], g, k: 0.5, ...sh(from, to), ...al(alpha), ...(rot ? { rot } : {}) },
  { kind: 'text', text: ch, pos: [pos[0], pos[1], pos[2] + depth / 2 + 0.14], height: size * 0.62, material: ink, channel: 3, ...(live ? { grains: false } : {}), ...sh(from, to), ...al(inkAlpha ?? alpha) },
];

/** Words standing on their own. */
export const words = (text, pos, { h = 0.3, font = 'serif', ink = 'gold', from, to, alpha, live = false, align } = {}) =>
  ({ kind: 'text', text, pos, height: h, font, material: ink, channel: 3, ...(align ? { align } : {}), ...(live ? { grains: false } : {}), ...sh(from, to), ...al(alpha) });

/** A floor slab. */
export const floor = (w = 6, d = 3, y = -2.05, z = 0, mat = 'stone') => ({ kind: 'slab', material: mat, channel: 1, pos: [0, y, z], size: [w, 0.3, d], g: 200, k: 0.45 });
