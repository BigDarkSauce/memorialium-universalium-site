/**
 * Pattern A12: the learner's own work at a node. Pure. Every key is computed from the model (model.js), never
 * stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and A12's own form:
 *
 *   form      type      the learner                                                 key
 *   evaluate  derive    types the value of a line at given values, or of an         the value, rounded half up to
 *                       item of the worked example                                    the act's (or item's) digits
 *   order     rebuild   puts the derivation's lines in order                         the one order their citations allow
 *   rule      transfer  picks the rule of a step (a pick: practice)                  the rule the checked step uses
 *   fault     transfer  picks the first line that no longer follows once a slip     the first failing line, computed
 *                       is made (a pick: practice)                                    by checking the slipped derivation
 *
 *   actData(lesson, nodeId, lang)       -> what the page shows, with no key in it, or null
 *   checkA12Act(lesson, nodeId, answer) -> { right: boolean }
 *   answerOf(lesson, nodeId)            -> the right answer, for "Show me"
 *   actFaults(lesson)                   -> faults: the room's type, choices, exactly one computed answer, and at
 *                                          least one production act (evaluate or order) per question
 */
import { lineFault, orderOf, roundHalf } from './model.js';
import { parseExpr } from './algebra.js';
import { numbersOf } from './rows.js';
import { evaluate } from '../../core/util/expr.js';

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ evaluate: 'derive', order: 'rebuild', rule: 'transfer', fault: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['evaluate', 'order']);
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const lineOf = (model, id) => list(model?.lines).find((l) => l.id === id);
const itemOf = (model, id) => list(model?.example?.items).find((i) => i.id === id);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const sayLine = (line, lang) => line?.say?.[lang] ?? line?.say?.en ?? line?.id;

/** The model with one line slipped as the act says. */
export function slipped(model, corrupt) {
  const patch = Object.fromEntries(['lhs', 'rhs', 'cond'].filter((k) => typeof corrupt?.[k] === 'string').map((k) => [k, corrupt[k]]));
  return { ...model, lines: list(model.lines).map((l) => (l.id === corrupt?.line ? { ...l, ...patch, say: corrupt.say ?? l.say } : l)) };
}

function evaluateKey(lesson, act) {
  if (typeof act.item === 'string') {
    const item = itemOf(lesson.model, act.item);
    return item && Number.isFinite(Number(item.show)) ? Number(item.show) : null;
  }
  const line = lineOf(lesson.model, act.line);
  const side = act.side === 'lhs' ? line?.lhs : line?.rhs;
  if (typeof side !== 'string' || !act.at || typeof act.at !== 'object') return null;
  const v = evaluate(parseExpr(side), act.at);
  return typeof v === 'number' ? roundHalf(v, digitsOf(lesson, act)) : null;
}
const digitsOf = (lesson, act) => (Number.isInteger(act.digits) ? act.digits : Number.isInteger(itemOf(lesson.model, act.item)?.digits) ? itemOf(lesson.model, act.item).digits : 2);

function orderKey(lesson, act) {
  const ids = list(act.lines);
  if (ids.length < 3 || ids.some((id) => !lineOf(lesson.model, id))) return null;
  return orderOf(lesson.model, ids);
}

function ruleKey(lesson, act) {
  const line = lineOf(lesson.model, act.line);
  if (line?.kind !== 'step' || lineFault(lesson.model, line.id) !== null) return null;
  return list(act.options).filter((o) => o === line.rule).length === 1 ? line.rule : null;
}

function faultKey(lesson, act) {
  const model = lesson.model;
  if (!lineOf(model, act.corrupt?.line) || list(act.options).some((id) => lineFault(model, id) !== null || !lineOf(model, id))) return null;
  const bad = slipped(model, act.corrupt);
  const first = list(model.lines).map((l) => l.id).find((id) => list(act.options).includes(id) && lineFault(bad, id) !== null);
  return first ?? null;
}

