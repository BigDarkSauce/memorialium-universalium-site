// Layered layout for directed graphs of up to about 40 nodes (statecharts, causal graphs, proofs).
// The classic pipeline, deterministic in authoring order:
//   1 break cycles (depth-first; an edge back to a node on the stack is reversed for layout)
//   2 rank by longest path, then pull each node down to just above its nearest successor
//   3 put a dummy on every rank a long edge crosses
//   4 order each rank by barycentre sweeps, keeping the ordering with the fewest crossings
//   5 coordinates: ranks evenly along the main axis; within a rank, nodes relax towards their
//     neighbours under a minimum separation, so nothing overlaps
//   6 routes: polylines through the dummies, clipped at node borders; back-edges are returned in
//     their true direction; twin edges bow apart; self-loops sit outside the node
// Layout runs once per instrument. Views reveal subsets of it; nodes never move between steps.

import { BOX, pt, routeBetween, selfLoop, selfLoopReach, midpoint, indexLayoutGraph, separate } from './route.js';

const NODE_W = 150;
const NODE_H = 56;
const MARGIN = 36;
const GAP = 26;
const SWEEPS = 8;
const RELAX = 12;
const MIN_SCALE = 0.45;

/** Edges that close a cycle, found depth-first in authoring order. @returns {Set<number>} */
function backEdges(n, edges) {
  const out = Array.from({ length: n }, () => []);
  edges.forEach((e, k) => { if (e.from !== e.to) out[e.from].push(k); });
  const state = new Uint8Array(n); // 0 new, 1 on the stack, 2 finished
  const reversed = new Set();
  for (let root = 0; root < n; root += 1) {
    if (state[root] !== 0) continue;
    const stack = [[root, 0]];
    state[root] = 1;
    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      if (top[1] >= out[top[0]].length) { state[top[0]] = 2; stack.pop(); continue; }
      const k = out[top[0]][top[1]];
      top[1] += 1;
      const w = edges[k].to;
      if (state[w] === 1) reversed.add(k);
      else if (state[w] === 0) { state[w] = 1; stack.push([w, 0]); }
    }
  }
  return reversed;
}

/** Longest-path ranks, then tightening. `arcs` must be acyclic. @returns {number[]} */
function assignRanks(n, arcs) {
  const out = Array.from({ length: n }, () => []);
  const indeg = new Array(n).fill(0);
  for (const a of arcs) { out[a.from].push(a.to); indeg[a.to] += 1; }
  const order = [];
  const ready = [];
  for (let i = 0; i < n; i += 1) if (indeg[i] === 0) ready.push(i);
  for (let q = 0; q < ready.length; q += 1) {
    const v = ready[q];
    order.push(v);
    for (const w of out[v]) { indeg[w] -= 1; if (indeg[w] === 0) ready.push(w); }
  }
  const rank = new Array(n).fill(0);
  for (const v of order) for (const w of out[v]) if (rank[w] < rank[v] + 1) rank[w] = rank[v] + 1;
  for (let i = order.length - 1; i >= 0; i -= 1) {
    const v = order[i];
    if (out[v].length > 0) rank[v] = Math.min(...out[v].map((w) => rank[w])) - 1;
  }
  return rank;
}

