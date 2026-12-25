/** A small element maker for the atlas screen. Text is always set as text; there is no HTML from data. */

const NS = 'http://www.w3.org/2000/svg';

/**
 * @param {Document} doc
 * @returns {(tag: string, attrs?: Record<string, unknown>, kids?: (Node|string|null|false|undefined)[]) => HTMLElement}
 *   attrs: `class`, `text`, `on` ({ event: handler }), `data` ({ key: value }); anything else is an attribute
 */
export const maker = (doc) => (tag, attrs = {}, kids = []) => {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'on') for (const [name, fn] of Object.entries(v)) node.addEventListener(name, fn);
    else if (k === 'data') for (const [name, value] of Object.entries(v)) node.dataset[name] = value;
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const kid of kids) if (kid) node.append(kid);
  return node;
};

/**
 * A scroller that says where more of it lies: `data-more` for the style sheet's fade, and a button under it
 * that brings the rest up (css/shell.css; a fade alone reads as cut text).
 * @returns {[HTMLElement, HTMLElement]} the scroller and its button, to be placed one after the other
 */
export function scrollerOf(doc, body, word, downClass, markMoreY) {
  const down = doc.createElement('button');
  down.type = 'button';
  down.className = downClass;
  down.dataset.down = '';
  down.textContent = word;
  body.dataset.scroller = '';
  body.dataset.more = 'none';
  const mark = () => { markMoreY(body); if (body.dataset.more === 'none') body.removeAttribute('tabindex'); else body.tabIndex = 0; };
  body.addEventListener('scroll', mark, { passive: true });
  down.addEventListener('click', () => { body.scrollBy({ top: Math.max(80, body.clientHeight - 48) }); mark(); });
  new (doc.defaultView.ResizeObserver)(mark).observe(body);
  doc.defaultView.requestAnimationFrame(mark);
  return [body, down];
}

/** The small picture of a state, as the map draws it: used in the legend and on a card. */
export function stateSwatch(doc, state, lapsed = false) {
  const s = (name, attrs) => { const n = doc.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v)); return n; };
  const svg = s('svg', { viewBox: '-5 -5 44 32', 'aria-hidden': 'true', class: 'aswatch' });
  const g = s('g', { class: 'anode', 'data-state': state });
  if (state === 'secure') g.append(s('rect', { class: 'anode__halo', x: -4, y: -4, width: 42, height: 30, rx: 7 }));
  g.append(s('rect', { class: 'anode__box', width: 34, height: 22, rx: 5 }));
  if (lapsed) g.append(s('rect', { class: 'anode__lapse', x: 1, y: 14, width: 32, height: 7 }));
  if (state === 'unknown') { const q = s('text', { class: 'anode__q', x: 17, y: 16 }); q.textContent = '?'; g.append(q); } else if (state === 'sighted') g.append(s('circle', { class: 'anode__dot anode__dot--open', cx: 17, cy: 11, r: 4 }));
  else if (state === 'met') g.append(s('circle', { class: 'anode__dot', cx: 17, cy: 11, r: 4.5 }));
  else {
    g.append(s('path', { class: 'anode__tick', d: state === 'secure' ? 'M17 11 L21 15 L28 6' : 'M11 11 L15 15 L22 6' }));
    if (state === 'secure') g.append(s('path', { class: 'anode__tick', d: 'M6 11 L10 15 L17 6' }));
  }
  svg.append(g);
  return svg;
}

/** The small picture of an edge, dashed or drawn through. */
export function edgeSwatch(doc, produced) {
  const s = (name, attrs) => { const n = doc.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v)); return n; };
  const svg = s('svg', { viewBox: '0 0 34 22', 'aria-hidden': 'true', class: 'aswatch' });
  const g = s('g', { class: 'aedge', 'data-produced': produced ? 'true' : 'false' });
  g.append(s('line', { class: 'aedge__line', x1: 2, y1: 11, x2: 32, y2: 11 }));
  svg.append(g);
  return svg;
}
