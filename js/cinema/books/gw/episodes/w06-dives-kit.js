/** What the three dives of film w06 stand on: a table with a front edge for names, blocks laid into piles, and plates with words. */
import { slab, text, clamp01, ease, TOP, PALE } from './w03-dkit.js';

export const go = (l, a, b) => clamp01((l - a) / (b - a)); export const soft = (l, a, b) => ease(go(l, a, b));
export const TABLE = 0.34; export const PAINT = Object.freeze({ right: '#ecc04a', past: '#3f86d6', future: '#e8792b', latest: '#ff5f7a' });
export const table = (q, w = 5.7, d = 1.0) => [slab(`${q}-table-top`, 'wood', '#6b4a2e', [0, TOP + TABLE - 0.05, 0], [w, 0.1, d], { g: 60 }), slab(`${q}-table-body`, 'wood', '#4e3520', [0, TOP + (TABLE - 0.1) / 2, -0.03], [w - 0.16, TABLE - 0.1, d - 0.16], { g: 60 })];
/** A word on the front edge of the table. */
export const edge = (id, t, x, ink = PALE, d = 1.0) => text(id, t, [x, TOP + 0.14, d / 2 + 0.06], 0.23, ink);
/** One block that is set down at time `at`: it comes from a hand's breadth above. */
export function block(id, x, y, h, w, tint, l, at) { const u = at === null ? 1 : soft(l, at, at + 0.4); if (u <= 0) return []; const o = u < 1 ? { float: 'a block being set down' } : {}; return [slab(id, 'wood', tint, [x, TOP + TABLE + y + h / 2 + (1 - u) * 0.28, 0], [w, Math.max(0.012, h - 0.014), 0.46], { alpha: go(u, 0, 0.3), g: 16, ...o })]; }
/** A pile from the foot up: [{ v, tint, at }]. */
export function pile(id, x, blocks, scale, w, l) { let y = 0; return blocks.flatMap((b, i) => { const h = b.v * scale; const out = block(`${id}-block${i}`, x, y, h, w, b.tint, l, b.at ?? null); y += h; return out; }); }
