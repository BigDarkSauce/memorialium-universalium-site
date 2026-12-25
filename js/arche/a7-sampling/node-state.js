/**
 * Pattern A7: the question state in which exactly one node and what it depends on are revealed. Pure.
 * A thumbnail and the lesson check (check.js) both need a node's picture without walking the lesson to it.
 */
import { indexReason } from '../../core/reason/index.js';
import { PatternError } from './roles.js';

const list = (v) => (Array.isArray(v) ? v : []);

/**
 * @param {object} lesson @param {string} nodeId
 * @param {{ committed?: string }} [opts] committed: a choice id, to have the node's own question answered and committed
 * @returns {object} a question state of js/core/reason, in the graph's order
 * @throws {PatternError} "pattern-node" for an unknown node
 */
export function stateFor(lesson, nodeId, opts = {}) {
  const ix = indexReason(lesson.reason);
  const node = ix.node(nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${String(nodeId)}" in this lesson`);
  const wanted = new Set([...ix.ancestors(nodeId), nodeId]);
  const revealed = list(lesson.reason.nodes).filter((n) => wanted.has(n.id)).map((n) => n.id);
  const chosen = {};
  for (const id of revealed) {
    const option = ix.node(id).option;
    if (option !== undefined) chosen[ix.branchOf(option).id] = option;
  }
  const answers = opts.committed === undefined ? {} : { [nodeId]: { pick: String(opts.committed), committed: true, correct: true } };
  return { id: node.question, revealed, cursor: revealed.length - 1, chosen, answers, notes: {}, view: {} };
}
