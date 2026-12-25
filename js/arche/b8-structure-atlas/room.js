/**
 * Pattern B8 in the lesson room (docs/rebuild/PATTERN-CONTRACT.md). Pure. No clock: the structure is still.
 *
 *   frame(lesson, compiled, s, { lang })                     -> { view: 'figure', figure, act, focus, ... }
 *   begin / tick                                             a constant still run
 *   checkAct(lesson, compiled, nodeId, answer, { reveal })   -> { correct, key?, misplaced?, correctId?, value?, choices? }
 *   thumbnailState(lesson, compiled, nodeId, { lang })       -> the graph pane's stamp: the node's picture, solved
 *
 * The act the room draws carries no key; the key leaves only with a right answer or when the room reveals it.
 */
import { stateFor } from './state.js';
import { stageFrame, COMPLEX } from './stage.js';
import { sizeOf, rounded } from './model.js';
import { actData, checkB8Act, answerOf, formOf, choiceIds } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const STILL = Object.freeze({ still: true, params: Object.freeze({}) });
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
  if (form === 'side' || form === 'part') return { kind: 'transfer', ...done, choices: data.options, prompt: '' };
  // A ratio is a pure number ("how many times"); only a distance carries the model's unit.
  const unit = form === 'distance' ? lesson.model.units?.[lang] ?? '' : '';
  return { kind: 'derive', ...done, steps: [{ id: form, text: data.ask, ask: { type: 'number' }, unit }] };
}

/** The measured size of the level shown, as a readout; none while the open act asks for it. */
function readoutsOf(lesson, st, lang) {
  const level = list(lesson.model.levels).find((l) => l.id === st.level);
  if (!level?.size || st.size === null) return [];
  // A size a later node asks the learner to type is not shown before that node is answered.
  const nodes = list(lesson.reason.nodes);
  const at = nodes.findIndex((n) => n.id === st.node);
  if (nodes.slice(at + 1).some((n) => n.question === nodes[at]?.question && n.act?.form === 'distance' && n.act.of === level.size)) return [];
  const label = lesson.strings?.[lang]?.[`readout.size.${level.size}`] ?? lesson.strings?.en?.[`readout.size.${level.size}`] ?? labelOfLevel(level, lang);
  return [{ id: 'size', label, value: rounded(sizeOf(lesson.model, level.size), 1), unit: lesson.model.units?.[lang] ?? 'nm' }];
}
const labelOfLevel = (l, lang) => l?.label?.[lang] ?? l?.label?.en ?? l?.id;

export function frame(lesson, compiled, s, { lang = 'en' } = {}) {
  const nodeId = nodeAt(lesson, s);
  const given = s?.card?.node === nodeId ? s.card.act : null;
  const st = stateFor(lesson, compiled, nodeId, { lang, solved: given?.committed === true });
  return {
    ...stageFrame(st),
    readouts: readoutsOf(lesson, st, lang), running: false, start: null, notes: [], outlines: [],
    act: s?.card?.node === nodeId ? roomAct(lesson, nodeId, given, lang) : null, figure: null,
  };
}

const misplacedOf = (key, order) => order.filter((id, i) => order.slice(i + 1).some((later) => key.indexOf(later) < key.indexOf(id)));
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : v);

export function checkAct(lesson, compiled, nodeId, given, { reveal = false } = {}) {
  const node = nodeOf(lesson, nodeId);
  const form = formOf(node?.act);
  const answer = form === 'order' ? asOrder(given) : given;
  const correct = answer !== null && answer !== undefined && checkB8Act(lesson, nodeId, answer).right;
  const out = { correct };
  const pick = form === 'side' || form === 'part';
  if (pick) out.choices = choiceIds(node.act);
  const key = answerOf(lesson, nodeId);
  if (!correct && !reveal) {
    if (form === 'order' && Array.isArray(answer) && key) out.misplaced = misplacedOf(key, answer);
    return out;
  }
  if (form === 'order') { out.key = key; out.misplaced = Array.isArray(answer) && key ? misplacedOf(key, answer) : []; out.orders = 1; } else if (pick) out.correctId = key;
  else { const digits = node.act.digits ?? 1; out.value = Math.round(key * 10 ** digits + 1e-9) / 10 ** digits; }
  return out;
}

/** The graph pane's stamp: the node's own pose on the stage (ids, pose, lift, focus), solved. */
export function thumbnailState(lesson, compiled, nodeId, { lang = 'en' } = {}) {
  const f = stageFrame(stateFor(lesson, compiled, nodeId, { lang, solved: true }));
  // The stamp shows what the level is about: the membrane, the complex in it, or the complex with its sites.
  const sites = f.ids.filter((id) => id.startsWith('site-'));
  const about = sites.length ? [COMPLEX, ...sites] : f.ids;
  return { node: nodeId, ids: f.ids, pose: f.pose, lift: f.lift, lifts: f.lifts, focus: about };
}
