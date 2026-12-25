/**
 * Pattern B7 in the lesson room (docs/rebuild/PATTERN-CONTRACT.md). Pure. This module turns B7's acts and
 * pictures into the room's shapes:
 *
 *   frame(lesson, compiled, s, { lang })                     s is the core's stateAt -> the stage's fields (stage.js), act
 *   begin / tick                                             a run that only counts time, so the beads run and then hold
 *   checkAct(lesson, compiled, nodeId, answer, { reveal })   -> { correct, key?, misplaced?, correctId?, value?, choices? }
 *   thumbnailState(lesson, compiled, nodeId, { lang })       -> the graph pane's stamp: the node's picture, solved
 *
 * The act the room draws carries no key; the key leaves this module only with a right answer or when the room
 * asks for it to be shown (`reveal`). An assembly order is right whenever it keeps every dependency: the key
 * shown is one such order, and `orders` says that others are right too.
 */
import { stateFor } from './state.js';
import { actData, checkB7Act, answerOf, formOf, choiceIds, misplacedOf } from './acts.js';
import { orderCount } from './model.js';
import { stageFrame } from './stage.js';

const list = (v) => (Array.isArray(v) ? v : []);
// The loop's readings are still, but its current runs as beads: the run only counts time, so the room holds it
// after the node's span (run-logic.js holdAfter) and the beads stand still, as on every other stage.
export const begin = () => ({ t: 0 });
export const tick = (lesson, compiled, run, dt) => ({ t: (run?.t ?? 0) + (Number.isFinite(dt) && dt > 0 ? dt : 0) });

const nodeOf = (lesson, id) => list(lesson.reason?.nodes).find((n) => n.id === id);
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
  if (form === 'misassemble' || form === 'diagnose') return { kind: 'transfer', ...done, choices: data.options, prompt: data.ask };
  return { kind: 'derive', ...done, steps: [{ id: form, text: data.ask, ask: { type: 'number' }, unit: '' }] };
}

export function frame(lesson, compiled, s, { lang = 'en' } = {}) {
  const nodeId = nodeAt(lesson, s);
  const given = s?.card?.node === nodeId ? s.card.act : null;
  const st = stateFor(lesson, compiled, nodeId, { lang, solved: given?.committed === true });
  return {
    ...stageFrame(lesson, st),
    // The readings also stand in the card, so one the stage could not place beside its part is still read.
    readouts: list(st.readouts).filter((r) => !r.hidden && r.num !== null && st.wires.every((w) => w.joined)).map((r) => ({ id: r.id, label: r.label, value: r.num, unit: r.unit })),
    running: false, start: null, outlines: [],
    act: s?.card?.node === nodeId ? roomAct(lesson, nodeId, given, lang) : null, figure: null,
  };
}

const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : v);

export function checkAct(lesson, compiled, nodeId, given, { reveal = false } = {}) {
  const node = nodeOf(lesson, nodeId);
  const form = formOf(node?.act);
  const answer = form === 'order' ? asOrder(given) : given;
  const correct = answer !== null && answer !== undefined && checkB7Act(lesson, nodeId, answer).right;
  const out = { correct };
  if (form === 'misassemble' || form === 'diagnose') out.choices = choiceIds(node.act);
  const key = answerOf(lesson, nodeId);
  if (!correct && !reveal) {
    if (form === 'order' && Array.isArray(answer)) out.misplaced = misplacedOf(lesson, answer);
    return out;
  }
  if (form === 'order') { out.key = correct && Array.isArray(answer) ? answer : key; out.misplaced = Array.isArray(answer) ? misplacedOf(lesson, answer) : []; out.orders = orderCount(lesson.model) ?? 2; }
  else if (form === 'misassemble' || form === 'diagnose') out.correctId = key;
  else { const digits = node.act.digits ?? 0; out.value = Math.round(key * 10 ** digits) / 10 ** digits; }
  return out;
}

/** The graph pane's stamp: the node's circuit on the stage (ids, pose, focus), solved. */
export function thumbnailState(lesson, compiled, nodeId, { lang = 'en' } = {}) {
  // The graph pane photographs the stage at a node's ids and pose: nodes showing one circuit in one pose share
  // that picture (PATTERN-CONTRACT.md section 5), so the stamp frames the whole circuit as the stage does.
  const f = stageFrame(lesson, stateFor(lesson, compiled, nodeId, { lang, solved: true }));
  return { node: nodeId, ids: f.ids, pose: f.pose, lift: f.lift, lifts: f.lifts, focus: f.focus };
}
