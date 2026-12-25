// Ring layout: nodes on an ellipse, in the order a walk along the edges visits them, starting at
// the top and going clockwise. For cycles (a process that returns to its start, a feedback loop).
// Deterministic; same output shape as layered().

import { BOX, pt, routeBetween, selfLoop, selfLoopReach, midpoint, indexLayoutGraph, separate } from './route.js';

const NODE_W = 150;
const NODE_H = 56;
const MARGIN = 30;

/** Visit order: follow the first unvisited successor; when stuck, take the next node in authoring order. */
function walkOrder(n, edges) {
  const out = Array.from({ length: n }, () => []);
  for (const e of edges) if (e.from !== e.to) out[e.from].push(e.to);
  const seen = new Uint8Array(n);
  const order = [];
  for (let start = 0; start < n; start += 1) {
    let v = start;
    while (v !== undefined && !seen[v]) {
      seen[v] = 1;
      order.push(v);
      v = out[v].find((w) => !seen[w]);
    }
  }
  return order;
}

/**
 * Lay out a graph on a ring.
 * @param {{ nodes: { id: string }[], edges?: { id: string, from: string, to: string }[] }} graph
 * @param {{ width?: number, height?: number }} [opts]
 * @returns {import('./layered.js').GraphLayout}
 * @throws {Error} on duplicate ids or edges that name unknown nodes
 */
export function ring(graph, opts = {}) {
  const { ids, edges } = indexLayoutGraph(graph);
  const box = { width: opts.width ?? BOX.width, height: opts.height ?? BOX.height };
  const n = ids.length;
  if (n === 0) return { width: box.width, height: box.height, dir: 'ring', nodes: {}, edges: {}, ranks: 0, crossings: 0 };
  const order = walkOrder(n, edges);
  const slot = new Array(n);
  order.forEach((v, i) => { slot[v] = i; });
  const loops = new Array(n).fill(0);
  for (const e of edges) if (e.from === e.to) loops[e.from] += 1;
  const reach = selfLoopReach(Math.max(...loops));

  // size nodes from the arc length available to each, then let separate() settle any remainder
  const scale = Math.max(0.4, Math.min(1, (Math.PI * (box.width + box.height - 4 * MARGIN) / 2 / Math.max(n, 1)) / (NODE_W + 34)));
  const w = NODE_W * scale;
  const h = NODE_H * scale;
  const cx = box.width / 2;
  const cy = box.height / 2;
  const rx = n === 1 ? 0 : box.width / 2 - MARGIN - w / 2 - reach;
  const ry = n === 1 ? 0 : box.height / 2 - MARGIN - h / 2 - reach;
  const angle = (v) => -Math.PI / 2 + (2 * Math.PI * slot[v]) / n;
  const rects = separate(ids.map((_, v) => ({ x: cx + rx * Math.cos(angle(v)), y: cy + ry * Math.sin(angle(v)), w, h })));

  const nodes = {};
  ids.forEach((id, v) => { nodes[id] = { x: pt(rects[v].x, 0)[0], y: pt(rects[v].y, 0)[0], w: pt(rects[v].w, 0)[0], h: pt(rects[v].h, 0)[0], rank: 0, order: slot[v] }; });

  const pairCount = new Map();
  const pairKey = (e) => `${Math.min(e.from, e.to)}:${Math.max(e.from, e.to)}`;
  for (const e of edges) if (e.from !== e.to) pairCount.set(pairKey(e), (pairCount.get(pairKey(e)) ?? 0) + 1);
  const pairSeen = new Map();
  const loopSeen = new Array(n).fill(0);
  const routes = {};
  for (const e of edges) {
    if (e.from === e.to) {
      const a = angle(e.from);
      const side = n === 1 ? 'top' : Math.abs(Math.cos(a)) * box.height > Math.abs(Math.sin(a)) * box.width ? (Math.cos(a) > 0 ? 'right' : 'left') : Math.sin(a) > 0 ? 'bottom' : 'top';
      const points = selfLoop(rects[e.from], side, loopSeen[e.from]);
      loopSeen[e.from] += 1;
      routes[e.id] = { points, kind: 'self', label: midpoint(points) };
      continue;
    }
    const [p, q] = [rects[e.from], rects[e.to]];
    const apart = Math.min((slot[e.to] - slot[e.from] + n) % n, (slot[e.from] - slot[e.to] + n) % n);
    const mid = [(p.x + q.x) / 2, (p.y + q.y) / 2];
    const key = pairKey(e);
    const nth = pairSeen.get(key) ?? 0;
    pairSeen.set(key, nth + 1);
    let via = [];
    if (apart > 1) {
      // a chord across the ring bends towards the centre so that it clears the nodes between
      const pull = 0.16 + 0.1 * nth;
      via = [[mid[0] + (cx - mid[0]) * pull, mid[1] + (cy - mid[1]) * pull]];
    } else if (pairCount.get(key) > 1) {
      // neighbours joined both ways: one edge bows outwards, the other inwards
      const len = Math.hypot(mid[0] - cx, mid[1] - cy) || 1;
      const bow = (nth - (pairCount.get(key) - 1) / 2) * 34;
      via = [[mid[0] + ((mid[0] - cx) / len) * bow, mid[1] + ((mid[1] - cy) / len) * bow]];
    }
    const points = routeBetween(p, q, via);
    const forward = (slot[e.to] - slot[e.from] + n) % n <= n / 2;
    routes[e.id] = { points, kind: forward ? 'forward' : 'back', label: midpoint(points) };
  }
  return { width: box.width, height: box.height, dir: 'ring', nodes, edges: routes, ranks: 1, crossings: 0 };
}
