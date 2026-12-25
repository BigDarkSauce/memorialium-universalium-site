// The mu-chart/2 engine: SCXML selection and step order over a compiled chart (note 23, section 2.1).
// A configuration is { active, values, history }; `step` returns a new one and never mutates.
// Order: a descendant's transition beats an ancestor's; inside one state the first enabled in document
// order wins (the tie is reported); transitions whose exit sets overlap conflict (the earlier wins, the
// conflict is reported) unless the later one's source is a descendant of the earlier's, which then
// preempts it; exit in reverse document order, then transition actions, then entry ancestors first; then
// eventless and done transitions run to completion, at most MAX_MICROSTEPS per macrostep.
import { evaluate } from '../util/expr.js';
import { compileChart, ChartError } from './model.js';
import { enterSet, isDesc, ancestors } from './entry.js';

export { compileChart, ChartError };
export const MAX_MICROSTEPS = 20;

const memo = new WeakMap();
/** @returns {object} the compiled chart (accepts a document or an already compiled chart) */
export function modelOf(chart) {
  if (chart && chart.states instanceof Map) return chart;
  if (!memo.has(chart)) memo.set(chart, compileChart(chart));
  return memo.get(chart);
}

function envOf(M, active, values) {
  const env = { ...values };
  for (const id of M.order) env[`in_${id}`] = active.has(id);
  return env;
}

/** An expression that fails at run time (1 / n with n = 0) is a fault of the chart, reported as such. */
export function evalChart(ast, env, what) {
  try { return evaluate(ast, env); } catch (e) {
    if (e instanceof ChartError) throw e;
    throw new ChartError('guard-error', `${what} could not be evaluated: ${e.message}`);
  }
}

function truth(t, env) {
  if (t.guard === null) return true;
  const v = evalChart(t.guard, env, `the guard of ${t.key}`);
  if (typeof v !== 'boolean') throw new ChartError('guard-type', `guard of ${t.key} gave ${v}, not true or false`);
  return v;
}

function domainOf(M, t) {
  if (t.target === null) return null;
  if (t.internal && isDesc(M, t.target, t.src) && M.states.get(t.src).type === 'compound') return t.src;
  for (const a of ancestors(M, t.src).slice(1)) {
    const n = M.states.get(a);
    if ((n.type === 'compound' || n.parent === null) && isDesc(M, t.target, a)) return a;
  }
  return M.root;
}

function exitSetOf(M, active, t) {
  const dom = domainOf(M, t);
  if (dom === null) return [];
  return [...active].filter((s) => isDesc(M, s, dom));
}

function select(M, cfg, active, ev) {
  const env = envOf(M, active, cfg.values);
  const atoms = M.order.filter((id) => active.has(id) && !M.states.get(id).kids.some((k) => active.has(k)));
  const picked = [];
  const nondet = [];
  for (const atom of atoms) {
    for (const s of ancestors(M, atom)) {
      const enabled = M.transitions.filter((t) => t.src === s && t.ev === ev && truth(t, env));
      if (!enabled.length) continue;
      if (enabled.length > 1) nondet.push({ state: s, event: ev, keys: enabled.map((t) => t.key) });
      if (!picked.includes(enabled[0])) picked.push(enabled[0]);
      break;
    }
  }
  // SCXML removeConflictingTransitions: a later transition whose exit set overlaps kept ones replaces them
  // when its source is a descendant of every one of theirs (a deeper state preempts its ancestor); else it
  // is dropped (the earlier wins).
  let kept = [];
  const conflicts = [];
  for (const t of picked) {
    const ex = new Set(exitSetOf(M, active, t));
    const clashes = kept.filter((u) => exitSetOf(M, active, u).some((s) => ex.has(s)));
    if (!clashes.length) { kept.push(t); continue; }
    if (clashes.every((u) => t.src !== u.src && isDesc(M, t.src, u.src))) {
      for (const u of clashes) conflicts.push({ kept: t.key, dropped: u.key, event: ev });
      kept = kept.filter((u) => !clashes.includes(u)).concat(t);
    } else conflicts.push({ kept: clashes[0].key, dropped: t.key, event: ev });
  }
  kept.sort((a, b) => picked.indexOf(a) - picked.indexOf(b));
  return { ts: kept, nondet, conflicts };
}

function fits(decl, v) {
  if (!decl) return false;
  if (decl.type === 'bool') return typeof v === 'boolean';
  return Number.isInteger(v) && v >= decl.min && v <= decl.max;
}

function runActions(M, acts, at, kind, state, flags) {
  for (const a of acts) {
    const v = evalChart(a.ast, { ...flags, ...state.values }, `the action on ${a.name} at ${at}`);
    if (fits(M.context[a.name], v)) state.values = { ...state.values, [a.name]: v };
    else state.escapes.push({ at, var: a.name, value: v });
    state.actions.push({ kind, at, var: a.name, value: v });
  }
}

function remember(M, active, exiting, history) {
  const out = { ...history };
  for (const s of exiting) {
    for (const h of M.states.get(s).kids.map((k) => M.states.get(k)).filter((k) => k.type === 'history')) {
      out[s] = h.history === 'deep'
        ? M.order.filter((x) => active.has(x) && isDesc(M, x, s) && !M.states.get(x).kids.some((k) => active.has(k)))
        : M.states.get(s).kids.filter((k) => active.has(k));
    }
  }
  return out;
}

