// Statechart: the static gate and the one-step semantics.
// compileChart turns the authored data into an indexed model with parsed guards and effects, and
// lists every fault that can be found without a search. stepChart is the single definition of
// "one transition"; the explorer and the interactive views both go through enabledAt/applyEdge,
// so what the learner clicks is exactly what the checker proved things about.
//
// Semantics (stated on the epistemic card):
//   a configuration is (state, variable values); one step is one transition whose source is the
//   state or its group and whose guard is true; all effects read the old values; a state's own
//   transition beats its group's on the same event; any event may arrive at any time.

import { parse, vars as exprVars, evaluate, typeOf, ExprError, RESERVED } from '../util/expr.js';

/** The name under which guards and props read the current state id. */
export const STATE_NAME = 'state';

/** @typedef {{ path: string, code: string, message: string, trace?: string[] }} Fault */

/** @param {string} path @param {string} code @param {string} message @returns {Fault} */
export const fault = (path, code, message) => ({ path, code, message });

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * Compile one variable declaration.
 * @returns {{ name: string, type: string, kind: 'number'|'string', min?: number, max?: number,
 *   values?: (string|number)[], init: string|number, size: number|null, index: Map<string|number, number>|null } | null}
 */
export function compileVar(name, def, path, faults) {
  const bad = (code, msg) => { faults.push(fault(path, code, msg)); return null; };
  if (!isObj(def)) return bad('var-shape', `Variable "${name}" must be an object`);
  if (name === STATE_NAME || RESERVED.includes(name)) return bad('var-reserved', `"${name}" is a reserved word and cannot name a variable`);
  if (def.type === 'enum') {
    const values = list(def.values);
    const kinds = new Set(values.map((v) => typeof v));
    if (values.length === 0 || kinds.size !== 1 || !(kinds.has('string') || kinds.has('number'))) {
      return bad('var-values', `Enum "${name}" needs a non-empty "values" list of strings (or of numbers)`);
    }
    if (new Set(values).size !== values.length) return bad('var-values', `Enum "${name}" repeats a value`);
    if (!values.includes(def.init)) return bad('var-init', `Enum "${name}" starts at ${JSON.stringify(def.init)}, which is not one of its values`);
    return { name, type: 'enum', kind: typeof values[0], values, init: def.init, size: values.length, index: new Map(values.map((v, i) => [v, i])) };
  }
  if (def.type !== 'int' && def.type !== 'real') return bad('var-type', `Variable "${name}" has type ${JSON.stringify(def.type)}; expected int, enum or real`);
  const { min, max, init } = def;
  if (![min, max, init].every((n) => typeof n === 'number' && Number.isFinite(n))) return bad('var-range', `Variable "${name}" needs finite numbers min, max and init`);
  if (min > max) return bad('var-range', `Variable "${name}" has min ${min} above max ${max}`);
  if (init < min || init > max) return bad('var-init', `Variable "${name}" starts at ${init}, outside ${min}..${max}`);
  if (def.type === 'real') return { name, type: 'real', kind: 'number', min, max, init, size: null, index: null };
  if (![min, max, init].every(Number.isInteger)) return bad('var-range', `Integer "${name}" needs whole numbers for min, max and init`);
  return { name, type: 'int', kind: 'number', min, max, init, size: max - min + 1, index: null };
}

/** Does `value` lie inside the declared domain of `v`? */
export function accepts(v, value) {
  if (v.type === 'enum') return v.index.has(value);
  if (typeof value !== 'number' || !Number.isFinite(value)) return false;
  if (v.type === 'int' && !Number.isInteger(value)) return false;
  return value >= v.min && value <= v.max;
}

/** Words for a domain, used in fault messages. */
export const domainText = (v) => (v.type === 'enum' ? v.values.map((x) => JSON.stringify(x)).join(' | ') : `${v.min}..${v.max}${v.type === 'int' ? '' : ' (real)'}`);

/**
 * Parse an expression field and check its names and type.
 * @returns {import('../util/expr.js').Ast | null}
 */
