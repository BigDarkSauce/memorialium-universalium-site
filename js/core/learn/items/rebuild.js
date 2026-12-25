// What it asks: on an empty sheet, lay out the mechanism from a tray of parts and join them with typed
// edges. Facet: construct. A spatial item type; the "rebuild from memory" act of a session.
// spec:   { target, facet?, nodes: [id], distractors?: [id], edges: [{ from, to, relation }] }
// item:   { ..., tray: [id], key: [edge key] }
// answer: { edges: [{ from, to, relation }] }.  score: right when the set of typed, directed edges is
//         exact; otherwise precision and recall over edges, partial when their harmonic mean reaches 0.5.
// Seed:   the order of the tray.

import { ItemError, head, distinctIds, isId, rng, shuffled, result } from './_base.js';

const PARTIAL_F1 = 0.5;
const edgeKey = (e) => `${e.from}>${e.to}:${e.relation}`;

function edgesOf(list, allowed, where) {
  if (!Array.isArray(list)) throw new ItemError(`${where} must be a list of edges`);
  for (const e of list) {
    if (!e || !allowed.includes(e.from) || !allowed.includes(e.to)) throw new ItemError(`an edge joins something that is not in ${where === 'spec.edges' ? 'spec.nodes' : 'the tray'}`);
    if (!isId(e.relation)) throw new ItemError('an edge must name its relation');
  }
  return [...new Set(list.map(edgeKey))];
}

function make(spec, seed) {
  const base = head('rebuild', spec, seed, 'construct');
  const nodes = distinctIds(spec.nodes, 'spec.nodes');
  const tray = distinctIds([...nodes, ...(spec.distractors ?? [])], 'spec.nodes with spec.distractors');
  const key = edgesOf(spec.edges, nodes, 'spec.edges');
  if (key.length < 1) throw new ItemError('spec.edges must hold at least one edge');
  return { ...base, tray: shuffled(tray, rng(seed)), key };
}

function score(item, answer) {
  const given = edgesOf(answer?.edges, item.tray, 'the answer');
  const hits = given.filter((k) => item.key.includes(k)).length;
  const precision = given.length ? hits / given.length : 0;
  const recall = hits / item.key.length;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const outcome = precision === 1 && recall === 1 ? 'right' : f1 >= PARTIAL_F1 ? 'partial' : 'wrong';
  return result(item, outcome, { precision, recall });
}

export default Object.freeze({ type: 'rebuild', make, score });
