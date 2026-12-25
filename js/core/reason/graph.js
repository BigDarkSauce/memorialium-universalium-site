/**
 * mu-reason/1: a lesson's reasoning graph (plan 3.3, MASTER_PROMPT section 5). Pure.
 *
 * Each question owns a set of nodes. A node is one reasoning unit: its `kind` is the visual change it
 * carries (note 22), its `type` is what sort of statement it is (MASTER_PROMPT 5.6). `needs` are the nodes
 * that must be revealed first. A node may offer a branch of two or three options; a node that carries an
 * `option` is on that option's route and stays closed until the learner chooses it.
 */

import { structureFaults } from './structure.js';

export const FORMAT = 'mu-reason/1';

export const NODE_KINDS = Object.freeze([
  'pose', 'predict', 'whole', 'part', 'zoom', 'derive', 'transform', 'run', 'vary', 'repeat', 'reveal',
  'contrast', 'name', 'formula', 'break', 'recap',
  // Two kinds that are the learner's own work: put the chain back in order from memory; carry it to a new case.
  'rebuild', 'transfer',
]);

export const NODE_TYPES = Object.freeze([
  'concept', 'mechanism', 'condition', 'evidence', 'principle', 'assumption', 'outcome', 'alternative',
]);

export const EDGE_TYPES = Object.freeze([
  'prerequisite', 'causes', 'mechanism-step', 'implies', 'math-depends', 'supports', 'analogy', 'contrast',
  'contradicts', 'before', 'located-in', 'applies-to', 'counterfactual', 'generalises',
]);

export const LIFT_KINDS = Object.freeze([
  'tilt', 'extrude', 'slice', 'close', 'explode', 'peel', 'raise', 'stack', 'unfold', 'trace',
]);

export const ID_PATTERN = /^[A-Za-z0-9_.-]+$/;
// No id may be a name every object inherits (toString, valueOf, constructor ...): ids are used as keys.
export const isId = (id) => typeof id === 'string' && ID_PATTERN.test(id) && id !== 'prototype' && !(id in Object.prototype);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });

/** Lookups. Unknown ids give undefined or an empty result, never a prototype member. */
export function indexReason(graph) {
  const nodes = new Map(list(graph?.nodes).filter((n) => isObj(n) && isId(n.id)).map((n) => [n.id, n]));
  const questions = new Map(list(graph?.questions).filter((q) => isObj(q) && isId(q.id)).map((q) => [q.id, q]));
  const branches = new Map();
  for (const node of nodes.values()) {
    if (!isObj(node.offers)) continue;
    for (const option of list(node.offers.options)) branches.set(option?.id, { id: node.offers.id, node: node.id, options: list(node.offers.options) });
  }
  const ancestors = (id, seen = new Set()) => {
    for (const need of list(nodes.get(id)?.needs)) {
      if (seen.has(need) || !nodes.has(need)) continue;
      seen.add(need);
      ancestors(need, seen);
    }
    return seen;
  };
  return Object.freeze({
    node: (id) => nodes.get(id),
    question: (id) => questions.get(id),
    questions: () => [...questions.values()],
    nodesOf: (qid) => [...nodes.values()].filter((n) => n.question === qid),
    branchOf: (optionId) => branches.get(optionId),
    branches: (qid) => [...nodes.values()].filter((n) => n.question === qid && isObj(n.offers)).map((n) => ({ id: n.offers.id, node: n.id, options: list(n.offers.options) })),
    ancestors,
  });
}

function idFaults(graph) {
  const out = [];
  const seen = new Set();
  const take = (id, what) => {
    if (!isId(id)) { out.push(fault('reason-id-bad', String(id), `${what} id "${String(id)}" is not a plain id`)); return; }
    if (seen.has(id)) out.push(fault('reason-id-duplicate', id, `id "${id}" is used twice`));
    seen.add(id);
  };
  for (const q of list(graph.questions)) take(q?.id, 'question');
  for (const n of list(graph.nodes)) {
    take(n?.id, 'node');
    if (isObj(n?.offers)) { take(n.offers.id, 'branch'); for (const o of list(n.offers.options)) take(o?.id, 'option'); }
  }
  return out;
}

function cycleFaults(graph, ix) {
  const state = new Map();
  const visit = (id) => {
    if (state.get(id) === 'done') return false;
    if (state.get(id) === 'open') return true;
    state.set(id, 'open');
    // `needs` and `after` must all be met, so a circle through them can never open. (`needsAny` asks for one
    // of several: a circle through it is a fault only when no alternative is left, which unreachable() finds.)
    const hard = [...list(ix.node(id)?.needs), ...list(ix.node(id)?.after)];
    const looped = hard.some((n) => ix.node(n) && visit(n));
    state.set(id, 'done');
    return looped;
  };
  const start = list(graph.nodes).map((n) => n.id).find(visit);
  return start === undefined ? [] : [fault('reason-cycle', start, `dependencies run in a circle through "${start}"`)];
}

/**
 * Nodes no learner could ever reveal: reveal everything that can be revealed, in every question, with
 * every option of every branch taken, until nothing more opens. What is still closed is a fault.
 */
function unreachable(graph) {
  const have = new Set();
  const opens = (n) => list(n.needs).every((id) => have.has(id))
    && (list(n.needsAny).length === 0 || list(n.needsAny).some((id) => have.has(id)))
    && list(n.after).every((id) => have.has(id));
  for (let grew = true; grew;) {
    grew = false;
    for (const n of list(graph.nodes)) if (!have.has(n.id) && opens(n)) { have.add(n.id); grew = true; }
  }
  return list(graph.nodes).filter((n) => !have.has(n.id))
    .map((n) => fault('reason-unreachable', n.id, `node "${n.id}" can never be revealed: what it waits for waits for it`));
}

