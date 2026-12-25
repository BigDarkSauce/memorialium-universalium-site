// The reasoning graph drawn as SVG: a small strip under the stage and, on request, a full view over
// the stage with pan and zoom. Shapes tell node types apart and line patterns tell edge types apart
// (graph-layout.js); colour only repeats what the shape already says. Styles come from css/room.css.
//
// In the strip every revealed node carries its short title under its shape, and the node shown now is
// filled; a node with a picture shows it there too, small, with its shape as a badge. In the full view a node that brings a body in carries a picture of that body, at least 96 px
// tall, with its type shape as a badge; a node that brings nothing in keeps its shape alone.
import { SHAPES, shapePath, wrapTitle, STRIP_TITLE } from './graph-layout.js';
import { routeOf, edgeFigure, midOf } from './graph-edges.js';
import { TYPE_GLYPH } from '../atlas/glyphs.js';
import { phraseOf } from '../core/know/relations.js';
import { relationSwatch } from '../figure/_core/dom/relation-figure.js';
import { marksOf, appendMarks } from '../figure/_core/dom/marks.js';
import { spokenLines } from '../core/util/text.js';

const NS = 'http://www.w3.org/2000/svg';
const FIT_MARGIN = 16;
const LINK = Object.freeze({ big: 12, strip: 7 });   // connector size: the full view, and the strip's small shapes
// Two strip sizes: the 80 px row of a wide room, where a step's picture is big enough to read, and the 56 px row of a
// narrow one, where the card needs the height. Each keeps its picture inside the cell and clear of the title.
const STRIPS = Object.freeze({
  full: Object.freeze({ rx: 15, ry: 10, lift: -18, line: 12, first: 14, picture: Object.freeze({ w: 52, h: 39, lift: -17.5, badge: Object.freeze({ rx: 7, ry: 5 }) }) }),
  compact: Object.freeze({ rx: 15, ry: 10, lift: -13, line: 12, first: 10, picture: Object.freeze({ w: 32, h: 24, lift: -13, badge: Object.freeze({ rx: 6, ry: 4 }) }) }),
});
export const PICTURE = Object.freeze({ w: 128, h: 96 });
const CLOSEST_W = 400;            // units of the drawing: the narrowest view of a long graph (about two nodes of the full view)
const BIG = Object.freeze({ lift: -22, badge: { rx: 14, ry: 10 }, plain: { rx: 52, ry: 38 } });

function svg(doc, tag, attrs = {}, cls) {
  const n = doc.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (cls) n.setAttribute('class', cls);
  return n;
}

const titleLines = (doc, lines, y0, step, cls) => spokenLines(lines).map((line, i) => {
  const tx = svg(doc, 'text', { x: 0, y: y0 + i * step, 'text-anchor': 'middle' }, cls);
  tx.textContent = line;
  return tx;
});

/** The lines of every strip title of a drawing, for sizing the strip's cell. */
export const stripLinesOf = (titles) => titles.flatMap((title) => wrapTitle(title, STRIP_TITLE.perLine, STRIP_TITLE.lines));

function smallNode(doc, g, node, isCurrent, thumb, STRIP) {
  const shape = SHAPES[node.type] ?? 'rect';
  if (thumb) {
    const { w, h, badge } = STRIP.picture;
    const top = STRIP.picture.lift - h / 2;
    g.append(svg(doc, 'rect', { x: -w / 2 - 1.5, y: top - 1.5, width: w + 3, height: h + 3, rx: 3 }, 'gnode__shape gnode__frame'));
    g.append(svg(doc, 'image', { href: thumb, x: -w / 2, y: top, width: w, height: h, preserveAspectRatio: 'xMidYMid meet' }, 'gnode__thumb'));
    g.append(svg(doc, 'path', { d: shapePath(shape, badge.rx, badge.ry), transform: `translate(${-w / 2 + badge.rx} ${top + badge.ry})` }, 'gnode__shape gnode__badge'));
    // The step shown now keeps the strip's paper dot, on its badge, as a shape node keeps it on its shape.
    if (isCurrent) g.append(svg(doc, 'circle', { r: 2.5, cx: -w / 2 + badge.rx, cy: top + badge.ry }, 'gnode__dot'));
  } else {
    g.append(svg(doc, 'path', { d: shapePath(shape, STRIP.rx, STRIP.ry), transform: `translate(0 ${STRIP.lift})` }, 'gnode__shape'));
    if (isCurrent) g.append(svg(doc, 'circle', { r: 3.5, cy: STRIP.lift }, 'gnode__dot'));
  }
  g.append(...titleLines(doc, wrapTitle(node.title, STRIP_TITLE.perLine, STRIP_TITLE.lines), STRIP.first, STRIP.line, 'gnode__label'));
}

