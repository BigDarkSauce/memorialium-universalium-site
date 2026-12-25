/**
 * The box a mark (or a declared object) takes on the sheet, in figure units. Text is estimated from its
 * length and size: nothing here measures glyphs.
 */
import { parsePath, boxOfPath } from './path.js';

const TEXT_ADVANCE = 0.56;   // mean glyph advance of the UI face, in ems
const pathBoxes = new Map();
const CACHE_MAX = 512;

function pathBox(d) {
  let b = pathBoxes.get(d);
  if (!b) { b = boxOfPath(parsePath(d)); if (pathBoxes.size >= CACHE_MAX) pathBoxes.clear(); pathBoxes.set(d, b); }
  return b;
}

/** @param {object} m a mark of a frame, or an object of a description @returns {{x:number,y:number,w:number,h:number}|null} */
export function boxOf(m) {
  switch (m.kind) {
    case 'dot': return { x: m.x - m.r, y: m.y - m.r, w: 2 * m.r, h: 2 * m.r };
    case 'line': return { x: Math.min(m.x, m.x2), y: Math.min(m.y, m.y2), w: Math.abs(m.x2 - m.x), h: Math.abs(m.y2 - m.y) };
    case 'text': {
      const size = m.size ?? 14; const w = String(m.text ?? '').length * size * TEXT_ADVANCE;
      const x = m.anchor === 'middle' ? m.x - w / 2 : m.anchor === 'end' ? m.x - w : m.x;
      return { x, y: m.y - size * 0.8, w, h: size };
    }
    case 'path': case 'term': {
      if (typeof m.d !== 'string' || m.d === '') return null;
      const b = pathBox(m.d); const s = m.scale ?? 1;
      return { x: (m.x ?? 0) + b.x * s, y: (m.y ?? 0) + b.y * s, w: b.w * s, h: b.h * s };
    }
    default: return null;
  }
}

/** The smallest box around several boxes; null when there is none. */
export function union(boxes) {
  let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  for (const b of boxes) {
    if (!b) continue;
    if (b.x < x0) x0 = b.x; if (b.y < y0) y0 = b.y;
    if (b.x + b.w > x1) x1 = b.x + b.w; if (b.y + b.h > y1) y1 = b.y + b.h;
  }
  return x0 === Infinity ? null : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
