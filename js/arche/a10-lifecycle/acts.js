/**
 * Pattern A10: the learner's own work at a node. Pure. Every key is computed by the S4 engine and checker
 * (js/core/chart), never stored. An act names the room's type (docs/rebuild/PATTERN-CONTRACT.md) and A10's form:
 *
 *   form    type      the learner                                                     key
 *   order   rebuild   puts the listed stages in the order a life passes them           the engine's shortest run to the last
 *   fire    rebuild   puts the listed events in the order that brings a life to `to`   that run's events; judged by replay
 *   next    transfer  picks the stage an `event` leaves `from` in (a pick: practice)   one engine step
 *   break   transfer  picks the change that would break the stated property `prop`     each option's mutant run through
 *                     (a pick: practice)                                              the checker; exactly one breaks it
 *
 *   actData(lesson, nodeId, lang)        -> what the page shows, with no key in it, or null
 *   checkA10Act(lesson, nodeId, answer)  -> { right: boolean }
 *   answerOf(lesson, nodeId)             -> the right answer (an order, an option id), or null
 *   actFaults(lesson)                    -> faults: the room's type, one computed answer, picks listing their
 *                                           choices, at least one production act per question
 */
import { checkChart, mutants, modelOf, initial, step } from '../../core/chart/index.js';
import { runTo, replay, stagesOf, chartIn } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
export const FORM_TYPE = Object.freeze({ order: 'rebuild', fire: 'rebuild', next: 'transfer', break: 'transfer' });
export const ACT_FORMS = Object.freeze(Object.keys(FORM_TYPE));
export const PRODUCTION_FORMS = Object.freeze(['order', 'fire']);
export const formOf = (act) => (typeof act?.form === 'string' ? act.form : null);
export const choiceIds = (act) => list(act?.options).map((o) => (typeof o === 'string' ? o : o?.id));

const nodeOf = (lesson, id) => list(lesson?.reason?.nodes).find((n) => n.id === id);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const chartOf = (lesson) => lesson.model.chart;

/** The stages in the order the shortest run to the last of them passes them, when that run passes them all once. */
function orderKey(lesson, act) {
  const ids = list(act.states);
  if (ids.length < 3) return null;
  const runs = ids.map((id) => runTo(chartOf(lesson), id));
  if (runs.some((r) => r === null)) return null;
  const last = runs.reduce((a, b) => (b.events.length > a.events.length ? b : a));
  const order = last.states.filter((s) => ids.includes(s));
  return order.length === ids.length && new Set(order).size === ids.length ? order : null;
}

/** The events of the shortest run to `to`, when the listed events are exactly those. */
function fireKey(lesson, act) {
  const run = runTo(chartOf(lesson), act.to);
  if (!run || run.events.length < 3) return null;
  const given = [...list(act.events)].sort().join(',');
  return [...run.events].sort().join(',') === given && new Set(run.events).size === run.events.length ? run.events : null;
}

/** The stage that `event` leaves `from` in: reach `from` by its shortest run, then one step. */
function nextKey(lesson, act) {
  const chart = chartOf(lesson);
  const run = runTo(chart, act.from);
  if (!run) return null;
  const M = modelOf(chart);
  const cfg = step(M, replay(chart, run.events), act.event).config;
  const stages = new Set(stagesOf(chart));
  const at = cfg.active.find((s) => stages.has(s));
  const right = list(act.options).filter((o) => o.state === at);
  return right.length === 1 ? right[0].id : null;
}

/** The mutant an option names: one of S4's mutants of the chart (op and place), optionally to a given target. */
function mutantOf(chart, opt) {
  return mutants(chart).find((m) => m.op === opt.op && m.at === opt.at && m.chart !== null)?.chart ?? null;
}

const breaks = (chart, prop) => {
  const r = checkChart(chart).results.find((x) => x.id === prop);
  return r ? !r.ok : false;
};

