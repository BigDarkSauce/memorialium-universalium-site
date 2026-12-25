/**
 * The atlas camera: a view is the map point at the port's top left corner and a scale in pixels per map
 * unit. Pure. The map itself never moves (plan 3.4); only this view does.
 */

/** The least scale shows the widest level whole on a phone; far away the map draws key cards, never small text. */
export const LIMITS = Object.freeze({ min: 0.05, max: 2.5 });

const clampScale = (s, lim = LIMITS) => Math.min(lim.max, Math.max(lim.min, s));

/**
 * The view that shows a box. When the box is too large to show at `opts.min`, the view starts at the box's
 * top left corner at that scale, and the rest is reached by moving.
 * @param {{x:number,y:number,w:number,h:number}} box map units
 * @param {{w:number,h:number}} port pixels
 * @param {number} pad pixels kept free around the box
 * @param {{ min?: number, max?: number }} [opts]
 * @returns {{ x: number, y: number, scale: number }}
 */
export function fitView(box, port, pad = 0, opts = {}) {
  if (!(box.w > 0 && box.h > 0 && port.w > 0 && port.h > 0)) throw new RangeError('a box and a port with a size are needed');
  const min = opts.min ?? LIMITS.min;
  const max = opts.max ?? LIMITS.max;
  const free = { w: Math.max(1, port.w - 2 * pad), h: Math.max(1, port.h - 2 * pad) };
  const wanted = Math.min(free.w / box.w, free.h / box.h);
  const scale = Math.min(max, Math.max(min, wanted));
  const fitsW = box.w * scale <= free.w;
  const fitsH = box.h * scale <= free.h;
  return {
    x: fitsW ? box.x + box.w / 2 - port.w / (2 * scale) : box.x - pad / scale,
    y: fitsH ? box.y + box.h / 2 - port.h / (2 * scale) : box.y - pad / scale,
    scale,
  };
}

/** The part of the map a view shows, as an SVG view box. */
export const viewBoxOf = (view, port) => ({ x: view.x, y: view.y, w: port.w / view.scale, h: port.h / view.scale });

/** Zoom by a factor about a point of the port (pixels): that point of the map stays under it. */
export function zoomAt(view, factor, px, py, lim = LIMITS) {
  const scale = clampScale(view.scale * factor, lim);
  return { x: view.x + px / view.scale - px / scale, y: view.y + py / view.scale - py / scale, scale };
}

/** Drag by pixels: the map follows the pointer. */
export const panBy = (view, dx, dy) => ({ x: view.x - dx / view.scale, y: view.y - dy / view.scale, scale: view.scale });

/** Between two views; the scale moves by ratio so a zoom reads as even. Exact at 0 and 1. */
export function tween(a, b, t) {
  if (t <= 0) return { ...a };
  if (t >= 1) return { ...b };
  const scale = a.scale * (b.scale / a.scale) ** t;
  // The centre of the view moves in a straight line while the scale changes.
  const k = Math.abs(b.scale - a.scale) < 1e-12 ? t : (1 / a.scale - 1 / scale) / (1 / a.scale - 1 / b.scale);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, scale };
}

/** Move the view just far enough to bring a box into the port with a margin (pixels); unchanged when it is in. */
export function reveal(view, box, port, margin = 0) {
  const m = margin / view.scale;
  const vb = viewBoxOf(view, port);
  let { x, y } = view;
  if (box.x - m < vb.x) x = box.x - m;
  else if (box.x + box.w + m > vb.x + vb.w) x = box.x + box.w + m - vb.w;
  if (box.y - m < vb.y) y = box.y - m;
  else if (box.y + box.h + m > vb.y + vb.h) y = box.y + box.h + m - vb.h;
  return x === view.x && y === view.y ? view : { x, y, scale: view.scale };
}