/** Split long arcs with dummies. Elements 0..n-1 are nodes; later indices are dummies. */
function buildLayers(n, arcs, rank) {
  const layerOf = rank.slice();
  const segs = [];
  const chains = arcs.map((a) => {
    const chain = [];
    let prev = a.from;
    for (let r = rank[a.from] + 1; r < rank[a.to]; r += 1) {
      const d = layerOf.length;
      layerOf.push(r);
      chain.push(d);
      segs.push([prev, d]);
      prev = d;
    }
    segs.push([prev, a.to]);
    return chain;
  });
  const count = layerOf.length;
  const up = Array.from({ length: count }, () => []);
  const down = Array.from({ length: count }, () => []);
  for (const [a, b] of segs) { down[a].push(b); up[b].push(a); }
  const layers = Array.from({ length: Math.max(...layerOf) + 1 }, () => []);
  const seen = new Uint8Array(count);
  const visit = (root) => {
    const stack = [root];
    while (stack.length > 0) {
      const v = stack.pop();
      if (seen[v]) continue;
      seen[v] = 1;
      layers[layerOf[v]].push(v);
      for (let i = down[v].length - 1; i >= 0; i -= 1) if (!seen[down[v][i]]) stack.push(down[v][i]);
    }
  };
  for (let v = 0; v < count; v += 1) if (up[v].length === 0) visit(v);
  for (let v = 0; v < count; v += 1) visit(v);
  return { layers, layerOf, segs, chains, up, down, count };
}

function countCrossings(layers, pos, down) {
  let total = 0;
  for (const layer of layers) {
    const ends = [];
    for (const v of layer) for (const w of down[v]) ends.push([pos[v], pos[w]]);
    for (let i = 0; i < ends.length; i += 1) {
      for (let j = i + 1; j < ends.length; j += 1) {
        if ((ends[i][0] - ends[j][0]) * (ends[i][1] - ends[j][1]) < 0) total += 1;
      }
    }
  }
  return total;
}

/** Barycentre sweeps; returns the best ordering seen. */
function orderLayers(g) {
  let layers = g.layers.map((l) => l.slice());
  const pos = new Array(g.count).fill(0);
  const index = () => layers.forEach((l) => l.forEach((v, i) => { pos[v] = i; }));
  index();
  let best = { layers: layers.map((l) => l.slice()), crossings: countCrossings(layers, pos, g.down) };
  for (let sweep = 0; sweep < SWEEPS && best.crossings > 0; sweep += 1) {
    const downward = sweep % 2 === 0;
    const nbrs = downward ? g.up : g.down;
    for (let k = 1; k < layers.length; k += 1) {
      const r = downward ? k : layers.length - 1 - k;
      const key = new Map(layers[r].map((v) => [v, nbrs[v].length === 0 ? pos[v] : nbrs[v].reduce((s, w) => s + pos[w], 0) / nbrs[v].length]));
      layers[r] = layers[r].slice().sort((a, b) => key.get(a) - key.get(b) || pos[a] - pos[b]);
      layers[r].forEach((v, i) => { pos[v] = i; });
    }
    const crossings = countCrossings(layers, pos, g.down);
    if (crossings < best.crossings) best = { layers: layers.map((l) => l.slice()), crossings };
  }
  layers = best.layers;
  return { layers, crossings: best.crossings };
}

/** Choose the direction and node scale that need the least shrinking. */
function frame(opts, ranks, widest, box) {
  const fit = (mainLen, crossLen, mainSize, crossSize) => Math.min(1, (mainLen - 2 * MARGIN) / (ranks * (mainSize + 60)), (crossLen - 2 * MARGIN) / (widest * (crossSize + GAP)));
  const lr = fit(box.width, box.height, NODE_W, NODE_H);
  const tb = fit(box.height, box.width, NODE_H, NODE_W);
  const dir = opts.dir === 'LR' || opts.dir === 'TB' ? opts.dir : lr >= tb ? 'LR' : 'TB';
  return { dir, scale: Math.max(MIN_SCALE, dir === 'LR' ? lr : tb) };
}

