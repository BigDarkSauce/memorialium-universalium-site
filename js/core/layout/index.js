// One call that gives any graph instrument its geometry. Layout is computed once, over the whole
// instrument (the union of everything any step will reveal), and never again: nodes do not move.

import { layered } from './layered.js';
import { ring } from './ring.js';
import { BOX, pt, routeBetween, selfLoop, midpoint, indexLayoutGraph, separate } from './route.js';
import { whenOrdinal } from '../check/kinds.js';

export { layered, ring, BOX };

const NODE_W = 150;
const NODE_H = 56;
const MARGIN = 40;
/** How far past a skipped node a long edge of a row passes, and how much further per extra slot spanned. */
const ROW_CLEARANCE = 26;
const ROW_NEST = 16;

function finish(box, dir, ids, rects, edges, meta, bend) {
  const settled = separate(rects);
  const nodes = {};
  ids.forEach((id, v) => { nodes[id] = { x: pt(settled[v].x, 0)[0], y: pt(settled[v].y, 0)[0], w: pt(settled[v].w, 0)[0], h: pt(settled[v].h, 0)[0], ...meta(v) }; });
  const out = {};
  const loops = new Array(ids.length).fill(0);
  for (const e of edges) {
    if (e.from === e.to) {
      const points = selfLoop(settled[e.from], dir === 'stack' ? 'right' : 'top', loops[e.from]);
      loops[e.from] += 1;
      out[e.id] = { points, kind: 'self', label: midpoint(points) };
      continue;
    }
    const points = routeBetween(settled[e.from], settled[e.to], bend(e, settled));
    out[e.id] = { points, kind: meta(e.to).order >= meta(e.from).order ? 'forward' : 'back', label: midpoint(points) };
  }
  return { width: box.width, height: box.height, dir, nodes, edges: out, ranks: 1, crossings: 0 };
}

/**
 * A single line of nodes in the given order: top to bottom ("stack") or left to right ("row").
 * Edges between neighbours are straight; longer ones bow out to the side, further the longer.
 * @param {{ nodes: { id: string }[], edges?: object[] }} graph
 * @param {{ axis?: 'stack'|'row', order?: string[], width?: number, height?: number }} [opts]
 * @returns {import('./layered.js').GraphLayout}
 */
export function line(graph, opts = {}) {
  const { ids, at, edges } = indexLayoutGraph(graph);
  const box = { width: opts.width ?? BOX.width, height: opts.height ?? BOX.height };
  const vertical = (opts.axis ?? 'stack') === 'stack';
  const seq = (opts.order ?? ids).filter((id) => at.has(id)).map((id) => at.get(id));
  const slot = new Array(ids.length).fill(-1);
  seq.forEach((v, i) => { slot[v] = i; });
  ids.forEach((_, v) => { if (slot[v] < 0) slot[v] = seq.push(v) - 1; });
  const n = ids.length;
  const mainLen = vertical ? box.height : box.width;
  const mainNode = vertical ? NODE_H : NODE_W;
  const pitch = n <= 1 ? 0 : Math.min((mainLen - 2 * MARGIN - mainNode * 0.6) / (n - 1), mainNode + 70);
  const scale = Math.max(0.4, Math.min(1, n <= 1 ? 1 : (pitch - 14) / mainNode));
  const start = (mainLen - pitch * (n - 1)) / 2;
  const rects = ids.map((_, v) => {
    const main = start + slot[v] * pitch;
    const zig = !vertical && n > 4 ? (slot[v] % 2 === 0 ? -1 : 1) * 70 : 0; // a long row alternates above and below its axis
    return vertical ? { x: box.width / 2, y: main, w: NODE_W * 1.4 * scale, h: NODE_H * scale } : { x: main, y: box.height / 2 + zig, w: NODE_W * scale, h: NODE_H * scale };
  });
  const bend = (e, r) => {
    const span = Math.abs(slot[e.to] - slot[e.from]);
    if (span <= 1) return [];
    const off = Math.min(60 + span * 34, (vertical ? box.width : box.height) / 2 - MARGIN) * (slot[e.to] > slot[e.from] ? 1 : -1);
    const [p, q] = [r[e.from], r[e.to]];
    if (vertical) return [[p.x + p.w / 2 * Math.sign(off) + off, (p.y + q.y) / 2]];
    // in a row the edge passes just outside the nodes it skips, on its own side of the axis
    // (forward below, back above); each extra slot spanned nests it a little further out
    const side = Math.sign(off);
    const lo = Math.min(slot[e.from], slot[e.to]);
    const hi = Math.max(slot[e.from], slot[e.to]);
    const between = r.filter((_, v) => slot[v] > lo && slot[v] < hi).sort((a, b) => (a.x - b.x) * Math.sign(q.x - p.x || 1)); // in the edge's own direction
    const reach = Math.max(...between.map((b) => side * (b.y - box.height / 2) + b.h / 2));
    const y = box.height / 2 + side * Math.min(reach + ROW_CLEARANCE + (span - 2) * ROW_NEST, box.height / 2 - MARGIN / 2);
    // one point under a single skipped node; under several, one at each end so the curve stays flat beneath them
    return between.length === 1 ? [[between[0].x, y]] : [[between[0].x, y], [between[between.length - 1].x, y]];
  };
  return finish(box, vertical ? 'stack' : 'row', ids, rects, edges, (v) => ({ rank: 0, order: slot[v] }), bend);
}

