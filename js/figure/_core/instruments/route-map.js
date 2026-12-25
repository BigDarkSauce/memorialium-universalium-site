/**
 * The run map in the grammar (docs/research/43, R4b): pure shapes for js/app/run/map-view.js, which draws them.
 *
 *   KIND_FAMILY                 an encounter's approach -> the node family whose outline it takes
 *   nodeShape(kind, R)          -> { family, outline: d, trims: [{ part, d }] }   in a box from -R to R
 *   routeEdge(e, R)             -> { body: d, head: d }   an Order relation ("comes before") between two rows
 *   reachOf(m)                  -> { nodes: Set, edges: Set }   what can be entered now, and the routes to it
 *   itemPips(n, { done })       -> a picture: one pip per item the encounter asks (a count from the run's model)
 *
 * The highlighted set is "reachable now", never "the right way": every next node is lit alike.
 */
import { node } from '../node.js';
import { connector } from '../connect.js';

const r2 = (v) => Math.round(v * 100) / 100 + 0;
const P = (en, ru) => Object.freeze({ en, ru });

// What the approach asks of the learner decides the outline: looking is evidence, guessing ahead a decision,
// following a chain a process, making a design, carrying over an inference, mending a derivation step, resting a
// state, the last trial a claim to be held, the first look a definition.
export const KIND_FAMILY = Object.freeze({
  orient: 'concept', inspect: 'evidence', predict: 'decision', trace: 'process', build: 'design',
  transfer: 'inference', repair: 'derivation', camp: 'state', boss: 'claim',
});

export function nodeShape(kind, R) {
  const family = KIND_FAMILY[kind] ?? 'entity';
  const objs = node({ id: 'n', family, box: { x: -R, y: -R, w: 2 * R, h: 2 * R }, label: '' }).filter((o) => o.kind === 'path');
  const outline = objs.find((o) => o.id === 'n.outline').d;
  const trims = objs.filter((o) => o.id !== 'n.outline').map((o) => ({ part: o.id.slice(2), d: o.d }));
  return { family, outline, trims };
}

export function routeEdge(e, R) {
  const parts = connector({ id: 'e', type: 'before', points: [[e.x1, e.y1 + R + 2], [e.x2, e.y2 - R - 3]], size: e.reach || e.taken ? 13 : 11, quietMid: true });
  return { body: parts.find((o) => o.id === 'e.body').d, head: parts.find((o) => o.id === 'e.head').d };
}

/** Reachable now: the open node and the next ones; lit routes are those that lead into a next node from where you are. */
export function reachOf(m) {
  const nodes = new Set(m.nodes.filter((n) => n.status === 'next' || n.status === 'open').map((n) => n.id));
  const from = new Set(m.nodes.filter((n) => n.status === 'open' || n.status === 'done').map((n) => n.id));
  const status = new Map(m.nodes.map((n) => [n.id, n.status]));
  const edges = new Set(m.edges.filter((e) => from.has(e.from) && status.get(e.to) === 'next').map((e) => `${e.from}>${e.to}`));
  return { nodes, edges };
}

export function itemPips(n, { done = false } = {}) {
  if (!Number.isInteger(n) || n < 1) return null;
  const per = Math.min(n, 5); const rows = Math.ceil(n / per);
  const objects = [];
  for (let i = 0; i < n; i += 1) objects.push({ id: `p${i}`, kind: 'dot', x: r2(4 + (i % per) * 8), y: r2(4 + Math.floor(i / per) * 8), r: 2.6, ink: done ? 'ink' : 'ink-3' });
  return { source: 'model', instrument: 'itemPips', w: 8 * per, h: 8 * rows, objects, provenance: 'the number of items the encounter asks', says: P(`${n} item${n === 1 ? '' : 's'}`, `заданий: ${n}`), binds: [{ name: 'items', from: 'model' }] };
}
