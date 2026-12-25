/**
 * Pattern A8: the learner's own work at a node. Pure. Every key is computed by the model (model.js), never
 * stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md), A8's own form, and its case:
 *
 *   form   type      the learner                                                   key
 *   way    transfer  picks which way the flux runs (a pick: practice)              from the sides' values
 *   order  rebuild   puts the listed layers in order of resistance, largest first   from thickness over coefficient
 *   flux   derive    types the flux per area (after a what-if `set`)               difference over total resistance
 *   rate   derive    types the flux through the whole area                         flux times area
 *   drop   derive    types the part of the difference across one layer             flux times that layer's resistance
 *
 *   actData(lesson, nodeId, lang)        -> what the page shows, with no key in it, or null
 *   checkA8Act(lesson, nodeId, answer)   -> { right: boolean }
 *   answerOf(lesson, nodeId)             -> the right answer (an order, a number, an option id), or null
 *   actFaults(lesson, claims)            -> faults: the room's type, exactly one computed answer, a what-if's
 *                                           ILLUSTRATION, and at least one production act per question
 */
import { fluxOf, rateOf, dropsOf, resistanceOf, hotOf, numbersIn } from './model.js';
import { sameShown } from '../_shared/rules.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ way: 'transfer', order: 'rebuild', flux: 'derive', rate: 'derive', drop: 'derive' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['order', 'flux', 'rate', 'drop']);
/** A pick's options: the flux runs from the first side listed to the second (down), or back (up). */
export const WAYS = Object.freeze({ 'o.down': 0, 'o.up': 1 });
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
export const caseOf = (lesson, id) => list(lesson?.model?.cases).find((c) => c.id === id);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const setOf = (act) => (isObj(act?.set) ? act.set : {});

function orderKey(lesson, c, act) {
  const ids = list(act.layers);
  if (ids.length < 3) return null;
  const r = Object.fromEntries(ids.map((id) => [id, resistanceOf(lesson.model, c, id)]));
  const sorted = [...ids].sort((a, b) => r[b] - r[a]);
  // Two layers of one resistance would make two orders right: no key.
  return sorted.every((id, i) => i === 0 || r[sorted[i - 1]] > r[id]) ? sorted : null;
}

const KEYS = Object.freeze({
  way: (lesson, c, act) => { const hot = hotOf(lesson.model, c); const want = hot === c.sides[0] ? 0 : 1; const right = choiceIds(act).filter((o) => WAYS[o] === want); return right.length === 1 ? right[0] : null; },
  order: orderKey,
  flux: (lesson, c, act) => fluxOf(lesson.model, c, { set: setOf(act) }),
  rate: (lesson, c, act) => rateOf(lesson.model, c, { set: setOf(act) }),
  drop: (lesson, c, act) => dropsOf(lesson.model, c, { set: setOf(act) })[act.layer],
});

function keyOf(lesson, node) {
  const form = formOf(node?.act);
  const c = caseOf(lesson, node?.case);
  if (!Object.hasOwn(KEYS, form) || !c) return null;
  try {
    const k = KEYS[form](lesson, c, node.act);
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
  const c = caseOf(lesson, node?.case);
  if (!act || !c || !Object.hasOwn(KEYS, form)) return null;
  if (form === 'order') {
    const key = keyOf(lesson, node) ?? list(act.layers);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(list(c.layers).find((l) => l.id === id), lang) })) };
  }
  if (form === 'way') {
    const [a, b] = c.sides;
    const words = { 'o.down': [a, b], 'o.up': [b, a] };
    return { type: 'way', node: nodeId, options: choiceIds(act).map((id) => ({ id, label: `${labelOf(words[id]?.[0], lang)} → ${labelOf(words[id]?.[1], lang)}` })) };
  }
  return { type: 'number', node: nodeId, form, ask: say(lesson, lang, `${nodeId}.ask`), digits: isNum(act.digits) ? act.digits : 0 };
}

/** A typed number: digits with an optional decimal point or comma, spaces allowed (a thousands space too). */
const numberOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*\d[\d\s ]*(?:[.,]\d+)?\s*$/u.test(v) ? Number(v.replace(/[\s ]/gu, '').replace(',', '.')) : NaN);
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : null);

/** @param {string|string[]|number} answer an option id, layer ids in the learner's order, or a typed number */
export function checkA8Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null || answer === null || answer === undefined) return { right: false };
  const form = formOf(node.act);
  if (form === 'order') {
    const order = asOrder(answer);
    return { right: Array.isArray(order) && order.length === key.length && order.every((id, i) => id === key[i]) };
  }
  if (form === 'way') return { right: answer === key };
  const n = numberOf(answer);
  // Right when the typed number shows as the key shows, both rounded half up to the act's digits.
  return { right: isNum(n) && sameShown(String(n), key, isNum(node.act.digits) ? node.act.digits : 0) };
}

/** The numbers an act may show in its ask: its own example (a what-if's thickness) and its node's quotes. */
export function askNumbers(lesson, node, claims) {
  const own = Object.values(setOf(node.act)).filter(isNum);
  return new Set([...own, ...[node.claim, ...list(node.also)].flatMap((id) => numbersIn(claims.get(id)?.quote))]);
}

function nodeActFaults(lesson, node, claims) {
  const act = node.act; const form = formOf(act);
  if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) return [fault('a8-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)];
  const out = [];
  if (!caseOf(lesson, node.case)) out.push(fault('a8-act', node.id, `the act at "${node.id}" names no case of the model`));
  if (form === 'way' && (choiceIds(act).length !== 2 || choiceIds(act).some((o) => !Object.hasOwn(WAYS, o)))) out.push(fault('a8-act', node.id, `the pick at "${node.id}" offers both ways: ${Object.keys(WAYS).join(', ')}`));
  if (act.type === 'transfer' && JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act))) out.push(fault('a8-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
  const cited = [node.claim, ...list(node.also)].map((id) => claims.get(id));
  if (Object.keys(setOf(act)).length && !cited.some((c) => c?.provenance === 'ILLUSTRATION')) out.push(fault('a8-act', node.id, `the what-if at "${node.id}" is the lesson's example: its node must cite an ILLUSTRATION claim`));
  if (keyOf(lesson, node) === null) out.push(fault('a8-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the model computes`));
  return out;
}

export function actFaults(lesson, claims = new Map()) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) if (node.act !== undefined) out.push(...nodeActFaults(lesson, node, claims));
  for (const q of list(lesson?.reason?.questions)) {
    const made = list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)));
    if (!made) out.push(fault('a8-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (an order or a typed number); a pick alone earns no credit`));
  }
  return out;
}
