/**
 * Crop a figure's sheet to what it draws. A pattern that leaves unnamed slots out (no "?" placeholders) keeps
 * every mark's place in the full layout, so nothing moves between nodes; the sheet's view and size follow the
 * drawn marks instead, with a margin, so the room fills the stage with what is there. Pure.
 *
 *   cropToDrawn(fig, { margin, minW, minH, aspect }) -> fig with { size, view } around its objects
 *     aspect: when given, the view is widened or heightened (centred) to at least that width/height ratio... and
 *     at most it, so a sparse early node is not a sliver on a wide stage.
 */
import { boxOf, union } from '../../core/fig/box.js';

const r2 = (n) => Math.round(n * 100) / 100 + 0;

/**
 * The room's desktop stage is about 1.37 times as wide as it is tall at 1440 (measured). A sheet cropped to at
 * least this shape leaves under 12% empty at either side there (1 - 1.05/1.37 < 2 × 0.12), and a narrower drawing
 * is widened only to it, so what is drawn still spans over three quarters of the sheet.
 */
export const WIDE_ASPECT = 1.05;

/**
 * A text's drawn box, measured closer than the engine's layout estimate (0.56 em a glyph, kept generous there so
 * nothing collides): the room draws a role at or under its unit size, and Plex Sans averages near 0.5 em. Used
 * only to place the crop, never to lay out.
 */
const CROP_ADVANCE = 0.45;
/** The width a text is measured at for cropping (the room's X14 measures the drawn text itself). */
export const cropTextWidth = (o) => String(o.text ?? '').length * (o.size ?? 14) * CROP_ADVANCE;
function textBox(o) {
  if (o.kind !== 'text') return null;
  const size = o.size ?? 14; const w = String(o.text ?? '').length * size * CROP_ADVANCE;
  const x = o.anchor === 'end' ? o.x - w : o.anchor === 'middle' ? o.x - w / 2 : o.x;
  return { x, y: o.y - size * 0.8, w, h: size };
}

export function drawnBox(objects) {
  const groups = new Map(objects.filter((o) => o.kind === 'group').map((g) => [g.id, g]));
  const boxes = objects.filter((o) => o.kind !== 'group').map((o) => {
    const b = textBox(o) ?? boxOf(o); const g = o.in ? groups.get(o.in) : null;
    if (!b || !g) return b;
    const s = g.scale ?? 1;
    return { x: (g.x ?? 0) + b.x * s, y: (g.y ?? 0) + b.y * s, w: b.w * s, h: b.h * s };
  });
  return union(boxes);
}

/** The texts of a figure that stand outside what it shows: its view when cropped, else its sheet from 0, 0. */
export function textOutside(fig) {
  const v = fig.view ?? { x: 0, y: 0, w: fig.size.w, h: fig.size.h };
  return (fig.objects ?? []).filter((o) => o.kind === 'text' && (o.y - o.size < v.y - 0.5 || o.y > v.y + v.h + 0.5 || o.x < v.x - 0.5 || o.x > v.x + v.w + 0.5));
}

/**
 * The view's left edge and width when `width` fixes it: centred on what is drawn, and kept on the drawing when the
 * drawing is wider (a phone sheet keeps one width over a lesson, so the room draws every node at one scale).
 */
function columnOf(b, margin, width, fallbackW) {
  if (!(Number.isFinite(width) && width > 0)) return { x: 0, w: fallbackW };
  const w = Math.max(width, b.w + 2 * margin);
  return { x: r2(b.x + b.w / 2 - w / 2), w: r2(w) };
}

/**
 * A quiet plate border just inside a figure's view (or sheet), as a textbook boxes a figure: a phone sheet that
 * keeps one width over the lesson stands as a plate even where an early node draws little. Added first, so it lies
 * under everything; its id is the same in every picture, so a move leaves it in place.
 */
export function withPlate(fig, { inset = 2, pad = 6 } = {}) {
  const v0 = fig.view ?? { x: 0, y: 0, w: fig.size.w, h: fig.size.h };
  const objects = (fig.objects ?? []).filter((o) => o.id !== 'plate.frame');
  // The border runs the view's full width; in height the view grows, if it must, so the border passes round what
  // is drawn (a word near the sheet's edge) and never through it. The width, and so the room's scale, is unchanged.
  const b = drawnBox(objects);
  const top = b ? Math.min(v0.y, b.y - pad - inset) : v0.y;
  const bottom = b ? Math.max(v0.y + v0.h, b.y + b.h + pad + inset) : v0.y + v0.h;
  const v = { x: v0.x, y: r2(top), w: v0.w, h: r2(bottom - top) };
  const x0 = r2(v.x + inset); const x1 = r2(v.x + v.w - inset); const y0 = r2(v.y + inset); const y1 = r2(v.y + v.h - inset);
  const plate = { id: 'plate.frame', kind: 'path', d: `M ${x0} ${y0} H ${x1} V ${y1} H ${x0} Z`, ink: 'rule-soft', width: 1, shown: true };
  return { ...fig, size: { w: v.w, h: v.h }, view: v, objects: [plate, ...objects] };
}

export function cropToDrawn(fig, { margin = 12, minW = 1, minH = 1, aspect = null, only = null, width = null } = {}) {
  const b = drawnBox(fig.objects ?? []);
  if (!b) return fig;
  // `only: 'x'` crops the width and keeps the sheet's own height and top, so a phone's `look` window (in sheet
  // units from the top) still points where it did. With `width` the view is that wide whatever is drawn.
  if (only === 'x') {
    const col = Number.isFinite(width) ? columnOf(b, margin, width) : { x: r2(b.x + b.w / 2 - Math.max(minW, b.w + 2 * margin) / 2), w: r2(Math.max(minW, b.w + 2 * margin)) };
    const view = { x: col.x, y: 0, w: col.w, h: fig.size.h };
    return { ...fig, size: { w: view.w, h: view.h }, view };
  }
  // `only: 'y'` crops the height and keeps the sheet's width (or `width`): on a phone the sheet fills the width, so
  // its scale, and every word's size, stay the same from node to node.
  if (only === 'y') {
    const h = Math.max(minH, b.h + 2 * margin);
    const col = columnOf(b, margin, width, fig.size.w);
    const view = { x: col.x, y: r2(b.y + b.h / 2 - h / 2), w: col.w, h: r2(h) };
    return { ...fig, size: { w: view.w, h: view.h }, view };
  }
  // `only: 'foot'` cuts the empty foot off and keeps width and top: a phone's `look` window still points where it
  // did, and the words keep their scale.
  if (only === 'foot') {
    const h = Math.min(fig.size.h, Math.max(minH, b.y + b.h + margin));
    const view = { x: 0, y: 0, w: fig.size.w, h: r2(h) };
    return { ...fig, size: { w: view.w, h: view.h }, view };
  }
  let w = Math.max(minW, b.w + 2 * margin); let h = Math.max(minH, b.h + 2 * margin);
  if (aspect && Number.isFinite(aspect) && aspect > 0) {
    // Only a narrow drawing is widened; a wide one keeps its own height (the stage fits its width), so what is
    // drawn always spans its sheet's height.
    if (w / h < aspect) w = h * aspect;
  }
  const cx = b.x + b.w / 2; const cy = b.y + b.h / 2;
  const view = { x: r2(cx - w / 2), y: r2(cy - h / 2), w: r2(w), h: r2(h) };
  return { ...fig, size: { w: view.w, h: view.h }, view };
}
