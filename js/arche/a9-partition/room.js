/**
 * Pattern A9 in the lesson room (docs/rebuild/PATTERN-CONTRACT.md). Pure. This module turns A9's acts and
 * pictures into the room's shapes:
 *
 *   frame(lesson, compiled, s, { lang })                     s is the core's stateAt -> { view: 'figure', figure, act, focus, ... }
 *   begin / tick                                             the room runs no clock: the tree is drawn whole
 *   checkAct(lesson, compiled, nodeId, answer, { reveal })   -> { correct, key?, correctId?, value?, choices? }
 *   thumbnailState(lesson, compiled, nodeId, { lang })       -> the graph pane's stamp: the node's picture, solved
 *
 * The act the room draws carries no key; the key leaves this module only with a right answer or when the room
 * asks for it to be shown (`reveal`).
 */
import { stateFor } from './state.js';
import { actData, checkA9Act, answerOf, formOf, choiceIds, NUMBER_FORMS } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const STILL = Object.freeze({ still: true });
export const begin = () => STILL;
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
  if (!NUMBER_FORMS.includes(form)) return { kind: 'transfer', ...done, choices: data.options, prompt: '' };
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

export function checkAct(lesson, compiled, nodeId, given, { reveal = false } = {}) {
  const node = nodeOf(lesson, nodeId);
  const form = formOf(node?.act);
  const correct = given !== null && given !== undefined && checkA9Act(lesson, nodeId, given).right;
  const out = { correct };
  if (!NUMBER_FORMS.includes(form)) out.choices = choiceIds(node?.act);
  if (!correct && !reveal) return out;
  const key = answerOf(lesson, nodeId);
  if (!NUMBER_FORMS.includes(form)) out.correctId = key;
  else { const digits = form === 'share' ? (node.act.digits ?? 1) : 0; out.value = Math.round(key * 10 ** digits) / 10 ** digits; }
  return out;
}

export function thumbnailState(lesson, compiled, nodeId, { lang = 'en' } = {}) {
  return { node: nodeId, view: 'figure', figure: stateFor(lesson, compiled, nodeId, { lang, solved: true }) };
}
