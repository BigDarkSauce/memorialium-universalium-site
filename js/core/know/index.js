/**
 * mu-know/1: the typed knowledge graph (plan 3.1, MASTER_PROMPT 3.2 and 5.3). Pure.
 *
 * Nodes are what is known; relations say how they depend. Every statement carries where it comes from.
 * A SOURCE statement has a verbatim quote and an anchor; an INFERENCE names its premises; an EXTERNAL one
 * names the fetched record. A cause is never bare: it points at the mechanism or the evidence behind it.
 */

export const FORMAT = 'mu-know/1';

export const NODE_TYPES = Object.freeze([
  'entity', 'quantity', 'claim', 'mechanism', 'evidence', 'model', 'condition', 'misconception', 'question',
]);

export const RELATION_TYPES = Object.freeze([
  'prerequisite', 'causes', 'mechanism-step', 'implies', 'math-depends', 'supports', 'analogy', 'contrast',
  'contradicts', 'before', 'located-in', 'part-of', 'applies-to', 'counterfactual', 'generalises', 'regulates',
  'functions-as',
]);

/** Relations that assert one thing brings about another. */
export const CAUSAL_RELATIONS = Object.freeze(['causes', 'regulates']);

export const PROVENANCE = Object.freeze([
  'SOURCE', 'EXTERNAL', 'INFERENCE', 'ASSUMPTION', 'ILLUSTRATION', 'HYPOTHETICAL', 'SIMPLIFICATION', 'UNCERTAIN',
]);

/** The label to show for a statement: its provenance, plus DISPUTED when it carries rival figures. */
export const labelOf = (item) => (item?.disputed !== undefined ? `${item.provenance}+DISPUTED` : String(item?.provenance));

export const ID_PATTERN = /^[A-Za-z0-9_.-]+$/;
const FORBIDDEN_IDS = new Set(['__proto__', 'constructor', 'prototype']);

const DEFAULT_PHRASE = Object.freeze({
  prerequisite: 'comes before', causes: 'causes', 'mechanism-step': 'leads to', implies: 'implies',
  'math-depends': 'depends on', supports: 'supports', analogy: 'is like', contrast: 'differs from',
  contradicts: 'contradicts', before: 'happens before', 'located-in': 'is in', 'part-of': 'is part of',
  'applies-to': 'applies to', counterfactual: 'would change', generalises: 'generalises', regulates: 'regulates',
  'functions-as': 'works as',
});

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });

export const isId = (id) => typeof id === 'string' && ID_PATTERN.test(id) && !FORBIDDEN_IDS.has(id);

const squash = (text) => String(text ?? '').replace(/\s+/gu, ' ').trim();

function anchorFaults(item) {
  const a = item.anchor;
  if (!isObj(a)) return [fault('know-anchor-missing', item.id, `"${item.id}" quotes the source but gives no page, slide or figure`)];
  const whole = (n) => Number.isInteger(n) && n >= 1;
  const ok = whole(a.page) || whole(a.slide) || (typeof a.figure === 'string' && a.figure.trim() !== '') || whole(a.figure);
  return ok ? [] : [fault('know-anchor-bad', item.id, `"${item.id}" has an anchor without a page, slide or figure from 1 up`)];
}

/** Where a statement comes from, checked the same way for a node and for a relation. */
function provenanceFaults(item, known) {
  const out = [];
  if (!PROVENANCE.includes(item.provenance)) {
    return [fault('know-provenance', item.id, `"${item.id}" has no provenance label from the closed list`)];
  }
  if (item.provenance === 'SOURCE') {
    if (squash(item.quote) === '') out.push(fault('know-unquoted', item.id, `"${item.id}" is labelled SOURCE and has no quote`));
    else out.push(...anchorFaults(item));
  }
  // A statement of any provenance may also be DISPUTED: it then carries at least two figures, each with its basis.
  if (item.disputed !== undefined) {
    const figures = isObj(item.disputed) ? list(item.disputed.figures) : [];
    const sound = figures.length >= 2 && figures.every((f) => isObj(f) && typeof f.value === 'number' && Number.isFinite(f.value) && squash(f.basis) !== '' && (squash(f.record) !== '' || f.fetched === false));
    if (!sound) out.push(fault('know-disputed', item.id, `"${item.id}" is marked disputed and does not give two figures, each with a basis and a record or "fetched": false`));
  }
  if (item.provenance === 'EXTERNAL' && !(isObj(item.record) && squash(item.record.source) !== '' && squash(item.record.id) !== '')) {
    out.push(fault('know-external-unrecorded', item.id, `"${item.id}" is labelled EXTERNAL and names no fetched record`));
  }
  if (item.provenance === 'INFERENCE') {
    const premises = list(item.premises);
    if (premises.length === 0) out.push(fault('know-inference-unpremised', item.id, `"${item.id}" is an inference with no premises`));
    for (const p of premises) if (!known.has(p)) out.push(fault('know-dangling', item.id, `"${item.id}" rests on "${p}", which is not in the graph`));
  }
  return out;
}

