/**
 * Where a film's small notes may stand (pure): js/cinema/stage.js pins each label to a point of the scene, and a point near
 * the floor or the ceiling lands behind the page's own furniture. A label is slid straight up or down to the nearest place
 * clear of the title bar, the caption's text line and the player bar; labels that meet there are stacked in their own order.
 *
 *   labelBands(width, height) -> { top, bottom, height }: the free band, in CSS pixels
 *   clearLabels(items, bands) -> [{ y, alpha }] in the order given; an item is { x, y, w, h, alpha } (its centre and size)
 *
 * Everything is continuous in the label's own height, so a camera move never makes a label jump: a label whose point leaves
 * the screen fades out over FADE pixels, and one label pushes another by its own opacity.
 */
export const FADE = 24;
const GAP = 4;
// Measured on css/cinema.css (2026-12-28): the title bar; the caption's last text line stands 116 / 146 px above the foot.
const DESKTOP = Object.freeze({ title: 64, foot: 116 + 41 });      // one caption line of 40.3 px
const PHONE = Object.freeze({ title: 72, foot: 146 + 55 });        // two caption lines of 27.3 px
const unit = (v) => Math.max(0, Math.min(1, v));

/** @param {number} width @param {number} height @returns {{ top: number, bottom: number, height: number }} */
export function labelBands(width, height) {
  const m = width > 720 ? DESKTOP : PHONE;
  return { top: m.title + GAP, bottom: height - m.foot - GAP, height };
}

/** @param {{ x: number, y: number, w: number, h: number, alpha: number }[]} items @param {{ top: number, bottom: number, height: number }} bands */
export function clearLabels(items, bands) {
  const out = items.map((it) => ({ ...it, moved: 0 }));
  if (!(bands.bottom - bands.top > 80)) return out.map(({ y, alpha }) => ({ y, alpha }));   // a very low window: leave the labels where they are
  for (const it of out) {
    const lo = bands.top + it.h / 2; const hi = bands.bottom - it.h / 2; const y = it.y;
    if (hi <= lo) continue;                                                       // taller than the band
    if (y > hi) { it.y = hi; it.moved = 1; it.alpha *= unit((bands.height + it.h / 2 - y) / FADE); }
    else if (y < lo) { it.y = lo; it.moved = -1; it.alpha *= unit((y + it.h / 2) / FADE); }
  }
  // from the foot up, then from the top down: a label a moved one would cover steps past it
  for (const side of [1, -1]) {
    const order = items.map((it, i) => i).sort((a, b) => side * (items[b].y - items[a].y) || a - b);
    const settled = [];
    for (const i of order) {
      const it = out[i]; const from = it.y;
      for (const j of settled) {
        const o = out[j]; if (Math.abs(it.x - o.x) >= (it.w + o.w) / 2 + GAP) continue;
        const limit = o.y - side * ((it.h + o.h) / 2 + GAP);
        if (side * (it.y - limit) > 0) it.y += (limit - it.y) * unit(o.alpha);
      }
      if (it.moved === side || it.y !== from) settled.push(i);
    }
  }
  return out.map(({ y, alpha }) => ({ y, alpha }));
}
