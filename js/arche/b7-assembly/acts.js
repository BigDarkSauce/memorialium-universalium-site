/**
 * Pattern B7: the learner's own work at a node. Pure. Every key is computed by the model (model.js), never
 * stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and B7's own form:
 *
 *   form         type      the learner                                                       key
 *   order        rebuild   puts the assembly steps in an order that keeps every dependency   any valid order is right;
 *                                                                                          the shown key is one of them
 *   reading      derive    types a reading of `case`: rt, current, drop or across `part`,     the simulator, to `digits`
 *                          or the ratio of its current to that of `versus`
 *   misassemble  transfer  predicts what the meter does when the fault of `case` is made     the simulator: zero, same,
 *                          (practice)                                                        more or less than assembled
 *   diagnose     transfer  picks the open part from the readings across each part (practice) the part the applied voltage
 *                                                                                          stands across
 *
 *   actData(lesson, nodeId, lang)        -> what the page shows, with no key in it, or null
 *   checkB7Act(lesson, nodeId, answer)   -> { right: boolean }
 *   answerOf(lesson, nodeId)             -> the right answer (step ids, a number, an option id), or null
 *   actFaults(lesson, claims)            -> faults: the room's type, exactly one computed answer, and at least one
 *                                           production act per question
 */
import { simulate, validOrder, orderKey, caseOf, numbersIn, toNumber } from './model.js';
import { eq } from '../a4-transformation/rational.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ order: 'rebuild', reading: 'derive', misassemble: 'transfer', diagnose: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['order', 'reading']);
export const READINGS = Object.freeze(['rt', 'current', 'drop', 'across', 'ratio']);
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const stepOf = (lesson, id) => list(lesson.model.assembly?.steps).find((s) => s.id === id);
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;

/** The base case of a case: its circuit, assembled with no fault. */
export function baseOf(model, caseId) {
  const k = caseOf(model, caseId);
  return list(model.cases).find((x) => x.circuit === k?.circuit && x.fault === null) ?? null;
}

/** A reading of a case as a rational, or null when the model does not know it (no voltage stated, an open loop's rt). */
export function readingOf(model, act) {
  const r = simulate(model, act.case);
  if (act.quantity === 'ratio') return r.ratio(simulate(model, act.versus));
  if (act.quantity === 'rt' || act.quantity === 'current') return r[act.quantity];
  return (act.quantity === 'drop' ? r.drops : r.across)[act.part] ?? null;
}

function orderKeyOf(lesson, act) {
  const all = list(lesson.model.assembly?.steps).map((s) => s.id);
  const ids = list(act.steps);
  if (ids.length < 3 || ids.length !== all.length || all.some((id) => !ids.includes(id))) return null;
  return orderKey(lesson.model);
}

function readingKey(lesson, act) {
  if (!READINGS.includes(act.quantity)) return null;
  const v = readingOf(lesson.model, act);
  return v === null ? null : toNumber(v);
}

/** What the meter does under the fault, compared with the assembled loop. */
function misassembleKey(lesson, act) {
  const base = baseOf(lesson.model, act.case);
  if (!base) return null;
  const after = simulate(lesson.model, act.case).current; const before = simulate(lesson.model, base.id).current;
  if (after === null || before === null) return null;
  const k = toNumber(after) === 0 ? 'zero' : eq(after, before) ? 'same' : toNumber(after) > toNumber(before) ? 'more' : 'less';
  return list(act.options).includes(k) ? k : null;
}

/** The open part: the one part the applied voltage stands across. */
function diagnoseKey(lesson, act) {
  const r = simulate(lesson.model, act.case);
  if (r.volts === null) return null;
  const hits = Object.entries(r.across).filter(([, v]) => v !== null && eq(v, r.volts)).map(([id]) => id);
  return hits.length === 1 && list(act.options).includes(hits[0]) ? hits[0] : null;
}

const KEYS = Object.freeze({ order: orderKeyOf, reading: readingKey, misassemble: misassembleKey, diagnose: diagnoseKey });