export function compileExpr(given, types, want, path, faults) {
  // a bare number or boolean is a constant expression; models often write `coins: 0`
  const src = (typeof given === 'number' && Number.isFinite(given)) || typeof given === 'boolean' ? String(given) : given;
  try {
    const ast = parse(src);
    const unknown = exprVars(ast).filter((n) => !Object.hasOwn(types, n));
    if (unknown.length > 0) {
      faults.push(fault(path, 'expr-name', `"${src}" uses ${unknown.map((n) => `"${n}"`).join(', ')}, which ${unknown.length === 1 ? 'is' : 'are'} not declared; known names: ${Object.keys(types).join(', ') || '(none)'}`));
      return null;
    }
    const got = typeOf(ast, types);
    if (want && got !== want) { faults.push(fault(path, 'expr-type', `"${src}" is a ${got}; a ${want} is needed here`)); return null; }
    return ast;
  } catch (err) {
    if (!(err instanceof ExprError)) throw err;
    faults.push(fault(path, err.code === 'type' ? 'expr-type' : err.code === 'unknown-name' ? 'expr-name' : 'expr-parse', err.message));
    return null;
  }
}

function compileStates(chart, faults) {
  const ids = [];
  const index = new Map();
  list(chart.nodes).forEach((n, i) => {
    const path = `nodes[${i}]`;
    if (!isObj(n) || typeof n.id !== 'string' || n.id === '') { faults.push(fault(path, 'id-missing', 'A state needs a string id')); return; }
    if (index.has(n.id)) { faults.push(fault(`${path}.id`, 'id-duplicate', `State id "${n.id}" is used twice`)); return; }
    if (!['initial', 'state', 'terminal'].includes(n.kind)) faults.push(fault(`${path}.kind`, 'state-kind', `State "${n.id}" has kind ${JSON.stringify(n.kind)}; expected initial, state or terminal`));
    index.set(n.id, ids.length);
    ids.push({ id: n.id, label: typeof n.label === 'string' && n.label ? n.label : n.id, kind: n.kind, group: typeof n.group === 'string' ? n.group : null, at: i });
  });
  if (ids.length === 0) faults.push(fault('nodes', 'chart-empty', 'A statechart needs at least one state'));
  const initials = ids.filter((s) => s.kind === 'initial');
  if (ids.length > 0 && initials.length !== 1) {
    faults.push(fault('nodes', 'initial-count', initials.length === 0 ? 'No state has kind "initial"; exactly one must' : `${initials.length} states have kind "initial" (${initials.map((s) => s.id).join(', ')}); exactly one must`));
  }
  return { states: ids, index, initial: initials.length === 1 ? index.get(initials[0].id) : -1 };
}

function compileEdge(e, i, ctx, faults) {
  const path = `edges[${i}]`;
  const { index, groups, states, types, vars, varIndex } = ctx;
  if (!isObj(e) || typeof e.id !== 'string' || e.id === '') { faults.push(fault(path, 'id-missing', 'A transition needs a string id')); return null; }
  let ok = true;
  const no = (code, msg, at = path) => { faults.push(fault(at, code, msg)); ok = false; };
  const fromState = index.has(e.from);
  if (!fromState && !groups.has(e.from)) no('ref-missing', `Transition "${e.id}" leaves ${JSON.stringify(e.from)}, which is not a state or a group`, `${path}.from`);
  if (!index.has(e.to)) no('ref-missing', `Transition "${e.id}" goes to ${JSON.stringify(e.to)}, which is not a state`, `${path}.to`);
  if (typeof e.label !== 'string' || e.label.trim() === '') no('event-missing', `Transition "${e.id}" has no label; the label is the event that fires it (eventless transitions are not supported)`, `${path}.label`);
  if (fromState && states[index.get(e.from)].kind === 'terminal') no('terminal-exit', `Transition "${e.id}" leaves the terminal state "${e.from}"`, `${path}.from`);
  let guard = null;
  if (e.guard !== undefined && e.guard !== null) {
    guard = compileExpr(e.guard, types, 'boolean', `${path}.guard`, faults);
    if (guard === null) ok = false;
  }
  const effects = [];
  if (e.effect !== undefined && e.effect !== null && !isObj(e.effect)) no('effect-shape', `Effect of "${e.id}" must be an object { variable: expression }`, `${path}.effect`);
  for (const [name, src] of Object.entries(isObj(e.effect) ? e.effect : {})) {
    const at = `${path}.effect.${name}`;
    if (!varIndex.has(name)) { no('effect-var', `Transition "${e.id}" assigns "${name}", which is not a declared variable`, at); continue; }
    const v = vars[varIndex.get(name)];
    const ast = compileExpr(src, types, v.kind, at, faults);
    if (ast === null) ok = false; else effects.push({ v: varIndex.get(name), ast });
  }
  if (!ok) return null;
  const sources = fromState ? [index.get(e.from)] : states.map((s, k) => (s.group === e.from ? k : -1)).filter((k) => k >= 0 && states[k].kind !== 'terminal');
  return { id: e.id, at: i, event: e.label.trim(), own: fromState, sources, to: index.get(e.to), guard, guardSrc: e.guard ?? null, effects };
}

