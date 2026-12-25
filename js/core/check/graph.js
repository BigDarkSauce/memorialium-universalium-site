// Shared graph plumbing for the instrument checkers: indexing with faults, topological order,
// one cycle as a witness, an enumeration of simple cycles, reachability. All deterministic:
// results depend only on authoring order.

import { fault } from './chart-model.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Assemble a report in the SPEC section 7 shape. */
export const report = (facts, stats, faults) => ({ ok: faults.length === 0, facts, stats, faults });

/**
 * @typedef {object} Indexed
 * @property {object[]} nodes authored nodes that have a usable id
 * @property {Map<string, number>} at node id -> index in `nodes`
 * @property {{ id: string, i: number, from: number, to: number, kind: string, raw: object }[]} edges resolved edges
 * @property {number[][]} out per node: indices into `edges`
 * @property {number[][]} inn per node: indices into `edges`
 * @property {(i: number) => string} name reader label of node i
 */

/**
 * Index nodes and edges; report missing or duplicate ids, unknown kinds and dangling references.
 * @param {object} inst
 * @param {import('./chart-model.js').Fault[]} faults
 * @param {{ nodeKinds?: readonly string[], edgeKinds?: readonly string[], what?: string }} [rules]
 * @returns {Indexed}
 */
export function indexGraph(inst, faults, rules = {}) {
  const nodes = [];
  const at = new Map();
  const paths = [];
  (Array.isArray(inst.nodes) ? inst.nodes : []).forEach((n, i) => {
    const path = `nodes[${i}]`;
    if (!isObj(n) || typeof n.id !== 'string' || n.id === '') { faults.push(fault(path, 'id-missing', 'A node needs a string id')); return; }
    if (at.has(n.id)) { faults.push(fault(`${path}.id`, 'id-duplicate', `Node id "${n.id}" is used twice`)); return; }
    if (rules.nodeKinds && !rules.nodeKinds.includes(n.kind)) faults.push(fault(`${path}.kind`, 'node-kind', `Node "${n.id}" has kind ${JSON.stringify(n.kind)}; expected one of ${rules.nodeKinds.join(', ')}`));
    at.set(n.id, nodes.length);
    nodes.push(n);
    paths.push(path);
  });
  if (nodes.length === 0) faults.push(fault('nodes', 'graph-empty', `${rules.what ?? 'This instrument'} needs at least one node`));
  const edges = [];
  const out = nodes.map(() => []);
  const inn = nodes.map(() => []);
  const seen = new Set();
  (Array.isArray(inst.edges) ? inst.edges : []).forEach((e, i) => {
    const path = `edges[${i}]`;
    if (!isObj(e) || typeof e.id !== 'string' || e.id === '') { faults.push(fault(path, 'id-missing', 'An edge needs a string id')); return; }
    if (seen.has(e.id) || at.has(e.id)) { faults.push(fault(`${path}.id`, 'id-duplicate', `Edge id "${e.id}" is already used`)); return; }
    seen.add(e.id);
    let ok = true;
    for (const end of ['from', 'to']) {
      if (!at.has(e[end])) { faults.push(fault(`${path}.${end}`, 'ref-missing', `Edge "${e.id}" ${end === 'from' ? 'starts at' : 'ends at'} ${JSON.stringify(e[end])}, which is not a node`)); ok = false; }
    }
    if (rules.edgeKinds && !rules.edgeKinds.includes(e.kind)) { faults.push(fault(`${path}.kind`, 'edge-kind', `Edge "${e.id}" has kind ${JSON.stringify(e.kind)}; expected one of ${rules.edgeKinds.join(', ')}`)); ok = false; }
    if (!ok) return;
    const k = edges.length;
    edges.push({ id: e.id, i, from: at.get(e.from), to: at.get(e.to), kind: e.kind, raw: e });
    out[at.get(e.from)].push(k);
    inn[at.get(e.to)].push(k);
  });
  const name = (i) => (typeof nodes[i].label === 'string' && nodes[i].label ? nodes[i].label : nodes[i].id);
  return { nodes, at, edges, out, inn, name, paths };
}

/**
 * Kahn's algorithm, stable in authoring order.
 * @param {number} n node count
 * @param {{ from: number, to: number }[]} edges
 * @returns {{ order: number[], cyclic: boolean }} `order` holds every node that is not on or behind a cycle
 */
export function topoOrder(n, edges) {
  const indeg = new Array(n).fill(0);
  const out = Array.from({ length: n }, () => []);
  for (const e of edges) { indeg[e.to] += 1; out[e.from].push(e.to); }
  const ready = [];
  for (let i = 0; i < n; i += 1) if (indeg[i] === 0) ready.push(i);
  const order = [];
  while (ready.length > 0) {
    const v = ready.shift();
    order.push(v);
    for (const w of out[v]) { indeg[w] -= 1; if (indeg[w] === 0) { ready.push(w); ready.sort((a, b) => a - b); } }
  }
  return { order, cyclic: order.length < n };
}

/**
 * Every simple cycle, each reported once starting from its lowest-numbered node, as a list of
 * edge indices. Stops after `limit` cycles.
 * @param {number} n
 * @param {{ from: number, to: number }[]} edges
 * @param {number} [limit]
 * @returns {{ cycles: number[][], truncated: boolean }}
 */
export function simpleCycles(n, edges, limit = 24) {
  const out = Array.from({ length: n }, () => []);
  edges.forEach((e, k) => out[e.from].push(k));
  const cycles = [];
  let truncated = false;
  let budget = 200000; // edge visits; a guard against path explosion in dense graphs
  const onPath = new Uint8Array(n);
  const path = [];
  let returns = new Uint8Array(n);
  const walk = (start, v) => {
    for (const k of out[v]) {
      budget -= 1;
      if (cycles.length >= limit || budget < 0) { truncated = true; return; }
      const w = edges[k].to;
      if (w === start) { cycles.push([...path, k]); continue; }
      if (w < start || onPath[w] || !returns[w]) continue;
      onPath[w] = 1; path.push(k);
      walk(start, w);
      path.pop(); onPath[w] = 0;
    }
  };
  for (let s = 0; s < n && !truncated; s += 1) {
    // only walk into nodes that can get back to s without leaving the nodes numbered >= s
    const back = edges.filter((e) => e.from >= s && e.to >= s).map((e) => ({ from: e.to, to: e.from }));
    returns = reachable(n, back, [s]);
    onPath[s] = 1; walk(s, s); onPath[s] = 0;
  }
  return { cycles, truncated };
}

/**
 * Nodes reachable from the given starts along edges.
 * @returns {Uint8Array} 1 where reachable
 */
export function reachable(n, edges, starts) {
  const out = Array.from({ length: n }, () => []);
  for (const e of edges) out[e.from].push(e.to);
  const seen = new Uint8Array(n);
  const queue = [];
  for (const s of starts) if (!seen[s]) { seen[s] = 1; queue.push(s); }
  for (let q = 0; q < queue.length; q += 1) for (const w of out[queue[q]]) if (!seen[w]) { seen[w] = 1; queue.push(w); }
  return seen;
}

/** `A → B → A` for a cycle given as edge indices. */
export function cycleText(g, cycle, edges = g.edges) {
  const first = edges[cycle[0]].from;
  return [first, ...cycle.map((k) => edges[k].to)].map((i) => g.name(i)).join(' → ');
}
