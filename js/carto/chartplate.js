// The statechart plate: a checked chart drawn as a textbook plate, in the same three pens as the
// concept map. A ring when the chart is a cycle, a chain when it is a line of steps, and a pair of
// cards when it is a switch.
//
// The checker is not asked whether the drawing is right: the verdicts beside it were computed by
// js/core/check, which the page runs on the same data.

import { svg } from '../plate/svg.js';
import * as rough from '../plate/rough.js';
import { roundRectPoly } from '../plate/geom.js';
import { wrapText } from './plate.js';
import { CANVAS, boundsOf } from '../core/carto/layout.js';

const CARD = { w: 212, h: 84 };
const RING = { rx: 476, ry: 330 };

/**
 * The order the states are read in: walk the chart from its initial state, following the edges.
 * @param {object} chart
 * @returns {string[]}
 */
export function pathOrder(chart) {
  const nodes = chart?.nodes ?? [];
  const edges = chart?.edges ?? [];
  const byFrom = new Map();
  for (const e of edges) {
    if (!byFrom.has(e.from)) byFrom.set(e.from, []);
    byFrom.get(e.from).push(e);
  }
  const seen = new Set();
  const order = [];
  const start = nodes.find((n) => n.kind === 'initial') ?? nodes[0];
  const walk = (node) => {
    if (!node || seen.has(node.id)) return;
    seen.add(node.id);
    order.push(node.id);
    for (const e of byFrom.get(node.id) ?? []) walk(nodes.find((n) => n.id === e.to));
  };
  walk(start);
  for (const n of nodes) walk(n);
  return order;
}

/**
 * Where the states sit.
 * @param {object} chart
 * @returns {{ mode: string, nodes: { id: string, box: { x: number, y: number, w: number, h: number } }[] }}
 */
export function layoutChart(chart) {
  const nodes = chart?.nodes ?? [];
  const order = pathOrder(chart);
  const out = new Map();
  const outs = new Map();
  for (const e of chart?.edges ?? []) outs.set(e.from, (outs.get(e.from) ?? 0) + 1);
  const terminals = nodes.filter((n) => n.kind === 'terminal').length;
  const chain = nodes.length <= 9 && nodes.every((n) => (outs.get(n.id) ?? 0) <= 1) && terminals >= 1;
  if (chain) {
    const perRow = Math.ceil(nodes.length / Math.ceil(nodes.length / 4));
    nodes.forEach((n, i) => {
      const col = i % perRow;
      const row = Math.floor(i / perRow);
      out.set(n.id, { x: 235 + col * 360, y: 235 + row * 250, w: CARD.w, h: CARD.h });
    });
    return { mode: 'chain', nodes: order.map((id) => ({ id, box: out.get(id) })) };
  }
  if (nodes.length <= 2) {
    nodes.forEach((n, i) => out.set(n.id, { x: CANVAS.w / 2 + (i === 0 ? -330 : 330), y: CANVAS.h / 2, w: CARD.w, h: CARD.h }));
    return { mode: 'pair', nodes: order.map((id) => ({ id, box: out.get(id) })) };
  }
  const cx = CANVAS.w / 2;
  const cy = CANVAS.h / 2;
  order.forEach((id, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / order.length;
    out.set(id, { x: cx + Math.cos(angle) * RING.rx, y: cy + Math.sin(angle) * RING.ry, w: CARD.w, h: CARD.h });
  });
  return { mode: 'ring', nodes: order.map((id) => ({ id, box: out.get(id) })) };
}

/**
 * Where the segment from a to b meets the edge of a box.
 * @param {{ x: number, y: number }} a
 * @param {{ x: number, y: number }} b
 * @param {{ x: number, y: number, w: number, h: number }} box
 * @returns {{ x: number, y: number }|null}
 */
function boundaryPoint(a, b, box) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let tMin = 0;
  let tMax = 1;
  const axes = [[a.x, dx, box.x - box.w / 2, box.x + box.w / 2], [a.y, dy, box.y - box.h / 2, box.y + box.h / 2]];
  for (const [p, d, lo, hi] of axes) {
    if (Math.abs(d) < 1e-6) {
      if (p < lo || p > hi) return null;
      continue;
    }
    let t1 = (lo - p) / d;
    let t2 = (hi - p) / d;
    if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
  }
  if (tMin > tMax) return null;
  return { x: a.x + dx * tMin, y: a.y + dy * tMin };
}

/**
 * The label of an edge, shortened to what fits beside it.
 * @param {object} edge
 * @returns {string}
 */
function edgeLabel(edge) {
  const text = String(edge.label ?? '');
  return text.length > 30 ? `${text.slice(0, 29)}…` : text;
}

/**
 * Draw a chart as a plate.
 * @param {object} chart a statechart instrument
 * @returns {SVGElement}
 */