function idFaults(items) {
  const out = [];
  const seen = new Set();
  for (const item of items) {
    if (!isObj(item) || !isId(item.id)) { out.push(fault('know-id-bad', String(item?.id), `id "${String(item?.id)}" is not a plain id`)); continue; }
    if (seen.has(item.id)) out.push(fault('know-id-duplicate', item.id, `id "${item.id}" is used twice`));
    seen.add(item.id);
  }
  return out;
}

function relationFaults(rel, nodes) {
  const out = [];
  if (!RELATION_TYPES.includes(rel.type)) out.push(fault('know-relation-type', rel.id, `relation "${rel.id}" has unknown type "${rel.type}"`));
  for (const end of [rel.from, rel.to]) {
    if (!nodes.has(end)) out.push(fault('know-dangling', rel.id, `relation "${rel.id}" points at "${end}", which is not a node`));
  }
  if (rel.from === rel.to && nodes.has(rel.from)) out.push(fault('know-self-loop', rel.id, `relation "${rel.id}" joins "${rel.from}" to itself`));
  if (CAUSAL_RELATIONS.includes(rel.type)) {
    const backing = list(rel.via).map((id) => nodes.get(id)).filter(Boolean);
    if (!backing.some((n) => n.type === 'mechanism' || n.type === 'evidence')) {
      out.push(fault('know-cause-bare', rel.id, `relation "${rel.id}" claims a cause with no mechanism or evidence attached`));
    }
  }
  return out;
}

function cycleFaults(relations, nodes) {
  const next = new Map();
  for (const r of relations) {
    if (r.type !== 'prerequisite' || !nodes.has(r.from) || !nodes.has(r.to)) continue;
    next.set(r.from, [...(next.get(r.from) ?? []), r.to]);
  }
  const state = new Map();
  const visit = (id) => {
    if (state.get(id) === 'done') return false;
    if (state.get(id) === 'open') return true;
    state.set(id, 'open');
    const looped = (next.get(id) ?? []).some(visit);
    state.set(id, 'done');
    return looped;
  };
  const start = [...next.keys()].find(visit);
  return start === undefined ? [] : [fault('know-prerequisite-cycle', start, `prerequisites run in a circle through "${start}"`)];
}

/**
 * @param {unknown} graph a mu-know/1 object
 * @returns {{ code: string, id: string, message: string }[]} empty when the graph is sound
 */
export function validateKnow(graph) {
  if (!isObj(graph) || graph.format !== FORMAT || !Array.isArray(graph.nodes)) {
    return [fault('know-format', '', `not a ${FORMAT} graph`)];
  }
  const relations = list(graph.relations);
  const out = idFaults([...graph.nodes, ...relations]);
  const good = graph.nodes.filter((n) => isObj(n) && isId(n.id));
  const nodes = new Map(good.map((n) => [n.id, n]));
  for (const node of good) {
    if (!NODE_TYPES.includes(node.type)) out.push(fault('know-node-type', node.id, `node "${node.id}" has unknown type "${node.type}"`));
    out.push(...provenanceFaults(node, nodes));
  }
  const rels = relations.filter((r) => isObj(r) && isId(r.id));
  for (const rel of rels) out.push(...relationFaults(rel, nodes), ...provenanceFaults(rel, nodes));
  return [...out, ...cycleFaults(rels, nodes)];
}

/**
 * Every quote must stand in the source word for word; runs of whitespace are treated as one space.
 * @param {object} graph
 * @param {string} sourceText
 */
export function verifyQuotes(graph, sourceText) {
  const hay = squash(sourceText);
  const out = [];
  for (const item of [...list(graph?.nodes), ...list(graph?.relations)]) {
    const quote = squash(item?.quote);
    if (item?.provenance === 'SOURCE' && quote !== '' && !hay.includes(quote)) {
      out.push(fault('know-quote-not-found', item.id, `the quote of "${item.id}" is not in the source text`));
    }
  }
  return out;
}

/** Lookups over a graph. Unknown ids give undefined or an empty list, never a prototype member. */
export function indexKnow(graph) {
  const nodes = new Map(list(graph?.nodes).filter((n) => isObj(n) && isId(n.id)).map((n) => [n.id, n]));
  const relations = new Map(list(graph?.relations).filter((r) => isObj(r) && isId(r.id)).map((r) => [r.id, r]));
  const all = [...relations.values()];
  return Object.freeze({
    node: (id) => nodes.get(id),
    relation: (id) => relations.get(id),
    nodes: () => [...nodes.values()],
    relations: () => all.slice(),
    out: (id) => all.filter((r) => r.from === id),
    into: (id) => all.filter((r) => r.to === id),
    ofType: (type) => [...nodes.values()].filter((n) => n.type === type),
  });
}

/** A relation read aloud: "<from> <phrase> <to>". */
export function sentenceOf(index, relation) {
  const from = index.node(relation.from)?.name ?? relation.from;
  const to = index.node(relation.to)?.name ?? relation.to;
  return `${from} ${relation.phrase ?? DEFAULT_PHRASE[relation.type] ?? relation.type} ${to}`;
}