function inFinal(M, active, id) {
  const n = M.states.get(id);
  const kids = n.kids.filter((k) => M.states.get(k).type !== 'history');
  if (n.type === 'compound') return kids.some((k) => active.has(k) && M.states.get(k).type === 'final');
  if (n.type === 'parallel') return kids.every((k) => inFinal(M, active, k));
  return false;
}

function doneEvents(M, active, entered) {
  const raised = [];
  for (const id of entered) {
    const n = M.states.get(id);
    if (n.type !== 'final' || n.parent === null) continue;
    raised.push(`done.state.${n.parent}`);
    const gp = M.states.get(n.parent).parent;
    if (gp !== null && M.states.get(gp).type === 'parallel' && inFinal(M, active, gp)) raised.push(`done.state.${gp}`);
  }
  return raised;
}

function microstep(M, cfg, ts) {
  const active = new Set(cfg.active);
  const flags = envOf(M, active, {});
  const exiting = [...new Set(ts.flatMap((t) => exitSetOf(M, active, t)))]
    .sort((a, b) => M.states.get(b).index - M.states.get(a).index);   // SCXML exit order: reverse document order
  const history = remember(M, active, exiting, cfg.history);
  const state = { values: cfg.values, actions: [], escapes: [] };
  for (const s of exiting) runActions(M, M.states.get(s).exit, s, 'exit', state, flags);
  exiting.forEach((s) => active.delete(s));
  for (const t of ts) runActions(M, t.actions, t.key, 'transition', state, flags);
  const entering = enterSet(M, ts.filter((t) => t.target !== null).map((t) => ({ target: t.target, domain: domainOf(M, t) })), history, active);
  for (const s of entering) {
    active.add(s);
    runActions(M, M.states.get(s).entry, s, 'entry', state, flags);
  }
  const config = freeze({ active: M.order.filter((id) => active.has(id)), values: state.values, history });
  return { config, actions: state.actions, escapes: state.escapes, exited: exiting, entered: entering,
    raised: doneEvents(M, active, entering), taken: ts.map((t) => t.key) };
}

const freeze = (c) => Object.freeze(c);

function settle(M, first, queue) {
  const out = { config: first.config, actions: [...first.actions], trace: [first], taken: [...first.taken],
    nondet: [], conflicts: [], escapes: [...first.escapes] };
  const pending = [...queue, ...first.raised];
  for (let n = 0; n <= MAX_MICROSTEPS; n++) {
    const active = new Set(out.config.active);
    let sel = select(M, out.config, active, '');
    while (!sel.ts.length && pending.length) sel = select(M, out.config, active, pending.shift());
    out.nondet.push(...sel.nondet);
    out.conflicts.push(...sel.conflicts);
    if (!sel.ts.length) return out;
    const m = microstep(M, out.config, sel.ts);
    pending.push(...m.raised);
    out.config = m.config;
    out.trace.push(m);
    out.taken.push(...m.taken);
    out.actions.push(...m.actions);
    out.escapes.push(...m.escapes);
  }
  throw new ChartError('eventless-loop', `more than ${MAX_MICROSTEPS} microsteps in one macrostep`);
}

/** @returns {{ active: string[], values: object, history: object }} the configuration after entering the root */
export function initial(chart) {
  const M = modelOf(chart);
  const values = Object.fromEntries(Object.entries(M.context).map(([k, d]) => [k, d.init]));
  const empty = freeze({ active: [], values, history: {} });
  const root = { target: M.root, domain: null };
  const entering = enterSet(M, [root], {}, new Set());
  const state = { values, actions: [], escapes: [] };
  const active = new Set();
  for (const s of entering) {
    active.add(s);
    runActions(M, M.states.get(s).entry, s, 'entry', state, envOf(M, new Set(), {}));
  }
  const config = freeze({ active: M.order.filter((id) => active.has(id)), values: state.values, history: empty.history });
  const first = { config, actions: state.actions, escapes: state.escapes, exited: [], entered: entering,
    raised: doneEvents(M, active, entering), taken: [] };
  return settle(M, first, []).config;
}

/**
 * @param {object} chart a mu-chart/2 document or compiled chart
 * @param {{ active: string[], values: object, history: object }} config
 * @param {string} event
 * @returns {{ config, actions, trace, taken, nondet, conflicts, escapes }}
 */
export function step(chart, config, event) {
  const M = modelOf(chart);
  const active = new Set(config.active);
  const sel = select(M, config, active, event);
  if (!sel.ts.length) return { config, actions: [], trace: [], taken: [], nondet: sel.nondet, conflicts: sel.conflicts, escapes: [] };
  const out = settle(M, microstep(M, config, sel.ts), []);
  return { ...out, nondet: [...sel.nondet, ...out.nondet], conflicts: [...sel.conflicts, ...out.conflicts] };
}

/** A string that is equal for equal configurations. */
export function keyOf(config) {
  const hist = Object.keys(config.history).sort().map((k) => `${k}=${config.history[k].join('+')}`).join(';');
  return `${config.active.join(',')}|${JSON.stringify(config.values)}|${hist}`;
}
