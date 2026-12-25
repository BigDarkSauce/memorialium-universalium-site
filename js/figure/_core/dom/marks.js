/**
 * The DOM half of the grammar for surfaces that draw their own SVG (room graph pane, session, exam): figure
 * objects (js/figure/_core/connect.js, node.js) become frame marks, and marks become SVG elements through the
 * engine's own element description (js/core/fig/svg.js elementOf), so a connector looks the same everywhere.
 * No innerHTML and no style attribute: attributes and text nodes only (the page's CSP).
 *
 *   marksOf(objects)                         -> { [id]: mark }   (pure)
 *   appendMarks(doc, parent, marks)          -> parent, with one SVG element per mark
 */
import { elementOf } from '../../../core/fig/svg.js';
import { notationSegments } from '../../../core/fig/notation.js';

const NS = 'http://www.w3.org/2000/svg';
const SHIFT = Object.freeze({ sub: '-0.15em', super: '0.4em' });

/** @param {object[]} objects mu-fig/1 objects @returns {Record<string, object>} marks as frameAt would give them at rest */
export function marksOf(objects) {
  const out = {};
  for (const o of objects) out[o.id] = { ...o, opacity: o.shown === false ? 0 : (o.opacity ?? 1), drawn: 1 };
  return out;
}

/** @param {Document} doc @param {Element} parent @param {Record<string, object>} marks */
export function appendMarks(doc, parent, marks) {
  for (const [id, m] of Object.entries(marks)) {
    if (m.opacity === 0) continue;
    const e = elementOf(id, m);
    const node = doc.createElementNS(NS, e.tag);
    for (const [k, v] of Object.entries(e.attrs)) node.setAttribute(k, String(v));
    if (e.text !== undefined) {
      for (const s of notationSegments(e.text)) {
        if (!s.shift) { node.append(doc.createTextNode(s.t)); continue; }
        const span = doc.createElementNS(NS, 'tspan');
        span.setAttribute('baseline-shift', SHIFT[s.shift]);
        span.setAttribute('font-size', '0.7em');
        span.textContent = s.t;
        node.append(span);
      }
    }
    parent.append(node);
  }
  return parent;
}
