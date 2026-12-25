// Validation of a mu-chart/2 document: allowed keys only, declared events and variables, guards and
// assignments as data over known names, grounding of every element in its lesson, stated limits.
// Returns faults; never throws on a malformed document.
import { vars, parse as parseSafe } from '../util/expr.js';
import { compileChart, ChartError, ID } from './model.js';

/** Stated limits of a chart (note 23, section 5.1). */
export const LIMITS = Object.freeze({ states: 24, regions: 5, transitions: 40, vars: 3, depth: 3, configurations: 20000, microsteps: 20 });

export const PROP_KINDS = Object.freeze(['invariant', 'never', 'reach', 'always-can-reach', 'response', 'avoid', 'path', 'initially']);
const STATE_KEYS = new Set(['type', 'history', 'initial', 'states', 'on', 'always', 'onDone', 'entry', 'exit', 'meta', 'target', 'id']);
const TRANSITION_KEYS = new Set(['target', 'guard', 'actions', 'meta', 'reenter']);
const CLASSES = new Set(['transient', 'stable', 'reversible', 'exceptional', 'terminal']);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const list = (x) => (x === undefined || x === null ? [] : Array.isArray(x) ? x : [x]);
const grounded = (from) => isObj(from) && typeof from.lesson === 'string' && from.lesson !== '' && typeof from.id === 'string' && from.id !== '';

function contextFaults(chart, out) {
  const ctx = isObj(chart.context) ? chart.context : {};
  if (Object.keys(ctx).length > LIMITS.vars) out.push(fault('limit-vars', 'context', `at most ${LIMITS.vars} context variables`));
  for (const [name, d] of Object.entries(ctx)) {
    const okInt = isObj(d) && d.type === 'int' && [d.min, d.max, d.init].every(Number.isInteger) && d.min <= d.init && d.init <= d.max;
    const okBool = isObj(d) && d.type === 'bool' && typeof d.init === 'boolean';
    if (!ID.test(name) || !(okInt || okBool)) out.push(fault('bad-context', `context.${name}`, 'a variable is { type: int, min, max, init } or { type: bool, init }, with init in range'));
  }
}

const fault = (code, at, message) => ({ code, at, message });

function namesFaults(src, known, at, out) {
  let names;
  try {
    names = vars(parseSafe(src));
  } catch (e) {
    out.push(fault('bad-expr', at, e.message));
    return;
  }
  for (const n of names) if (!known.has(n)) out.push(fault('unknown-name', at, `"${n}" is neither a context variable nor a state flag in_<state>`));
}

function walk(def, id, depth, visit) {
  visit(id, def, depth);
  for (const [k, d] of Object.entries(isObj(def.states) ? def.states : {})) walk(isObj(d) ? d : {}, k, depth + 1, visit);
}

function transitionsOf(def) {
  const out = [];
  for (const [ev, t] of Object.entries(isObj(def.on) ? def.on : {})) list(t).forEach((x, n) => out.push({ ev, t: x, n }));
  list(def.always).forEach((x, n) => out.push({ ev: null, t: x, n, kind: 'always' }));
  list(def.onDone).forEach((x, n) => out.push({ ev: null, t: x, n, kind: 'onDone' }));
  return out;
}

function stateFaults(chart, known, opts, out) {
  const events = new Set(Object.keys(isObj(chart.events) ? chart.events : {}));
  const ctx = isObj(chart.context) ? chart.context : {};
  let states = 0; let regions = 0; let transitions = 0;
  walk(chart.machine, chart.machine.id, 0, (id, def, depth) => {
    states += 1;
    if (depth > LIMITS.depth) out.push(fault('limit-depth', id, `nesting deeper than ${LIMITS.depth}`));
    for (const k of Object.keys(def)) if (def[k] !== undefined && !STATE_KEYS.has(k)) out.push(fault('unknown-key', id, `"${k}" is not allowed in a state`));
    if (def.type === 'parallel') regions += Object.keys(isObj(def.states) ? def.states : {}).length;
    if (def.meta?.class !== undefined && !CLASSES.has(def.meta.class)) out.push(fault('bad-class', id, `class is one of ${[...CLASSES].join(', ')}`));
    if (opts.grounded && !grounded(def.meta?.from)) out.push(fault('ungrounded', id, 'a state needs meta.from { lesson, id }'));
    for (const a of [...list(def.entry), ...list(def.exit)]) actionFaults(a, ctx, known, id, out);
    for (const { ev, t, n, kind } of transitionsOf(def)) {
      transitions += 1;
      const at = `${id}.${ev ?? kind}.${n}`;
      const td = typeof t === 'string' ? { target: t } : isObj(t) ? t : {};
      for (const k of Object.keys(td)) if (td[k] !== undefined && !TRANSITION_KEYS.has(k)) out.push(fault('unknown-key', at, `"${k}" is not allowed in a transition`));
      if (ev !== null && !events.has(ev)) out.push(fault('undeclared-event', at, `event "${ev}" is not declared in events`));
      if (opts.grounded && typeof t !== 'string' && !grounded(td.meta?.from)) out.push(fault('ungrounded', at, 'a transition needs meta.from { lesson, id }'));
      for (const a of list(td.actions)) actionFaults(a, ctx, known, at, out);
    }
  });
  if (states > LIMITS.states) out.push(fault('limit-states', 'machine', `${states} states; at most ${LIMITS.states}`));
  if (regions > LIMITS.regions) out.push(fault('limit-regions', 'machine', `${regions} regions; at most ${LIMITS.regions}`));
  if (transitions > LIMITS.transitions) out.push(fault('limit-transitions', 'machine', `${transitions} transitions; at most ${LIMITS.transitions}`));
}