/**
 * @typedef {object} ChartModel
 * @property {{ id: string, label: string, kind: string, group: string|null, at: number }[]} states
 * @property {Map<string, number>} index state id -> position in `states`
 * @property {number} initial position of the initial state
 * @property {ReturnType<typeof compileVar>[]} vars
 * @property {Record<string, 'number'|'string'|'boolean'>} types names an expression may read
 * @property {object[]} edges compiled transitions
 * @property {string[]} events distinct event names in authoring order
 * @property {Map<string, { own: number[], group: number[] }>[]} table per state: event -> candidate edges
 */

/**
 * Static gate. Never throws on bad data: every problem becomes a fault with a path.
 * @param {object} chart a statechart instrument
 * @returns {{ model: ChartModel | null, faults: Fault[] }} model is null when a fault makes search meaningless
 */
export function compileChart(chart) {
  const faults = [];
  if (!isObj(chart)) return { model: null, faults: [fault('', 'chart-shape', 'A statechart must be an object')] };
  const { states, index, initial } = compileStates(chart, faults);
  const groups = new Set([...list(chart.groups).map((g) => g?.id), ...states.map((s) => s.group)].filter((g) => typeof g === 'string'));
  const vars = [];
  for (const [name, def] of Object.entries(isObj(chart.vars) ? chart.vars : {})) {
    const v = compileVar(name, def, `vars.${name}`, faults);
    if (v) vars.push(v);
  }
  const varIndex = new Map(vars.map((v, i) => [v.name, i]));
  const types = { [STATE_NAME]: 'string' };
  for (const v of vars) types[v.name] = v.kind;
  const declaredVars = Object.keys(isObj(chart.vars) ? chart.vars : {}).length;
  const seen = new Set();
  const edges = [];
  let edgeFaults = 0;
  list(chart.edges).forEach((e, i) => {
    if (isObj(e) && seen.has(e.id)) { faults.push(fault(`edges[${i}].id`, 'id-duplicate', `Transition id "${e.id}" is used twice`)); edgeFaults += 1; return; }
    if (isObj(e)) seen.add(e.id);
    const c = compileEdge(e, i, { index, groups, states, types, vars, varIndex }, faults);
    if (c) edges.push(c); else edgeFaults += 1;
  });
  if (initial < 0 || edgeFaults > 0 || vars.length !== declaredVars) return { model: null, faults };
  const events = [...new Set(edges.map((e) => e.event))];
  const table = states.map(() => new Map());
  edges.forEach((e, k) => {
    for (const s of e.sources) {
      if (!table[s].has(e.event)) table[s].set(e.event, { own: [], group: [] });
      table[s].get(e.event)[e.own ? 'own' : 'group'].push(k);
    }
  });
  return { model: { states, index, initial, vars, varIndex, types, edges, events, table }, faults };
}

/** Environment an expression sees in configuration (state s, values vals). */
export function envOf(model, s, vals) {
  const env = { [STATE_NAME]: model.states[s].id };
  for (let i = 0; i < model.vars.length; i += 1) env[model.vars[i].name] = vals[i];
  return env;
}

/**
 * Transitions enabled in a configuration, grouped by event, inner level first.
 * @returns {{ event: string, edges: number[] }[]} only events with at least one enabled edge;
 *   `errors` lists guards that could not be evaluated
 */
export function enabledAt(model, s, env, errors = []) {
  const out = [];
  for (const [event, cand] of model.table[s]) {
    const on = (ks) => ks.filter((k) => {
      const e = model.edges[k];
      if (e.guard === null) return true;
      try { return evaluate(e.guard, env) === true; } catch (err) {
        if (!(err instanceof ExprError)) throw err;
        errors.push({ edge: k, message: err.message });
        return false;
      }
    });
    const own = on(cand.own);
    const picked = own.length > 0 ? own : on(cand.group);
    if (picked.length > 0) out.push({ event, edges: picked });
  }
  return out;
}

/**
 * Apply one transition's effects to old values. Never clamps: a value outside the declared
 * domain is returned as an escape.
 * @returns {{ vals: (string|number)[] } | { escape: { v: number, value: unknown, message?: string } }}
 */