/** The one option whose mutant breaks `prop` (the property holds on the lesson's chart). */
function breakKey(lesson, act) {
  const chart = chartOf(lesson);
  if (breaks(chart, act.prop)) return null;
  const right = list(act.options).filter((o) => {
    const m = mutantOf(chart, o);
    return m !== null && breaks(m, act.prop);
  });
  return right.length === 1 ? right[0].id : null;
}

const KEYS = Object.freeze({ order: orderKey, fire: fireKey, next: nextKey, break: breakKey });

function keyOf(lesson, node) {
  const form = formOf(node?.act);
  if (!Object.hasOwn(KEYS, form)) return null;
  try { return KEYS[form](lesson, node.act); } catch (e) {
    if (e?.name === 'ChartError' || e instanceof TypeError || e instanceof RangeError) return null;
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
  const chart = chartIn(lesson.model, lang);
  if (form === 'order') {
    const key = keyOf(lesson, node) ?? list(act.states);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: chart.machine.states[id]?.meta?.label ?? id })) };
  }
  if (form === 'fire') {
    const key = keyOf(lesson, node) ?? list(act.events);
    return { type: 'order', node: nodeId, items: startOrder(key).map((id) => ({ id, label: chart.events[id]?.label ?? id })) };
  }
  const options = list(act.options).map((o) => ({ id: o.id, label: form === 'next' ? chart.machine.states[o.state]?.meta?.label ?? o.state : say(lesson, lang, `${nodeId}.opt.${o.id}`) }));
  return { type: 'pick', node: nodeId, form, options };
}

const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : null);

/** @param {string|string[]} answer an option id, or ids in the learner's order (an array, or joined by commas) */
export function checkA10Act(lesson, nodeId, answer) {
  const node = nodeOf(lesson, nodeId);
  const key = keyOf(lesson, node);
  if (key === null || answer === null || answer === undefined) return { right: false };
  const form = formOf(node.act);
  if (form === 'fire') {
    // Judged by the engine: the learner's events, replayed from the start, must leave the life at `to`.
    const order = asOrder(answer);
    if (!Array.isArray(order) || order.length !== key.length || [...order].sort().join(',') !== [...key].sort().join(',')) return { right: false };
    return { right: replay(chartOf(lesson), order).active.includes(node.act.to) };
  }
  if (form === 'order') {
    const order = asOrder(answer);
    return { right: Array.isArray(order) && order.length === key.length && order.every((id, i) => id === key[i]) };
  }
  return { right: answer === key };
}

function nodeActFaults(lesson, node) {
  const act = node.act; const form = formOf(act);
  if (!ACT_FORMS.includes(form) || act.type !== FORM_TYPE[form]) return [fault('a10-act', node.id, `node "${node.id}": an act's form is one of ${ACT_FORMS.join(', ')}, under the room's type`)];
  const out = [];
  if (act.type === 'transfer') {
    if (list(act.options).length < 2) out.push(fault('a10-act', node.id, `the pick at "${node.id}" needs at least two options`));
    if (JSON.stringify(list(act.choices)) !== JSON.stringify(choiceIds(act))) out.push(fault('a10-act', node.id, `the pick at "${node.id}" must list its option ids in "choices", for the ledger`));
  }
  if (keyOf(lesson, node) === null) out.push(fault('a10-act', node.id, `the act of "${node.id}" does not have exactly one right answer that the engine computes`));
  return out;
}

export function actFaults(lesson) {
  const out = [];
  for (const node of list(lesson?.reason?.nodes)) if (node.act !== undefined) out.push(...nodeActFaults(lesson, node));
  for (const q of list(lesson?.reason?.questions)) {
    const made = list(lesson.reason.nodes).some((n) => n.question === q.id && PRODUCTION_FORMS.includes(formOf(n.act)));
    if (!made) out.push(fault('a10-no-production', q.id, `question "${q.id}" asks the learner to produce nothing (an order of stages or events); a pick alone earns no credit`));
  }
  return out;
}

/** The start configuration's stage (for pictures and words). */
export const startStage = (chart) => initial(modelOf(chart)).active.find((s) => stagesOf(chart).includes(s));