function bigNode(doc, g, node, thumb) {
  const shape = SHAPES[node.type] ?? 'rect';
  if (thumb) {
    const { w, h } = PICTURE;
    g.append(svg(doc, 'rect', { x: -w / 2 - 2, y: BIG.lift - h / 2 - 2, width: w + 4, height: h + 4, rx: 6 }, 'gnode__shape gnode__frame'));
    g.append(svg(doc, 'image', { href: thumb, x: -w / 2, y: BIG.lift - h / 2, width: w, height: h, preserveAspectRatio: 'xMidYMid meet' }, 'gnode__thumb'));
    g.append(svg(doc, 'path', { d: shapePath(shape, BIG.badge.rx, BIG.badge.ry), transform: `translate(${-w / 2} ${BIG.lift - h / 2})` }, 'gnode__shape gnode__badge'));
  } else {
    g.append(svg(doc, 'path', { d: shapePath(shape, BIG.plain.rx, BIG.plain.ry), transform: `translate(0 ${BIG.lift})` }, 'gnode__shape'));
  }
  const under = BIG.lift + (thumb ? PICTURE.h / 2 : BIG.plain.ry) + 20;
  g.append(...titleLines(doc, wrapTitle(node.title, 22, 2), under, 16, 'gnode__title'));
}

/**
 * Fills an <svg> with one drawing.
 * @param {SVGSVGElement} root
 * @param {object} drawing from drawingOf
 * @param {{ current?: string|null, big?: boolean, compact?: boolean, prefix: string, onJump?: (id: string) => void, t: Function, thumbs?: Map<string, string>, lang?: string }} o
 */
export function paintGraph(root, drawing, o) {
  const doc = root.ownerDocument;
  const { cell } = drawing;
  const STRIP = o.compact ? STRIPS.compact : STRIPS.full;
  const lift = o.big ? BIG.lift : STRIP.lift;
  const half = (node) => {
    if (!o.big) return node.revealed ? (o.thumbs?.get(node.id) ? STRIP.picture.w / 2 + 1.5 : STRIP.rx) : STRIP.rx * 0.6;
    if (!node.revealed) return BIG.plain.rx * 0.5;
    return o.thumbs?.get(node.id) ? PICTURE.w / 2 + 2 : BIG.plain.rx;
  };
  const halfH = (node) => {
    if (!o.big) return node.revealed ? (o.thumbs?.get(node.id) ? STRIP.picture.h / 2 + 1.5 : STRIP.ry) : STRIP.ry * 0.8;
    if (!node.revealed) return 22;
    return o.thumbs?.get(node.id) ? PICTURE.h / 2 + 2 : BIG.plain.ry;
  };
  const byId = new Map(drawing.nodes.map((n) => [n.id, n]));
  const links = svg(doc, 'g', { 'aria-hidden': 'true' }, 'mu-fig gedges');
  const knobs = [];
  drawing.edges.forEach((e, i) => {
    const a = byId.get(e.from) ?? {}; const b = byId.get(e.to) ?? {};
    const points = routeOf(e.type, { x: e.a.x, y: e.a.y + lift }, { x: e.b.x, y: e.b.y + lift }, half(a), half(b), { ha: halfH(a), hb: halfH(b) });
    const g = svg(doc, 'g', { 'data-edge': e.type }, 'gedge');
    // The full view draws the line alone; its sign sits on a knob and its phrase shows on hover (knobOf, below).
    appendMarks(doc, g, marksOf(edgeFigure({ id: `${o.prefix}.e${i}`, type: e.type, points, size: o.big ? LINK.big : LINK.strip, quiet: !o.big, bare: o.big, lang: o.lang })));
    links.append(g);
    if (o.big) knobs.push({ e, at: midOf(points) });
  });
  const kids = [links];
  for (const node of drawing.nodes) {
    const g = svg(doc, 'g', { transform: `translate(${node.x} ${node.y})`, 'data-node': node.id }, node.revealed ? 'gnode' : 'gnode gnode--hidden');
    if (!node.revealed) {
      // A step not yet revealed keeps its place and says nothing: a pencil ring, no words.
      g.setAttribute('aria-hidden', 'true');
      const r = o.big ? 22 : STRIP.ry * 0.8;
      g.append(svg(doc, 'path', { d: shapePath('circle', r, r), 'stroke-dasharray': '3 3', transform: `translate(0 ${lift})` }, 'gnode__shape'));
      kids.push(g);
      continue;
    }
    const isCurrent = node.id === o.current;
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    g.setAttribute('aria-label', `${o.t('graph.node', { title: node.title, type: o.t(`type.${node.type}`) })}${isCurrent ? `, ${o.t('graph.current')}` : ''}`);
    if (isCurrent) g.setAttribute('aria-current', 'step');
    g.dataset.type = node.type;
    const thumb = o.thumbs?.get(node.id) ?? null;
    if (thumb) g.dataset.picture = 'true';
    // The whole cell answers a click or a touch, whatever the outline's size.
    g.append(svg(doc, 'rect', { x: -cell.w / 2 + 2, y: -cell.h / 2 + 2, width: cell.w - 4, height: cell.h - 4, rx: 6 }, 'gnode__hit'));
    // What is drawn sits in one body, so the node can lift as a whole under the pointer (css/room.css, data-pointer).
    const body = svg(doc, 'g', {}, 'gnode__body');
    if (o.big) bigNode(doc, body, node, thumb); else smallNode(doc, body, node, isCurrent, thumb, STRIP);
    g.append(body);
    const go = () => o.onJump?.(node.id);
    g.addEventListener('click', go);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } });
    kids.push(g);
  }
  if (knobs.length) {
    const layer = svg(doc, 'g', {}, 'gknobs');
    for (const k of knobs) layer.append(knobOf(doc, k.e, k.at, byId, o.lang));
    kids.push(layer);
  }
  root.replaceChildren(...kids);
  root.setAttribute('viewBox', `0 0 ${Math.max(drawing.width, cell.w)} ${Math.max(drawing.height, cell.h)}`);
  root.setAttribute('width', Math.max(drawing.width, cell.w));
  root.setAttribute('height', Math.max(drawing.height, cell.h));
}

