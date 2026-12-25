/**
 * Letters become sand: a glyph is drawn once on an offscreen canvas in the page's serif, its inked pixels are read, and
 * k grains are placed on them (deterministically). A string is its letters side by side, each letter its own grains, so
 * a letter that survives a move keeps its sand.
 *
 *   glyphPoints(ch, k, { height, seed })          -> Float32Array(k*3), centred on the origin
 *   stringParts(text, kPerLetter, { height, advance, center }) -> [{ ch, pos }]   one part per letter
 */
import { forms } from '../core/cinema/index.js';

const cache = new Map();
const RES = 192;

/** The inked pixels of a glyph and, for each, how deep it lies inside the stroke (0 at the edge). */
function inked(ch) {
  if (cache.has(ch)) return cache.get(ch);
  const c = document.createElement('canvas'); c.width = RES; c.height = RES;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const family = getComputedStyle(document.documentElement).getPropertyValue('--mu-font-serif').trim() || 'serif';
  g.font = `600 ${RES * 0.86}px ${family}`;
  g.fillText(ch, RES / 2, RES * 0.8);
  const data = g.getImageData(0, 0, RES, RES).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < RES && y < RES && data[(y * RES + x) * 4 + 3] > 120;
  const px = [];
  for (let y = 0; y < RES; y += 1) for (let x = 0; x < RES; x += 1) {
    if (!on(x, y)) continue;
    let depth = 0; // how many rings of neighbours are all inked (0..3)
    for (let r = 1; r <= 3; r += 1) { if (on(x - r, y) && on(x + r, y) && on(x, y - r) && on(x, y + r)) depth = r; else break; }
    px.push([x, y, depth]);
  }
  cache.set(ch, px);
  return px;
}

/**
 * k grains on a glyph, spread evenly so the letter reads (owner, 2026-12-26: grain text must be readable): the glyph's
 * box is cut into about k cells and each inked cell gives one grain, at its pixel deepest inside the stroke and nearest
 * the cell's centre; spare grains go to the deepest pixels again. Jitter is a fraction of a pixel, depth nearly flat.
 */
export function glyphPoints(ch, k, { height = 1, seed = 1 } = {}) {
  const px = inked(ch); const out = new Float32Array(k * 3); const rand = forms.rng(seed + ch.charCodeAt(0) * 131);
  if (!px.length || k <= 0) return out;
  const cell = Math.max(1, Math.sqrt(px.length / k));
  const buckets = new Map();
  for (const p of px) {
    const key = `${Math.floor(p[0] / cell)},${Math.floor(p[1] / cell)}`;
    const cx = (Math.floor(p[0] / cell) + 0.5) * cell; const cy = (Math.floor(p[1] / cell) + 0.5) * cell;
    const score = p[2] * 2 - Math.hypot(p[0] - cx, p[1] - cy) / cell;
    const best = buckets.get(key);
    if (!best || score > best.score) buckets.set(key, { p, score });
  }
  const picks = [...buckets.values()].map((b) => b.p);
  const deep = [...px].sort((a, b) => b[2] - a[2] || a[1] - b[1] || a[0] - b[0]);
  for (let i = 0; picks.length < k; i += 1) picks.push(deep[Math.floor((i * 7919) % deep.length)]);
  // When there are more cells than grains, take an even spread of them.
  const chosen = picks.length > k ? Array.from({ length: k }, (_, i) => picks[Math.floor((i * picks.length) / k)]) : picks;
  const s = height / (RES * 0.62);
  for (let i = 0; i < k; i += 1) {
    const [x, y] = chosen[i];
    out[i * 3] = (x - RES / 2 + (rand() - 0.5) * 0.6) * s;
    out[i * 3 + 1] = (RES * 0.5 - y + (rand() - 0.5) * 0.6) * s;
    out[i * 3 + 2] = (rand() - 0.5) * height * 0.015;
  }
  return out;
}

export function stringParts(text, k, { height = 1, advance = 0.72, center = [0, 0, 0], seed = 1 } = {}) {
  const chars = [...text]; const step = height * advance;
  return chars.map((ch, i) => {
    const p = glyphPoints(ch, k, { height, seed: seed + i });
    const dx = center[0] + (i - (chars.length - 1) / 2) * step;
    for (let j = 0; j < k; j += 1) { p[j * 3] += dx; p[j * 3 + 1] += center[1]; p[j * 3 + 2] += center[2]; }
    return { ch, pos: p };
  });
}