/** Relax cross-axis positions towards neighbours while keeping order and separation. */
function crossCoordinates(g, layers, before, after) {
  const cross = new Array(g.count).fill(0);
  const sep = (a, b) => after[a] + before[b] + (a >= g.real && b >= g.real ? GAP * 0.6 : GAP);
  const place = (layer, want) => {
    const f = want.slice();
    for (let i = 1; i < layer.length; i += 1) f[i] = Math.max(want[i], f[i - 1] + sep(layer[i - 1], layer[i]));
    const b = want.slice();
    for (let i = layer.length - 2; i >= 0; i -= 1) b[i] = Math.min(want[i], b[i + 1] - sep(layer[i], layer[i + 1]));
    layer.forEach((v, i) => { cross[v] = (f[i] + b[i]) / 2; });
  };
  for (const layer of layers) place(layer, layer.map(() => 0));
  const mean = (list) => list.reduce((s, w) => s + cross[w], 0) / list.length;
  for (let iter = 0; iter < RELAX; iter += 1) {
    const downward = iter % 2 === 0;
    const both = iter >= RELAX - 4;
    for (let k = 0; k < layers.length; k += 1) {
      const layer = layers[downward ? k : layers.length - 1 - k];
      place(layer, layer.map((v) => {
        const first = downward ? g.up[v] : g.down[v];
        const second = downward ? g.down[v] : g.up[v];
        const nbrs = both ? [...first, ...second] : first.length > 0 ? first : second;
        return nbrs.length === 0 ? cross[v] : mean(nbrs);
      }));
    }
  }
  return cross;
}

/** Fit cross positions into the box: compress (shrinking nodes) or spread a little, then centre. */
function fitCross(g, cross, before, after, crossLen) {
  let lo = Infinity;
  let hi = -Infinity;
  for (let v = 0; v < g.count; v += 1) { lo = Math.min(lo, cross[v] - before[v]); hi = Math.max(hi, cross[v] + after[v]); }
  const extent = hi - lo;
  const avail = crossLen - 2 * MARGIN;
  const k = extent <= 0 ? 1 : extent > avail ? avail / extent : Math.min(avail / extent, 1.5);
  const shrink = k < 1 ? k : 1;
  const start = (crossLen - extent * k) / 2;
  return { at: cross.map((c) => start + (c - lo) * k), shrink };
}

/**
 * @typedef {object} GraphLayout
 * @property {number} width
 * @property {number} height
 * @property {'LR'|'TB'|'ring'|'stack'} dir
 * @property {Record<string, { x: number, y: number, w: number, h: number, rank: number, order: number }>} nodes centre and size
 * @property {Record<string, { points: [number, number][], kind: 'forward'|'back'|'self', label: [number, number] }>} edges
 *   `points` run from the edge's own source to its own target
 * @property {number} ranks
 * @property {number} crossings crossings between adjacent ranks in the chosen ordering
 */

/**
 * Lay out a directed graph in layers.
 * @param {{ nodes: { id: string }[], edges?: { id: string, from: string, to: string }[] }} graph
 * @param {{ dir?: 'LR'|'TB'|'auto', width?: number, height?: number }} [opts]
 * @returns {GraphLayout}
 * @throws {Error} on duplicate ids or edges that name unknown nodes
 */