export function drawChart(chart) {
  const place = layoutChart(chart);
  const root = svg('svg', {
    class: 'mu-carto-plate',
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: `0 0 ${CANVAS.w} ${CANVAS.h}`,
    preserveAspectRatio: 'xMidYMid meet',
    role: 'group',
    'aria-label': chart?.title ?? 'Statechart',
  });
  const boxes = new Map(place.nodes.map((n) => [n.id, n.box]));
  const nodes = chart?.nodes ?? [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const centre = { x: CANVAS.w / 2, y: CANVAS.h / 2 };

  const edges = svg('g', { class: 'mu-carto-links' });
  for (const e of chart?.edges ?? []) {
    const a = boxes.get(e.from);
    const b = boxes.get(e.to);
    if (!a || !b) continue;
    const from = boundaryPoint(b, a, a) ?? { x: a.x, y: a.y };
    const to = boundaryPoint(a, b, b) ?? { x: b.x, y: b.y };
    const mid = [(from.x + to.x) / 2, (from.y + to.y) / 2];
    // The label is pushed away from the middle of the ring, so it never lies on a card.
    const out = { x: mid[0] + (mid[0] - centre.x) * 0.06, y: mid[1] + (mid[1] - centre.y) * 0.06 };
    const bow = place.mode === 'chain' ? 26 : 0;
    const ctrl = [mid[0] + (to.y - from.y) * 0.02, mid[1] + (from.x - to.x) * 0.02 - bow];
    const d = `M${from.x.toFixed(1)} ${from.y.toFixed(1)}Q${ctrl[0].toFixed(1)} ${ctrl[1].toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
    edges.append(svg('path', { class: 'mu-carto-pencil', d }));
    const angle = Math.atan2(to.y - ctrl[1], to.x - ctrl[0]);
    edges.append(svg('path', { class: 'mu-carto-gel', d: rough.arrow(`chart/${e.id}/head`, [to.x, to.y], angle, 10) }));
    const lines = wrapText(edgeLabel(e), 26);
    const wide = Math.max(...lines.map((l) => l.length)) * 5.4 + 12;
    edges.append(svg('rect', { class: 'mu-carto-solid', x: out.x - wide / 2, y: out.y - 15, width: wide, height: lines.length * 13 + 8, rx: 3 }));
    edges.append(svg('text', { class: 'mu-carto-note', x: out.x, y: out.y - 6, 'font-size': 11.5, 'text-anchor': 'middle' }, lines.slice(0, 2).map((line, i) => svg('tspan', { x: out.x, dy: i === 0 ? 0 : 13 }, [line]))));
  }
  root.append(edges);

  const cards = svg('g', { class: 'mu-carto-cats' });
  for (const n of place.nodes) {
    const box = n.box;
    const data = byId.get(n.id);
    const g = svg('g', { class: 'mu-carto-cat', 'data-id': n.id, 'data-tone': data?.kind === 'terminal' ? 'a' : data?.kind === 'initial' ? 'e' : 'c' });
    const poly = roundRectPoly(box, 10, 3);
    const [wide, tight] = rough.wash(`chart/${n.id}/wash`, poly, { spread: 2.4, shift: 1.5 });
    g.append(svg('path', { class: 'mu-carto-wash', d: wide }));
    g.append(svg('path', { class: 'mu-carto-wash2', d: tight }));
    g.append(svg('path', { class: 'mu-carto-pencil', d: rough.polyline(`chart/${n.id}/ink`, poly, { closed: true, rough: 1, over: 1.3 })[0] }));
    if (data?.kind === 'terminal') {
      const inner = roundRectPoly({ x: box.x, y: box.y, w: box.w - 12, h: box.h - 12 }, 8, 3);
      g.append(svg('path', { class: 'mu-carto-pencil thin', d: rough.polyline(`chart/${n.id}/ink2`, inner, { closed: true, rough: 0.9, over: 1.1 })[0] }));
    }
    const lines = wrapText(data?.label ?? n.id, 24);
    g.append(svg('text', { class: 'mu-carto-gel-text', x: box.x, y: box.y - (lines.length > 1 ? 6 : -5), 'font-size': 14, 'text-anchor': 'middle' }, lines.slice(0, 3).map((line, i) => svg('tspan', { x: box.x, dy: i === 0 ? 0 : 17 }, [line]))));
    if (data?.kind === 'initial') {
      g.append(svg('path', { class: 'mu-carto-pencil', d: rough.line(`chart/${n.id}/init`, [box.x - box.w / 2 - 30, box.y], [box.x - box.w / 2 - 5, box.y], { passes: 1 })[0] + rough.arrow(`chart/${n.id}/init`, [box.x - box.w / 2 - 5, box.y], 0, 7) }));
    }
    cards.append(g);
  }
  root.append(cards);
  const fit = boundsOf(place.nodes.map((n) => n.box), 40);
  root.setAttribute('viewBox', `${fit.x - fit.w / 2} ${fit.y - fit.h / 2} ${fit.w} ${fit.h}`);
  return root;
}
