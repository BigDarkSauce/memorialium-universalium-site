/**
 * Pattern B6: the learner's own work at a node. Pure. Every key is a run of the simulator, never stored. An act
 * names the room's type (docs/rebuild/PATTERN-CONTRACT.md: `rebuild` is ordered production, `transfer` with
 * `choices` is a pick) and B6's own form:
 *
 *   form      type      the learner                                          key
 *   order     rebuild   puts the pieces in the order the procedure takes them  the plain run
 *   next      transfer  picks the step after a given one, perhaps after a slip  the run's path
 *   predict   transfer  picks what a run with a slip finds                      the run's first issue
 *   diagnose  transfer  picks the slip that produced an observed issue          the one slip whose run gives it
 *
 *   actData(lesson, nodeId, lang)      -> what the page shows, with no key in it, or null
 *   checkB6Act(lesson, nodeId, answer) -> { right: boolean }
 *   answerOf(lesson, nodeId)           -> the right answer, for "Show me"
 *   actFaults(lesson)                  -> faults: the room's type, the choices, exactly one computed answer
 */
import { simulate } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ order: 'rebuild', next: 'transfer', predict: 'transfer', diagnose: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
/** The option ids of a pick, in the order the lesson gives them. */
export const choiceIds = (act) => (formOf(act) === 'predict' ? list(act.options).map((o) => o.id) : list(act.options));

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const faultOf = (lesson, id) => list(lesson.model.faults).find((f) => f.id === id);
const stepOf = (lesson, id) => list(lesson.model.steps).find((s) => s.id === id);
const procOfFault = (lesson, f) => stepOf(lesson, f?.step)?.procedure;
const firstIssue = (run) => run.issues[0] ?? null;

function orderKey(lesson, act) {
  const run = simulate(lesson.model, { procedure: act.procedure });
  const asked = new Set(list(act.items));
  const out = [];
  for (const id of run.path) { const s = stepOf(lesson, id); for (const it of [s.removes, s.wears]) if (asked.has(it) && !out.includes(it)) out.push(it); }
  return out.length === asked.size ? out : null;
}

function nextKey(lesson, act) {
  const run = simulate(lesson.model, { procedure: act.procedure, fault: act.fault, conditions: act.conditions });
  const at = run.path.indexOf(act.after);
  if (at < 0) return null;
  const next = run.path.slice(at + 1).find((id) => stepOf(lesson, id)?.kind !== 'decide');
  return next !== undefined && list(act.options).includes(next) ? next : null;
}

function predictKey(lesson, act) {
  const f = faultOf(lesson, act.fault);
  if (!f) return null;
  const issue = firstIssue(simulate(lesson.model, { procedure: procOfFault(lesson, f), fault: f.id }));
  const right = list(act.options).filter((o) => o.kind === (issue?.kind ?? 'none'));
  return right.length === 1 ? right[0].id : null;
}

function diagnoseKey(lesson, act) {
  const right = list(act.options).filter((id) => {
    const f = faultOf(lesson, id);
    if (!f) return false;
    const issue = firstIssue(simulate(lesson.model, { procedure: procOfFault(lesson, f), fault: id }));
    return issue?.kind === act.observed?.kind && issue?.at === act.observed?.at;
  });
  return right.length === 1 ? right[0] : null;
}

const KEYS = Object.freeze({ order: orderKey, next: nextKey, predict: predictKey, diagnose: diagnoseKey });

function keyOf(lesson, node) {
  const form = formOf(node?.act);
  if (!Object.hasOwn(KEYS, form)) return null;
  try { return KEYS[form](lesson, node.act); } catch (e) {
    if (e instanceof RangeError) return null;   // a procedure or a slip the model does not have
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
  const items = new Map(list(lesson.model.items).map((i) => [i.id, i]));
  if (form === 'order') {
    const key = keyOf(lesson, node) ?? list(act.items);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(items.get(id), lang) })) };
  }
  if (form === 'next') return { type: 'next', node: nodeId, options: list(act.options).map((id) => ({ id, label: labelOf(stepOf(lesson, id), lang) })) };
  if (form === 'predict') return { type: 'predict', node: nodeId, options: list(act.options).map((o) => ({ id: o.id, label: say(lesson, lang, `issue.${o.kind}`) })) };
  return { type: 'diagnose', node: nodeId, options: list(act.options).map((id) => ({ id, label: labelOf(faultOf(lesson, id), lang) })) };
}

/** @param {string|string[]} answer an option id, or item ids in the learner's order */
export function checkB6Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null) return { right: false };
  if (formOf(node.act) === 'order') return { right: Array.isArray(answer) && answer.length === key.length && answer.every((id, i) => id === key[i]) };
  return { right: answer === key };
}

export function actFaults(lesson) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) {
    const act = node.act;
    if (act === undefined) continue;
    const form = formOf(act);
    if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) { out.push(fault('b6-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type (${Object.values(FORM_TYPE).join(', ')})`)); continue; }
    if (form === 'order' && list(act.items).length < 3) out.push(fault('b6-act', node.id, `the order act of "${node.id}" needs at least three pieces`));
    if (form !== 'order' && list(act.options).length < 2) out.push(fault('b6-act', node.id, `the act of "${node.id}" needs at least two options`));
    if (act.type === 'transfer' && JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act))) out.push(fault('b6-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
    if (keyOf(lesson, node) === null) out.push(fault('b6-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the simulator computes`));
  }
  return out;
}