export function applyEdge(model, edge, env, vals) {
  if (edge.effects.length === 0) return { vals };
  const next = vals.slice();
  for (const fx of edge.effects) {
    let value;
    try { value = evaluate(fx.ast, env); } catch (err) {
      if (!(err instanceof ExprError)) throw err;
      return { escape: { v: fx.v, value: undefined, message: err.message } };
    }
    if (!accepts(model.vars[fx.v], value)) return { escape: { v: fx.v, value } };
    next[fx.v] = value;
  }
  return { vals: next };
}

const cache = new WeakMap();

/** Compile once per chart object. Charts are treated as immutable data. */
export function modelOf(chart) {
  if (!isObj(chart)) return compileChart(chart);
  if (!cache.has(chart)) cache.set(chart, compileChart(chart));
  return cache.get(chart);
}

/**
 * @typedef {{ at: string, vars: Record<string, string|number> }} ChartState
 */

/** Initial configuration of a chart. @returns {ChartState} @throws {Error} when the chart is not runnable */
export function initialChartState(chart) {
  const { model, faults } = modelOf(chart);
  if (!model) throw new Error(`Statechart cannot run: ${faults[0]?.message ?? 'invalid chart'}`);
  return { at: model.states[model.initial].id, vars: Object.fromEntries(model.vars.map((v) => [v.name, v.init])) };
}

/**
 * One step of the chart, for the interactive views.
 * @param {object} chart
 * @param {ChartState} state
 * @param {string} event an event label, or the id of one transition to try
 * @returns {{ state: ChartState, fired: string|null, reason: null|'ignored'|'guard'|'range'|'terminal',
 *   message: string, also: string[], enabled: { event: string, edge: string }[] }}
 *   `state` is a new object (or the same one when nothing fired); `enabled` describes the new state
 */
export function stepChart(chart, state, event) {
  const { model, faults } = modelOf(chart);
  if (!model) throw new Error(`Statechart cannot run: ${faults[0]?.message ?? 'invalid chart'}`);
  const s = model.index.get(state?.at);
  if (s === undefined) throw new Error(`Statechart state "${state?.at}" does not exist`);
  const vals = model.vars.map((v) => {
    const value = state.vars?.[v.name] ?? v.init;
    if (!accepts(v, value)) throw new Error(`Variable "${v.name}" is ${JSON.stringify(value)}, outside ${domainText(v)}`);
    return value;
  });
  const env = envOf(model, s, vals);
  const groups = enabledAt(model, s, env);
  const describe = (st, e) => enabledAt(model, st, e).map((g) => ({ event: g.event, edge: model.edges[g.edges[0]].id }));
  const stay = (reason, message) => ({ state, fired: null, reason, message, also: [], enabled: groups.map((g) => ({ event: g.event, edge: model.edges[g.edges[0]].id })) });
  if (model.states[s].kind === 'terminal') return stay('terminal', `"${model.states[s].label}" is an end state`);
  const byId = model.edges.findIndex((e) => e.id === event && e.sources.includes(s));
  const hit = byId >= 0 ? groups.find((g) => g.edges.includes(byId)) : groups.find((g) => g.event === event);
  if (!hit) {
    const known = byId >= 0 || model.table[s].has(event);
    // a learner is told about the event by its name, never by a transition id
    const name = (byId >= 0 ? model.edges[byId] : model.edges.find((e) => e.id === event))?.event ?? event;
    return stay(known ? 'guard' : 'ignored', known ? `"${name}" is not possible now: its condition is false` : `"${name}" does nothing in "${model.states[s].label}"`);
  }
  const k = byId >= 0 ? byId : hit.edges[0];
  const edge = model.edges[k];
  const result = applyEdge(model, edge, env, vals);
  if (result.escape) {
    const v = model.vars[result.escape.v];
    return stay('range', result.escape.message ?? `"${edge.event}" would set ${v.name} to ${JSON.stringify(result.escape.value)}, outside ${domainText(v)}`);
  }
  const next = { at: model.states[edge.to].id, vars: Object.fromEntries(model.vars.map((v, i) => [v.name, result.vals[i]])) };
  return {
    state: next, fired: edge.id, reason: null, message: '',
    also: hit.edges.filter((x) => x !== k).map((x) => model.edges[x].id),
    enabled: describe(edge.to, envOf(model, edge.to, result.vals)),
  };
}
