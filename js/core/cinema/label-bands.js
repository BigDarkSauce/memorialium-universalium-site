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
const PHONE_WIDTH = 720;
/** How far outside the screen, as a share of its width or height, a label's own point may lie before the label is not drawn. */
export const REACH = 0.1;
/** Whether a point at (x, y) CSS pixels still carries its label. */
export const carries = (x, y, w, h) => x > -REACH * w && x < (1 + REACH) * w && y > -REACH * h && y < (1 + REACH) * h;
/**
 * Notes that speak of the whole scene, not of one spot: where the likeness breaks, what is our own model. By the films' custom
 * their id is 'brk' (brk2, ...); any other label says so with keep: true. They never leave the screen with their point.
 */
export const stays = (l) => l.keep === true || /(^|[.-])brk\d*$/.test(String(l.id));
/**
 * The point a label is pinned to, or null when it is not drawn: spot is its projected point [x, y] in CSS pixels, front whether it
 * lies before the camera. A label with phone: false is left out on a phone only. A note that stays slides, as its point leaves at the side, to the nearer end of the free band.
 */
export function pinOf(l, spot, front, w, h) {
  if (l.phone === false && w <= PHONE_WIDTH) return null;
  if (!stays(l)) return front && carries(spot[0], spot[1], w, h) ? [spot[0], spot[1]] : null;
  const { top, bottom } = labelBands(w, h);
  if (!front) return [w / 2, bottom];
  const out = Math.max(0, -spot[0], spot[0] - w) / (REACH * w); const y = Math.max(top, Math.min(bottom, spot[1]));
  const end = l.end === 'top' ? top : l.end === 'foot' ? bottom : y < (top + bottom) / 2 ? top : bottom;   // the nearer end, or the one the film names
  return [spot[0], y + (end - y) * unit(out * 2)];
}
const GAP = 4;
// Measured on css/cinema.css (2026-12-28): the title bar; the caption's last text line stands 116 / 146 px above the foot.
const DESKTOP = Object.freeze({ title: 64, foot: 116 + 41 });      // one caption line of 40.3 px
const PHONE = Object.freeze({ title: 72, foot: 146 + 55 });        // two caption lines of 27.3 px
const unit = (v) => Math.max(0, Math.min(1, v));

/** @param {number} width @param {number} height @returns {{ top: number, bottom: number, height: number }} */
export function labelBands(width, height) {
  const m = width > PHONE_WIDTH ? DESKTOP : PHONE;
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
