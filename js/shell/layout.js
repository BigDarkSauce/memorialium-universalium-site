// The safe rectangle: the part of the stage nothing covers. The shell measures it and hands it to the
// stage, which frames its subject inside it, so the card never hides what the beat is about.

/** @typedef {{ x: number, y: number, w: number, h: number }} Rect */

const area = (r) => Math.max(0, r.w) * Math.max(0, r.h);

function intersects(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** The largest of the four rectangles of `r` that lie wholly to one side of `cover`. */
function largestBeside(r, cover) {
  const right = r.x + r.w;
  const bottom = r.y + r.h;
  const candidates = [
    { x: r.x, y: r.y, w: cover.x - r.x, h: r.h },
    { x: cover.x + cover.w, y: r.y, w: right - (cover.x + cover.w), h: r.h },
    { x: r.x, y: r.y, w: r.w, h: cover.y - r.y },
    { x: r.x, y: cover.y + cover.h, w: r.w, h: bottom - (cover.y + cover.h) },
  ];
  return candidates.reduce((best, c) => (area(c) > area(best) ? c : best), { x: r.x, y: r.y, w: 0, h: 0 });
}

/**
 * @param {Rect} stage the stage's box
 * @param {Rect[]} covers boxes drawn over the stage (the card, tool clusters)
 * @param {number} [pad] inset kept clear on every side
 * @returns {Rect} never with a negative size
 */
export function safeRect(stage, covers = [], pad = 0) {
  let r = { ...stage };
  for (const cover of covers) {
    if (area(cover) > 0 && intersects(r, cover)) r = largestBeside(r, cover);
  }
  return {
    x: r.x + pad,
    y: r.y + pad,
    w: Math.max(0, r.w - 2 * pad),
    h: Math.max(0, r.h - 2 * pad),
  };
}

const box = (el) => {
  const b = el.getBoundingClientRect();
  return { x: b.left, y: b.top, w: b.width, h: b.height };
};

/**
 * Measures the page and returns the safe rectangle in the canvas's own CSS pixels.
 * @param {HTMLElement} stageEl
 * @param {(HTMLElement|Rect)[]} coverEls elements over the stage (ones not displayed are skipped), or rectangles in page pixels
 * @param {number} [pad]
 * @returns {Rect}
 */
export function measureSafeRect(stageEl, coverEls, pad = 24) {
  const stage = box(stageEl);
  const isRect = (c) => typeof c.getClientRects !== 'function';
  const covers = coverEls.filter((c) => c && (isRect(c) || c.getClientRects().length > 0)).map((c) => (isRect(c) ? c : box(c)));
  const r = safeRect(stage, covers, pad);
  return { x: r.x - stage.x, y: r.y - stage.y, w: r.w, h: r.h };
}

/**
 * How tall a bottom sheet may grow: it leaves the top `keptShare` of the viewport's height of the stage
 * clear, never exceeds `cap`, and never falls under `floor`. css/shell.css states the same rule.
 * @param {number} stageH height of the stage
 * @param {number} viewportH height of the viewport
 * @param {{ keptShare?: number, cap?: number, floor?: number }} [rule]
 * @returns {number}
 */
/** Share of the viewport height a sheet leaves to the figure; a sheet holding an answer owed or a figure page leaves less. */
export const SHEET_KEPT = Object.freeze({ usual: 0.5, owed: 0.38 });

export function sheetReach(stageH, viewportH, { keptShare = SHEET_KEPT.usual, cap = 352, floor = 96 } = {}) {
  return Math.max(floor, Math.min(stageH - keptShare * viewportH, cap));
}

/**
 * The band at the foot of the stage that a bottom sheet covers at its tallest. Framing the figure
 * above it keeps the figure still while the sheet's text grows and shrinks.
 * @param {Rect} stage the stage's box
 * @param {number} reach the sheet's tallest height
 * @returns {Rect}
 */
export function sheetBand(stage, reach) {
  const h = Math.min(stage.h, Math.max(0, reach));
  return { x: stage.x, y: stage.y + stage.h - h, w: stage.w, h };
}