/**
 * Pieces episode 1's planned deep dives (ep01-d2 onwards) draw again and again, for the shared dive kit
 * (js/cinema/dive-kit.js): a slab carrying legible lines, a row of letter tiles, loose grains, a camera key, a label, the
 * scene set (stable ids by place), and the proof helper. Pure; every piece is a body spec plus the kit's fields.
 */
import { textWidth } from '../dive-kit.js';

export const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const ease = (u) => { const v = clamp01(u); return v * v * (3 - 2 * v); };
/** Up over [a, b], down over [c, d]. */
export const win = (l, a, b, c = Infinity, d = Infinity) => ease((l - a) / (b - a)) * (Number.isFinite(c) ? 1 - ease((l - c) / (d - c)) : 1);
export const lerp3 = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);
/** A camera key. */
export const at = (t, pos, look, span = 8) => ({ at: t, pos, look, span });
/** A label (DOM text projected at a point). */
export const lab = (id, text, pos, o = {}) => ({ id, text, at: pos, ...o });
/** A scene's set: every piece gets a stable id by its place in the list (the renderer keys bodies by id). */
export const set = (name, layout, labels) => ({ layout: (l) => layout(l).filter(Boolean).map((p, i) => (p.id ? p : { ...p, id: `${name}${i}` })), ...(labels ? { labels } : {}) });
const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });

/** A slab carrying lines of text on its face (gold or chalk letters on stone or iron read best). */
export function board(pos, lines, { h = 0.3, gap = 1.5, font = 'mono', mat = 'stone', ink = 'gold', w = null, pad = 0.5, depth = 0.14, g = 240, from, to, alpha, alphas = [] } = {}) {
  const width = w ?? Math.max(1.2, ...lines.map((t) => textWidth(t, h, font))) + pad;
  const height = lines.length * h * gap + pad * 0.6; const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  const a = alpha !== undefined ? { alpha } : {};
  return [
    { kind: 'slab', material: mat, channel: 1, pos, size: [width, height, depth], g, k: 0.5, ...sh(from, to), ...a },
    ...lines.map((t, i) => (t ? { kind: 'text', text: t, pos: [pos[0], top - i * h * gap, pos[2] + depth / 2 + 0.08], height: h, font, material: ink, channel: 3, ...sh(from, to), ...(alphas[i] !== undefined ? { alpha: alphas[i] } : a) } : null)).filter(Boolean),
  ];
}

/** A row of carved letter tiles: one stone slab per letter, its letter on the face; centred on pos. */
export function tiles(pos, s, { size = 0.5, gapX = 0.06, mat = 'stone', ink = 'gold', depth = 0.16, g = 40, from, to, alpha, rot } = {}) {
  const n = s.length; const step = size + gapX; const x0 = pos[0] - ((n - 1) * step) / 2;
  const a = alpha !== undefined ? { alpha } : {};
  return [...s].flatMap((ch, i) => [
    { kind: 'slab', material: mat, channel: 1, pos: [x0 + i * step, pos[1], pos[2]], size: [size, size, depth], g, k: 0.5, ...sh(from, to), ...a, ...(rot ? { rot } : {}) },
    { kind: 'text', text: ch, pos: [x0 + i * step, pos[1], pos[2] + depth / 2 + 0.06], height: size * 0.62, material: ink, channel: 3, ...sh(from, to), ...a },
  ]);
}
export const tilesWidth = (s, size = 0.5, gapX = 0.06) => s.length * (size + gapX) - gapX;

/** Loose grains in a box (dust, sand, ash, smoke): grains only. */
export const cloud = (mat, c, size, { g = 300, k = 0.6, from, to, seed = 0 } = {}) => ({ kind: 'cloud', material: mat, body: false, g, k, ...sh(from, to),
  points: (j) => [c[0] + ((((j + seed) * 0.618034) % 1) - 0.5) * size[0], c[1] + ((((j + seed) * 0.7548777) % 1) - 0.5) * size[1], c[2] + ((((j + seed) * 0.5698403) % 1) - 0.5) * size[2]] });
/** Grains along a polyline (a thread of light, a trickle of sand): grains only. */
export const trail = (mat, pts, { g = 200, k = 0.9, from, to, jitter = 0.03 } = {}) => ({ kind: 'cloud', material: mat, body: false, g, k, ...sh(from, to),
  points: (j, n) => { const u = (j + 0.5) / n; const f = u * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(f)); const v = f - i;
    return pts[i].map((x, d) => x + (pts[i + 1][d] - x) * v + ((((j * [0.618, 0.7548, 0.5698][d]) % 1) - 0.5) * jitter)); } });
/** Fire grains of a small flame: grains only. */
export const flame = (c, { g = 300, h = 0.5, w = 0.14, mat = 'fire', from, to } = {}) => ({ kind: 'cloud', material: mat, body: false, g, k: 1.2, ...sh(from, to),
  points: (j) => { const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const q = (j * 0.5698403) % 1; const r = w * (1 - u) * Math.sqrt(v); const a = q * Math.PI * 2; return [c[0] + r * Math.cos(a), c[1] + u * h, c[2] + r * Math.sin(a)]; } });

/** Runs a test over cases; the first failure becomes the fault. */
export function every(cases, test) {
  for (const c of cases) { let r; try { r = test(c); } catch (e) { r = String(e.message ?? e); } if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c).slice(0, 120)}: ${r}` }; }
  return { ok: true, cases: cases.length };
}
