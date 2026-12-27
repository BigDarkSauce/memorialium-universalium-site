/**
 * Pieces film c06 (book cmrb) draws again and again, for the shared dive kit (js/cinema/dive-kit.js): a strip chart (a dark
 * stone board with a baseline and a computed profile drawn as a tube), boundary ticks on a strip, a ring of stone pebbles (a
 * pond's rim), a brass balance whose beam tilts by a computed reading, and the slate of algebra borrowed from station c03.
 * Pure: every position is a closed form of its arguments.
 */
import { slate, txt, curve, f as fx } from './c03-kit.js';
import { win, lab, set, clamp01, ease } from '../../../episodes/ep01-parts.js';

export { slate, txt, curve, win, lab, set, clamp01, ease, fx };
// what the repaired sets stand on: the stone floor, easels for boards and slates, the phone frames, and the built props
export { easel, FLOOR_TOP } from './c09-kit.js';
export { standSlate } from './c03-kit.js';
export { floor, phonedAt } from './c04-parts.js';
export { balance as propBalance, bell as propBell, lantern as propLantern, column as propColumn } from '../../../../core/cinema/props.js';

const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });

/**
 * A strip chart centred at pos, width w, height h: board, baseline at the board's middle (value 0) or foot (base: 'foot'),
 * and the profile vals (sampled every `every` cells) scaled by `scale` (units of height per unit of value).
 */
export function strip(pos, vals, { w = 3.2, h = 1.0, scale = 1, base = 'mid', ink = 'brass', tint, every = 1, from, to, board = true, thick = 0.03, g = 150 } = {}) {
  const [x, y, z] = pos; const y0 = base === 'foot' ? y - h / 2 + 0.12 : y;
  const n = vals.length; const pts = [];
  for (let i = 0; i < n; i += every) pts.push([x - w / 2 + (w * i) / (n - 1), y0 + Math.max(-h / 2 + 0.04, Math.min(h / 2 - 0.04, vals[i] * scale)), z + 0.14]);
  if ((n - 1) % every) pts.push([x + w / 2, y0 + Math.max(-h / 2 + 0.04, Math.min(h / 2 - 0.04, vals[n - 1] * scale)), z + 0.14]);
  return [
    ...(board ? [{ kind: 'slab', material: 'stone', channel: 1, tint: '#262429', pos: [x, y, z], size: [w + 0.3, h + 0.2, 0.1], g: 120, k: 0.4, ...sh(from, to) }] : []),
    { kind: 'tubes', material: 'iron', channel: 1, paths: [[[x - w / 2, y0, z + 0.1], [x + w / 2, y0, z + 0.1]]], thick: 0.01, g: 30, ...sh(from, to) },
    { kind: 'tubes', material: ink, channel: 2, paths: [pts], thick, g, ...(tint ? { tint } : {}), ...sh(from, to) },
  ];
}

/** Iron boundary ticks on a strip at the given links (link i lies between cell i and i + 1 of n cells). */
export function ticks(pos, links, n, { w = 3.2, h = 1.0, from, to, mat = 'iron' } = {}) {
  const [x, y, z] = pos;
  return links.map((k) => { const xx = x - w / 2 + (w * (k + 0.5)) / (n - 1); return { kind: 'bar', material: mat, channel: 1, a: [xx, y - h / 2 + 0.05, z + 0.12], b: [xx, y + h / 2 - 0.05, z + 0.12], thick: 0.018, g: 14, ...sh(from, to) }; });
}

/** Pebble centres of a ring of radius r around c in the floor plane (y fixed). */
export const ringPoints = (c, r, m = 18) => Array.from({ length: m }, (_, i) => [c[0] + r * Math.cos((2 * Math.PI * i) / m), c[1], c[2] + r * Math.sin((2 * Math.PI * i) / m)]);

/** Points of an arc (floor plane) from angle a0 to a1, radius r about c. */
export const arc = (c, r, a0, a1, m = 24) => Array.from({ length: m }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (m - 1); return [c[0] + r * Math.cos(a), c[1], c[2] + r * Math.sin(a)]; });

/** A brass balance at pivot p, arm half-length L, beam tilted by angle d (radians); pans hang from the ends. */
export function balance(p, d, { L = 0.7, post = 0.8, from, to, pan = 0.22 } = {}) {
  const le = [p[0] - L * Math.cos(d), p[1] - L * Math.sin(d), p[2]]; const re = [p[0] + L * Math.cos(d), p[1] + L * Math.sin(d), p[2]];
  return [
    { kind: 'bar', material: 'brass', channel: 1, a: [p[0], p[1] - post, p[2]], b: p, thick: 0.035, g: 24, ...sh(from, to) },
    { kind: 'bar', material: 'brass', channel: 1, a: le, b: re, thick: 0.03, g: 30, ...sh(from, to) },
    { kind: 'bowl', material: 'brass', channel: 2, pos: [le[0], le[1] - 0.25, le[2]], radius: pan, depth: 0.08, g: 40, ...sh(from, to) },
    { kind: 'bowl', material: 'brass', channel: 2, pos: [re[0], re[1] - 0.25, re[2]], radius: pan, depth: 0.08, g: 40, ...sh(from, to) },
  ];
}

/** A cloud of grains filling a box (centre c, size s), deterministic. */
export const boxCloud = (c, s, seed = 0) => (j) => {
  const r = (k) => { const v = Math.sin((j + 1) * (12.9898 + k * 7.13) + seed * 3.7) * 43758.5453; return v - Math.floor(v); };
  return [c[0] + (r(1) - 0.5) * s[0], c[1] + (r(2) - 0.5) * s[1], c[2] + (r(3) - 0.5) * s[2]];
};

/** Camera key. */
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });

/**
 * A flat ring sector on the floor made of m chalk tiles (each tangent to the circle of radius r about c, from angle a0 to
 * a1, in the x-z plane), tinted; tiles are slabs turned about y so that their long side follows the circle.
 */
export function ringTiles(id, c, r, a0, a1, { m = 12, width = 0.3, tint, mat = 'chalk', channel = 1, from, to, g = 10 } = {}) {
  const step = (a1 - a0) / m; const len = Math.abs(step) * r * 1.08;
  return Array.from({ length: m }, (_, i) => {
    const a = a0 + (i + 0.5) * step;
    return { id: `${id}${i}`, kind: 'slab', material: mat, channel, ...(tint ? { tint } : {}), pos: [c[0] + r * Math.cos(a), c[1], c[2] + r * Math.sin(a)], rot: [0, -(a + Math.PI / 2), 0], size: [len, 0.04, width], g, k: 0.6, ...sh(from, to) };
  });
}
