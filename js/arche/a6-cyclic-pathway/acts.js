/**
 * Pattern A6: the learner's own work at a node. Pure. Every key is computed by the model (model.js), never stored.
 *
 *   form     type      the learner                                                   key
 *   order    rebuild   puts the listed steps in the ring's order                     chainOf, from the carrier's uptake
 *   count    derive    types what `turns` turns take in / give out / spend (`of`)    ledgerOf(turns)[kind][of], exact
 *   atoms    derive    types the element on one side of a step, per `turns` turns     Σ count × atoms, scaled
 *   carrier  transfer  picks the species the ring makes again (practice)            carrierOf, if net zero and offered
 *   fault    transfer  picks the step of a worked ring that loses the element (practice)  the one unbalanced step
 *
 *   actData(lesson, nodeId, lang) -> what the page shows, no key in it      answerOf(lesson, nodeId) -> the key
 *   checkA6Act(lesson, nodeId, answer) -> { right }                          actFaults(lesson, claims) -> faults
 */
import { chainOf, ledgerOf, carrierOf, elementOn, stepFaults } from './model.js';
import { rat, mul, div, toNumber } from '../a4-transformation/rational.js';
import { numbersIn } from '../a4-transformation/model.js';
import { sameShown } from '../_shared/rules.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ order: 'rebuild', count: 'derive', atoms: 'derive', carrier: 'transfer', fault: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['order', 'count', 'atoms']);
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const stepOf = (model, id) => list(model.steps).find((s) => s.id === id);
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;

function orderKey(lesson, act) {
  const chain = chainOf(lesson.model);
  const ids = list(act.steps);
  if (!chain || ids.length < 3 || new Set(ids).size !== ids.length || ids.length !== chain.length || ids.some((id) => !chain.includes(id))) return null;
  return chain;
}

function countKey(lesson, act) {
  if (!Number.isInteger(act.turns) || act.turns < 1 || !['fed', 'made', 'uses'].includes(act.kind)) return null;
  const v = ledgerOf(lesson.model, act.turns)[act.kind][act.of];
  return isNum(v) ? v : null;
}

function atomsKey(lesson, act) {
  const step = stepOf(lesson.model, act.step);
  if (!step || !['in', 'out'].includes(act.side) || !Number.isInteger(act.turns) || act.turns < 1) return null;
  return toNumber(mul(elementOn(lesson.model, step[act.side]), div(rat(act.turns), rat(lesson.model.basis))));
}

function carrierKey(lesson, act) {
  const c = carrierOf(lesson.model);
  const net = c ? ledgerOf(lesson.model, lesson.model.basis).net[c] : NaN;
  return c && net === 0 && list(act.options).includes(c) ? c : null;
}

/** The worked ring is the model with the working's steps put in; exactly one step of it must lose the element. */
function faultKey(lesson, act) {
  const worked = { ...lesson.model, steps: list(lesson.model.steps).map((s) => ({ ...s, ...(act.working?.[s.id] ?? {}) })) };
  const bad = [...new Set(stepFaults(worked).filter((f) => f.code === 'a6-balance').map((f) => f.id))];
  return bad.length === 1 && list(act.options).includes(bad[0]) ? bad[0] : null;
}

const KEYS = Object.freeze({ order: orderKey, count: countKey, atoms: atomsKey, carrier: carrierKey, fault: faultKey });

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

/** A start order that is never already right: the right order turned once. */
const startOrder = (key) => [...key.slice(1), key[0]];

export function actData(lesson, nodeId, lang = 'en') {
  const node = nodeOf(lesson, nodeId);
  const act = node?.act; const form = formOf(act);
  if (!act || !Object.hasOwn(KEYS, form)) return null;
  const m = lesson.model;
  if (form === 'order') {
    const key = keyOf(lesson, node) ?? list(act.steps);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(stepOf(m, id), lang) })) };
  }
  const ask = say(lesson, lang, `${nodeId}.ask`);
  if (form === 'carrier') return { type: 'pick', node: nodeId, ask, options: list(act.options).map((id) => ({ id, label: labelOf(list(m.species).find((s) => s.id === id), lang) })) };
  if (form === 'fault') return { type: 'pick', node: nodeId, ask, options: list(act.options).map((id) => ({ id, label: labelOf(stepOf(m, id), lang) })) };
  return { type: 'number', node: nodeId, form, ask, digits: isNum(act.digits) ? act.digits : 0 };
}

const numberOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*\d+(?:[.,]\d+)?\s*$/u.test(v) ? Number(v.trim().replace(',', '.')) : NaN);
export const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : null);

export function checkA6Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null || answer === null || answer === undefined) return { right: false };
  const form = formOf(node.act);
  if (form === 'order') {
    const order = asOrder(answer);
    return { right: Array.isArray(order) && order.length === key.length && order.every((id, i) => id === key[i]) };
  }
  if (form === 'carrier' || form === 'fault') return { right: answer === key };
  const n = numberOf(answer);
  const digits = isNum(node.act.digits) ? node.act.digits : 0;
  return { right: isNum(n) && sameShown(String(n), key, digits) };
}

/** The numbers an ask may show: its act's own (the turns) and what its node's quotes state. */
export function askNumbers(node, claims) {
  const own = [node.act?.turns].filter(isNum);
  return new Set([...own, ...[node.claim, ...list(node.also)].flatMap((id) => numbersIn(claims.get(id)?.quote))]);
}

function nodeActFaults(lesson, node, claims) {
  const act = node.act; const form = formOf(act);
  if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) return [fault('a6-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)];
  const out = [];
  const cited = [node.claim, ...list(node.also)].map((id) => claims.get(id));
  if (act.type === 'transfer' && JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act))) out.push(fault('a6-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
  if (form === 'fault' && !cited.some((c) => c?.provenance === 'ILLUSTRATION')) out.push(fault('a6-act', node.id, `the working at "${node.id}" is the lesson's own: its node must cite an ILLUSTRATION claim`));
  if (keyOf(lesson, node) === null) out.push(fault('a6-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the model computes`));
  return out;
}

export function actFaults(lesson, claims = new Map()) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) if (node.act !== undefined) out.push(...nodeActFaults(lesson, node, claims));
  for (const q of list(lesson?.reason?.questions)) {
    if (!list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)))) out.push(fault('a6-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (an order or a typed count); a pick alone earns no credit`));
  }
  return out;
}
