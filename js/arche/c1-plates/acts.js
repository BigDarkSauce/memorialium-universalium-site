/**
 * Pattern C1: the learner's own work at a node. Pure. Every key is computed by the plate's kind from js/core/geb,
 * never stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and C1's own form:
 *
 *   form   type      the learner                                   key
 *   value  derive    types a number the plate computes             kind.answer(plate, ask), rounded half up to `digits`
 *   order  rebuild   puts items in the one order the kind allows   kind.order(plate, ask, values)
 *   pick   transfer  picks the one option the kind's test passes   the only option with kind.test(...) true (practice)
 *
 *   act: { type, form, plate, ask, digits?, items? | options + choices, values: { id: value }, labels?: { id: { en, ru } } }
 *
 *   actData(lesson, nodeId, lang) -> what the page shows, with no key in it      checkC1Act(lesson, nodeId, answer) -> { right }
 *   answerOf(lesson, nodeId) -> the key        actFaults(lesson) -> faults: the type, the options, one computed key
 */
import { plateOf, kindOf } from './model.js';
import { sameShown, roundHalfUp } from '../_shared/rules.js';

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ value: 'derive', order: 'rebuild', pick: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;

function keyOf(lesson, node) {
  const act = node?.act; const form = formOf(act);
  const plate = plateOf(lesson?.model, act?.plate); const kind = kindOf(plate);
  if (!kind || !Object.hasOwn(FORM_TYPE, form)) return null;
  const values = act.values ?? {};
  if (form === 'value') {
    const v = kind.answer(plate, act.ask);
    return typeof v === 'number' && Number.isFinite(v) ? roundHalfUp(v, act.digits ?? 0) : null;
  }
  if (form === 'pick') {
    const right = list(act.options).filter((id) => Object.hasOwn(values, id) && kind.test(plate, act.ask, values[id]));
    return right.length === 1 ? right[0] : null;
  }
  const items = list(act.items);
  if (!items.every((id) => Object.hasOwn(values, id)) || new Set(items.map((id) => JSON.stringify(values[id]))).size !== items.length) return null;
  const ordered = kind.order(plate, act.ask, items.map((id) => values[id]));
  if (!Array.isArray(ordered) || ordered.length !== items.length) return null;
  return ordered.map((v) => items.find((id) => JSON.stringify(values[id]) === JSON.stringify(v)));
}

export const answerOf = (lesson, nodeId) => keyOf(lesson, nodeOf(lesson, nodeId));

/** A start order that is never already right: the right order turned once. */
function startOrder(key) {
  const turned = [...key.slice(1), key[0]];
  return turned.every((id, i) => id === key[i]) ? [...key].reverse() : turned;
}

const labelOf = (act, id, lang) => act.labels?.[id]?.[lang] ?? act.labels?.[id]?.en ?? String(act.values?.[id] ?? id);

export function actData(lesson, nodeId, lang = 'en') {
  const node = nodeOf(lesson, nodeId); const act = node?.act; const form = formOf(act);
  if (!act || !Object.hasOwn(FORM_TYPE, form)) return null;
  if (form === 'value') return { type: 'value', node: nodeId, ask: say(lesson, lang, `${nodeId}.ask`) };
  if (form === 'order') {
    const key = keyOf(lesson, node) ?? list(act.items);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(act, id, lang) })) };
  }
  return { type: 'pick', node: nodeId, options: list(act.options).map((id) => ({ id, label: labelOf(act, id, lang) })) };
}

/** @param {string|number|string[]} answer a number (or its text, perhaps with a decimal comma), an option id, or item ids in order */
export function checkC1Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId); const key = keyOf(lesson, node);
  if (key === null) return { right: false };
  const form = formOf(node.act);
  if (form === 'order') return { right: Array.isArray(answer) && answer.length === key.length && answer.every((id, i) => id === key[i]) };
  if (form === 'value') return { right: (typeof answer === 'number' || typeof answer === 'string') && sameShown(answer, key, node.act.digits ?? 0) };
  return { right: answer === key };
}

export function actFaults(lesson) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) {
    const act = node.act;
    if (act === undefined) continue;
    const form = formOf(act);
    if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) { out.push(fault('c1-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)); continue; }
    if (!plateOf(lesson.model, act.plate)) { out.push(fault('c1-act', node.id, `the act of "${node.id}" names no plate of the model`)); continue; }
    if (act.digits !== undefined && !(Number.isInteger(act.digits) && act.digits >= 0 && act.digits <= 3)) out.push(fault('c1-act', node.id, `the act of "${node.id}" rounds to 0 to 3 digits`));
    if (form === 'order' && list(act.items).length < 3) out.push(fault('c1-act', node.id, `the order act of "${node.id}" needs at least three items`));
    if (form === 'pick' && (list(act.options).length < 2 || JSON.stringify(list(act.choices)) !== JSON.stringify(list(act.options)))) out.push(fault('c1-act', node.id, `the pick at "${node.id}" lists two or more options, and lists them in "choices" for the ledger`));
    const key = keyOf(lesson, node);
    if (key === null) { out.push(fault('c1-act', node.id, `the act of "${node.id}" has no single right answer its plate computes`)); continue; }
    if (form === 'order' && JSON.stringify(key) !== JSON.stringify(list(act.items))) out.push(fault('c1-act', node.id, `the order act of "${node.id}" lists its items in the computed order, ${key.join(', ')}`));
  }
  return out;
}