const KEYS = Object.freeze({ evaluate: evaluateKey, order: orderKey, rule: ruleKey, fault: faultKey });

function keyOf(lesson, node) {
  const form = formOf(node?.act);
  if (!Object.hasOwn(KEYS, form)) return null;
  try { return KEYS[form](lesson, node.act); } catch (e) {
    if (e?.name === 'ExprError' || e instanceof RangeError) return null;
    throw e;
  }
}

export const answerOf = (lesson, nodeId) => keyOf(lesson, nodeOf(lesson, nodeId));

/** A start order that is never already right: the right order turned once, deterministically. */
function startOrder(key) {
  const turned = [...key.slice(2), ...key.slice(0, 2)];
  return turned.every((id, i) => id === key[i]) ? [...key].reverse() : turned;
}

export function actData(lesson, nodeId, lang = 'en') {
  const node = nodeOf(lesson, nodeId);
  const act = node?.act; const form = formOf(act);
  if (!act || !Object.hasOwn(KEYS, form)) return null;
  if (form === 'evaluate') return { type: 'evaluate', node: nodeId, ask: say(lesson, lang, `${nodeId}.ask`) };
  if (form === 'order') {
    const key = keyOf(lesson, node) ?? list(act.lines);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: sayLine(lineOf(lesson.model, id), lang) })) };
  }
  if (form === 'rule') return { type: 'rule', node: nodeId, options: list(act.options).map((id) => ({ id, label: say(lesson, lang, `rule.${id}`) })) };
  // A pick names its line by the number the sheet gives it, in words of the page's language, then the line.
  const bad = slipped(lesson.model, act.corrupt);
  const nums = numbersOf(lesson, node.question);
  return { type: 'fault', node: nodeId, options: list(act.options).map((id) => ({ id, label: `${say(lesson, lang, 'line')} ${nums[id]}: ${sayLine(lineOf(bad, id), lang)}` })) };
}

/** A typed number: digits with one decimal point or comma, a sign allowed. */
const numberOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*-?\d+(?:[.,]\d+)?\s*$/u.test(v) ? Number(v.trim().replace(',', '.')) : NaN);

/** @param {string|string[]|number} answer an option id, line ids in the learner's order, or a typed value */
export function checkA12Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null) return { right: false };
  const form = formOf(node.act);
  if (form === 'order') return { right: Array.isArray(answer) && answer.length === key.length && answer.every((id, i) => id === key[i]) };
  if (form === 'evaluate') { const x = numberOf(answer); return { right: Number.isFinite(x) && roundHalf(x, digitsOf(lesson, node.act)) === key }; }
  return { right: answer === key };
}

function placeFaults(lesson, node) {
  const form = formOf(node.act);
  if (form === 'evaluate' && typeof node.act.item === 'string' && !itemOf(lesson.model, node.act.item)) return [`asks for "${node.act.item}", which the worked example does not have`];
  if (form === 'evaluate' && typeof node.act.item !== 'string' && typeof lineOf(lesson.model, node.act.line)?.rhs !== 'string') return [`asks for the value of "${String(node.act.line)}", which is not an equation of the model`];
  return [];
}

export function actFaults(lesson) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) {
    const act = node.act;
    if (act === undefined) continue;
    const form = formOf(act);
    if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) { out.push(fault('a12-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)); continue; }
    for (const why of placeFaults(lesson, node)) out.push(fault('a12-act', node.id, `node "${node.id}" ${why}`));
    if ((form === 'rule' || form === 'fault') && list(act.options).length < 2) out.push(fault('a12-act', node.id, `the pick at "${node.id}" needs at least two options`));
    if (act.type === 'transfer' && JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act))) out.push(fault('a12-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
    if (keyOf(lesson, node) === null) out.push(fault('a12-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the model computes`));
  }
  for (const q of list(lesson?.reason?.questions)) {
    const made = list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)));
    if (!made) out.push(fault('a12-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (a value or an order); a pick alone earns no credit`));
  }
  return out;
}
