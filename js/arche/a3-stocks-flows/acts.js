/**
 * Pattern A3: the learner's own work at a node. Pure. Every key is computed by the model (model.js), never
 * stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and A3's own form:
 *
 *   form   type      the learner                                                   key
 *   order  rebuild   puts the listed flows in order of size at the start, largest   from the model's rates
 *   calc   derive    types a number worked out from stated numbers (calc)          the calculation, to `digits`
 *   level  derive    types the level the stock settles at after a what-if `set`    the analytic equilibrium, shown
 *   time   derive    types the time to cover `share` of the way after `set`        the integrator, in shown time
 *   set    derive    types the size of `flow` that holds the stock at `want`        solved from the equilibrium
 *   shape  transfer  picks the path the stock takes after `set` (a pick: practice)  read off the model
 *
 *   actData(lesson, nodeId, lang)        -> what the page shows, with no key in it, or null
 *   checkA3Act(lesson, nodeId, answer)   -> { right: boolean }
 *   answerOf(lesson, nodeId)             -> the right answer (an order, a number, an option id), or null
 *   actFaults(lesson, claims)            -> faults: the room's type, exactly one computed answer, the
 *                                           what-if's assumption, an example target's ILLUSTRATION, and at
 *                                           least one production act per question
 */
import { ratesAt, startOf, equilibriumOf, timeToShare, shownOf, valueOf, numbersIn } from './model.js';
import { sameShown } from '../_shared/rules.js';

/** The graph layer each act's answer is drawn on; it appears once the act is answered, never before. */
export const ACT_LAYER = Object.freeze({ shape: 'cut', level: 'settle', time: 'half', set: 'goal' });

const list = (v) => (Array.isArray(v) ? v : []);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ order: 'rebuild', calc: 'derive', level: 'derive', time: 'derive', set: 'derive', shape: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['order', 'calc', 'level', 'time', 'set']);
export const WHAT_IF_FORMS = Object.freeze(['level', 'time', 'shape', 'set']);
const SHAPES = Object.freeze({ 'o.level': 'level', 'o.zero': 'zero', 'o.line': 'line', 'o.same': 'same' });
const CALC = Object.freeze({ mul: (a) => a.reduce((x, y) => x * y, 1), div: (a) => a[0] / a[1] });
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options);

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const flowOf = (lesson, id) => list(lesson.model.flows).find((f) => f.id === id);
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const stockId = (lesson, act) => act.stock ?? list(lesson.model.stocks)[0]?.id;

function orderKey(lesson, act) {
  const rates = ratesAt(lesson.model, startOf(lesson.model));
  const ids = list(act.flows);
  if (ids.length < 3 || ids.some((id) => !isNum(rates[id]))) return null;
  const sorted = [...ids].sort((a, b) => rates[b] - rates[a]);
  // Two flows of one size would make two orders right: no key.
  return sorted.every((id, i) => i === 0 || rates[sorted[i - 1]] > rates[id]) ? sorted : null;
}

function calcKey(lesson, act) {
  const c = act.calc;
  if (!Object.hasOwn(CALC, c?.op) || !list(c.args).every(isNum)) return null;
  const v = CALC[c.op](c.args);
  return isNum(v) ? v : null;
}

function levelKey(lesson, act) {
  const eq = equilibriumOf(lesson.model, { set: act.set });
  const id = stockId(lesson, act);
  return eq && isNum(eq[id]) ? shownOf(lesson.model, id, eq[id]) : null;
}

function timeKey(lesson, act) {
  const t = timeToShare(lesson.model, { set: act.set, share: act.share, stock: stockId(lesson, act) });
  return isNum(t) ? t * (lesson.model.time?.show?.factor ?? 1) : null;
}

/** The size of `flow` whose equilibrium shows `want`: the equilibrium is linear in a constant flow's size. */
function setKey(lesson, act) {
  const f = flowOf(lesson, act.flow);
  if (!f || f.law !== 'constant' || !isNum(act.want)) return null;
  const id = stockId(lesson, act);
  const at = (r) => equilibriumOf(lesson.model, { set: { [act.flow]: r } })?.[id];
  const a = at(0); const b = at(1);
  if (!isNum(a) || !isNum(b) || b === a) return null;
  // `want` is in the shown unit (µM): back to the stock's own (shown = level / per × scale).
  const show = list(lesson.model.stocks).find((s) => s.id === id)?.show;
  const want = show ? (act.want * valueOf(show.per)) / (show.scale ?? 1) : act.want;
  const r = (want - a) / (b - a);
  return r >= 0 ? r : null;
}

