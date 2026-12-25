/**
 * Pattern A2: the learner's own work at a node. Pure. Every key is computed by the model (model.js), never
 * stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and A2's own form:
 *
 *   form    type      the learner                                                   key
 *   order   rebuild   puts a loop's variables in order, starting from `from`         the loop's own order
 *   count   derive    types how many links of `loop` turn a rise into a fall         the number of minus links
 *   window  derive    types the window `after` the first loss (or at `peak`)          from the run (runSeries)
 *   fate    transfer  picks whether `loop` holds a level or runs away (practice)     from the product of its signs
 *
 *   actData(lesson, nodeId, lang)      -> what the page shows, with no key in it, or null
 *   checkA2Act(lesson, nodeId, answer) -> { right: boolean }
 *   answerOf(lesson, nodeId)           -> the right answer, for "Show me"
 *   actFaults(lesson)                  -> faults: the room's type, choices, exactly one computed answer, and at
 *                                         least one production act (order, count, window) per question
 */
import { loopFate, runSeries, lossesOf } from './model.js';
import { keyShownFaults } from '../_shared/rules.js';

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ order: 'rebuild', count: 'derive', window: 'derive', fate: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['order', 'count', 'window']);
const FATE_OPTION = Object.freeze({ 'o.run': 'run', 'o.hold': 'hold' });
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const varOf = (lesson, id) => list(lesson.model.vars).find((v) => v.id === id);
const loopOf = (lesson, id) => list(lesson.model.loops).find((l) => l.id === id);
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;

/** A loop's variables in order around it, starting from `from`; null when `from` is not on it. */
export function loopOrder(lesson, loopId, from) {
  const loop = loopOf(lesson, loopId);
  const links = new Map(list(lesson.model.links).map((l) => [l.id, l]));
  const ls = list(loop?.links).map((id) => links.get(id));
  if (!loop || ls.some((l) => !l)) return null;
  const i = ls.findIndex((l) => l.from === from);
  if (i < 0) return null;
  return [...ls.slice(i), ...ls.slice(0, i)].map((l) => l.from);
}

function orderKey(lesson, act) {
  const key = loopOrder(lesson, act.loop, act.from);
  return key && key.length >= 3 ? key : null;
}

function countKey(lesson, act) {
  const loop = loopOf(lesson, act.loop);
  if (!loop) return null;
  const links = new Map(list(lesson.model.links).map((l) => [l.id, l]));
  return list(loop.links).filter((id) => links.get(id)?.sign === -1).length;
}

/** The window the run reaches just after its first loss (`after: 'loss'`) or just before it (`after: 'peak'`). */
function windowKey(lesson, act) {
  if (!lesson.model.run) return null;
  const series = runSeries(lesson.model.run);
  const first = lossesOf(series)[0];
  if (first === undefined) return null;
  if (act.after === 'loss') return series[first];
  if (act.after === 'peak') return series[first - 1];
  return null;
}

function fateKey(lesson, act) {
  if (!loopOf(lesson, act.loop)) return null;
  const fate = loopFate(lesson.model, act.loop);
  const right = list(act.options).filter((o) => FATE_OPTION[o] === fate);
  return right.length === 1 ? right[0] : null;
}

const KEYS = Object.freeze({ order: orderKey, count: countKey, window: windowKey, fate: fateKey });

function keyOf(lesson, node) {
  const form = formOf(node?.act);
  if (!Object.hasOwn(KEYS, form)) return null;
  try { return KEYS[form](lesson, node.act); } catch (e) {
    if (e instanceof RangeError) return null;   // a run the model cannot integrate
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
    const key = keyOf(lesson, node) ?? [];
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(varOf(lesson, id), lang) })) };
  }
  if (form === 'count' || form === 'window') return { type: form, node: nodeId, ask: say(lesson, lang, `${nodeId}.ask`) };
  return { type: 'fate', node: nodeId, options: list(act.options).map((id) => ({ id, label: say(lesson, lang, `opt.${FATE_OPTION[id] ?? id}`) })) };
}

/** A typed number: digits, with a decimal point or comma, spaces around allowed. */
const numberOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*\d+(?:[.,]\d+)?\s*$/u.test(v) ? Number(v.trim().replace(',', '.')) : NaN);
/** The core keeps a given order as its ids joined by commas (docs/rebuild/PATTERN-CONTRACT.md). */
export const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : v);

/** @param {string|string[]|number} answer an option id, variable ids in the learner's order, or a typed number */
export function checkA2Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null) return { right: false };
  const form = formOf(node.act);
  if (form === 'order') { const a = asOrder(answer); return { right: Array.isArray(a) && a.length === key.length && a.every((id, i) => id === key[i]) }; }
  if (form === 'count' || form === 'window') return { right: numberOf(answer) === key };
  return { right: answer === key };
}

export function actFaults(lesson) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) {
    const act = node.act;
    if (act === undefined) continue;
    const form = formOf(act);
    if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) { out.push(fault('a2-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)); continue; }
    if (form === 'fate' && list(act.options).length < 2) out.push(fault('a2-act', node.id, `the pick at "${node.id}" needs at least two options`));
    if (act.type === 'transfer' && JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act))) out.push(fault('a2-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
    if (keyOf(lesson, node) === null) out.push(fault('a2-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the model computes`));
    // The window just before the loss is the last point the graph plots while the act is open: asking for it
    // would ask what is on the screen.
    if (form === 'window' && act.after !== 'loss') out.push(fault('a2-act', node.id, `the window act at "${node.id}" asks for the window after the first loss; the peak is already drawn`));
    if (form === 'count' || form === 'window') out.push(...keyShownFaults(lesson, node.id, keyOf(lesson, node)));
  }
  for (const q of list(lesson?.reason?.questions)) {
    const made = list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)));
    if (!made) out.push(fault('a2-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (an order or a typed value); a pick alone earns no credit`));
  }
  return out;
}