function actionFaults(a, ctx, known, at, out) {
  if (!isObj(a) || a.type !== 'assign' || !isObj(a.params)) {
    out.push(fault('bad-action', at, "only { type: 'assign', params } actions"));
    return;
  }
  for (const [name, src] of Object.entries(a.params)) {
    if (!Object.hasOwn(ctx, name)) out.push(fault('undeclared-var', at, `"${name}" is not a context variable`));
    namesFaults(String(src), known, `${at} assigns ${name}`, out);
  }
}

function eventFaults(chart, opts, out) {
  for (const [id, e] of Object.entries(isObj(chart.events) ? chart.events : {})) {
    if (!ID.test(id)) out.push(fault('bad-id', `events.${id}`, `event id must match ${ID}`));
    if (!isObj(e) || typeof e.label !== 'string') out.push(fault('bad-event', `events.${id}`, 'an event needs a reader label'));
    if (opts.grounded && !grounded(e?.from)) out.push(fault('ungrounded', `events.${id}`, 'an event needs from { lesson, id }'));
  }
}

function propFaults(chart, known, out) {
  const events = new Set(Object.keys(isObj(chart.events) ? chart.events : {}));
  const seen = new Set();
  for (const p of list(chart.props)) {
    const at = `props.${p?.id}`;
    if (!isObj(p) || !ID.test(String(p.id).replace(/-/g, '_')) || seen.has(p.id)) out.push(fault('bad-prop', at, 'a prop needs a unique id'));
    seen.add(p?.id);
    if (!PROP_KINDS.includes(p?.kind)) { out.push(fault('bad-prop-kind', at, `kind is one of ${PROP_KINDS.join(', ')}`)); continue; }
    if (typeof p.text !== 'string' || p.text === '') out.push(fault('prop-text', at, 'a prop needs a reader sentence (text)'));
    if (typeof p.source !== 'string' || p.source === '') out.push(fault('prop-source', at, 'a prop needs a source: a claim id or "synthesis"'));
    for (const k of ['expr', 'from', 'to', 'via', 'end']) if (p[k] !== undefined) namesFaults(String(p[k]), known, `${at}.${k}`, out);
    if (p.start !== undefined && p.start !== 'initial') namesFaults(String(p.start), known, `${at}.start`, out);
    for (const ev of list(p.events)) if (!events.has(ev)) out.push(fault('undeclared-event', at, `event "${ev}" is not declared`));
  }
}

function capstoneFaults(M, out) {
  const nodes = [...M.states.values()];
  const deep = nodes.some((n) => n.type === 'compound' && n.parent !== null && n.kids.length >= 2);
  const wide = nodes.some((n) => n.type === 'parallel' && n.kids.filter((k) => M.states.get(k).type !== 'history').length >= 2);
  const ends = nodes.some((n) => n.type === 'final' || n.def.meta?.class === 'stable');
  if (!deep || !wide || !ends) out.push(fault('capstone-flat', 'machine', 'a capstone needs a compound state with two children, a parallel state with two regions, and a final or stable state'));
}

/**
 * @param {object} chart
 * @param {{ grounded?: boolean, capstone?: boolean }} [opts]
 * @returns {{ code: string, at: string, message: string }[]}
 */
export function validateChart(chart, opts = {}) {
  const o = { grounded: opts.grounded ?? true, capstone: opts.capstone ?? false };
  const out = [];
  if (!isObj(chart) || chart.format !== 'mu-chart/2') return [fault('bad-format', 'format', 'format must be mu-chart/2')];
  if (!ID.test(String(chart.id)) || typeof chart.title !== 'string' || typeof chart.lesson !== 'string') out.push(fault('bad-head', 'chart', 'a chart needs id, title and lesson'));
  if (!isObj(chart.machine) || !ID.test(String(chart.machine.id))) return [...out, fault('bad-machine', 'machine', 'a chart needs a machine with an id')];
  let M;
  try {
    M = compileChart(chart);
  } catch (e) {
    if (e instanceof ChartError) return [...out, fault(e.code, 'machine', e.message)];
    throw e;
  }
  const known = new Set([...Object.keys(isObj(chart.context) ? chart.context : {}), ...M.order.map((id) => `in_${id}`)]);
  contextFaults(chart, out);
  stateFaults(chart, known, o, out);
  eventFaults(chart, o, out);
  for (const t of M.transitions) if (t.guardSrc !== null) namesFaults(t.guardSrc, known, `guard of ${t.key}`, out);
  propFaults(chart, known, out);
  if (o.capstone) capstoneFaults(M, out);
  return out;
}
