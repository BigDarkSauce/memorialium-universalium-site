/**
 * Pattern A5: the learner's own work at a node. Pure. Every key is computed by the model (model.js), never
 * stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and A5's own form:
 *
 *   form     type      the learner                                                    key
 *   order    rebuild   puts the cycle's legs in order, from the start state           the loop the legs make
 *   corner   derive    types a corner's value (`state`, axis `y` or `x`) for `case`   the exact number, to `digits`
 *   eta      derive    types the cycle's efficiency in percent for `case`             W / QH, to `digits`
 *   work     derive    types the net work per cycle for `case`                        QH − QC, to `digits`
 *   verdict  transfer  says whether a `claimed` efficiency can be (practice)          valid when it is not above η
 *   broken   transfer  picks the leg that breaks its law in a drawing with one        the one leg whose law fails
 *                      corner moved (`move`: { state, x?, y? }, names) (practice)
 *
 *   actData(lesson, nodeId, lang)        -> what the page shows, with no key in it, or null
 *   checkA5Act(lesson, nodeId, answer)   -> { right: boolean }
 *   answerOf(lesson, nodeId)             -> the right answer (leg ids, a number, an option id), or null
 *   movedModel(model, move)              -> the model with one corner moved (the broken drawing)
 *   actFaults(lesson, claims)            -> faults
 */
import { loopOf, runOf, quantityOf, lawHolds, numbersIn } from './model.js';
import { toNumber } from '../a4-transformation/rational.js';
import { sameShown } from '../_shared/rules.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ order: 'rebuild', corner: 'derive', eta: 'derive', work: 'derive', verdict: 'transfer', broken: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const NUMBER_FORMS = Object.freeze(['corner', 'eta', 'work']);
export const PRODUCTION_FORMS = Object.freeze(['order', ...NUMBER_FORMS]);
export const VERDICTS = Object.freeze(['valid', 'invalid']);
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const legOf = (model, id) => list(model.legs).find((l) => l.id === id);
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;

export function movedModel(model, move) {
  return { ...model, states: list(model.states).map((s) => (s.id === move?.state ? { ...s, ...(move.x ? { x: move.x } : {}), ...(move.y ? { y: move.y } : {}) } : s)) };
}

function orderKey(lesson, act) {
  const loop = loopOf(lesson.model);
  const ids = list(act.legs);
  if (!loop || ids.length < 3 || new Set(ids).size !== ids.length || ids.some((id) => !loop.includes(id))) return null;
  return loop.filter((id) => ids.includes(id));
}

function cornerKey(lesson, act) {
  const run = runOf(lesson.model, act.case);
  const s = run.states[act.state];
  return s ? toNumber(act.axis === 'x' ? s.x : s.y) : NaN;
}

const etaKey = (lesson, act) => quantityOf(runOf(lesson.model, act.case), 'eta');
const workKey = (lesson, act) => quantityOf(runOf(lesson.model, act.case), 'W');

function verdictKey(lesson, act) {
  if (!isNum(act.claimed) || JSON.stringify(list(act.options)) !== JSON.stringify(VERDICTS)) return null;
  const eta = quantityOf(runOf(lesson.model, act.case), 'eta');
  return act.claimed <= eta + 1e-9 ? 'valid' : 'invalid';
}

function brokenKey(lesson, act) {
  const moved = movedModel(lesson.model, act.move);
  const run = runOf(moved, act.case);
  const wrong = list(moved.legs).filter((l) => !lawHolds(l, run.states[l.from], run.states[l.to])).map((l) => l.id);
  return wrong.length === 1 && list(act.options).includes(wrong[0]) ? wrong[0] : null;
}

const KEYS = Object.freeze({ order: orderKey, corner: cornerKey, eta: etaKey, work: workKey, verdict: verdictKey, broken: brokenKey });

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

/** A start order that is never already right: the right order turned once, deterministically. */
function startOrder(key) {
  const turned = [...key.slice(1), key[0]];
  return turned.every((id, i) => id === key[i]) ? [...key].reverse() : turned;
}

export function actData(lesson, nodeId, lang = 'en') {
  const node = nodeOf(lesson, nodeId);
  const act = node?.act; const form = formOf(act);
  if (!act || !Object.hasOwn(KEYS, form)) return null;
  if (form === 'order') {
    const key = keyOf(lesson, node) ?? list(act.legs);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(legOf(lesson.model, id), lang) })) };
  }
  if (form === 'verdict') return { type: 'pick', node: nodeId, ask: say(lesson, lang, `${nodeId}.ask`), options: VERDICTS.map((id) => ({ id, label: say(lesson, lang, `opt.${id}`) })) };
  if (form === 'broken') return { type: 'pick', node: nodeId, ask: say(lesson, lang, `${nodeId}.ask`), options: list(act.options).map((id) => ({ id, label: labelOf(legOf(lesson.model, id), lang) })) };
  return { type: 'number', node: nodeId, form, ask: say(lesson, lang, `${nodeId}.ask`), digits: isNum(act.digits) ? act.digits : 0 };
}

const numberOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*-?\d+(?:[.,]\d+)?\s*%?\s*$/u.test(v) ? Number(v.trim().replace('%', '').trim().replace(',', '.')) : NaN);
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : null);

/** @param {string|string[]|number} answer leg ids in the learner's order, a typed number, or an option id */
export function checkA5Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null || answer === null || answer === undefined) return { right: false };
  const form = formOf(node.act);
  if (form === 'order') {
    const order = asOrder(answer);
    return { right: Array.isArray(order) && order.length === key.length && order.every((id, i) => id === key[i]) };
  }
  if (form === 'verdict' || form === 'broken') return { right: answer === key };
  const n = numberOf(answer);
  const digits = isNum(node.act.digits) ? node.act.digits : 0;
  return { right: isNum(n) && sameShown(String(n), key, digits) };
}

function nodeActFaults(lesson, node, claims) {
  const act = node.act; const form = formOf(act);
  if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) return [fault('a5-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)];
  const out = [];
  const cited = [node.claim, ...list(node.also)].map((id) => claims.get(id));
  const want = form === 'verdict' ? VERDICTS : choiceIds(act);
  if (act.type === 'transfer' && JSON.stringify(list(act.choices)) !== JSON.stringify(want)) out.push(fault('a5-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
  if (form === 'broken' && !cited.some((c) => c?.provenance === 'ILLUSTRATION')) out.push(fault('a5-act', node.id, `the moved drawing at "${node.id}" is the lesson's own: its node must cite an ILLUSTRATION claim`));
  if (form === 'verdict' && !cited.flatMap((c) => numbersIn(c?.quote)).includes(act.claimed)) out.push(fault('a5-act', node.id, `the claim judged at "${node.id}" (${act.claimed}) is stated by no quote of its node`));
  if (keyOf(lesson, node) === null) out.push(fault('a5-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the model computes`));
  return out;
}

export function actFaults(lesson, claims = new Map()) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) if (node.act !== undefined) out.push(...nodeActFaults(lesson, node, claims));
  for (const q of list(lesson?.reason?.questions)) {
    const made = list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)));
    if (!made) out.push(fault('a5-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (an order or a typed value); a pick alone earns no credit`));
  }
  return out;
}
