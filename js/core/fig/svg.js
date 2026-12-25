/**
 * A frame as SVG, without a DOM: what each mark is as an element, and a whole frame as a string.
 * No style attribute is ever written (the page's CSP forbids them): colour comes from css/figure.css
 * through `data-ink` and a class; geometry and opacity are plain attributes.
 *
 *   elementOf(id, mark) -> { tag, attrs: { name: value }, text? }
 *   toSVG(frame, { label, className }) -> '<svg ...>...</svg>'
 */

import { notationSegments } from './notation.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r3 = (n) => Math.round(n * 1000) / 1000;
const SHIFT = Object.freeze({ sub: '-0.15em', super: '0.4em' });
/** A text's words with sub- and superscripts as <tspan>s (js/core/fig/notation.js), escaped. */
const notationSVG = (text) => notationSegments(text).map((s) => (s.shift ? `<tspan baseline-shift="${SHIFT[s.shift]}" font-size="0.7em">${esc(s.t)}</tspan>` : esc(s.t))).join('');

/** @param {string} id @param {object} m a mark of frameAt @returns {{ tag: string, attrs: Record<string, string|number>, text?: string }} */
export function elementOf(id, m) {
  const filled = m.kind === 'dot' || m.kind === 'term' || m.kind === 'text';
  const attrs = { 'data-fig-id': id, 'data-ink': m.ink, class: `fig-${m.kind} ${filled ? 'fig-fill' : 'fig-stroke'}` };
  // A filled mark is written by fading in; a stroke is written along its length.
  const opacity = filled ? m.opacity * m.drawn : m.opacity;
  if (opacity < 1) attrs.opacity = r3(opacity);
  if (!filled) {
    attrs['stroke-width'] = m.width;
    if (m.drawn < 1) { attrs.pathLength = 1; attrs['stroke-dasharray'] = 1; attrs['stroke-dashoffset'] = r3(1 - m.drawn); } else if (m.dash) attrs['stroke-dasharray'] = m.dash;
  }
  if (m.fill) { attrs['data-fill'] = m.fill; attrs.class += ' fig-filled'; }
  if (m.placeholder) attrs['data-placeholder'] = '';
  if (m.transform) attrs.transform = m.transform;
  if (m.kind === 'dot') return { tag: 'circle', attrs: { ...attrs, cx: m.x, cy: m.y, r: m.r } };
  if (m.kind === 'line') return { tag: 'line', attrs: { ...attrs, x1: m.x, y1: m.y, x2: m.x2, y2: m.y2 } };
  // A text quoted in a language other than the page's says so (lang), for a screen reader and the page checks.
  if (m.kind === 'text') return { tag: 'text', attrs: { ...attrs, x: m.x, y: m.y, 'text-anchor': m.anchor, 'font-size': m.size, 'font-weight': m.weight, ...(m.lang ? { lang: m.lang } : {}) }, text: m.text };
  return { tag: 'path', attrs: { ...attrs, d: m.d } };
}

/** @param {{ view: object, marks: object }} frame @returns {string} */
export function toSVG(frame, { label = '', className = 'mu-fig' } = {}) {
  const v = frame.view;
  let out = `<svg xmlns="http://www.w3.org/2000/svg" class="${esc(className)}" viewBox="${v.x} ${v.y} ${v.w} ${v.h}" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet">`;
  for (const [id, m] of Object.entries(frame.marks)) {
    const el = elementOf(id, m);
    out += `<${el.tag}`;
    for (const [k, val] of Object.entries(el.attrs)) out += ` ${k}="${esc(val)}"`;
    out += el.text === undefined ? '/>' : `>${notationSVG(el.text)}</${el.tag}>`;
  }
  return `${out}</svg>`;
}
