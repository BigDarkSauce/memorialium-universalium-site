/**
 * The pure rules of showing a figure-first lesson in the room (plan 3.7): which of three things a change
 * of state asks of the figure, where the figure stands in the stage, how much of it it fills, what a
 * compiled formula file must look like, and a figure as a picture that needs no style sheet.
 */

import { TEXT_ROLES } from '../core/fig/roles.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const COLOUR = /^(#[0-9a-fA-F]{3,8}|rgba?\([\d\s.,%/]+\)|[a-zA-Z]{3,20})$/;
const FALLBACK = '#777777';

/**
 * What a draw does.
 * @param {{ shownKey: string|null, key: string, arrival: 'reveal'|'jump'|null, reduced: boolean, hasPrev: boolean }} x
 *   `arrival`: how the state was reached since the last draw (null: a tick, a drag or a resize)
 * @returns {'trackers'|'transition'|'picture'} move the trackers of the picture on screen; play the one-beat
 *   transition from the picture before; or put up the settled picture with no motion
 */
export function planDraw({ shownKey, key, arrival, reduced, hasPrev }) {
  if (arrival === 'reveal' && hasPrev && !reduced) return 'transition';
  if (arrival === null && shownKey !== null && shownKey === key) return 'trackers';
  return 'picture';
}

/**
 * The box of a sheet of shape `size`, as large as fits the safe rectangle, centred in it.
 * @param {{ x: number, y: number, w: number, h: number }} safe @param {{ w: number, h: number }} size
 * @returns {{ x: number, y: number, w: number, h: number }|null} null when there is no room or no shape
 */
export function fitHost(safe, size) {
  if (!isObj(safe) || !isObj(size) || !(safe.w > 0 && safe.h > 0 && size.w > 0 && size.h > 0)) return null;
  const scale = Math.min(safe.w / size.w, safe.h / size.h);
  const w = Math.round(size.w * scale);
  const h = Math.round(size.h * scale);
  return { x: Math.round(safe.x + (safe.w - w) / 2), y: Math.round(safe.y + (safe.h - h) / 2), w, h };
}

export const TEXT_FLOOR = 12;     // px: no text of a figure is drawn smaller than this
const SLACK = 0.02;               // a rounding's worth: 11.8 px is drawn as 12

/** The smallest text a picture draws, in its sheet's units; null when it draws none. @param {{ objects?: object[] }} fig */
export function leastText(fig) {
  const sizes = (Array.isArray(fig?.objects) ? fig.objects : []).filter((o) => o?.kind === 'text' && isNum(o.size) && o.size > 0).map((o) => o.size);
  return sizes.length ? Math.min(...sizes) : null;
}

/** The px height of a sheet's smallest text when the whole sheet is fitted into `safe`. */
const readAt = (safe, sheet) => (isObj(sheet) && isObj(sheet.size) && sheet.size.w > 0 && sheet.size.h > 0 ? Math.min(safe.w / sheet.size.w, safe.h / sheet.size.h) * (sheet.text ?? TEXT_FLOOR) : 0);

/**
 * Which of a pattern's two sheets to draw in a box: the wide one while its smallest text stays readable,
 * else whichever reads larger (a narrow stage beside a rail takes the compact sheet, drawn large).
 * @param {{ w: number, h: number }} safe @param {{ size: object, text: number|null }} wide @param {{ size: object, text: number|null }|null} compact
 * @returns {'wide'|'compact'}
 */
export function chooseSheet(safe, wide, compact) {
  const w = readAt(safe, wide);
  if (w >= TEXT_FLOOR * (1 - SLACK) || !compact) return 'wide';
  // The stage raises figure text to the floor in screen units (js/figure/stage.js), so a wide sheet only a
  // little under it stays readable; it is kept when it fills the box better than the compact one.
  if (w >= TEXT_FLOOR * NEAR_FLOOR && fillAt(safe, wide) > fillAt(safe, compact)) return 'wide';
  return readAt(safe, compact) > w ? 'compact' : 'wide';
}

/**
 * The radius, in the figure's units, a draggable handle needs to be a finger's target on screen: at least
 * 12 px (24 px across) with a mouse and 22 px (44 across) on a touch screen, never smaller than drawn.
 * @param {number} declared the radius the pattern drew @param {number} scale screen px per figure unit
 * @param {boolean} touch @returns {number}
 */
