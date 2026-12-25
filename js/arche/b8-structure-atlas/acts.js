/**
 * Pattern B8: the learner's own work at a node. Pure. Every key is computed from the model (model.js): the
 * measured structure, the ladder of levels, or a site's place against the membrane slab. Never stored.
 *
 *   form      type      the learner                                              key
 *   ratio     derive    types how many times one measured size is another          measured[num] / measured[den]
 *   distance  derive    types a measured distance between two sites, in nm         measured[of]
 *   order     rebuild   puts the levels in order, from what holds to what is held  the ladder (each inside the one before)
 *   side      transfer  picks where a site stands against the membrane (practice)  sideOf(site)
 *   part      transfer  names the lit place from a short list (practice)           the act's site
 *
 *   actData(lesson, nodeId, lang) -> what the page shows, no key in it, or null
 *   checkB8Act(lesson, nodeId, answer) -> { right }
 *   answerOf(lesson, nodeId) -> the key, or null
 *   actFaults(lesson) -> faults: the room's type, exactly one computed key, a production act per question
 */
import { ladderOf, sizeOf, sideOf } from './model.js';
import { sameShown } from '../_shared/rules.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ ratio: 'derive', distance: 'derive', order: 'rebuild', side: 'transfer', part: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['ratio', 'distance', 'order']);
export const SIDES = Object.freeze({ 'o.lumen': 'lumen', 'o.middle': 'middle', 'o.stroma': 'stroma' });
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;

const KEYS = Object.freeze({
  ratio: (m, act) => sizeOf(m, act.num) / sizeOf(m, act.den),
  distance: (m, act) => sizeOf(m, act.of),
  order: (m, act) => {
    const ladder = ladderOf(m);
    const asked = list(act.levels);
    if (!ladder || asked.length < 3) return null;
    return ladder.filter((id) => asked.includes(id)).length === asked.length ? ladder.filter((id) => asked.includes(id)) : null;
  },
  side: (m, act) => {
    const where = sideOf(m, act.site);
    const right = choiceIds(act).filter((o) => SIDES[o] === where);
    return right.length === 1 ? right[0] : null;
  },
  part: (m, act) => (choiceIds(act).includes(act.site) && list(m.sites).some((s) => s.id === act.site) ? act.site : null),
});

function keyOf(lesson, node) {
  const form = formOf(node?.act);
  if (!Object.hasOwn(KEYS, form)) return null;
  const k = KEYS[form](lesson.model, node.act);
  return k === undefined || (typeof k === 'number' && !isNum(k)) ? null : k;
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
    const key = keyOf(lesson, node) ?? list(act.levels);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(list(m.levels).find((l) => l.id === id), lang) })) };
  }
  if (form === 'side') return { type: 'pick', node: nodeId, options: choiceIds(act).map((id) => ({ id, label: say(lesson, lang, id) })) };
  if (form === 'part') return { type: 'pick', node: nodeId, options: choiceIds(act).map((id) => ({ id, label: labelOf(list(m.sites).find((s) => s.id === id), lang) })) };
  return { type: 'number', node: nodeId, form, ask: say(lesson, lang, `${nodeId}.ask`), digits: isNum(act.digits) ? act.digits : 1 };
}

const numberOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*\d+(?:[.,]\d+)?\s*$/u.test(v) ? Number(v.trim().replace(',', '.')) : NaN);
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : null);

export function checkB8Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null || answer === null || answer === undefined) return { right: false };
  const form = formOf(node.act);
  if (form === 'order') { const o = asOrder(answer); return { right: Array.isArray(o) && o.length === key.length && o.every((id, i) => id === key[i]) }; }
  if (form === 'side' || form === 'part') return { right: answer === key };
  const n = numberOf(answer);
  // Right when it is the key as the page shows it: both rounded half up to the act's own digits.
  return { right: isNum(n) && sameShown(String(n), key, isNum(node.act.digits) ? node.act.digits : 1) };
}

function nodeActFaults(lesson, node) {
  const act = node.act; const form = formOf(act);
  if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) return [fault('b8-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)];
  const out = [];
  if (act.type === 'transfer' && JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act))) out.push(fault('b8-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
  if (keyOf(lesson, node) === null) out.push(fault('b8-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the model computes`));
  return out;
}

export function actFaults(lesson) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) if (node.act !== undefined) out.push(...nodeActFaults(lesson, node));
  for (const q of list(lesson?.reason?.questions)) {
    if (!list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)))) out.push(fault('b8-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (an order or a typed number); a pick alone earns no credit`));
  }
  return out;
}
