/**
 * Pattern A11: the learner's own work at a node. Pure. Every key is computed by propagation (model.js), never
 * stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and A11's own form:
 *
 *   form   type      the learner                                                  key
 *   order  rebuild   puts the variables of a chain in order, from cause to effect  the one path from `from` to `to`
 *   count  derive    types how many of `among` move `want` after `set`             a number, from propagation
 *   sign   transfer  picks how `target` moves after `set` (a pick: practice)      the option of the computed direction
 *   cut    transfer  picks the one link whose cut spares `stop` but not `keep`    the one option that does
 *
 *   actData(lesson, nodeId, lang)       -> what the page shows, with no key in it, or null
 *   checkA11Act(lesson, nodeId, answer) -> { right: boolean }
 *   answerOf(lesson, nodeId)            -> the right answer, for "Show me"
 *   actFaults(lesson)                   -> faults: the room's type, choices, exactly one computed answer,
 *                                          and at least one production act (order or count) per question
 */
import { propagate, pathsBetween } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ order: 'rebuild', count: 'derive', sign: 'transfer', cut: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['order', 'count']);
const SIGN_OPTION = Object.freeze({ 'o.up': 'up', 'o.down': 'down', 'o.mixed': 'mixed' });
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const varOf = (lesson, id) => list(lesson.model.vars).find((v) => v.id === id);
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;

function orderKey(lesson, act) {
  const paths = pathsBetween(lesson.model, act.from, act.to);
  return paths.length === 1 && paths[0].length >= 3 ? paths[0] : null;
}

function countKey(lesson, act) {
  if (!['up', 'down'].includes(act.want) || list(act.among).length < 3) return null;
  const moved = propagate(lesson.model, { set: act.set, cut: act.cut });
  if (list(act.among).some((id) => moved[id] === undefined)) return null;
  return list(act.among).filter((id) => moved[id] === act.want).length;
}

function signKey(lesson, act) {
  const dir = propagate(lesson.model, { set: act.set, cut: act.cut })[act.target];
  const right = list(act.options).filter((o) => SIGN_OPTION[o] === dir);
  return right.length === 1 ? right[0] : null;
}

function cutKey(lesson, act) {
  const links = new Set(list(lesson.model.links).map((l) => l.id));
  const right = list(act.options).filter((id) => {
    if (!links.has(id)) return false;
    const after = propagate(lesson.model, { set: act.set, cut: [id] });
    return after[act.stop] === 'none' && after[act.keep] !== 'none';
  });
  return right.length === 1 ? right[0] : null;
}

const KEYS = Object.freeze({ order: orderKey, count: countKey, sign: signKey, cut: cutKey });

function keyOf(lesson, node) {
  const form = formOf(node?.act);
  if (!Object.hasOwn(KEYS, form)) return null;
  try { return KEYS[form](lesson, node.act); } catch (e) {
    if (e instanceof RangeError) return null;   // a variable the model does not have
    throw e;
  }
}

export const answerOf = (lesson, nodeId) => keyOf(lesson, nodeOf(lesson, nodeId));

/** A start order that is never already right: the right order turned once, deterministically. */
function startOrder(key) {
  const turned = [...key.slice(2), ...key.slice(0, 2)];
  return turned.every((id, i) => id === key[i]) ? [...key].reverse() : turned;
}

const linkLabel = (lesson, id, lang) => {
  const l = list(lesson.model.links).find((x) => x.id === id);
  return l ? `${labelOf(varOf(lesson, l.from), lang)} → ${labelOf(varOf(lesson, l.to), lang)}` : id;
};

export function actData(lesson, nodeId, lang = 'en') {
  const node = nodeOf(lesson, nodeId);
  const act = node?.act; const form = formOf(act);
  if (!act || !Object.hasOwn(KEYS, form)) return null;
  if (form === 'order') {
    const key = keyOf(lesson, node) ?? [];
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(varOf(lesson, id), lang) })) };
  }
  if (form === 'count') return { type: 'count', node: nodeId, ask: say(lesson, lang, `${nodeId}.ask`) };
  if (form === 'sign') return { type: 'sign', node: nodeId, options: list(act.options).map((id) => ({ id, label: say(lesson, lang, `opt.${SIGN_OPTION[id] ?? id}`) })) };
  return { type: 'cut', node: nodeId, options: list(act.options).map((id) => ({ id, label: linkLabel(lesson, id, lang) })) };
}

/** A typed count: digits only, spaces around allowed. */
const countOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*\d+\s*$/u.test(v) ? Number(v.trim()) : NaN);

/** @param {string|string[]|number} answer an option id, variable ids in the learner's order, or a typed count */
export function checkA11Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null) return { right: false };
  const form = formOf(node.act);
  if (form === 'order') return { right: Array.isArray(answer) && answer.length === key.length && answer.every((id, i) => id === key[i]) };
  if (form === 'count') return { right: countOf(answer) === key };
  return { right: answer === key };
}

export function actFaults(lesson) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) {
    const act = node.act;
    if (act === undefined) continue;
    const form = formOf(act);
    if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) { out.push(fault('a11-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)); continue; }
    if ((form === 'sign' || form === 'cut') && list(act.options).length < 2) out.push(fault('a11-act', node.id, `the pick at "${node.id}" needs at least two options`));
    if (act.type === 'transfer' && JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act))) out.push(fault('a11-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
    if (keyOf(lesson, node) === null) out.push(fault('a11-act', node.id, `the act of "${node.id}" does not have exactly one right answer that propagation computes`));
  }
  for (const q of list(lesson?.reason?.questions)) {
    const made = list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)));
    if (!made) out.push(fault('a11-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (an order or a count); a pick alone earns no credit`));
  }
  return out;
}
