/**
 * Pattern B5: the learner's own work at a node. Pure. Every key is computed from the model, never stored. An act
 * names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and B5's own form:
 *
 *   form      type      the learner                                                key
 *   line      derive    types the number of the line that bears a span                 the annotation's line
 *   count     derive    types how many different end sounds a stanza uses              counted from the rhyme marks
 *   argument  rebuild   puts the devices back in the order the document presents them  their claims' places (page, block)
 *   device    transfer  picks the device a span shows (a choice: practice)             the annotation's device
 *   frame     transfer  picks the frame a reading takes (a choice: practice)           the reading's frame
 *
 *   actData(lesson, nodeId, lang)      -> what the page shows, with no key in it, or null
 *   checkB5Act(lesson, nodeId, answer) -> { right: boolean }   a typed number may come as text with a decimal comma
 *   answerOf(lesson, nodeId)           -> the right answer, for "Show me"
 *   actFaults(lesson)                  -> faults: the room's type, the choices, exactly one computed answer
 */
import { linesOf, schemeOf } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ line: 'derive', count: 'derive', argument: 'rebuild', device: 'transfer', frame: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const annotation = (lesson, id) => list(lesson.model.annotations).find((a) => a.id === id);
const claimOf = (lesson, id) => list(lesson.know?.nodes).find((n) => n.id === id);

/** Where a claim stands in the document: its page, then its block. */
const placeOf = (claim) => [Number(claim?.anchor?.page), Number(claim?.anchor?.block ?? 0)];
const before = (a, b) => a[0] - b[0] || a[1] - b[1];

function argumentKey(lesson, act) {
  const items = list(act.items);
  const places = items.map((id) => placeOf(claimOf(lesson, act.claims?.[id])));
  if (places.some(([p]) => !Number.isFinite(p))) return null;
  const order = items.map((id, i) => [id, places[i]]).sort((x, y) => before(x[1], y[1]));
  // Two items at the same place have no order of their own: the act asks for one, so it has none.
  for (let i = 1; i < order.length; i += 1) if (before(order[i - 1][1], order[i][1]) === 0) return null;
  return order.map(([id]) => id);
}

function countKey(lesson, act) {
  const scheme = schemeOf(lesson.model, act.stanza);
  if (scheme === '' || scheme.includes('?')) return null;
  return new Set(scheme).size;
}

function pickKey(options, value) {
  return list(options).filter((o) => o === value).length === 1 ? value : null;
}

const KEYS = Object.freeze({
  line: (lesson, act) => { const a = annotation(lesson, act.annotation); return a && linesOf(lesson.model)[a.line - 1] ? a.line : null; },
  count: countKey,
  argument: argumentKey,
  device: (lesson, act) => pickKey(act.options, annotation(lesson, act.annotation)?.device),
  frame: (lesson, act) => pickKey(act.options, list(lesson.model.readings).find((r) => r.id === act.reading)?.frame),
});

function keyOf(lesson, node) {
  const form = formOf(node?.act);
  return Object.hasOwn(KEYS, form) ? KEYS[form](lesson, node.act) : null;
}

export const answerOf = (lesson, nodeId) => keyOf(lesson, nodeOf(lesson, nodeId));

/** A start order that is never already right: the right order turned once, deterministically. */
function startOrder(key) {
  const turned = [...key.slice(1), key[0]];
  return turned.every((id, i) => id === key[i]) ? [...key].reverse() : turned;
}

export function actData(lesson, nodeId, lang = 'en') {
  const node = nodeOf(lesson, nodeId);
  const act = node?.act; const form = formOf(act);
  if (!act || !Object.hasOwn(KEYS, form)) return null;
  const devices = new Map(list(lesson.model.devices).map((d) => [d.id, d]));
  if (form === 'line' || form === 'count') return { type: form, node: nodeId, ask: say(lesson, lang, `${nodeId}.ask`) };
  if (form === 'argument') {
    const key = keyOf(lesson, node) ?? list(act.items);
    return { type: 'argument', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(devices.get(id), lang) })) };
  }
  if (form === 'device') return { type: 'device', node: nodeId, options: list(act.options).map((id) => ({ id, label: labelOf(devices.get(id), lang) })) };
  const frames = new Map(list(lesson.model.frames).map((f) => [f.id, f]));
  return { type: 'frame', node: nodeId, options: list(act.options).map((id) => ({ id, label: labelOf(frames.get(id), lang) })) };
}

/** A typed number as the core keeps it: text, perhaps with a decimal comma. */
const asNumber = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.trim().replace(',', '.')) : NaN);

/** @param {string|number|string[]} answer a number (or its text), an option id, or item ids in order */
export function checkB5Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null) return { right: false };
  const form = formOf(node.act);
  if (form === 'argument') return { right: Array.isArray(answer) && answer.length === key.length && answer.every((id, i) => id === key[i]) };
  if (form === 'line' || form === 'count') return { right: asNumber(answer) === key };
  return { right: answer === key };
}

export function actFaults(lesson) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) {
    const act = node.act;
    if (act === undefined) continue;
    const form = formOf(act);
    if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) { out.push(fault('b5-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)); continue; }
    if (form === 'argument' && list(act.items).length < 3) out.push(fault('b5-act', node.id, `the order act of "${node.id}" needs at least three pieces`));
    if (act.type === 'transfer' && (list(act.options).length < 2 || JSON.stringify(list(act.choices)) !== JSON.stringify(list(act.options)))) out.push(fault('b5-act', node.id, `the pick at "${node.id}" lists two or more options, and lists them in "choices" for the ledger`));
    const key = keyOf(lesson, node);
    if (key === null) out.push(fault('b5-act', node.id, `the act of "${node.id}" has no single right answer the model computes`));
    if (form === 'argument' && key !== null && JSON.stringify(key) !== JSON.stringify(list(act.items))) out.push(fault('b5-act', node.id, `the order act of "${node.id}" lists its items in the document's order, which its claims give as ${key.join(', ')}`));
  }
  return out;
}