/**
 * A link's knob, as on the atlas: its sign in a small ring on the middle of the line, and what the link means in a
 * tip shown under the pointer or on keyboard focus. The knob can be reached by Tab; it says the whole link aloud.
 */
function knobOf(doc, e, at, byId, lang = 'en') {
  const phrase = phraseOf(e.type, lang) ?? e.type;
  const from = byId.get(e.from)?.title ?? e.from; const to = byId.get(e.to)?.title ?? e.to;
  const k = svg(doc, 'g', { transform: `translate(${at.x} ${at.y})`, tabindex: 0, role: 'img', 'aria-label': `${from} ${phrase} ${to}`, 'data-edge': e.type }, 'gknob');
  const title = svg(doc, 'title'); title.textContent = phrase;
  const glyph = svg(doc, 'text', { x: 0, y: 4.5, 'text-anchor': 'middle' }, 'gknob__glyph'); glyph.textContent = TYPE_GLYPH[e.type] ?? '•';
  const width = Math.max(44, [...phrase].length * 7.2 + 18);
  const tip = svg(doc, 'g', { transform: `translate(${-width / 2} 16)`, 'aria-hidden': 'true' }, 'gknob__tip');
  const words = svg(doc, 'text', { x: width / 2, y: 15.5, 'text-anchor': 'middle' }, 'gknob__phrase'); words.textContent = phrase;
  tip.append(svg(doc, 'rect', { width, height: 22, rx: 4 }, 'gknob__plate'), words);
  k.append(title, svg(doc, 'circle', { r: 11 }, 'gknob__ring'), glyph, tip);
  // The knob under the pointer is drawn last, so its tip lies over every other knob (a focused knob is not moved:
  // moving it would take its focus away).
  k.addEventListener('pointerenter', () => { const layer = k.parentNode; if (layer && layer.lastChild !== k && !k.contains?.(doc.activeElement)) layer.append(k); });
  return k;
}

/** One row in the order revealed, then the closed nodes: the strip on a narrow screen. Edges are left to the full view. */
export function rowOf(drawing, order) {
  const rank = (n) => (n.revealed ? order.indexOf(n.id) : order.length + drawing.nodes.indexOf(n));
  const nodes = [...drawing.nodes].sort((a, b) => rank(a) - rank(b)).map((n, i) => ({ ...n, x: i * drawing.cell.w + drawing.cell.w / 2, y: drawing.cell.h / 2 }));
  return { ...drawing, nodes, edges: [], width: nodes.length * drawing.cell.w, height: drawing.cell.h };
}

/** The legend: only the shapes and lines that are on show now. */
export function paintLegend(host, drawing, t) {
  const doc = host.ownerDocument;
  const types = [...new Set(drawing.nodes.filter((n) => n.revealed).map((n) => n.type))];
  const edges = [...new Set(drawing.edges.map((e) => e.type))];
  const items = [];
  for (const type of types) {
    const li = doc.createElement('li');
    const s = svg(doc, 'svg', { viewBox: '-20 -14 40 28', width: 40, height: 28, 'aria-hidden': 'true' });
    s.append(svg(doc, 'path', { d: shapePath(SHAPES[type], 17, 11) }, 'gnode__shape'));
    li.append(s, doc.createTextNode(t(`type.${type}`)));
    items.push(li);
  }
  for (const type of edges) {
    const li = doc.createElement('li');
    const sw = relationSwatch(type, { lang: doc.documentElement.lang?.startsWith('ru') ? 'ru' : 'en' });
    const s = svg(doc, 'svg', { viewBox: `${sw.view.x} ${sw.view.y} ${sw.view.w} ${sw.view.h}`, width: sw.view.w, height: sw.view.h, 'aria-hidden': 'true' }, 'mu-fig gswatch');
    appendMarks(doc, s, marksOf(sw.objects));
    li.append(s, doc.createTextNode(t(`edge.${type}`)));
    items.push(li);
  }
  host.replaceChildren(...items);
}

