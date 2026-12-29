/** What the four dives of film w03 build with: parts in the shape the renderer takes them, on the wall and slate of ./w01-dkit.js. */
import { room, say, from, range, TOP, lerp } from './w01-dkit.js';

export * from './w01-dkit.js';
export const DARK = '#1b1611'; export const PALE = '#ffffff'; export const OAK = '#8a6238'; export const WATER = '#4aa3e0'; export const STONE = '#b3aca0';
export const slab = (id, material, tint, pos, size, o = {}) => ({ id, kind: 'slab', material, channel: 1, tint, pos, size, g: 24, ...o });
export const bar = (id, a, b, thick, material, tint, o = {}) => ({ id, kind: 'bar', material, channel: 1, tint, a, b, thick, g: 10, ...o });
export const lathe = (id, pos, profile, material, tint, o = {}) => ({ id, kind: 'lathe', material, channel: 2, tint, pos, profile, g: 40, ...o });
export const ring = (id, pos, radius, thick, material, tint, o = {}) => ({ id, kind: 'ring', material, channel: 2, tint, pos, radius, thick, rot: [Math.PI / 2, 0, 0], g: 14, ...o });
/** Straight rails, rods or painted lines: many paths, one body. */
export const rails = (id, paths, thick, material, tint, o = {}) => ({ id, kind: 'tubes', straight: true, material, channel: 1, tint, thick, g: 24, paths, ...o });
export const bent = (id, paths, thick, material, tint, why, o = {}) => ({ id, kind: 'tubes', smooth: why, material, channel: 2, tint, thick, g: 24, paths, ...o });
export const text = (id, t, pos, height = 0.22, tint = DARK, o = {}) => ({ id, kind: 'text', material: 'chalk', channel: 3, tint, text: t, pos, height, font: 'mono', align: 'center', g: 18, ...o });
/** Lines on the slate: [text, seconds, ink]; each in its own row, from the top. */
export const slate = (q, l, rows) => rows.flatMap(([t, at, ink], i) => (t ? from(l, at, say(`${q}-w-${i}`, t, i, { ink })) : []));
/** Several short words in one row of the slate, centred at the xs. */
export const across = (q, id, l, at, words, xs, n, ink) => from(l, at, words.map((s, i) => say(`${q}-w-${id}${i}`, s, n, { x: xs[i], align: 'center', ink })));
export const along = (p, u) => { const s = Math.max(0, Math.min(1, u)) * (p.length - 1); const i = Math.min(p.length - 2, Math.floor(s)); return p[i].map((v, d) => lerp(v, p[i + 1][d], s - i)); };
export { room, say, from, range, TOP, lerp };