export function layered(graph, opts = {}) {
  const { ids, edges } = indexLayoutGraph(graph);
  const box = { width: opts.width ?? BOX.width, height: opts.height ?? BOX.height };
  const n = ids.length;
  if (n === 0) return { width: box.width, height: box.height, dir: 'LR', nodes: {}, edges: {}, ranks: 0, crossings: 0 };
  const reversed = backEdges(n, edges);
  const proper = edges.map((e, k) => ({ k, e })).filter(({ e }) => e.from !== e.to);
  const arcs = proper.map(({ k, e }) => (reversed.has(k) ? { from: e.to, to: e.from, k } : { from: e.from, to: e.to, k }));
  const rank = assignRanks(n, arcs);
  const g = { ...buildLayers(n, arcs, rank), real: n };
  const { layers, crossings } = orderLayers(g);
  const loops = new Array(n).fill(0);
  for (const e of edges) if (e.from === e.to) loops[e.from] += 1;

  const widest = Math.max(...layers.map((l) => l.filter((v) => v < n).length + l.filter((v) => v >= n).length * 0.3));
  const { dir, scale } = frame(opts, layers.length, widest, box);
  const lr = dir === 'LR';
  const mainLen = lr ? box.width : box.height;
  const crossLen = lr ? box.height : box.width;
  const mainSize = Math.min((lr ? NODE_W : NODE_H) * scale, ((mainLen - 2 * MARGIN) / layers.length) * 0.62);
  const crossSize = (lr ? NODE_H : NODE_W) * scale;
  const before = Array.from({ length: g.count }, (_, v) => (v < n ? crossSize / 2 + selfLoopReach(loops[v]) : 0));
  const after = Array.from({ length: g.count }, (_, v) => (v < n ? crossSize / 2 : 0));
  const fitted = fitCross(g, crossCoordinates(g, layers, before, after), before, after, crossLen);

  const gapMain = layers.length === 1 ? 0 : Math.min((mainLen - 2 * MARGIN - mainSize) / (layers.length - 1), mainSize + 150);
  const mainStart = (mainLen - gapMain * (layers.length - 1)) / 2;
  const xy = (v) => (lr ? [mainStart + g.layerOf[v] * gapMain, fitted.at[v]] : [fitted.at[v], mainStart + g.layerOf[v] * gapMain]);
  const size = lr ? [mainSize, crossSize * fitted.shrink] : [crossSize * fitted.shrink, mainSize];
  const rects = separate(ids.map((_, v) => ({ x: xy(v)[0], y: xy(v)[1], w: size[0], h: size[1] })));

  const nodes = {};
  const orderOf = new Map(layers.flatMap((l) => l.filter((v) => v < n).map((v, i) => [v, i])));
  ids.forEach((id, v) => { nodes[id] = { x: pt(rects[v].x, 0)[0], y: pt(rects[v].y, 0)[0], w: pt(rects[v].w, 0)[0], h: pt(rects[v].h, 0)[0], rank: rank[v], order: orderOf.get(v) }; });
  return { width: box.width, height: box.height, dir, nodes, edges: routeEdges({ ids, edges, arcs, g, reversed, rects, xy, lr }), ranks: layers.length, crossings };
}

function routeEdges({ ids, edges, arcs, g, reversed, rects, xy, lr }) {
  const out = {};
  const twins = new Map();
  arcs.forEach((a, i) => {
    if (g.chains[i].length > 0) return;
    const key = `${Math.min(a.from, a.to)}:${Math.max(a.from, a.to)}`;
    if (!twins.has(key)) twins.set(key, []);
    twins.get(key).push(a.k);
  });
  const arcOf = new Map(arcs.map((a, i) => [a.k, i]));
  const loopCount = new Array(ids.length).fill(0);
  edges.forEach((e, k) => {
    if (e.from === e.to) {
      const points = selfLoop(rects[e.from], lr ? 'top' : 'left', loopCount[e.from]);
      loopCount[e.from] += 1;
      out[e.id] = { points, kind: 'self', label: midpoint(points) };
      return;
    }
    const i = arcOf.get(k);
    const a = arcs[i];
    let via = g.chains[i].map((d) => xy(d));
    const group = twins.get(`${Math.min(a.from, a.to)}:${Math.max(a.from, a.to)}`);
    if (via.length === 0 && group && group.length > 1) {
      const [p, q] = [rects[Math.min(a.from, a.to)], rects[Math.max(a.from, a.to)]];
      const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const bow = (group.indexOf(k) - (group.length - 1) / 2) * 30;
      via = [[(p.x + q.x) / 2 - ((q.y - p.y) / len) * bow, (p.y + q.y) / 2 + ((q.x - p.x) / len) * bow]];
    }
    const points = routeBetween(rects[a.from], rects[a.to], via);
    if (reversed.has(k)) points.reverse();
    out[e.id] = { points, kind: reversed.has(k) ? 'back' : 'forward', label: midpoint(points) };
  });
  return out;
}
