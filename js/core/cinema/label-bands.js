/**
 * Where a film's small notes may stand (pure): js/cinema/stage.js pins each label to a point of the scene, and a point near
 * the floor or the ceiling lands behind the page's own furniture. A label is slid straight up or down to the nearest place
 * clear of the title bar, the caption's text line and the player bar; labels that meet there are stacked in their own order.
 *
 *   labelBands(width, height) -> { top, bottom, height }: the free band, in CSS pixels
 *   clearLabels(items, bands) -> [{ y, alpha }] in the order given; an item is { x, y, w, h, alpha } (its centre and size)
 *
 * Labels that would cover one another in the free band are parted, each giving way by half, so every one can be read (an item with
 * fixed: true stands and the others give way). Two labels that change places in one spot, one fading out as the other fades in, are not parted.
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
/** Whether a label stands while those that would cover it give way: a scene's badge, or a label its film marks fixed: true. */
export const stands = (l) => l.fixed === true || String(l.id).startsWith('badge.');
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
  part(out, bands);
  return out.map(({ y, alpha }) => ({ y, alpha }));
}

const PASSES = 24;          // enough for five labels in one place to settle within a pixel
const SIDE = 12;            // px over which two labels that slide past each other sideways begin to give way
/** Parts the labels that still cover one another; mutates the working copies clearLabels made. */
function part(out, bands) {
  const order = out.map((it, i) => i).filter((i) => out[i].alpha > 0.5).sort((a, b) => out[a].y - out[b].y || a - b);
  const pairs = [];
  for (let m = 0; m < order.length; m += 1) for (let n = m + 1; n < order.length; n += 1) {
    const a = out[order[m]]; const b = out[order[n]];
    const side = unit(((a.w + b.w) / 2 + GAP - Math.abs(a.x - b.x)) / SIDE); const seen = unit((Math.min(a.alpha, b.alpha) - 0.5) / 0.3);
    if (!(side * seen > 0) || (a.fixed && b.fixed)) continue;
    const room = (a.h + b.h) / 2 + GAP; const under = b.fixed && b.y - room < bands.top + a.h / 2;   // no place left above a badge: the label goes under it
    pairs.push(under ? [b, a, side * seen, room] : [a, b, side * seen, room]);
  }
  if (!pairs.some(([a, b, , room]) => b.y - a.y < room)) return;
  const from = new Map(pairs.flatMap(([a, b]) => [[a, a.y], [b, b.y]]));
  const hold = (it) => { const lo = bands.top + it.h / 2; const hi = bands.bottom - it.h / 2; if (hi > lo) it.y = Math.max(lo, Math.min(hi, it.y)); };
  for (let k = 0; k < PASSES; k += 1) for (const [a, b, , room] of pairs) {
    const lack = room - (b.y - a.y); if (!(lack > 0)) continue;
    if (!a.fixed) { a.y -= b.fixed ? lack : lack / 2; hold(a); }
    if (!b.fixed) { b.y += Math.max(0, room - (b.y - a.y)); hold(b); }
    if (!a.fixed && b.y - a.y < room) { a.y = b.y - room; hold(a); }
  }
  const share = new Map(); for (const [a, b, w] of pairs) for (const it of [a, b]) share.set(it, Math.max(share.get(it) ?? 0, w));
  for (const [it, y] of from) it.y = y + (it.y - y) * share.get(it);
}
