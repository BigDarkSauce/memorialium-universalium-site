/**
 * Pattern A3 in the lesson room (docs/rebuild/PATTERN-CONTRACT.md). Pure. This module turns A3's acts and
 * pictures into the room's shapes:
 *
 *   frame(lesson, compiled, s, { lang })                     s is the core's stateAt -> { view: 'figure', figure, act, focus, ... }
 *   begin / tick                                             the room runs no clock: the graph is the run, drawn whole
 *   checkAct(lesson, compiled, nodeId, answer, { reveal })   -> { correct, key?, misplaced?, correctId?, value?, choices? }
 *   thumbnailState(lesson, compiled, nodeId, { lang })       -> the graph pane's stamp: the node's picture, solved
 *
 * The act the room draws carries no key; the key leaves this module only with a right answer or when the room
 * asks for it to be shown (`reveal`).
 */
import { stateFor } from './state.js';
import { actData, checkA3Act, answerOf, formOf, choiceIds } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const STILL = Object.freeze({ still: true, params: Object.freeze({}) });
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
/** No clock: the run is the graph, drawn whole. It keeps the learner's dragged values, which the frame draws. */
export const begin = (lesson, compiled, s, prev, { params } = {}) => (isObj(params) && Object.keys(params).length ? { still: true, params: { ...params } } : STILL);
export const tick = (lesson, compiled, run) => run ?? STILL;

const nodeOf = (lesson, id) => list(lesson.reason?.nodes).find((n) => n.id === id);
/** The node a state shows; a question card (nothing revealed yet) shows the question's first node, unsolved. */
function nodeAt(lesson, s) {
  const id = s?.card?.node;
  if (id && nodeOf(lesson, id)) return id;
  const q = s?.card?.question ?? list(lesson.reason?.questions)[0]?.id;
  return list(lesson.reason?.nodes).find((n) => n.question === q)?.id ?? list(lesson.reason?.nodes)[0]?.id;
}

/** The act as the room draws it (js/room/acts.js shapes), with what the learner has given so far. */
export function roomAct(lesson, nodeId, given, lang = 'en') {
  const node = nodeOf(lesson, nodeId);
  const data = actData(lesson, nodeId, lang);
  if (!node || !data) return null;
  const done = { picked: given?.picked ?? null, committed: given?.committed === true, attempts: given?.attempts ?? 0, shown: given?.shown === true, node: nodeId };
  const form = formOf(node.act);
  if (form === 'order') return { kind: 'rebuild', ...done, items: data.items, order: done.picked };
  if (form === 'shape') return { kind: 'transfer', ...done, choices: data.options, prompt: '' };
  return { kind: 'derive', ...done, steps: [{ id: form, text: data.ask, ask: { type: 'number' }, unit: '' }] };
}

export function frame(lesson, compiled, s, { lang = 'en', run = null } = {}) {
  const nodeId = nodeAt(lesson, s);
  const given = s?.card?.node === nodeId ? s.card.act : null;
  const figure = stateFor(lesson, compiled, nodeId, { lang, solved: given?.committed === true, free: isObj(run?.params) ? run.params : null });
  return {
    view: 'figure', ids: [], sets: {}, tokens: {}, pose: 'diagram', lift: null, lifts: [], focus: figure.focus,
    readouts: [], running: false, start: null, notes: [], outlines: [],
    act: s?.card?.node === nodeId ? roomAct(lesson, nodeId, given, lang) : null, figure,
  };
}

/** For an order given: the flows placed before one that is larger. */
function misplacedOf(key, order) {
  return order.filter((id, i) => order.slice(i + 1).some((later) => key.indexOf(later) < key.indexOf(id)));
}

/** The core keeps a given order as its ids joined by commas (docs/rebuild/PATTERN-CONTRACT.md). */
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : v);

export function checkAct(lesson, compiled, nodeId, given, { reveal = false } = {}) {
  const node = nodeOf(lesson, nodeId);
  const form = formOf(node?.act);
  const answer = form === 'order' ? asOrder(given) : given;
  const correct = answer !== null && answer !== undefined && checkA3Act(lesson, nodeId, answer).right;
  const out = { correct };
  if (form === 'shape') out.choices = choiceIds(node.act);
  const key = answerOf(lesson, nodeId);
  if (!correct && !reveal) {
    if (form === 'order' && Array.isArray(answer) && key) out.misplaced = misplacedOf(key, answer);
    return out;
  }
  if (form === 'order') { out.key = key; out.misplaced = Array.isArray(answer) && key ? misplacedOf(key, answer) : []; out.orders = 1; } else if (form === 'shape') out.correctId = key;
  else { const digits = node.act.digits ?? 0; out.value = Math.round(key * 10 ** digits) / 10 ** digits; }
  return out;
}

export function thumbnailState(lesson, compiled, nodeId, { lang = 'en' } = {}) {
  return { node: nodeId, view: 'figure', figure: stateFor(lesson, compiled, nodeId, { lang, solved: true }) };
}
