/**
 * A figure's text on screen (design review, 2026-11-17), the DOM half of js/core/fig/roles.js and notation.js:
 *
 *   fontUnits(mark, role, base, scale) -> the font size in the sheet's units that draws `role`'s screen size
 *   writeText(node, text, doc)         -> fills a <text> with the text, sub- and superscripts as <tspan>s
 *
 * The text a checker reads (textContent) is the same words; only where the counts sit changes.
 */
import { screenSizeOf, SCREEN_MIN } from '../../core/fig/roles.js';
import { notationSegments } from '../../core/fig/notation.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
// Shallow shifts: a subscript stays inside its line's box, so two wrapped lines never touch.
const SHIFT = Object.freeze({ sub: '-0.15em', super: '0.4em' });
const SMALL = '0.7em';

/**
 * @param {{ size: number }} mark @param {string} role @param {number} base the mark's resting size
 * @param {number} scale screen px per sheet unit; 0 or less: not laid out, the sheet's own size stands
 * @returns {number}
 */
export function fontUnits(mark, role, base, scale, roleMin) {
  if (!(scale > 0)) return mark.size;
  // The role's size is a ceiling, never a reason to grow: a pattern lays its boxes and wrapped lines out for
  // the size it drew, so a label may shrink to its role (a sheet scaled up no longer draws a poster) but is
  // only ever raised to the 12 px floor. A sheet cropped and scaled up keeps its labels at their role's size.
  // Every text of a role is drawn as the role's smallest member would be (`roleMin`, resting size), times its
  // own swell: one size per role in a frame, and nothing larger than it was laid out.
  const own = base > 0 ? base : mark.size;
  const swell = own > 0 ? mark.size / own : 1;
  const drawn = (roleMin > 0 ? Math.min(roleMin, own) : own) * swell * scale;
  const px = Math.max(SCREEN_MIN, Math.min(screenSizeOf(role, mark.size, base), drawn));
  return Math.round((px / scale) * 1000) / 1000;
}

/** @param {Element} node @param {string} text @param {Document} doc */
export function writeText(node, text, doc) {
  const segments = notationSegments(text);
  const plain = segments.length === 1 && !segments[0].shift;
  if (plain) {
    if (node.hasAttribute?.('data-notation')) { node.removeAttribute('data-notation'); node.textContent = text; }
    else if (node.textContent !== text) node.textContent = text;
    return;
  }
  const key = JSON.stringify(segments);
  if (node.getAttribute('data-notation') === key) return;
  node.setAttribute('data-notation', key);
  node.textContent = '';
  // Every run is a <tspan> of its own, so each piece of text has one element under it (the page checks
  // read a text by the element that holds it).
  for (const s of segments) {
    const span = doc.createElementNS(SVG_NS, 'tspan');
    if (s.shift) { span.setAttribute('baseline-shift', SHIFT[s.shift]); span.setAttribute('font-size', SMALL); }
    span.textContent = s.t;
    node.append(span);
  }
}
