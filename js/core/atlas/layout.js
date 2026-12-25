/**
 * The built-in layout of one group: layered left to right, loose nodes in a block below. Pure and
 * deterministic: the same group gives the same positions. `tools/atlas-layout.mjs` may use another engine
 * at authoring time; this one is always there as the fallback.
 *
 * @typedef {{ key: string, nodes: { id: string, w: number, h: number }[], edges: { from: string, to: string }[] }} Group
 */
import { GAP } from './schema.js';

const SWEEPS = 4;

/** Edges with the ones that close a cycle taken out, so every node gets a layer. */
function forwardEdges(ids, edges) {
  const out = new Map(ids.map((id) => [id, []]));
  for (const e of edges) if (out.has(e.from) && out.has(e.to) && e.from !== e.to) out.get(e.from).push(e.to);
  const state = new Map();
  const kept = [];
  const visit = (id) => {
    state.set(id, 1);
    for (const to of out.get(id)) {
      if (state.get(to) === 1) continue;
      kept.push({ from: id, to });
      if (!state.has(to)) visit(to);
    }
    state.set(id, 2);
  };
  for (const id of ids) if (!state.has(id)) visit(id);
  return kept;
}

function layersOf(ids, edges) {
  const into = new Map(ids.map((id) => [id, []]));
  for (const e of edges) into.get(e.to).push(e.from);
  const depth = new Map();
  const of = (id) => {
    if (!depth.has(id)) {
      depth.set(id, 0);
      depth.set(id, into.get(id).reduce((d, from) => Math.max(d, of(from) + 1), 0));
    }
    return depth.get(id);
  };
  const layers = [];
  for (const id of ids) (layers[of(id)] ??= []).push(id);
  return layers.map((l) => l ?? []);
}

/** Order each layer by the mean place of its neighbours in the layer before, a few times each way. */
function untangle(layers, edges) {
  const near = new Map();
  for (const e of edges) {
    (near.get(e.from) ?? near.set(e.from, []).get(e.from)).push(e.to);
    (near.get(e.to) ?? near.set(e.to, []).get(e.to)).push(e.from);
  }
  let order = layers.map((l) => [...l]);
  for (let s = 0; s < SWEEPS; s += 1) {
    const down = s % 2 === 0;
    const next = order.map((l) => [...l]);
    const walk = down ? order.map((_, i) => i).slice(1) : order.map((_, i) => i).slice(0, -1).reverse();
    for (const i of walk) {
      const fixed = next[down ? i - 1 : i + 1];
      const place = new Map(fixed.map((id, k) => [id, k]));
      const score = (id, k) => {
        const ks = (near.get(id) ?? []).filter((n) => place.has(n)).map((n) => place.get(n));
        return ks.length === 0 ? k : ks.reduce((a, b) => a + b, 0) / ks.length;
      };
      next[i] = next[i].map((id, k) => ({ id, k, s: score(id, k) })).sort((a, b) => a.s - b.s || a.k - b.k).map((x) => x.id);
    }
    order = next;
  }
  return order;
}

/**
 * @param {Group} group
 * @returns {Record<string, { x: number, y: number }>} top-left corners, from 0 0
 */
export function layered(group) {
  const size = new Map(group.nodes.map((n) => [n.id, n]));
  const ids = group.nodes.map((n) => n.id);
  const edges = forwardEdges(ids, group.edges ?? []);
  const linked = new Set(edges.flatMap((e) => [e.from, e.to]));
  const tied = ids.filter((id) => linked.has(id));
  const loose = ids.filter((id) => !linked.has(id));
  const pos = {};
  let bottom = 0;
  let x = 0;
  for (const layer of untangle(layersOf(tied, edges), edges)) {
    let y = 0;
    for (const id of layer) {
      pos[id] = { x, y };
      y += size.get(id).h + GAP.y;
    }
    bottom = Math.max(bottom, y);
    x += Math.max(0, ...layer.map((id) => size.get(id).w)) + GAP.x;
  }
  const cols = Math.max(1, Math.ceil(Math.sqrt(loose.length * 1.6)));
  const top = bottom === 0 ? 0 : bottom + GAP.y;
  let rowTop = top;
  for (let i = 0; i < loose.length; i += cols) {
    const row = loose.slice(i, i + cols);
    let cx = 0;
    for (const id of row) {
      pos[id] = { x: cx, y: rowTop };
      cx += size.get(id).w + GAP.x / 2;
    }
    rowTop += Math.max(...row.map((id) => size.get(id).h)) + GAP.y;
  }
  return pos;
}
