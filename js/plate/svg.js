// The only place a scene meets the DOM. A scene element (plain data from graphplate.js or plot.js)
// becomes at most three things: a body group (paper fill, wash, hachure), an ink group (one <path
// pathLength="1"> per stroke, so each can be drawn on), and a label group with a hit target.
// Text is always set with textContent; nothing from a lesson is ever parsed as markup.

const NS = 'http://www.w3.org/2000/svg';

/**
 * Create an SVG element.
 * @param {string} name
 * @param {Record<string, string|number|null|undefined|false>} [attrs] null, undefined and false are skipped
 * @param {(Element|string|null)[]} [kids] strings become text nodes
 * @returns {SVGElement}
 */
export function svg(name, attrs = {}, kids = []) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) if (value !== null && value !== undefined && value !== false) node.setAttribute(key, String(value));
  for (const kid of kids) if (kid !== null && kid !== undefined) node.append(kid);
  return node;
}

const n1 = (v) => String(Math.round(v * 10) / 10);

/** A <text> for a scene text item: one line, or several as tspans. */
export function textNode(t) {
  const attrs = { class: `mu-pl-t ${t.cls ?? ''}`.trim(), x: n1(t.x), y: n1(t.y), 'font-size': n1(t.size), 'text-anchor': t.anchor === 'middle' ? 'middle' : t.anchor === 'end' ? 'end' : null, 'data-tone': t.tone ?? null, 'data-key': t.key ?? null };
  if (t.lines.length === 1) return svg('text', attrs, [t.lines[0]]);
  return svg('text', attrs, t.lines.map((line, i) => svg('tspan', { x: n1(t.x), dy: i === 0 ? 0 : n1(t.lh ?? t.size * 1.22) }, [line])));
}

function labelNodes(label) {
  const top = label.y - label.h / 2;
  let y = top;
  const spans = label.lines.map((line) => {
    y += line.size * label.lh;
    return svg('tspan', { class: line.face, x: n1(label.x), y: n1(y - line.size * 0.28), 'font-size': n1(line.size) }, [line.text]);
  });
  const out = [svg('text', { class: 'mu-pl-t label', 'text-anchor': 'middle' }, spans)];
  if (label.leader) out.unshift(svg('path', { class: 'mu-pl-leader', d: label.leader }));
  return out;
}

function hitNode(el, hit, extra = {}) {
  const common = { class: 'mu-pl-hit', tabindex: 0, role: 'button', 'data-id': el.id, 'aria-label': el.note ? `${el.title}. ${el.note}` : el.title, ...extra };
  if (hit.d) return svg('path', { ...common, d: hit.d, 'data-shape': 'line' });
  return svg('rect', { ...common, x: n1(hit.box.x - hit.box.w / 2), y: n1(hit.box.y - hit.box.h / 2), width: n1(hit.box.w), height: n1(hit.box.h) });
}

/**
 * The bar of a quantity at a value: its length is the value's share of the bar's full scale, so
 * twice the value is twice the bar. A value beyond the scale fills the bar and breaks its end.
 * @param {{ x: number, y: number, w: number, h: number, scale: number }} m from graphplate (el.meter)
 * @param {number} value
 * @returns {string} path data
 */
export function meterPath(m, value) {
  const share = Math.abs(Number(value)) / (m.scale || 1);
  if (!Number.isFinite(share) || share <= 0) return '';
  const len = Math.min(1, share) * m.w;
  const body = `M${n1(m.x)} ${n1(m.y)}h${n1(len)}v${n1(m.h)}h${n1(-len)}Z`;
  return share > 1 ? `${body}M${n1(m.x + m.w + 2)} ${n1(m.y - 1.5)}l3 ${n1(m.h / 2 + 1.5)}l-3 ${n1(m.h / 2 + 1.5)}` : body;
}

/** What a node's ink group says about its picture; js/plate/pictures.js reads it back for the lift. */
function pictureAttrs(p) {
  // a picture with nothing to rise into (a plotted curve no actor is tied to) is not offered to the lift
  if (!p || p.lift === false) return {};
  return {
    'data-pic': `${p.as}:${p.name}`, 'data-pic-box': [p.box.x, p.box.y, p.box.w, p.box.h].map(n1).join(' '), 'data-pic-tone': p.tone ?? null,
    'data-actor': p.actor ?? null, 'data-prop': p.prop ?? null, 'data-variant': p.variant ?? null, 'data-pose': p.pose ? JSON.stringify(p.pose) : null,
  };
}

