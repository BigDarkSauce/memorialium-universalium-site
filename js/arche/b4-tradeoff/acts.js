/**
 * Pattern B4: the learner's own work at a node. Pure. Every key is computed by the evaluator (model.js), never
 * stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and B4's own form:
 *
 *   form       type      the learner                                                     key
 *   rank       rebuild   orders `among` by the weighting `by` (criteria, first decides)    rankBy(...).order (a strict order of 3+)
 *   count      derive    types how many of `among` the document puts at `level` on `criterion`   a number (a blank cell is not counted)
 *   cell       transfer  picks the level the document gives one cell, or "not stated"      the cell's level, or l.unknown
 *   bearer     transfer  picks the stakeholder who gains or loses under `option`         the one stakeholder with that effect
 *   dominated  transfer  picks the option of `among` another beats everywhere, or "none"   from compareOptions over `among`
 *
 * rank and count are production (credit toward "secure"); the picks are practice. A pick over a closed list is
 * recognition, so B4 does not dress one up as typing.
 *
 *   actData(lesson, nodeId, lang) -> what the page shows, with no key in it, or null
 *   checkB4Act(lesson, nodeId, answer) -> { right }   answerOf(lesson, nodeId) -> the right answer
 *   actFaults(lesson) -> faults
 */
import { rankBy, levelOf, effectsOf, compareOptions, LEVELS } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ rank: 'rebuild', count: 'derive', cell: 'transfer', bearer: 'transfer', dominated: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['rank', 'count']);
export const LEVEL_OPTIONS = Object.freeze(['l.low', 'l.some', 'l.high', 'l.unknown']);
export const NONE = 'o.none';
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const amongOf = (lesson, act) => (list(act.among).length ? list(act.among) : list(lesson.model.options).map((o) => o.id));
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const optionOf = (lesson, id) => list(lesson.model.options).find((o) => o.id === id);
const holderOf = (lesson, id) => list(lesson.model.stakeholders).find((s) => s.id === id);

function rankKey(lesson, act) {
  const among = amongOf(lesson, act);
  if (among.length < 3 || list(act.by).length === 0) return null;
  return rankBy(lesson.model, act.by, among).order;
}

function countKey(lesson, act) {
  const at = LEVELS.indexOf(act.level);
  const among = amongOf(lesson, act);
  if (at < 0 || among.length < 3 || !list(lesson.model.criteria).some((k) => k.id === act.criterion)) return null;
  return among.filter((o) => levelOf(lesson.model, o, act.criterion) === at).length;
}

function cellKey(lesson, act) {
  if (!optionOf(lesson, act.option) || !list(lesson.model.criteria).some((k) => k.id === act.criterion)) return null;
  const at = levelOf(lesson.model, act.option, act.criterion);
  const want = at === null ? 'l.unknown' : `l.${LEVELS[at]}`;
  return list(act.options).includes(want) ? want : null;
}

function bearerKey(lesson, act) {
  if (!optionOf(lesson, act.option) || !['gain', 'lose'].includes(act.dir)) return null;
  const who = new Set(effectsOf(lesson.model, act.option)[act.dir]);
  const right = list(act.options).filter((id) => who.has(id));
  return right.length === 1 ? right[0] : null;
}

function dominatedKey(lesson, act) {
  const among = list(act.options).filter((id) => id !== NONE);
  if (among.length < 2 || !list(act.options).includes(NONE)) return null;
  const beaten = new Set();
  for (let i = 0; i < among.length; i += 1) for (let j = i + 1; j < among.length; j += 1) {
    const r = compareOptions(lesson.model, among[i], among[j]);
    if (r === 'unknown') return null;            // the document leaves the pair open: no key, never a guess
    if (r === 'a') beaten.add(among[j]);
    if (r === 'b') beaten.add(among[i]);
  }
  if (beaten.size > 1) return null;
  return beaten.size === 1 ? [...beaten][0] : NONE;
}

const KEYS = Object.freeze({ rank: rankKey, count: countKey, cell: cellKey, bearer: bearerKey, dominated: dominatedKey });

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

function optionLabel(lesson, id, lang) {
  if (id === NONE) return say(lesson, lang, 'opt.none');
  if (LEVEL_OPTIONS.includes(id)) return say(lesson, lang, `opt.${id.slice(2)}`);
  return labelOf(optionOf(lesson, id) ?? holderOf(lesson, id), lang);
}

export function actData(lesson, nodeId, lang = 'en') {
  const node = nodeOf(lesson, nodeId);
  const act = node?.act; const form = formOf(act);
  if (!act || !Object.hasOwn(KEYS, form)) return null;
  if (form === 'rank') {
    const key = keyOf(lesson, node) ?? amongOf(lesson, act);
    return { type: 'rank', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(optionOf(lesson, id), lang) })) };
  }
  if (form === 'count') return { type: 'count', node: nodeId, ask: say(lesson, lang, `${nodeId}.ask`) };
  return { type: form, node: nodeId, options: list(act.options).map((id) => ({ id, label: optionLabel(lesson, id, lang) })) };
}

const countOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*\d+\s*$/u.test(v) ? Number(v.trim()) : NaN);

/** @param {string|string[]|number} answer an option id, option ids in the learner's order, or a typed count */
export function checkB4Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null) return { right: false };
  const form = formOf(node.act);
  if (form === 'rank') return { right: Array.isArray(answer) && answer.length === key.length && answer.every((id, i) => id === key[i]) };
  if (form === 'count') return { right: countOf(answer) === key };
  return { right: answer === key };
}

export function actFaults(lesson) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) {
    const act = node.act;
    if (act === undefined) continue;
    const form = formOf(act);
    if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) { out.push(fault('b4-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)); continue; }
    if (act.type === 'transfer' && (list(act.options).length < 2 || JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act)))) out.push(fault('b4-act', node.id, `the pick at "${node.id}" needs two or more options, listed in "choices" for the ledger`));
    if (keyOf(lesson, node) === null) out.push(fault('b4-act', node.id, `the act of "${node.id}" does not have exactly one right answer the evaluator computes`));
  }
  for (const q of list(lesson?.reason?.questions)) {
    const made = list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)));
    if (!made) out.push(fault('b4-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (a rank or a count); a pick alone earns no credit`));
  }
  return out;
}
