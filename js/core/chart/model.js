// Compile a mu-chart/2 document into the flat tables the engine steps over.
// Guards and assignments are expressions of js/core/util/expr.js (parsed, never run as code); a guard
// reads context variables and one flag `in_<state>` per state. Pure: no DOM, no clock, no randomness.
import { parse } from '../util/expr.js';

export class ChartError extends Error {
  /** @param {string} code @param {string} message */
  constructor(code, message) {
    super(message);
    this.name = 'ChartError';
    this.code = code;
  }
}

export const ID = /^[a-z][a-z0-9_]{0,47}$/;
const list = (x) => (x === undefined || x === null ? [] : Array.isArray(x) ? x : [x]);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

/** Normalise a guard (string, { type: 'expr' }, { type: 'in' }) to expression source, or null. */
export function guardSource(guard) {
  if (guard === undefined || guard === null) return null;
  if (typeof guard === 'string') return guard;
  if (isObj(guard) && guard.type === 'expr' && typeof guard.params?.expr === 'string') return guard.params.expr;
  if (isObj(guard) && guard.type === 'in' && typeof guard.params?.state === 'string') return `in_${guard.params.state}`;
  throw new ChartError('bad-guard', `a guard must be an expression string, { type: 'expr' } or { type: 'in' }`);
}

const ast = (src, where) => {
  try {
    return parse(String(src));
  } catch (e) {
    throw new ChartError('bad-expr', `${where}: ${e.message}`);
  }
};

function assignments(actions, where) {
  const out = [];
  for (const a of list(actions)) {
    if (!isObj(a) || a.type !== 'assign' || !isObj(a.params)) throw new ChartError('bad-action', `${where}: only { type: 'assign', params } actions are allowed`);
    for (const [name, src] of Object.entries(a.params)) out.push({ name, src: String(src), ast: ast(src, `${where} assigns ${name}`) });
  }
  return out;
}

function typeOfState(def, isRoot) {
  if (isRoot) return def.type === 'parallel' ? 'parallel' : 'compound';
  if (def.type === 'parallel' || def.type === 'final' || def.type === 'history') return def.type;
  return isObj(def.states) && Object.keys(def.states).length ? 'compound' : 'atomic';
}

function walkStates(machine) {
  const states = new Map();
  const order = [];
  const visit = (id, def, parent, depth) => {
    if (!ID.test(id)) throw new ChartError('bad-id', `state id "${id}" must match ${ID}`);
    if (states.has(id)) throw new ChartError('duplicate-state', `state id "${id}" is used twice`);
    const node = { id, type: typeOfState(def, parent === null), parent, depth, def, kids: [], index: order.length,
      history: def.type === 'history' ? (def.history === 'deep' ? 'deep' : 'shallow') : null,
      entry: assignments(def.entry, `entry of ${id}`), exit: assignments(def.exit, `exit of ${id}`) };
    states.set(id, node);
    order.push(id);
    if (parent !== null) states.get(parent).kids.push(id);
    for (const [k, d] of Object.entries(isObj(def.states) ? def.states : {})) visit(k, isObj(d) ? d : {}, id, depth + 1);
  };
  visit(machine.id, machine, null, 0);
  return { states, order };
}

const trigger = (key, id) => (key === 'always' ? '' : key === 'onDone' ? `done.state.${id}` : key);

function collectTransitions(states, order) {
  const out = [];
  for (const id of order) {
    const def = states.get(id).def;
    const groups = [...Object.entries(isObj(def.on) ? def.on : {}).map(([ev, t]) => [ev, t]), ['always', def.always], ['onDone', def.onDone]];
    for (const [key, raw] of groups) {
      list(raw).forEach((t, n) => {
        const tdef = typeof t === 'string' ? { target: t } : isObj(t) ? t : {};
        const ev = trigger(key, id);
        const where = `${id}.${key}.${n}`;
        const g = guardSource(tdef.guard);
        const target = typeof tdef.target === 'string' ? tdef.target.replace(/^#/, '') : null;
        // One rule for re-entry (note 37): external by default (SCXML); `reenter: false` keeps the source,
        // so a self-target with it is targetless: its actions run, nothing is exited or entered.
        const internal = tdef.reenter === false || tdef.type === 'internal';
        out.push({ i: out.length, key: where, src: id, ev, def: tdef,
          target: internal && target === id ? null : target,
          internal,
          guardSrc: g, guard: g === null ? null : ast(g, `guard of ${where}`), actions: assignments(tdef.actions, where) });
      });
    }
  }
  return out;
}

/**
 * @param {object} chart a mu-chart/2 document
 * @returns {object} the compiled tables: states, order, transitions, events, context, root
 * @throws {ChartError}
 */
export function compileChart(chart) {
  if (!isObj(chart) || !isObj(chart.machine)) throw new ChartError('bad-chart', 'a chart needs a machine');
  const { states, order } = walkStates(chart.machine);
  const transitions = collectTransitions(states, order);
  for (const t of transitions) {
    if (t.target !== null && !states.has(t.target)) throw new ChartError('bad-target', `${t.key} targets "${t.target}", which is not a state`);
  }
  for (const id of order) {
    const n = states.get(id);
    if (n.type === 'compound' && !states.has(n.def.initial)) throw new ChartError('no-initial', `compound state "${id}" needs an initial child`);
    if (n.type === 'compound' && states.get(n.def.initial).parent !== id) throw new ChartError('no-initial', `the initial of "${id}" must be its child`);
  }
  const context = isObj(chart.context) ? chart.context : {};
  const events = Object.keys(isObj(chart.events) ? chart.events : {});
  return Object.freeze({ chart, states, order, transitions, events, context, root: chart.machine.id });
}