/** The same graph as sentences, for a screen reader: each revealed node, then each link read aloud. */
export function paintOutline(host, drawing, t) {
  const doc = host.ownerDocument;
  const title = new Map(drawing.nodes.filter((n) => n.revealed).map((n) => [n.id, n.title]));
  const items = [...title].map(([id, text]) => {
    const li = doc.createElement('li');
    const node = drawing.nodes.find((n) => n.id === id);
    const links = drawing.edges.filter((e) => e.from === id).map((e) => `${t(`edge.${e.type}`)} ${title.get(e.to)}`);
    li.textContent = `${text} (${t(`type.${node.type}`)})${links.length ? `: ${links.join('; ')}` : ''}`;
    return li;
  });
  host.replaceChildren(...items);
}

/**
 * Pan and zoom for the full view: drag, wheel, and keys (arrows, + and -, 0 to fit). The view box is
 * the only thing that changes; node positions never do.
 * @returns {{ fit: () => void, zoom: (f: number) => void, get: () => { zoom: number, panX: number, panY: number }, set: (v: object) => void }}
 */
export function panZoom(root, signal, onChange) {
  let box = { x: 0, y: 0, w: 100, h: 100 };
  let full = { ...box };
  const apply = () => { root.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`); };
  // The closest view shows a quarter of the drawing's width, or, of a long graph, about two of its nodes:
  // a quarter of a long graph would still draw its pictures too small to read on a phone.
  const clampZoom = (w) => Math.max(Math.min(full.w / 4, CLOSEST_W), Math.min(full.w * 1.5, w));
  const api = {
    // A margin all round, so an outline at the edge of the drawing is whole when the view is fitted.
    /** Call after a repaint: takes the drawing's own size (the view box the painter set) as the whole. */
    frame() { const vb = root.viewBox.baseVal; full = { x: -FIT_MARGIN, y: -FIT_MARGIN, w: vb.width + 2 * FIT_MARGIN, h: vb.height + 2 * FIT_MARGIN }; box = { ...full }; apply(); },
    fit() { box = { ...full }; apply(); },
    zoom(f) { const w = clampZoom(box.w * f); const k = w / box.w; box = { x: box.x + (box.w - w) / 2, y: box.y + (box.h - box.h * k) / 2, w, h: box.h * k }; apply(); onChange?.(); },
    pan(dx, dy) { box = { ...box, x: box.x + dx, y: box.y + dy }; apply(); onChange?.(); },
    get: () => ({ zoom: Number((full.w / box.w).toFixed(3)), panX: Math.round(box.x), panY: Math.round(box.y) }),
    set(v) {
      if (!(v && Number.isFinite(v.zoom) && v.zoom > 0)) return;
      const w = clampZoom(full.w / v.zoom);
      box = { x: Number.isFinite(v.panX) ? v.panX : 0, y: Number.isFinite(v.panY) ? v.panY : 0, w, h: full.h * (w / full.w) };
      apply();
    },
  };
  let drag = null;
  root.addEventListener('pointerdown', (e) => { if (e.target.closest?.('.gnode:not(.gnode--hidden)')) return; drag = { x: e.clientX, y: e.clientY }; root.setPointerCapture?.(e.pointerId); }, { signal });
  root.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const scale = box.w / Math.max(1, root.clientWidth);
    api.pan(-(e.clientX - drag.x) * scale, -(e.clientY - drag.y) * scale);
    drag = { x: e.clientX, y: e.clientY };
  }, { signal });
  const drop = () => { drag = null; };
  root.addEventListener('pointerup', drop, { signal });
  root.addEventListener('pointercancel', drop, { signal });
  root.addEventListener('wheel', (e) => { e.preventDefault(); api.zoom(e.deltaY > 0 ? 1.15 : 1 / 1.15); }, { signal, passive: false });
  root.addEventListener('keydown', (e) => {
    const step = box.w / 8;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) { e.preventDefault(); api.pan(...moves[e.key]); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); api.zoom(1 / 1.2); }
    else if (e.key === '-') { e.preventDefault(); api.zoom(1.2); }
    else if (e.key === '0') { e.preventDefault(); api.fit(); onChange?.(); }
  }, { signal });
  return api;
}