/**
 * @typedef {object} Part the DOM of one scene element
 * @property {object} el the scene element
 * @property {SVGGElement|null} body paper fill, wash, hachure
 * @property {SVGGElement} ink
 * @property {SVGPathElement[]} strokes drawn on in this order
 * @property {SVGGElement|null} label text, edge label and leader
 * @property {SVGElement|null} hit
 * @property {SVGElement|null} handle a second hit target (the do() handle of a causal node)
 * @property {boolean} lifted true while the element sits in the live layer
 */

/**
 * Build the DOM of one scene element. Nothing is attached; the caller places the groups.
 * @param {object} el
 * @returns {Part}
 */
export function renderElement(el) {
  const papers = el.fill.filter((f) => f.tone === 'paper');
  const solids = el.fill.filter((f) => f.tone !== 'paper');
  const bodyKids = [
    ...papers.map((f) => svg('path', { class: 'mu-pl-fill', d: f.d, 'data-tone': 'paper' })),
    ...el.wash.map((w) => svg('path', { class: `mu-pl-wash w${w.layer}`, d: w.d, 'data-tone': w.tone, 'data-of': w.pic ? 'pic' : null })),
    ...el.hatch.map((h) => svg('path', { class: 'mu-pl-hatch', d: h.d, 'data-tone': h.tone })),
    ...solids.map((f) => svg('path', { class: 'mu-pl-fill', d: f.d, 'data-tone': f.tone, 'fill-rule': f.rule ?? null, 'data-of': f.pic ? 'pic' : null })),
    ...(el.meter ? [svg('path', { class: 'mu-pl-meter', d: meterPath(el.meter, el.meter.value), 'data-tone': el.meter.tone, 'data-key': 'meter' })] : []),
  ];
  const body = bodyKids.length > 0 ? svg('g', { class: 'mu-pl-body', 'data-id': el.id, 'data-type': el.type }, bodyKids) : null;
  // pathLength="1" makes "how much is drawn" a number from 0 to 1; a dashed stroke keeps its real
  // length instead, because pathLength would rescale its dashes too
  const strokes = el.ink.map((s) => svg('path', { class: `mu-pl-ink ${s.cls ?? ''}`.trim(), d: s.d, pathLength: s.dash ? null : 1, 'data-tone': s.tone ?? null, 'data-dash': s.dash ? 1 : null, 'stroke-dasharray': s.dash ?? null, 'data-of': s.pic ? 'pic' : null }));
  const ink = svg('g', { class: 'mu-pl-inkg', 'data-id': el.id, ...pictureAttrs(el.picture) }, strokes);
  const labelKids = [...el.text.map(textNode), ...(el.label ? labelNodes(el.label) : [])];
  const label = labelKids.length > 0 ? svg('g', { class: 'mu-pl-labelg', 'data-id': el.id, 'data-type': el.type, 'data-ghost': el.ghost ? 1 : null }, labelKids) : null;
  return {
    el, body, ink, strokes, label,
    edgeLabel: el.label ? labelKids.slice(el.text.length) : [],
    hit: el.hit ? hitNode(el, el.hit) : null,
    handle: el.handle ? hitNode(el, el.handle, { class: 'mu-pl-hit handle', 'data-handle': 'do', 'aria-label': `Intervene on ${el.title}` }) : null,
    lifted: false,
  };
}

/**
 * Progress of a stroke being drawn: 0 hidden, 1 complete. Dashed strokes fade instead, because
 * their dash pattern is already in use.
 * @param {SVGPathElement} path
 * @param {number} p 0..1
 */
export function drawStroke(path, p) {
  if (path.dataset.dash) { path.style.opacity = p >= 1 ? '' : String(p); return; }
  if (p >= 1) { path.style.strokeDasharray = ''; path.style.strokeDashoffset = ''; path.style.visibility = ''; return; }
  path.style.visibility = p <= 0 ? 'hidden' : '';
  path.style.strokeDasharray = '1';
  path.style.strokeDashoffset = String(Math.round((1 - p) * 1000) / 1000);
}

/** Set an element's opacity, clearing the style at full strength so resting DOM stays clean. */
export function fade(node, v) {
  if (!node) return;
  const next = v >= 1 ? '' : String(Math.round(v * 1000) / 1000);
  if (node.style.opacity !== next) node.style.opacity = next;
}

/** Remove every child. */
export function clear(node) {
  while (node.firstChild) node.firstChild.remove();
}
