// The plate: the drawing of one question as a hand-drawn textbook plate.
//
// Three pens are at work. The pencil lays the structure: outlines, connectors, hatching, the
// little strokes that say "this was drawn by hand". The pastel lays the fields: the soft washes
// under the cards, one pigment per group. The gel pen says what matters: the titles, the
// arrows, the numbers, written in saturated ink over the top.
//
// Pure drawing: this file makes DOM and nothing else. The state it draws comes from js/core/carto.

import { svg } from '../plate/svg.js';
import * as rough from '../plate/rough.js';
import { roundRectPoly } from '../plate/geom.js';
import { glyphMarkup } from './glyphs.js';
import { glyphFor, glyphOf } from '../core/carto/lexicon.js';
import { layoutQuestion, layoutWeb, panelFor, boundsOf, viewOf, CANVAS } from '../core/carto/layout.js';

const PARSER = new DOMParser();

/**
 * Markup of the kit turned into a node of the current document.
 * @param {string} markup
 * @returns {Element}
 */
function raw(markup) {
  const doc = PARSER.parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`, 'image/svg+xml');
  return document.importNode(doc.documentElement, true);
}

/**
 * Break a line of text into lines that fit a width.
 * @param {string} text
 * @param {number} maxChars
 * @returns {string[]}
 */
export function wrapText(text, maxChars) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    if (!line) { line = word; continue; }
    if (line.length + 1 + word.length > maxChars) { lines.push(line); line = word; } else line += ` ${word}`;
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * A block of text as SVG text, centred.
 * @param {string[]} lines
 * @param {{ x: number, y: number, size: number, cls: string, anchor?: string, lh?: number }} o
 */
function text(lines, o) {
  const lh = o.lh ?? o.size * 1.22;
  const attrs = { class: o.cls, x: o.x, y: o.y, 'font-size': o.size, 'text-anchor': o.anchor ?? 'middle' };
  if (lines.length === 1) return svg('text', attrs, [lines[0]]);
  return svg('text', attrs, lines.map((line, i) => svg('tspan', { x: o.x, dy: i === 0 ? 0 : lh }, [line])));
}

/**
 * The pencil outline of a box.
 * @param {string} id
 * @param {{ x: number, y: number, w: number, h: number }} box
 * @param {number} radius
 */
function pencilBox(id, box, radius = 10) {
  const poly = roundRectPoly(box, radius, 3);
  return rough.polyline(id, poly, { closed: true, rough: 1.05, over: 1.4, passes: 2 });
}

/**
 * The pastel field under a box.
 * @param {string} id
 * @param {{ x: number, y: number, w: number, h: number }} box
 * @param {number} radius
 */
function pastelBox(id, box, radius = 10) {
  const poly = roundRectPoly(box, radius, 3);
  const [wide, tight] = rough.wash(id, poly, { spread: 2.6, shift: 1.6 });
  return [wide, tight];
}

/**
 * A connector: a pencil stroke with a gel-pen arrowhead.
 * @param {string} id
 * @param {[number, number]} from
 * @param {[number, number]} to
 */
function connector(id, from, to) {
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const bow = (id.length % 2 ? 1 : -1) * 12;
  const pts = [[from[0], from[1]], [mid[0] + bow, mid[1] + (to[1] > from[1] ? 30 : -30)], [to[0], to[1]]];
  const curve = rough.curve(id, pts, { rough: 0.7, over: 1.1 })[0];
  const angle = Math.atan2(to[1] - pts[1][1], to[0] - pts[1][0]);
  return { curve, arrow: rough.arrow(`${id}/head`, to, angle, 11) };
}

/**
 * The head of the plate: the title of the document, the question, and where it came from.
 * @param {object} map
 * @param {import('../core/carto/schema.js').CartoQuestion} question
 * @param {{ x: number, y: number }} at the top-left corner of the drawing
 */
function plateHead(map, question, at) {
  const g = svg('g', { class: 'mu-carto-head' });
  const title = wrapText(map.title ?? '', 34);
  g.append(text(title.slice(0, 2), { x: at.x, y: at.y + 26, size: 21, cls: 'mu-carto-gel-text', anchor: 'start', lh: 25 }));
  const ask = wrapText(question?.question ?? '', 56);
  g.append(text(ask.slice(0, 2), { x: at.x, y: at.y + 26 + title.length * 25 + 4, size: 13, cls: 'mu-carto-note', anchor: 'start', lh: 16 }));
  const y = at.y + 26 + title.length * 25 + ask.length * 16 + 6;
  g.append(svg('path', { class: 'mu-carto-rule', d: rough.line('head/rule', [at.x, y], [at.x + 420, y], { passes: 1, rough: 0.4 })[0] }));
  return g;
}

/**
 * The foot of the plate: where the content came from.
 * @param {object} map
 * @param {{ x: number, y: number }} at the bottom-left corner of the drawing
 */
function plateFoot(map, at) {
  const g = svg('g', { class: 'mu-carto-foot' });
  const source = map.source ?? {};
  const bits = [source.name, source.author, source.coreText].filter(Boolean);
  if (!bits.length) return g;
  g.append(text(wrapText(bits.join(' · '), 118).slice(0, 2), { x: at.x, y: at.y, size: 11.5, cls: 'mu-carto-faint', anchor: 'start', lh: 14 }));
  return g;
}

/**
 * The card of the central question.
 * @param {import('../core/carto/schema.js').CartoQuestion} question
 * @param {{ x: number, y: number, w: number, h: number }} box
 */
function centralCard(question, box) {
  const g = svg('g', { class: 'mu-carto-central', 'data-id': 'central' });
  const [wide, tight] = pastelBox('central/wash', box, 14);
  g.append(svg('path', { class: 'mu-carto-solid', d: rough.polyline('central/base', roundRectPoly(box, 14, 3), { closed: true, rough: 0.5, over: 0.6 })[0] }));
  g.append(svg('path', { class: 'mu-carto-wash', d: wide }));
  g.append(svg('path', { class: 'mu-carto-wash2', d: tight }));
  g.append(svg('path', { class: 'mu-carto-pencil', d: pencilBox('central/ink', box, 14) }));
  const lines = wrapText(question.question ?? question.title, 30);
  g.append(text(lines.slice(0, 4), { x: box.x, y: box.y - 16, size: 21, cls: 'mu-carto-gel-text', lh: 25 }));
  const sub = wrapText(question.title ?? '', 40);
  g.append(text(sub.slice(0, 2), { x: box.x, y: box.y - 16 + Math.min(4, lines.length) * 25 + 22, size: 13, cls: 'mu-carto-note', lh: 16 }));
  if (question.locs) g.append(text([question.locs], { x: box.x, y: box.y + box.h / 2 - 14, size: 11, cls: 'mu-carto-faint' }));
  return g;
}

/**
 * One category card, closed.
 * @param {import('../core/carto/schema.js').CartoCategory} category
 * @param {{ x: number, y: number, w: number, h: number }} box
 * @param {boolean} dimmed
 */
function categoryCard(category, box, dimmed) {
  const g = svg('g', {
    class: `mu-carto-cat${dimmed ? ' is-dim' : ''}`,
    'data-id': category.id,
    'data-tone': category.tone ?? 'c',
    role: 'button',
    tabindex: 0,
    'aria-label': `${category.title}. Open this category.`,
  });
  const left = box.x - box.w / 2;
  const top = box.y - box.h / 2;
  const [wide, tight] = pastelBox(`cat/${category.id}/wash`, box, 12);
  g.append(svg('path', { class: 'mu-carto-solid', d: rough.polyline(`cat/${category.id}/base`, roundRectPoly(box, 12, 3), { closed: true, rough: 0.5, over: 0.6 })[0] }));
  g.append(svg('path', { class: 'mu-carto-wash', d: wide }));
  g.append(svg('path', { class: 'mu-carto-wash2', d: tight }));
  g.append(svg('path', { class: 'mu-carto-pencil', d: pencilBox(`cat/${category.id}/ink`, box, 12) }));
  const glyph = svg('g', { class: 'mu-carto-cat__glyph', transform: `translate(${left + 12},${top + 10})` });
  const drawing = category.glyph ?? glyphOf(category.title, category.summary ?? '', 'concept');
  glyph.append(raw(glyphMarkup(drawing, { tone: category.tone ?? 'c', title: category.title })));
  g.append(glyph);
  const title = wrapText(category.title, 20);
  g.append(text(title.slice(0, 3), { x: left + 116, y: top + 32, size: 17, cls: 'mu-carto-gel-text', anchor: 'start', lh: 20 }));
  const summary = wrapText(category.summary ?? '', 40);
  g.append(text(summary.slice(0, 4), { x: left + 14, y: top + 122, size: 12.5, cls: 'mu-carto-note', anchor: 'start', lh: 15 }));
  g.append(svg('path', { class: 'mu-carto-hint', d: `M${box.x + box.w / 2 - 26} ${box.y + box.h / 2 - 24}l9 9 9-9` }));
  return g;
}

/**
 * The opened category: the broad node turned transparent, and the web of its meaning drawn
 * inside the panel that takes its place.
 * @param {import('../core/carto/schema.js').CartoCategory} category
 * @param {{ x: number, y: number, w: number, h: number }} box the card's own box
 * @param {{ x: number, y: number, w: number, h: number }} panel
 */
function openPanel(category, box, panel) {
  const g = svg('g', { class: 'mu-carto-open', 'data-id': category.id, 'data-tone': category.tone ?? 'c' });

  // The broad node stays, but it is only a ghost of itself: the meaning is drawn inside it.
  const ghost = svg('g', { class: 'mu-carto-ghost' });
  const [wide, tight] = pastelBox(`open/${category.id}/wash`, box, 12);
  ghost.append(svg('path', { class: 'mu-carto-wash', d: wide }));
  ghost.append(svg('path', { class: 'mu-carto-wash2', d: tight }));
  ghost.append(svg('path', { class: 'mu-carto-pencil', d: pencilBox(`open/${category.id}/ink`, box, 12) }));
  ghost.append(text(wrapText(category.title, 20).slice(0, 2), { x: box.x - box.w / 2 + 116, y: box.y - box.h / 2 + 32, size: 17, cls: 'mu-carto-gel-text', anchor: 'start', lh: 20 }));
  g.append(ghost);

  // The panel: a big field with the web inside it. It is opaque, so the map behind it cannot
  // show through: the broad node is a ghost at the edge, and its meaning is what fills the panel.
  const [pwide, ptight] = pastelBox(`open/${category.id}/panel`, panel, 16);
  g.append(svg('path', { class: 'mu-carto-solid', d: rough.polyline(`open/${category.id}/panel-base`, roundRectPoly(panel, 16, 3), { closed: true, rough: 0.5, over: 0.6 })[0] }));
  g.append(svg('path', { class: 'mu-carto-wash', d: pwide }));
  g.append(svg('path', { class: 'mu-carto-wash2', d: ptight }));
  g.append(svg('path', { class: 'mu-carto-pencil', d: pencilBox(`open/${category.id}/panel-ink`, panel, 16) }));
  g.append(svg('path', { class: 'mu-carto-pencil thin', d: pencilBox(`open/${category.id}/panel-ink2`, { ...panel, w: panel.w - 20, h: panel.h - 20 }, 12) }));

  const head = wrapText(category.title, 34);
  g.append(text(head.slice(0, 2), { x: panel.x, y: panel.y - panel.h / 2 + 44, size: 23, cls: 'mu-carto-gel-text', lh: 27 }));
  const summary = wrapText(category.summary ?? '', 92);
  g.append(text(summary.slice(0, 2), { x: panel.x, y: panel.y - panel.h / 2 + 72, size: 13.5, cls: 'mu-carto-note', lh: 17 }));

  const web = layoutWeb(category, panel);
  const boxes = new Map(web.nodes.map((n) => [n.id, n.box]));
  for (const link of web.links) {
    const a = boxes.get(link.from);
    const b = boxes.get(link.to);
    if (!a || !b) continue;
    const { curve, arrow } = connector(`web/${category.id}/${link.from}-${link.to}`, [a.x, a.y], [b.x, b.y]);
    g.append(svg('path', { class: 'mu-carto-pencil thin', d: curve }));
    g.append(svg('path', { class: 'mu-carto-gel', d: arrow }));
    if (link.label) {
      const mid = [(a.x + b.x) / 2, (a.y + b.y) / 2];
      g.append(text([link.label], { x: mid[0], y: mid[1] - 6, size: 11, cls: 'mu-carto-faint' }));
    }
  }
  for (const node of web.nodes) {
    const sub = (category.subnodes ?? []).find((s) => s.id === node.id) ?? {};
    const left = node.box.x - node.box.w / 2;
    const top = node.box.y - node.box.h / 2;
    const ng = svg('g', { class: 'mu-carto-sub', 'data-id': node.id, 'data-kind': node.kind });
    const [swide, stight] = pastelBox(`sub/${node.id}/wash`, node.box, 9);
    ng.append(svg('path', { class: 'mu-carto-wash', d: swide }));
    ng.append(svg('path', { class: 'mu-carto-wash2', d: stight }));
    ng.append(svg('path', { class: 'mu-carto-pencil', d: pencilBox(`sub/${node.id}/ink`, node.box, 9) }));
    const glyph = svg('g', { class: 'mu-carto-sub__glyph', transform: `translate(${left + 6},${top + 6}) scale(0.62)` });
    // Every node is drawn from what that node says, not from the subject it sits under.
    const drawing = sub.glyph ?? glyphOf(node.title, sub.note ?? '', category.glyph ?? 'concept');
    glyph.append(raw(glyphMarkup(drawing, { tone: category.tone ?? 'c', title: node.title })));
    ng.append(glyph);
    const lines = wrapText(node.title, 19);
    ng.append(text(lines.slice(0, 3), { x: left + 66, y: top + 26, size: 13.5, cls: 'mu-carto-gel-text', anchor: 'start', lh: 16 }));
    const note = wrapText(sub.note ?? '', 38);
    if (note.length) ng.append(text(note.slice(0, 2), { x: left + 10, y: top + 80, size: 11, cls: 'mu-carto-note', anchor: 'start', lh: 13 }));
    g.append(ng);
  }
  g.append(text(['Click the empty space of this panel to fold it back'], { x: panel.x, y: panel.y + panel.h / 2 - 16, size: 11.5, cls: 'mu-carto-faint' }));
  return g;
}

/**
 * Draw one question as a plate.
 * @param {import('../core/carto/schema.js').CartoMap} map
 * @param {object} state { questionId, expandedId }
 * @returns {SVGElement}
 */
export function drawPlate(map, state) {
  const question = (map.questions ?? []).find((q) => q.id === state.questionId) ?? map.questions?.[0];
  const canvas = CANVAS;
  const root = svg('svg', {
    class: 'mu-carto-plate',
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: `0 0 ${canvas.w} ${canvas.h}`,
    preserveAspectRatio: 'xMidYMid meet',
    role: 'group',
    'aria-label': question?.question ?? 'Concept map',
  });
  if (!question) return root;
  const place = layoutQuestion(question, canvas);
  const expanded = state.expandedId ? (question.categories ?? []).find((c) => c.id === state.expandedId) : null;
  if (expanded) root.classList.add('is-open');

  const connectors = svg('g', { class: 'mu-carto-links' });
  for (const link of place.links) {
    const cat = place.categories.find((c) => c.id === link.to);
    if (!cat) continue;
    const { curve, arrow } = connector(`link/${link.to}`, [place.central.x, place.central.y], [cat.box.x, cat.box.y]);
    connectors.append(svg('path', { class: 'mu-carto-pencil', d: curve }));
    connectors.append(svg('path', { class: 'mu-carto-gel', d: arrow }));
  }
  root.append(connectors);
  root.append(centralCard(question, place.central));

  const cats = svg('g', { class: 'mu-carto-cats' });
  for (const cat of place.categories) {
    const data = (question.categories ?? []).find((c) => c.id === cat.id);
    if (!data) continue;
    cats.append(categoryCard(data, cat.box, Boolean(expanded) && expanded.id !== data.id));
  }
  root.append(cats);

  if (expanded) {
    const cat = place.categories.find((c) => c.id === expanded.id);
    if (cat) root.append(openPanel(expanded, cat.box, panelFor(cat.box, canvas)));
  } else {
    // The head and the foot sit in the corners of the drawing, where the ring leaves room.
    const content = boundsOf([place.central, ...place.categories.map((c) => c.box)], 40);
    const at = { x: content.x - content.w / 2 + 6, y: content.y - content.h / 2 + 6 };
    root.append(plateHead(map, question, at));
    root.append(plateFoot(map, { x: at.x, y: content.y + content.h / 2 - 20 }));
  }
  return root;
}

/**
 * The region of the sheet the plate is showing.
 * @param {import('../core/carto/schema.js').CartoMap} map
 * @param {object} state { questionId, expandedId }
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
export function plateFocus(map, state) {
  const question = (map.questions ?? []).find((q) => q.id === state.questionId) ?? map.questions?.[0];
  const place = layoutQuestion(question, CANVAS);
  if (state.expandedId) {
    const cat = place.categories.find((c) => c.id === state.expandedId);
    if (cat) return boundsOf([panelFor(cat.box, CANVAS)], 30);
  }
  return boundsOf([place.central, ...place.categories.map((c) => c.box)], 40);
}

/**
 * The view of the sheet for the current state: the whole map, or the opened category.
 * @param {import('../core/carto/schema.js').CartoMap} map
 * @param {object} state { questionId, expandedId }
 * @param {number} scale
 * @param {{ x: number, y: number }} [centre]
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
export function plateView(map, state, scale = 1, centre = null) {
  const focus = plateFocus(map, state);
  if (!centre) return viewOf(focus, scale);
  const base = viewOf(focus, scale);
  const w = base.w;
  const h = base.h;
  return { x: Math.round((centre.x - w / 2) * 10) / 10, y: Math.round((centre.y - h / 2) * 10) / 10, w, h };
}