function nodeFaults(node, ix) {
  const out = [];
  if (!NODE_KINDS.includes(node.kind)) out.push(fault('reason-kind', node.id, `node "${node.id}" has unknown kind "${node.kind}"`));
  if (!NODE_TYPES.includes(node.type)) out.push(fault('reason-type', node.id, `node "${node.id}" has unknown type "${node.type}"`));
  if (!ix.question(node.question)) out.push(fault('reason-dangling', node.id, `node "${node.id}" belongs to no question`));
  for (const need of list(node.needs)) {
    const other = ix.node(need);
    if (!other) out.push(fault('reason-dangling', node.id, `node "${node.id}" needs "${need}", which does not exist`));
    else if (other.question !== node.question) out.push(fault('reason-cross-question', node.id, `node "${node.id}" needs "${need}" from another question`));
  }
  // `needsAny`: one of these is enough. It is how two routes of a branch meet again without either being a detour.
  for (const need of list(node.needsAny)) {
    const other = ix.node(need);
    if (!other) out.push(fault('reason-dangling', node.id, `node "${node.id}" needs one of "${String(need)}", which does not exist`));
    else if (other.question !== node.question) out.push(fault('reason-cross-question', node.id, `node "${node.id}" needs one of "${need}" from another question`));
  }
  if (node.needsAny !== undefined && list(node.needsAny).length < 2) out.push(fault('reason-branch', node.id, `node "${node.id}": needsAny names two or more nodes`));
  // `after` is the one way a node may depend on another question: it stays closed until those nodes are revealed there.
  for (const id of list(node.after)) {
    const other = ix.node(id);
    if (!other) out.push(fault('reason-dangling', node.id, `node "${node.id}" comes after "${String(id)}", which does not exist`));
    else if (other.question === node.question) out.push(fault('reason-after', node.id, `node "${node.id}" comes after "${id}" of its own question; use needs`));
    else if (ix.nodesOf(other.question).some((n) => list(n.after).some((back) => ix.node(back)?.question === node.question))) {
      out.push(fault('reason-after', node.id, `questions "${node.question}" and "${other.question}" wait on each other`));
    }
  }
  if (node.lift !== undefined && !LIFT_KINDS.includes(node.lift?.kind)) out.push(fault('reason-lift', node.id, `node "${node.id}" names an unknown lift`));
  out.push(...structureFaults(node));
  return out;
}

function branchFaults(graph, ix) {
  const out = [];
  const bad = (id, why) => out.push(fault('reason-branch', id, why));
  for (const node of list(graph.nodes)) {
    if (isObj(node.offers)) {
      const n = list(node.offers.options).length;
      if (n < 2 || n > 3) bad(node.id, `node "${node.id}" offers ${n} options; a branch has two or three`);
      for (const option of list(node.offers.options)) {
        if (!list(graph.nodes).some((x) => x.option === option.id)) bad(node.id, `option "${option.id}" leads to no node`);
      }
    }
    if (node.option === undefined) continue;
    const branch = ix.branchOf(node.option);
    if (!branch) bad(node.id, `node "${node.id}" is on option "${node.option}", which nothing offers`);
    else if (!ix.ancestors(node.id).has(branch.node)) bad(node.id, `node "${node.id}" is on an option of "${branch.node}" and does not depend on it`);
  }
  return out;
}

function questionFaults(graph, ix) {
  const out = [];
  for (const q of list(graph.questions)) {
    const own = ix.nodesOf(q.id);
    if (!own.some((n) => list(n.needs).length === 0 && list(n.needsAny).length === 0)) out.push(fault('reason-root', q.id, `question "${q.id}" has no node to start from`));
    const answer = ix.node(q.answerNode);
    if (!answer || answer.question !== q.id) { out.push(fault('reason-answer', q.id, `question "${q.id}" names no answer node of its own`)); continue; }
    const onOption = [answer.id, ...ix.ancestors(answer.id)].some((id) => ix.node(id).option !== undefined);
    if (onOption) out.push(fault('reason-answer', q.id, `the answer to "${q.id}" sits behind a choice`));
  }
  return out;
}

/**
 * @param {unknown} graph
 * @returns {{ code: string, id: string, message: string }[]} empty when the graph is sound
 */
export function validateReason(graph) {
  if (!isObj(graph) || graph.format !== FORMAT || !Array.isArray(graph.nodes) || !Array.isArray(graph.questions) || graph.questions.length === 0) {
    return [fault('reason-format', '', `not a ${FORMAT} graph`)];
  }
  const ids = idFaults(graph);
  if (ids.length) return ids;
  const ix = indexReason(graph);
  const out = graph.nodes.flatMap((n) => nodeFaults(n, ix));
  for (const edge of list(graph.edges)) {
    if (!EDGE_TYPES.includes(edge?.type)) out.push(fault('reason-edge-type', `${edge?.from}>${edge?.to}`, `an edge has unknown type "${edge?.type}"`));
    for (const end of [edge?.from, edge?.to]) if (!ix.node(end)) out.push(fault('reason-dangling', String(end), `an edge points at "${String(end)}", which is not a node`));
  }
  const rest = [...out, ...cycleFaults(graph, ix), ...branchFaults(graph, ix), ...questionFaults(graph, ix)];
  // A dangling reference already explains a closed node; the reachability check speaks only for sound references.
  return rest.some((f) => f.code === 'reason-dangling') ? rest : [...rest, ...unreachable(graph)];
}
