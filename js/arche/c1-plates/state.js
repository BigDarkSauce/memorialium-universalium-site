/**
 * Pattern C1: what one node puts on the stage. Pure. A node shows one plate at one step; an act that waits keeps
 * its answer off the plate (the kind draws with `hide`).
 *
 *   compile(lesson) -> { id, view: 'figure', ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved }) -> { node, lang, plate, plateData, step, show, hide, solved, index, count, label }
 */
import { indexReason } from '../../core/reason/index.js';
import { plateOf, kindOf } from './model.js';

export const ID = 'C1';
export const TITLE = 'computed plates (a formal game, a code, a canon, a figure)';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}
const list = (v) => (Array.isArray(v) ? v : []);

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!list(lesson.model?.plates).length) throw new PatternError('pattern-model', 'the lesson has no mu-plate/1 plates');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, stageSpec: null, lifts: [] });
}

export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const index = nodes.findIndex((n) => n.id === nodeId);
  if (index < 0) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const node = nodes[index];
  const plate = plateOf(lesson.model, node.shows?.plate);
  const kind = kindOf(plate);
  if (!kind) throw new PatternError('pattern-plate', `node "${nodeId}" shows no plate of the model`);
  const step = Number.isInteger(node.shows?.step) ? node.shows.step : kind.steps(plate);
  const hide = !solved && node.act && node.act.plate === plate.id ? node.act.ask ?? null : null;
  return { node: nodeId, lang, plate: plate.id, plateData: plate, step, show: list(node.shows?.marks), hide, solved: solved === true, index, count: nodes.length, label: plate.label?.[lang] ?? plate.label?.en ?? '' };
}