/** The path after a what-if: falls (or rises) and levels off, toward zero, at a steady pace, or not at all. */
function shapeKey(lesson, act) {
  const id = stockId(lesson, act);
  const from = startOf(lesson.model)[id];
  const eq = equilibriumOf(lesson.model, { set: act.set });
  let shape;
  if (!eq) shape = 'line';
  else if (Math.abs(eq[id] - from) <= 1e-9 * Math.max(1, Math.abs(from))) shape = 'same';
  else shape = eq[id] <= 1e-6 * from ? 'zero' : 'level';
  const right = list(act.options).filter((o) => SHAPES[o] === shape);
  return right.length === 1 ? right[0] : null;
}

const KEYS = Object.freeze({ order: orderKey, calc: calcKey, level: levelKey, time: timeKey, set: setKey, shape: shapeKey });

function keyOf(lesson, node) {
  const form = formOf(node?.act);
  if (!Object.hasOwn(KEYS, form)) return null;
  try { return KEYS[form](lesson, node.act); } catch (e) {
    if (e instanceof RangeError || e instanceof TypeError) return null;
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
  if (form === 'order') {
    const key = keyOf(lesson, node) ?? list(act.flows);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: labelOf(flowOf(lesson, id), lang) })) };
  }
  if (form === 'shape') return { type: 'shape', node: nodeId, options: list(act.options).map((id) => ({ id, label: say(lesson, lang, `opt.${SHAPES[id] ?? id}`) })) };
  return { type: 'number', node: nodeId, form, ask: say(lesson, lang, `${nodeId}.ask`), digits: isNum(act.digits) ? act.digits : 0 };
}

/** A typed number: digits with an optional decimal point or comma, spaces around allowed. */
const numberOf = (v) => (typeof v === 'number' ? v : typeof v === 'string' && /^\s*\d+(?:[.,]\d+)?\s*$/u.test(v) ? Number(v.trim().replace(',', '.')) : NaN);
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : null);

/** @param {string|string[]|number} answer an option id, flow ids in the learner's order, or a typed number */
export function checkA3Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null || answer === null || answer === undefined) return { right: false };
  const form = formOf(node.act);
  if (form === 'order') {
    const order = asOrder(answer);
    return { right: Array.isArray(order) && order.length === key.length && order.every((id, i) => id === key[i]) };
  }
  if (form === 'shape') return { right: answer === key };
  // Right when the typed number shows as the key shows, both rounded half up to the act's digits.
  return { right: isNum(numberOf(answer)) && sameShown(String(numberOf(answer)), key, isNum(node.act.digits) ? node.act.digits : 0) };
}

/** The numbers an act may show in its ask: its own (an example target) and what its node's quotes state. */
export function askNumbers(lesson, node, claims) {
  const own = node.act && isNum(node.act.want) ? [node.act.want] : [];
  return new Set([...own, ...[node.claim, ...list(node.also)].flatMap((id) => numbersIn(claims.get(id)?.quote))]);
}

function nodeActFaults(lesson, node, claims) {
  const act = node.act; const form = formOf(act);
  if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) return [fault('a3-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)];
  const out = [];
  const cited = [node.claim, ...list(node.also)].map((id) => claims.get(id));
  if (ACT_LAYER[form] && list(node.shows?.graph).includes(ACT_LAYER[form])) out.push(fault('a3-act', node.id, `node "${node.id}" draws "${ACT_LAYER[form]}", its own act's answer, before the act is answered`));
  if (form === 'shape' && list(act.options).length < 2) out.push(fault('a3-act', node.id, `the pick at "${node.id}" needs at least two options`));
  if (act.type === 'transfer' && JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act))) out.push(fault('a3-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
  if (form === 'calc' && !list(act.calc?.args).every((a) => askNumbers(lesson, { claim: node.claim, also: node.also }, claims).has(a))) out.push(fault('a3-number', node.id, `the calculation at "${node.id}" uses a number no quote of its node states`));
  // A what-if keeps the other flows at their sizes: the lesson says so, as an assumption, where it asks.
  const held = list(lesson.model.flows).filter((f) => f.held !== undefined).map((f) => f.held);
  if (WHAT_IF_FORMS.includes(form) && held.length && !held.every((id) => cited.some((c) => c?.id === id))) out.push(fault('a3-act', node.id, `the what-if at "${node.id}" holds flows by an assumption its node does not cite`));
  if (form === 'set' && !cited.some((c) => c?.provenance === 'ILLUSTRATION')) out.push(fault('a3-act', node.id, `the target at "${node.id}" is the lesson's example: its node must cite an ILLUSTRATION claim`));
  if (keyOf(lesson, node) === null) out.push(fault('a3-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the model computes`));
  return out;
}

export function actFaults(lesson, claims = new Map()) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) if (node.act !== undefined) out.push(...nodeActFaults(lesson, node, claims));
  for (const q of list(lesson?.reason?.questions)) {
    const made = list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)));
    if (!made) out.push(fault('a3-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (an order or a typed number); a pick alone earns no credit`));
  }
  return out;
}