export function handleRadius(declared, scale, touch) {
  const need = (touch ? 22 : 12) / (scale > 0 ? scale : 1);
  return Math.max(Number.isFinite(declared) ? declared : 0, need);
}

const NEAR_FLOOR = 0.85;          // a wide sheet's smallest text may be raised by up to about a sixth
/** The share of the box a sheet covers when fitted whole. */
const fillAt = (safe, sheet) => {
  if (!isObj(sheet?.size) || !(sheet.size.w > 0 && sheet.size.h > 0 && safe.w > 0 && safe.h > 0)) return 0;
  const k = Math.min(safe.w / sheet.size.w, safe.h / sheet.size.h);
  return (k * sheet.size.w * k * sheet.size.h) / (safe.w * safe.h);
};

/**
 * Where the card is a bottom sheet and the figure's sheet, fitted whole, would draw its text too small to
 * read, or more than a pixel smaller than the stage's width draws it: a window as wide as the safe rectangle
 * that scrolls over the sheet drawn at that width. Every node is then drawn at the width's scale, so a label
 * keeps one size over the run (X17). A sheet made for the stage it stands in never needs it.
 * @param {{ x: number, y: number, w: number, h: number }} safe @param {{ w: number, h: number }} size
 * @param {boolean} sheet whether the card is a bottom sheet @param {number|null} [text] the sheet's smallest text, in its units
 * @returns {{ box: object, scale: number, paperH: number }|null} null when the whole sheet is shown (fitHost)
 */
export function windowOf(safe, size, sheet, text = TEXT_FLOOR) {
  if (!sheet || !isObj(safe) || !isObj(size) || !(safe.w > 0 && safe.h > 0 && size.w > 0 && size.h > 0)) return null;
  const whole = Math.min(safe.w / size.w, safe.h / size.h);
  const scale = safe.w / size.w;
  const t = text ?? TEXT_FLOOR;
  const px = (k) => Math.min(TEXT_ROLES.label, Math.max(TEXT_FLOOR, t * k));   // as the stage draws a label
  const unreadable = whole * t < TEXT_FLOOR * (1 - SLACK);
  if (!(unreadable || px(scale) - px(whole) > 1) || !(scale > whole)) return null;
  return { box: { x: Math.round(safe.x), y: Math.round(safe.y), w: Math.round(safe.w), h: Math.round(safe.h) }, scale, paperH: Math.round(size.h * scale) };
}

/**
 * The empty share of the stage's width left and right of what is drawn.
 * @param {{ x: number, w: number }|null} box what is drawn @param {{ x: number, w: number }} stage
 * @returns {{ left: number, right: number }|null}
 */
export function bandsOf(box, stage) {
  if (!isObj(box) || !isObj(stage) || !(stage.w > 0)) return null;
  const share = (px) => Math.round((Math.max(0, px) / stage.w) * 1000) / 1000;
  return { left: share(box.x - stage.x), right: share(stage.x + stage.w - (box.x + box.w)) };
}

/**
 * The span of heights (in the sheet's units) of what a picture has that the one before had not, or has in
 * another place, read from the objects' own places; null when nothing new or moved has a place (the window
 * then stays where it is). A first picture starts at the top.
 * @param {object[]|null} before the objects of the picture shown before, or null for a first picture
 * @param {object[]} after
 * @returns {{ y0: number, y1: number }|null}
 */
export function newSpan(before, after) {
  if (!Array.isArray(after)) return null;
  if (!Array.isArray(before)) return { y0: 0, y1: 0 };
  const had = new Map(before.map((o) => [o.id, o]));
  const moved = (o) => { const was = had.get(o.id); return !was || was.x !== o.x || was.y !== o.y || was.y2 !== o.y2; };
  const ys = after.filter(moved).flatMap((o) => [o.y, o.y2]).filter(isNum);
  if (!ys.length) return null;
  const sorted = [...ys].sort((p, q) => p - q);
  // `mid`: the height most of what changed lies at (the median), for a span too tall to show whole.
  return { y0: sorted[0], y1: sorted[sorted.length - 1], mid: sorted[Math.floor(sorted.length / 2)] };
}

