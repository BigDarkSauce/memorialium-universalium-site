/**
 * The pieces every part's glyph is built from: a rounded lobe over a measured box, a drawn site mark, the two halves
 * of a dimer. Layers (`layer`) put a piece in front of or behind its neighbours by a small step in depth, so a
 * shape that overlaps another is always drawn over it in the same order (no two flat faces share a plane). Pure.
 */
import { superellipse, taper } from './contour.js';
import { boxOf, depthOf, unit } from './glyph-measure.js';

export const LOBE_N = 3.2;
export const CAP_N = 2.4;
/** A cap's base reaches this far into the body it stands on, so the two read as joined. */
export const SEAT_NM = 0.8;
export const MARK_DEPTH = 0.25;
/** One layer is this far in front of the one behind it (nm along the view axis). */
export const LAYER_NM = 0.3;

/**
 * One rounded piece over a measured box. `layer` is its place in the stack (0 = back); `z` the middle of the stack.
 * `shape` may narrow the top or bottom of the piece: { top, bottom } as shares of its width.
 */
export function piece({ id, part = 'body', role, tone = 0, box, n = LOBE_N, layer = 0, z = box.cz, shape = null, samples = 36 }) {
  let outline = superellipse(box.w, box.h, n, samples);
  if (shape) outline = taper(outline, shape.top ?? 1, shape.bottom ?? 1);
  return unit({ id, part, role, tone, outline, at: [box.cx, box.cy, z + layer * LAYER_NM], depth: depthOf(box.d) });
}

/** A site mark: stands at the sheet's x and y, just in front of everything drawn there. */
export function mark(kind, id, p, outline, front) {
  return unit({ id, part: 'mark', role: kind === 'flow' ? 'flow' : 'mark', mark: kind, outline, at: [p[0], p[1], front + MARK_DEPTH / 2], depth: MARK_DEPTH });
}

export const frontOf = (units) => Math.max(...units.map((u) => u.at[2] + u.depth / 2));

/** A box with some of its fields replaced; its middle and sizes follow. */
export function reboxed(b, { x0 = b.x0, x1 = b.x1, y0 = b.y0, y1 = b.y1 } = {}) {
  return { ...b, x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
}

/** The two halves of a body split at x = `cut` with `gap` between them: [left, right] boxes. */
export function sidesOf(body, cut, gap) {
  const l = boxOf(body((x) => x < cut));
  const r = boxOf(body((x) => x >= cut));
  return [reboxed(l, { x1: Math.min(l.x1, cut - gap / 2) }), reboxed(r, { x0: Math.max(r.x0, cut + gap / 2) })];
}