/**
 * Two facing columns for an analogy: side A on the left, side B on the right, mapped pairs on the
 * same row so that the correspondence reads straight across.
 * @param {object} inst an analogy instrument
 * @returns {import('./layered.js').GraphLayout}
 */
export function columns(inst, opts = {}) {
  const { ids, at, edges } = indexLayoutGraph(inst);
  const box = { width: opts.width ?? BOX.width, height: opts.height ?? BOX.height };
  const side = ids.map((_, v) => (inst.nodes[v].side === 'B' ? 1 : 0));
  const row = new Array(ids.length).fill(-1);
  let next = 0;
  const pairs = (Array.isArray(inst.map) ? inst.map : []).filter((p) => Array.isArray(p) && at.has(p[0]) && at.has(p[1]));
  for (const [a, b] of pairs) { if (row[at.get(a)] < 0 && row[at.get(b)] < 0) { row[at.get(a)] = next; row[at.get(b)] = next; next += 1; } }
  const used = [new Set(), new Set()];
  ids.forEach((_, v) => { if (row[v] >= 0) used[side[v]].add(row[v]); });
  ids.forEach((_, v) => {
    if (row[v] >= 0) return;
    let r = next;
    while (used[side[v]].has(r)) r += 1;
    row[v] = r;
    used[side[v]].add(r);
  });
  const rows = Math.max(...row) + 1;
  const pitch = rows <= 1 ? 0 : Math.min((box.height - 2 * MARGIN - NODE_H) / (rows - 1), NODE_H + 60);
  const scale = Math.max(0.4, Math.min(1, rows <= 1 ? 1 : (pitch - 12) / NODE_H));
  const top = (box.height - pitch * (rows - 1)) / 2;
  const rects = ids.map((_, v) => ({ x: box.width * (side[v] === 0 ? 0.27 : 0.73), y: top + row[v] * pitch, w: NODE_W * 1.2 * scale, h: NODE_H * scale }));
  const bend = (e, r) => {
    // relations run within a column: bow outwards, away from the gutter where the mapping is drawn
    const span = Math.abs(row[e.to] - row[e.from]);
    // an upward relation swings a little wider than a downward one, so a two-way pair stays apart
    const out = (side[e.from] === 0 ? -1 : 1) * (r[e.from].w / 2 + 26 + span * 22 + (row[e.to] > row[e.from] ? 0 : 18));
    return [[r[e.from].x + out, (r[e.from].y + r[e.to].y) / 2]];
  };
  return finish(box, 'columns', ids, rects, edges, (v) => ({ rank: side[v], order: row[v] }), bend);
}

/**
 * Geometry for an instrument, chosen by its kind and its `layout` field.
 *   process: its `layout` (ring | layered | stack; default layered)   timeline: a row in time order
 *   analogy: two columns   statechart, causal, argument, proof: layered
 *   plot and bench have their own geometry and return null.
 * @param {object} instrument
 * @param {{ width?: number, height?: number, dir?: 'LR'|'TB' }} [opts]
 * @returns {import('./layered.js').GraphLayout | null}
 * @throws {Error} when the graph has duplicate ids or dangling edges (validate first)
 */
export function layout(instrument, opts = {}) {
  const graph = { nodes: instrument?.nodes ?? [], edges: instrument?.edges ?? [] };
  switch (instrument?.kind) {
    case 'plot': case 'bench': return null;
    case 'process':
      if (instrument.layout === 'ring') return ring(graph, opts);
      if (instrument.layout === 'stack') return line(graph, { ...opts, axis: 'stack' });
      return layered(graph, opts);
    case 'timeline': {
      const order = graph.nodes.map((n, i) => ({ id: n.id, t: whenOrdinal(n.when) ?? Infinity, i })).sort((a, b) => a.t - b.t || a.i - b.i).map((x) => x.id);
      return line(graph, { ...opts, axis: 'row', order });
    }
    case 'analogy': return columns(instrument, opts);
    case 'proof': {
      // a "uses" edge points at what a line relies on; read top to bottom, givens come first, so the
      // graph is ranked against its arrows and each route is then turned back to its own direction
      const flipped = layered({ nodes: graph.nodes, edges: graph.edges.map((e) => ({ id: e.id, from: e.to, to: e.from })) }, { dir: 'TB', ...opts });
      const edges = Object.fromEntries(Object.entries(flipped.edges).map(([id, r]) => [id, r.kind === 'self' ? r : { ...r, points: r.points.slice().reverse() }]));
      return { ...flipped, edges };
    }
    default: return layered(graph, opts);
  }
}