/**
 * Where a scrolling window stands to show a span: the span in the window's middle when it fits, its start
 * near the window's top when it does not; never past either end of the sheet.
 * @param {{ y0: number, y1: number }} span in the sheet's units @param {number} scale px per unit
 * @param {number} windowH @param {number} paperH both in px
 */
export function scrollFor(span, scale, windowH, paperH) {
  const top = span.y0 * scale; const tall = (span.y1 - span.y0) * scale;
  // A span too tall for the window: the window stands around where most of the change is.
  const want = tall + 48 <= windowH ? top - (windowH - tall) / 2 : (span.mid ?? span.y0) * scale - windowH / 2;
  return Math.round(Math.max(0, Math.min(Math.max(0, paperH - windowH), want)));
}

/** The part of a box inside a window; null when they do not meet. */
export function clipBox(box, win) {
  if (!isObj(box) || !isObj(win)) return null;
  const x = Math.max(box.x, win.x); const y = Math.max(box.y, win.y);
  const w = Math.min(box.x + box.w, win.x + win.w) - x; const h = Math.min(box.y + box.h, win.y + win.h) - y;
  return w > 0 && h > 0 ? { x, y, w, h } : null;
}

/** The share of the safe rectangle's width and height the drawn box covers, as an area, 0 to 1. */
export function fillOf(box, safe) {
  if (!isObj(box) || !isObj(safe) || !(safe.w > 0 && safe.h > 0)) return 0;
  return Math.round(Math.min(1, (box.w * box.h) / (safe.w * safe.h)) * 1000) / 1000;
}

/**
 * Faults in a compiled formula as fetched (assets/formulas/<id>.json): it is data from a file, so its
 * shape is checked before the engine sees it.
 * @param {unknown} raw @param {string} id the id it was asked for
 * @returns {string[]}
 */
export function formulaFaults(raw, id) {
  if (!isObj(raw)) return ['the file is not a compiled formula'];
  const out = [];
  if (raw.id !== id) out.push(`it says it is "${String(raw.id)}", not "${id}"`);
  if (!Array.isArray(raw.terms) || raw.terms.length === 0) out.push('it has no terms');
  const pieces = [...(Array.isArray(raw.terms) ? raw.terms : []), ...(Array.isArray(raw.rest) ? raw.rest : [])];
  for (const p of pieces) {
    if (!isObj(p) || typeof p.d !== 'string' || !isObj(p.bbox) || !['x', 'y', 'w', 'h'].every((k) => isNum(p.bbox[k]))) { out.push('a piece has no path or no box'); break; }
  }
  if (Array.isArray(raw.terms) && raw.terms.some((t) => !isObj(t) || typeof t.id !== 'string')) out.push('a term has no id');
  return out;
}

const safeColour = (c) => (typeof c === 'string' && COLOUR.test(c.trim()) ? c.trim() : FALLBACK);

/**
 * A figure's SVG text with every ink written as a colour attribute, so it can stand as an image where the
 * page's style sheet does not reach (a node's picture in the reasoning graph).
 * @param {string} svg from the engine's toSVG @param {(ink: string) => string} colourOf the token's colour
 * @returns {string}
 */
export function inlineInks(svg, colourOf) {
  return String(svg).replace(/<(circle|line|path|text)\b([^>]*?)(\/?)>/g, (whole, tag, attrs, close) => {
    const ink = /data-ink="([\w-]+)"/.exec(attrs)?.[1];
    if (!ink) return whole;
    const colour = safeColour(colourOf(ink));
    const wash = /data-fill="([\w-]+)"/.exec(attrs)?.[1];
    const paint = /\bfig-stroke\b/.test(attrs)
      ? ` fill="${wash ? safeColour(colourOf(wash)) : 'none'}" stroke="${colour}" stroke-linecap="round" stroke-linejoin="round"`
      : ` fill="${colour}"`;
    const family = tag === 'text' ? ' font-family="sans-serif"' : '';
    return `<${tag}${attrs}${paint}${family}${close}>`;
  });
}

/** @param {string} svg @returns {string} the SVG as an image address */
export const svgUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
