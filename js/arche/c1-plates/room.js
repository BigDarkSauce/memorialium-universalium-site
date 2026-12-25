/**
 * Pattern C1 in the lesson room (docs/rebuild/PATTERN-CONTRACT.md). Pure. The same shapes as B5's room.js:
 *
 *   frame(lesson, compiled, s, { lang })                     -> { view: 'figure', figure, act, focus, ... }
 *   begin / tick                                             a plate has no run clock: a still
 *   checkAct(lesson, compiled, nodeId, answer, { reveal })   -> { correct, key?, value?, misplaced?, correctId?, choices? }
 *   thumbnailState(lesson, compiled, nodeId, { lang })       -> the graph pane's stamp: the node's picture, solved
 *
 * The act the room draws carries no key; the key leaves this module only with a right answer or when the room asks
 * for it to be shown (`reveal`).
 */
import { stateFor } from './state.js';
import { actData, checkC1Act, answerOf, formOf } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const STILL = Object.freeze({ still: true });
export const begin = () => STILL;
export const tick = (lesson, compiled, run) => run ?? STILL;

const nodeOf = (lesson, id) => list(lesson.reason?.nodes).find((n) => n.id === id);
function nodeAt(lesson, s) {
  const id = s?.card?.node;
  if (id && nodeOf(lesson, id)) return id;
  const q = s?.card?.question ?? list(lesson.reason?.questions)[0]?.id;
  return list(lesson.reason?.nodes).find((n) => n.question === q)?.id ?? list(lesson.reason?.nodes)[0]?.id;
}

export function roomAct(lesson, nodeId, given, lang = 'en') {
  const node = nodeOf(lesson, nodeId);
  const data = actData(lesson, nodeId, lang);
  if (!node || !data) return null;
  const done = { picked: given?.picked ?? null, committed: given?.committed === true, attempts: given?.attempts ?? 0, shown: given?.shown === true, node: nodeId };
  const form = formOf(node.act);
  if (form === 'value') return { kind: 'derive', ...done, steps: [{ id: 'value', text: data.ask, ask: { type: 'number' }, unit: '' }] };
  if (form === 'order') return { kind: 'rebuild', ...done, items: data.items, order: Array.isArray(done.picked) ? done.picked : null };
  return { kind: 'transfer', ...done, choices: data.options, prompt: '' };
}

export function frame(lesson, compiled, s, { lang = 'en' } = {}) {
  const nodeId = nodeAt(lesson, s);
  const given = s?.card?.node === nodeId ? s.card.act : null;
  const figure = stateFor(lesson, compiled, nodeId, { lang, solved: given?.committed === true });
  return {
    view: 'figure', ids: [], sets: {}, tokens: {}, pose: 'diagram', lift: null, lifts: [], focus: [],
    readouts: [], running: false, start: null, notes: [], outlines: [],
    act: s?.card?.node === nodeId ? roomAct(lesson, nodeId, given, lang) : null, figure,
  };
}

const misplacedOf = (key, order) => order.filter((id, i) => order.slice(i + 1).some((later) => key.indexOf(later) < key.indexOf(id)));
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : v);

export function checkAct(lesson, compiled, nodeId, given, { reveal = false } = {}) {
  const node = nodeOf(lesson, nodeId);
  const form = formOf(node?.act);
  const answer = form === 'order' ? asOrder(given) : given;
  const correct = answer !== null && answer !== undefined && checkC1Act(lesson, nodeId, answer).right;
  const out = { correct };
  if (node?.act?.type === 'transfer') out.choices = list(node.act.choices);
  const key = answerOf(lesson, nodeId);
  if (!correct && !reveal) {
    if (form === 'order' && Array.isArray(answer) && key) out.misplaced = misplacedOf(key, answer);
    return out;
  }
  if (form === 'value') out.value = key;
  else if (form === 'order') { out.key = key; out.misplaced = Array.isArray(answer) && key ? misplacedOf(key, answer) : []; out.orders = 1; } else out.correctId = key;
  return out;
}

export function thumbnailState(lesson, compiled, nodeId, { lang = 'en' } = {}) {
  return { node: nodeId, view: 'figure', figure: stateFor(lesson, compiled, nodeId, { lang, solved: true }) };
}
