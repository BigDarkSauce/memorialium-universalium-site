/**
 * Pattern A4: the learner's own work at a node. Pure. Every key is computed by the model (model.js), never
 * stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and A4's own form:
 *
 *   form   type      the learner                                                     key
 *   order  rebuild   puts the listed steps in order, from the fuel to the product      the chain the streams force
 *   mass   derive    types the mass of `stream` for `input`                           the exact run, to `digits`
 *   air    derive    types the mass a reaction `step` takes from outside, for `input`  the exact run, to `digits`
 *   fault  transfer  picks the step of a `working` that breaks conservation (practice) the first step whose result
 *                                                                                    is not what conservation gives
 *
 *   actData(lesson, nodeId, lang)        -> what the page shows, with no key in it, or null
 *   checkA4Act(lesson, nodeId, answer)   -> { right: boolean }
 *   answerOf(lesson, nodeId)             -> the right answer (step ids, a number, a step id), or null
 *   actFaults(lesson, claims)            -> faults: the room's type, exactly one computed answer, a working's
 *                                           ILLUSTRATION, and at least one production act per question
 */
import { chainOf, runOf, valueOf, numbersIn, toNumber } from './model.js';
import { sameShown } from '../_shared/rules.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ order: 'rebuild', mass: 'derive', air: 'derive', fault: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['order', 'mass', 'air']);
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const stepOf = (lesson, id) => list(lesson.model.steps).find((s) => s.id === id);
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;

function orderKey(lesson, act) {
  const chain = chainOf(lesson.model);
  const ids = list(act.steps);
  if (!chain || ids.length < 3 || new Set(ids).size !== ids.length || ids.some((id) => !chain.includes(id))) return null;
  return chain.filter((id) => ids.includes(id));
}

const massKey = (lesson, act) => toNumber(runOf(lesson.model, act.input).streams[act.stream]);
const airKey = (lesson, act) => toNumber(runOf(lesson.model, act.input).air[act.step]);

/** What a step should give from the value before it: a split keeps its share, a reaction scales by weight. */
function expected(lesson, step, before) {
  const m = lesson.model;
  if (step.kind === 'split') return before * valueOf(step.fraction);
  const r = list(m.reactions).find((x) => x.id === step.reaction);
  const sp = (id) => list(m.species).find((s) => s.id === id);
  const streamSp = (id) => list(m.streams).find((s) => s.id === id)?.species;
  const feed = list(r?.reactants).find((x) => x.species === streamSp(step.from));
  const prod = list(r?.products).find((x) => x.species === streamSp(step.to));
  if (!feed || !prod) return NaN;
  return (before / valueOf(sp(feed.species).mw)) * (prod.n / feed.n) * valueOf(sp(prod.species).mw);
}

/** The first step of the chain whose written result is not what conservation gives from the result before it. */
function faultKey(lesson, act) {
  const chain = chainOf(lesson.model);
  const values = act.working?.values ?? {};
  if (!chain) return null;
  const wrong = [];
  for (const id of chain) {
    const step = stepOf(lesson, id);
    if (step.kind === 'source') {
      const stated = valueOf(list(lesson.model.inputs).find((x) => x.id === act.working?.input)?.mass);
      if (isNum(values[step.to]) && Math.abs(values[step.to] - stated) > 0.5) wrong.push(id);
      continue;
    }
    const before = values[step.from]; const got = values[step.to];
    if (!isNum(before) || !isNum(got)) return null;
    const want = expected(lesson, step, before);
    if (!(Math.abs(got - want) <= Math.max(0.5, 0.001 * Math.abs(want)))) wrong.push(id);
  }
  // Exactly one wrong step, and it must be one of the options.
  return wrong.length === 1 && list(act.options).includes(wrong[0]) ? wrong[0] : null;
}

const KEYS = Object.freeze({ order: orderKey, mass: massKey, air: airKey, fault: faultKey });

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
    const key = keyOf(lesson, node) ?? list(act.steps);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(stepOf(lesson, id), lang) })) };
  }
  if (form === 'fault') return { type: 'fault', node: nodeId, ask: say(lesson, lang, `${nodeId}.ask`), options: list(act.options).map((id) => ({ id, label: labelOf(stepOf(lesson, id), lang) })) };
  return { type: 'number', node: nodeId, form, ask: say(lesson, lang, `${nodeId}.ask`), digits: isNum(act.digits) ? act.digits : 0 };
}

const numberOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*\d+(?:[.,]\d+)?\s*$/u.test(v) ? Number(v.trim().replace(',', '.')) : NaN);
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : null);

/** @param {string|string[]|number} answer step ids in the learner's order, a typed number, or a step id */
export function checkA4Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null || answer === null || answer === undefined) return { right: false };
  const form = formOf(node.act);
  if (form === 'order') {
    const order = asOrder(answer);
    return { right: Array.isArray(order) && order.length === key.length && order.every((id, i) => id === key[i]) };
  }
  if (form === 'fault') return { right: answer === key };
  const n = numberOf(answer);
  const digits = isNum(node.act.digits) ? node.act.digits : 0;
  return { right: isNum(n) && sameShown(String(n), key, digits) };
}

/** The numbers an act may show in its ask: a working's own and what its node's quotes state. */
export function askNumbers(lesson, node, claims) {
  const own = Object.values(node.act?.working?.values ?? {}).filter(isNum);
  return new Set([...own, ...[node.claim, ...list(node.also)].flatMap((id) => numbersIn(claims.get(id)?.quote))]);
}

function nodeActFaults(lesson, node, claims) {
  const act = node.act; const form = formOf(act);
  if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) return [fault('a4-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)];
  const out = [];
  const cited = [node.claim, ...list(node.also)].map((id) => claims.get(id));
  if (act.type === 'transfer' && JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act))) out.push(fault('a4-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
  if (form === 'fault' && !cited.some((c) => c?.provenance === 'ILLUSTRATION')) out.push(fault('a4-act', node.id, `the working at "${node.id}" is the lesson's own: its node must cite an ILLUSTRATION claim`));
  if (keyOf(lesson, node) === null) out.push(fault('a4-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the model computes`));
  return out;
}

export function actFaults(lesson, claims = new Map()) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) if (node.act !== undefined) out.push(...nodeActFaults(lesson, node, claims));
  for (const q of list(lesson?.reason?.questions)) {
    const made = list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)));
    if (!made) out.push(fault('a4-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (an order or a typed amount); a pick alone earns no credit`));
  }
  return out;
}
