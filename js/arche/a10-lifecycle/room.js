/**
 * Pattern A10 in the lesson room (docs/rebuild/PATTERN-CONTRACT.md). Pure. Turns A10's acts and pictures into
 * the room's shapes; the act the room draws carries no key, which leaves this module only with a right answer
 * or when the room asks for it to be shown (`reveal`).
 *
 *   frame(lesson, compiled, s, { lang })                     -> { view: 'figure', figure, act, focus, ... }
 *   begin / tick                                             the room runs no clock: a life moves only by events
 *   checkAct(lesson, compiled, nodeId, answer, { reveal })   -> { correct, key?, misplaced?, correctId?, choices? }
 *   thumbnailState(lesson, compiled, nodeId, { lang })       -> the graph pane's stamp: the node's plate, solved
 */
import { stateFor } from './state.js';
import { actData, checkA10Act, answerOf, formOf, choiceIds } from './acts.js';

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

/** The act as the room draws it (js/room/acts.js shapes), with what the learner has given so far. */
export function roomAct(lesson, nodeId, given, lang = 'en') {
  const data = actData(lesson, nodeId, lang);
  if (!data) return null;
  const done = { picked: given?.picked ?? null, committed: given?.committed === true, attempts: given?.attempts ?? 0, shown: given?.shown === true, node: nodeId };
  if (data.type === 'order') return { kind: 'rebuild', ...done, items: data.items, order: done.picked };
  return { kind: 'transfer', ...done, choices: data.options, prompt: '' };
}

export function frame(lesson, compiled, s, { lang = 'en' } = {}) {
  const nodeId = nodeAt(lesson, s);
  const given = s?.card?.node === nodeId ? s.card.act : null;
  const figure = stateFor(lesson, compiled, nodeId, { lang, solved: given?.committed === true });
  return {
    view: 'figure', ids: [], sets: {}, tokens: {}, pose: 'diagram', lift: null, lifts: [], focus: [...figure.active],
    readouts: [], running: false, start: null, notes: [], outlines: [],
    act: s?.card?.node === nodeId ? roomAct(lesson, nodeId, given, lang) : null, figure,
  };
}

function misplacedOf(key, order) {
  return order.filter((id, i) => order.slice(i + 1).some((later) => key.indexOf(later) < key.indexOf(id)));
}

/** The core keeps a given order as its ids joined by commas (docs/rebuild/PATTERN-CONTRACT.md). */
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : v);

export function checkAct(lesson, compiled, nodeId, given, { reveal = false } = {}) {
  const node = nodeOf(lesson, nodeId);
  const form = formOf(node?.act);
  const ordered = form === 'order' || form === 'fire';
  const answer = ordered ? asOrder(given) : given;
  const correct = answer !== null && answer !== undefined && checkA10Act(lesson, nodeId, answer).right;
  const out = { correct };
  if (!ordered) out.choices = choiceIds(node.act);
  const key = answerOf(lesson, nodeId);
  if (!correct && !reveal) {
    if (ordered && Array.isArray(answer) && key) out.misplaced = misplacedOf(key, answer);
    return out;
  }
  if (ordered) { out.key = key; out.misplaced = Array.isArray(answer) && key ? misplacedOf(key, answer) : []; out.orders = 1; } else out.correctId = key;
  return out;
}

export function thumbnailState(lesson, compiled, nodeId, { lang = 'en' } = {}) {
  return { node: nodeId, view: 'figure', figure: stateFor(lesson, compiled, nodeId, { lang, solved: true }) };
}
