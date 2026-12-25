/**
 * Pattern A6 in the lesson room (docs/rebuild/PATTERN-CONTRACT.md). Pure. The ring is drawn still: the room runs
 * no clock. The act the room draws carries no key; the key leaves only with a right answer or when the room asks
 * for it to be shown (`reveal`).
 *
 *   frame(lesson, compiled, s, { lang })   begin / tick   checkAct(lesson, compiled, nodeId, answer, { reveal })
 *   thumbnailState(lesson, compiled, nodeId, { lang })  -> the graph pane's stamp: the node's picture, solved
 */
import { stateFor } from './state.js';
import { actData, checkA6Act, answerOf, formOf, choiceIds, asOrder } from './acts.js';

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
  if (form === 'order') return { kind: 'rebuild', ...done, items: data.items, order: done.picked };
  if (form === 'carrier' || form === 'fault') return { kind: 'transfer', ...done, choices: data.options, prompt: data.ask };
  return { kind: 'derive', ...done, steps: [{ id: form, text: data.ask, ask: { type: 'number' }, unit: '' }] };
}

export function frame(lesson, compiled, s, { lang = 'en' } = {}) {
  const nodeId = nodeAt(lesson, s);
  const given = s?.card?.node === nodeId ? s.card.act : null;
  const figure = stateFor(lesson, compiled, nodeId, { lang, solved: given?.committed === true });
  return {
    view: 'figure', ids: [], sets: {}, tokens: {}, pose: 'diagram', lift: null, lifts: [], focus: figure.focus,
    readouts: [], running: false, start: null, notes: [], outlines: [],
    act: s?.card?.node === nodeId ? roomAct(lesson, nodeId, given, lang) : null, figure,
  };
}

function misplacedOf(key, order) {
  return order.filter((id, i) => order.slice(i + 1).some((later) => key.indexOf(later) < key.indexOf(id)));
}

export function checkAct(lesson, compiled, nodeId, given, { reveal = false } = {}) {
  const node = nodeOf(lesson, nodeId);
  const form = formOf(node?.act);
  const answer = form === 'order' ? asOrder(given) : given;
  const correct = answer !== null && answer !== undefined && checkA6Act(lesson, nodeId, answer).right;
  const out = { correct };
  if (form === 'carrier' || form === 'fault') out.choices = choiceIds(node.act);
  const key = answerOf(lesson, nodeId);
  if (!correct && !reveal) {
    if (form === 'order' && Array.isArray(answer) && key) out.misplaced = misplacedOf(key, answer);
    return out;
  }
  if (form === 'order') { out.key = key; out.misplaced = Array.isArray(answer) && key ? misplacedOf(key, answer) : []; out.orders = 1; } else if (form === 'carrier' || form === 'fault') out.correctId = key;
  else { const digits = node.act.digits ?? 0; out.value = Math.round(key * 10 ** digits) / 10 ** digits; }
  return out;
}

export function thumbnailState(lesson, compiled, nodeId, { lang = 'en' } = {}) {
  return { node: nodeId, view: 'figure', figure: stateFor(lesson, compiled, nodeId, { lang, solved: true }) };
}
