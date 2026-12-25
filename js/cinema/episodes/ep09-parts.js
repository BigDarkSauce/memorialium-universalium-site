/**
 * Pieces episode 9's planned deep dives (d3 onwards) draw again and again, for the shared dive kit (js/cinema/dive-kit.js):
 * plates with legible gold letters on iron or stone, single lines of cut letters, the timing helpers and the camera key.
 * Pure; every piece is a body spec plus the kit's fields (g, from, to, alpha).
 *
 *   ease · fadeIn(local, a, b) · window(local, a, b, c, d) · tag(pieces, from, to) · rowX(n, width) · lerp3
 *   plate(id, text, pos, o) · words(id, text, pos, height, material, o) · VIEW(at, pos, look, span) · seeded(seed)
 */
import { textWidth } from '../dive-kit.js';

export const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
export const fadeIn = (local, a, b) => ease((local - a) / (b - a));
/** Up over [a, b], down over [c, d]. */
export const window = (local, a, b, c = Infinity, d = Infinity) => fadeIn(local, a, b) * (1 - (Number.isFinite(c) ? fadeIn(local, c, d) : 0));
/** Give pieces the shots they live in. */
export const tag = (pieces, from, to = from + 1) => pieces.map((p) => ({ ...p, from, to }));
export const rowX = (n, width) => (i) => (n <= 1 ? 0 : -width / 2 + (i * width) / (n - 1));
export const lerp3 = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);

/** A plate with letters on its face: a slab sized to the text, the letters standing clear in front (gold on iron reads best). */
export function plate(id, text, pos, { height = 0.3, font = 'mono', slab = 'iron', ink = 'gold', pad = 0.24, depth = 0.1, w = null, ...rest } = {}) {
  const lines = String(text).split('\n');
  const width = w ?? Math.max(...lines.map((l) => textWidth(l, height, font))) + pad * 2; const h = lines.length * height * 1.35 + pad;
  return [
    { id: `${id}-plate`, kind: 'slab', material: slab, channel: 2, pos, size: [width, h, depth], g: Math.round(Math.min(600, 100 + width * h * 45)), ...rest },
    ...lines.map((l, k) => ({ id: `${id}-t${k}`, kind: 'text', text: l, pos: [pos[0], pos[1] + ((lines.length - 1) / 2 - k) * height * 1.35, pos[2] + depth / 2 + 0.12], height, font, material: ink, channel: 3, ...rest })),
  ];
}

/** One line of cut letters standing on its own. */
export const words = (id, text, pos, height, material = 'gold', rest = {}) => ({ id, kind: 'text', text, pos, height, font: 'mono', material, channel: 3, ...rest });

/** A camera key. */
export const VIEW = (at, pos, look, span = 9.6) => ({ at, pos, look, span });

/** A small seeded generator (an LCG on 32 bits), for the dives' own models: same seed, same run. */
export function seeded(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
