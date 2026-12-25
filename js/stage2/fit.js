/**
 * Framing arithmetic. Pure: no three.js, no DOM.
 *
 * The subject is framed inside the safe rectangle so that its limiting dimension fills TARGET_FILL of it.
 * "Limiting" is the dimension that reaches the rectangle first; the other one is whatever the subject's
 * shape leaves it.
 */

/** Share of the safe rectangle the limiting dimension is fitted to. */
export const TARGET_FILL = 0.94;
/** Below this the subject is too small to read (note 29, plan 3.9). */
export const MIN_FILL = 0.65;

/** What share of the whole frame the safe rectangle is, per axis, shrunk to the target fill. */
export function allowance(size, safe, target = TARGET_FILL) {
  if (!(size.w > 0) || !(size.h > 0)) throw new RangeError('a frame needs a positive size');
  return { x: Math.max(0.05, safe.w / size.w) * target, y: Math.max(0.05, safe.h / size.h) * target };
}

/**
 * How much farther the camera must stand (above 1) or nearer (below 1) so that a projected extent,
 * given as half-widths in NDC, just reaches the allowance.
 */
export function fitScale(extent, allow) {
  const scale = Math.max(extent.halfX / allow.x, extent.halfY / allow.y);
  if (!Number.isFinite(scale) || !(scale > 0)) throw new RangeError('nothing to frame: the projected extent is empty');
  return scale;
}

/**
 * How well a drawn bounding box fills a safe rectangle (both { x, y, w, h } in CSS px).
 * fill is the limiting dimension's share; inside allows `slack` px for antialiasing.
 */
export function fillOf(bbox, safe, slack = 1.5) {
  if (!bbox || !(bbox.w > 0) || !(bbox.h > 0)) return { fillX: 0, fillY: 0, fill: 0, inside: true, empty: true };
  const fillX = bbox.w / safe.w;
  const fillY = bbox.h / safe.h;
  const inside = bbox.x >= safe.x - slack && bbox.y >= safe.y - slack
    && bbox.x + bbox.w <= safe.x + safe.w + slack && bbox.y + bbox.h <= safe.y + safe.h + slack;
  return { fillX, fillY, fill: Math.max(fillX, fillY), inside, empty: false };
}

export const FITS = Object.freeze(['centre', 'bottom']);
/** Gap in CSS px kept between a bottom-fitted subject and the foot of the safe rectangle. */
export const BOTTOM_GAP_PX = 10;

/**
 * Where the middle of the drawn subject should stand, in CSS px. `half` is the subject's half-height in px.
 * 'centre' centres it in the safe rectangle. 'bottom' stands it on the foot of the safe rectangle: on a tall
 * narrow stage (a phone) the subject then sits beside the card below it and not in a void.
 */
export function placement(safe, half, fit = 'centre') {
  if (!FITS.includes(fit)) throw new RangeError(`unknown fit "${fit}"; use ${FITS.join(' or ')}`);
  if (!Number.isFinite(half) || half < 0) throw new RangeError('placement needs the half-height of the subject in px');
  const x = safe.x + safe.w / 2;
  if (fit === 'centre') return { x, y: safe.y + safe.h / 2 };
  // Never above the centre: a subject that fills the height is centred either way.
  return { x, y: Math.max(safe.y + safe.h / 2, safe.y + safe.h - BOTTOM_GAP_PX - half) };
}

/** Thinnest a schematic stroke or a bead may be drawn, in CSS px. */
export const MIN_STROKE_PX = 2;

/**
 * Factor by which a stroke of `width` world units must be widened so that it is at least `minPx` wide at
 * `pxPerUnit` CSS px per world unit. Never below 1: a stroke is not thinned.
 */
export function strokeScale(width, pxPerUnit, minPx = MIN_STROKE_PX) {
  if (!Number.isFinite(width) || !(width > 0)) throw new RangeError('strokeScale needs a positive stroke width');
  if (!Number.isFinite(pxPerUnit) || !(pxPerUnit > 0)) throw new RangeError('strokeScale needs a positive pixel scale');
  return Math.max(1, minPx / (width * pxPerUnit));
}

/** Bounding box of the pixels whose alpha exceeds `threshold` in a bottom-up RGBA buffer, in CSS px (top-left origin). */
export function alphaBox(pixels, width, height, dpr = 1, threshold = 12) {
  let x0 = width; let y0 = height; let x1 = -1; let y1 = -1;
  for (let y = 0; y < height; y += 1) {
    const row = y * width * 4;
    for (let x = 0; x < width; x += 1) {
      if (pixels[row + x * 4 + 3] <= threshold) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) return null;
  return { x: x0 / dpr, y: (height - 1 - y1) / dpr, w: (x1 - x0 + 1) / dpr, h: (y1 - y0 + 1) / dpr };
}