function keyOf(lesson, node) {
  const form = formOf(node?.act);
  if (!Object.hasOwn(KEYS, form)) return null;
  try {
    const k = KEYS[form](lesson, node.act);
    return k === undefined || (typeof k === 'number' && !isNum(k)) ? null : k;
  } catch (e) {
    if (e instanceof RangeError || e instanceof TypeError) return null;
    throw e;
  }
}

export const answerOf = (lesson, nodeId) => keyOf(lesson, nodeOf(lesson, nodeId));

/** A start order that is never already valid: the canonical order turned so the closing step comes first. */
function startOrder(lesson, key) {
  const turned = [key.at(-1), ...key.slice(0, -1)];
  return validOrder(lesson.model, turned) ? [...key].reverse() : turned;
}

export function actData(lesson, nodeId, lang = 'en') {
  const node = nodeOf(lesson, nodeId);
  const act = node?.act; const form = formOf(act);
  if (!act || !Object.hasOwn(KEYS, form)) return null;
  if (form === 'order') {
    const key = keyOf(lesson, node) ?? list(act.steps);
    return { type: 'order', node: nodeId, items: startOrder(lesson, key).map((id) => ({ id, label: labelOf(stepOf(lesson, id), lang) })) };
  }
  if (form === 'misassemble' || form === 'diagnose') {
    const part = (id) => list(lesson.model.circuits).flatMap((c) => list(c.parts)).find((p) => p.id === id);
    const optionLabel = (id) => (form === 'diagnose' ? labelOf(part(id), lang) : say(lesson, lang, `choice.${id}`));
    return { type: form, node: nodeId, ask: say(lesson, lang, `${nodeId}.ask`), options: list(act.options).map((id) => ({ id, label: optionLabel(id) })) };
  }
  return { type: 'number', node: nodeId, form, ask: say(lesson, lang, `${nodeId}.ask`), digits: isNum(act.digits) ? act.digits : 0 };
}

const numberOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*\d+(?:[.,]\d+)?\s*$/u.test(v) ? Number(v.trim().replace(',', '.')) : NaN);
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : null);

/** @param {string|string[]|number} answer step ids in the learner's order, a typed number, or an option id */
export function checkB7Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null || answer === null || answer === undefined) return { right: false };
  const form = formOf(node.act);
  if (form === 'order') return { right: validOrder(lesson.model, asOrder(answer)) };
  if (form === 'misassemble' || form === 'diagnose') return { right: answer === key };
  const n = numberOf(answer);
  const digits = isNum(node.act.digits) ? node.act.digits : 0;
  const shown = Math.round(key * 10 ** digits) / 10 ** digits;
  // The reading is the key rounded half up to the shown digits; a number near it is not that reading.
  return { right: isNum(n) && Math.abs(n - shown) < 1e-9 };
}

/** The steps placed before a step they depend on (the room marks them). */
export function misplacedOf(lesson, order) {
  if (!Array.isArray(order)) return [];
  const at = new Map(order.map((id, i) => [id, i]));
  return order.filter((id) => list(stepOf(lesson, id)?.after).some((a) => !at.has(a) || at.get(a) > at.get(id)));
}

/** The numbers an act may show in its ask: what its node's quotes state. */
export function askNumbers(lesson, node, claims) {
  return new Set([node.claim, ...list(node.also)].flatMap((id) => numbersIn(claims.get(id)?.quote)));
}

function nodeActFaults(lesson, node) {
  const act = node.act; const form = formOf(act);
  if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) return [fault('b7-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)];
  const out = [];
  if (act.type === 'transfer' && JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act))) out.push(fault('b7-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
  if (keyOf(lesson, node) === null) out.push(fault('b7-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the model computes`));
  return out;
}

export function actFaults(lesson) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) if (node.act !== undefined) out.push(...nodeActFaults(lesson, node));
  for (const q of list(lesson?.reason?.questions)) {
    const made = list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)));
    if (!made) out.push(fault('b7-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (an order or a typed reading); a pick alone earns no credit`));
  }
  return out;
}
