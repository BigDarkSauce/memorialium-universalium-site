/**
 * Pattern B1 in the lesson room (docs/rebuild/PATTERN-CONTRACT.md). Pure. The room drives every pattern the
 * same way; this module turns B1's acts and pictures into the room's shapes:
 *
 *   frame(lesson, compiled, s, { lang })            s is the core's stateAt; -> { view: 'figure', figure, act, focus, ... }
 *   begin / tick                                    a chronology has no run: a still that never moves
 *   checkAct(lesson, compiled, nodeId, answer, { reveal }) -> { correct, key?, misplaced?, correctId?, value?, choices? }
 *   thumbnailState(lesson, compiled, nodeId, { lang })     -> the graph pane's stamp: the node's picture, solved
 *
 * The act the room draws carries no key; the key leaves this module only with a right answer or when the
 * room asks for it to be shown (`reveal`).
 */
import { stateFor } from './state.js';
import { actData, checkB1Act, answerOf, formOf, optionsOf } from './acts.js';
import { intervalOf } from './model.js';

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
  if (form === 'place') return { kind: 'derive', ...done, steps: [{ id: 'year', text: data.ask && data.ask !== `${nodeId}.ask` ? data.ask : data.label, ask: { type: 'number' }, unit: '' }] };
  if (form === 'order') return { kind: 'rebuild', ...done, items: data.items, order: done.picked };
  return { kind: 'transfer', ...done, choices: data.options, prompt: '' };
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

/** For an order given: the events placed before something dated earlier than them. */
function misplacedOf(lesson, order) {
  const from = order.map((id) => intervalOf(list(lesson.model.events).find((e) => e.id === id)?.when)?.from ?? Infinity);
  return order.filter((id, i) => from.slice(i + 1).some((v) => v < from[i]));
}

/** The core keeps a given order as its ids joined by commas (js/core/reason answer). */
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((s) => s.trim()) : v);

export function checkAct(lesson, compiled, nodeId, given, { reveal = false } = {}) {
  const node = nodeOf(lesson, nodeId);
  const form = formOf(node?.act);
  const answer = form === 'order' ? asOrder(given) : given;
  const correct = answer !== null && answer !== undefined && checkB1Act(lesson, nodeId, answer).right;
  const out = { correct };
  if (form === 'source' || form === 'anachronism') out.choices = optionsOf(node.act).map((o) => o.id);
  if (!correct && !reveal) {
    if (form === 'order' && Array.isArray(answer)) out.misplaced = misplacedOf(lesson, answer);
    return out;
  }
  const key = answerOf(lesson, nodeId);
  if (form === 'place') out.value = key;
  if (form === 'order') { out.key = key; out.misplaced = Array.isArray(answer) ? misplacedOf(lesson, answer) : []; out.orders = 1; }
  if (form === 'source' || form === 'anachronism') out.correctId = key;
  return out;
}

/**
 * The lesson as the room reads it (docs/rebuild/PATTERN-CONTRACT.md `hostLesson`): the room's card names a
 * pick's options by `<node>.choice.<option>`; B1 names them `<node>.<option>` (a source's) or by the
 * statement's own id. Those words are copied under the room's keys; nothing else changes.
 */
export function hostLesson(lesson) {
  const strings = {};
  for (const [lang, s] of Object.entries(lesson.strings ?? {})) {
    const out = { ...s };
    for (const node of list(lesson.reason?.nodes)) {
      if (node.act?.type !== 'transfer') continue;
      for (const o of optionsOf(node.act)) {
        const own = formOf(node.act) === 'source' ? s[`${node.id}.${o.id}`] : s[o.id];
        if (typeof own === 'string') out[`${node.id}.choice.${o.id}`] = own;
      }
    }
    strings[lang] = out;
  }
  return { ...lesson, strings };
}

export function thumbnailState(lesson, compiled, nodeId, { lang = 'en' } = {}) {
  return { node: nodeId, view: 'figure', figure: stateFor(lesson, compiled, nodeId, { lang, solved: true }) };
}
