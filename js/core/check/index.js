// The checker's front door (SPEC section 7) and the simulation entry points the views call, so
// that every instrument's behaviour lives in core and is the same thing the checker examined.
//   check(instrument)             -> { ok, facts, stats, faults }
//   init(instrument)              -> starting state for run()
//   run(instrument, state, event) -> { state, ... }   pure: never mutates its arguments
//   solve(instrument, values)     -> { values, ... }  pure: derived quantities for given inputs

import { checkStatechart, stepChart, initialChartState, mutationScore, DEFAULT_BOUND } from './statechart.js';
import { modelOf } from './chart-model.js';
import {
  checkAnalogy, checkArgument, checkProof, checkProcess, checkTimeline, checkCausal, checkPlot, checkBench,
  solveCausal, solvePlot, solveBench, runBench, initialBenchState, groundedLabels, whenOrdinal,
} from './kinds.js';
import { indexGraph } from './graph.js';
import { parse, evaluate } from '../util/expr.js';

export { mutationScore, DEFAULT_BOUND };

const CHECKERS = Object.freeze({
  statechart: checkStatechart, process: checkProcess, causal: checkCausal, argument: checkArgument, analogy: checkAnalogy,
  proof: checkProof, timeline: checkTimeline, plot: checkPlot, bench: checkBench,
});

/** Instrument kinds the engine knows. */
export const KINDS = Object.freeze(Object.keys(CHECKERS));

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Check one instrument. Never throws on bad data: problems come back as faults.
 * @param {object} instrument
 * @param {{ bound?: number }} [opts] statechart configuration bound (default 200,000)
 * @returns {{ ok: boolean, facts: { id: string, claim: string, verdict: 'holds'|'violated'|'bounded'|'vacuous', detail: string, trace: string[] }[],
 *   stats: Record<string, unknown>, faults: { path: string, code: string, message: string, trace?: string[] }[] }}
 */
export function check(instrument, opts = {}) {
  if (!isObj(instrument)) return { ok: false, facts: [], stats: {}, faults: [{ path: '', code: 'instrument-shape', message: 'An instrument must be an object' }] };
  const checker = Object.hasOwn(CHECKERS, instrument.kind) ? CHECKERS[instrument.kind] : null;
  if (!checker) return { ok: false, facts: [], stats: {}, faults: [{ path: 'kind', code: 'kind-unknown', message: `Unknown instrument kind ${JSON.stringify(instrument.kind)}; expected one of ${KINDS.join(', ')}` }] };
  return checker(instrument, opts);
}

const graphOf = (instrument) => indexGraph(instrument, []);

/**
 * Starting state for run().
 *   statechart { at, vars }   bench BenchState   process { at, path }   causal { do }
 *   argument { off }          timeline { at }    others {}
 * @param {object} instrument
 * @returns {object}
 */
export function init(instrument) {
  switch (instrument?.kind) {
    case 'statechart': return initialChartState(instrument);
    case 'bench': return initialBenchState(instrument);
    case 'process': { const first = check(instrument).stats.sources?.[0] ?? null; return { at: first, path: [] }; }
    case 'causal': return { do: {} };
    case 'argument': return { off: [] };
    case 'timeline': return { at: check(instrument).stats.order?.[0] ?? null };
    default: return {};
  }
}

function runProcess(instrument, state, event) {
  const g = graphOf(instrument);
  if (event?.type === 'reset') return { state: init(instrument), fired: null, enabled: [] };
  const id = typeof event === 'string' ? event : event?.id;
  const enabledFrom = (at) => (g.at.has(at) ? g.out[g.at.get(at)].map((k) => g.edges[k].id) : []);
  const edge = g.edges.find((e) => e.id === id);
  if (!edge) throw new RangeError(`Process has no flow "${id}"`);
  if (g.nodes[edge.from].id !== state.at) return { state, fired: null, note: { code: 'not-here', message: `"${edge.id}" starts at "${g.name(edge.from)}", not at the current stage` }, enabled: enabledFrom(state.at) };
  const at = g.nodes[edge.to].id;
  return { state: { at, path: [...(state.path ?? []), edge.id] }, fired: edge.id, enabled: enabledFrom(at) };
}

function runTimeline(instrument, state, event) {
  const { order } = check(instrument).stats;
  const i = Math.max(0, order.indexOf(state.at));
  const dir = event?.type === 'prev' ? -1 : event?.type === 'next' ? 1 : 0;
  const at = event?.type === 'goto' && order.includes(event.id) ? event.id : order[Math.min(order.length - 1, Math.max(0, i + dir))] ?? null;
  return { state: { at }, index: order.indexOf(at), count: order.length };
}

/**
 * One interaction step.
 *   statechart: event is an event label or a transition id
 *   bench:      { type: 'op'|'set'|'orient'|'remove'|'reset', ... } (see runBench)
 *   process:    a flow id, or { type: 'reset' }
 *   causal:     { type: 'do', id, value } | { type: 'undo', id } | { type: 'reset' }
 *   argument:   { type: 'toggle', id } | { type: 'reset' }   (switch a node off and on)
 *   timeline:   { type: 'next'|'prev' } | { type: 'goto', id }
 * @param {object} instrument
 * @param {object} state a state from init() or a previous run()
 * @param {unknown} event
 * @returns {{ state: object } & Record<string, unknown>}
 * @throws {RangeError} unknown ids or values; kinds with nothing to run
 */
export function run(instrument, state, event) {
  switch (instrument?.kind) {
    case 'statechart': return stepChart(instrument, state, typeof event === 'string' ? event : event?.id);
    case 'bench': return runBench(instrument, state, event);
    case 'process': return runProcess(instrument, state, event);
    case 'timeline': return runTimeline(instrument, state, event);
    case 'causal': {
      const next = event?.type === 'reset' ? {} : { ...state.do };
      if (event?.type === 'do') next[event.id] = event.value;
      else if (event?.type === 'undo') delete next[event.id];
      else if (event?.type !== 'reset') throw new RangeError(`Unknown causal event ${JSON.stringify(event?.type)}`);
      return { state: { do: next }, ...solveCausal(instrument, next) };
    }
    case 'argument': {
      if (event?.type !== 'toggle' && event?.type !== 'reset') throw new RangeError(`Unknown argument event ${JSON.stringify(event?.type)}`);
      const off = event.type === 'reset' ? [] : state.off.includes(event.id) ? state.off.filter((x) => x !== event.id) : [...state.off, event.id];
      return { state: { off }, ...solve(instrument, Object.fromEntries(off.map((id) => [id, false]))) };
    }
    default: throw new RangeError(`Instrument kind ${JSON.stringify(instrument?.kind)} has nothing to run; use solve() or check()`);
  }
}

function solveChart(instrument, values) {
  const { state: at = initialChartState(instrument).at, ...vars } = values;
  const start = { at, vars: { ...initialChartState(instrument).vars, ...vars } };
  const { model } = modelOf(instrument);
  const events = Object.fromEntries(model.events.map((ev) => [ev, stepChart(instrument, start, ev).fired]));
  return { values: events, enabled: Object.values(events).filter((x) => x !== null) };
}

function solveProof(instrument, values) {
  const claims = instrument.bounded === undefined || instrument.bounded === null ? [] : Array.isArray(instrument.bounded) ? instrument.bounded : [instrument.bounded];
  // a variable the caller does not set starts at the low end of its range
  const env = (b) => ({ ...Object.fromEntries(Object.entries(b.forall ?? {}).map(([name, range]) => [name, Array.isArray(range) ? range[0] : 0])), ...values });
  return { values: Object.fromEntries(claims.map((b) => [b.expr, evaluate(parse(b.expr), env(b)) === true])) };
}

/**
 * Derived quantities for given inputs.
 *   plot       values { x, ...params }           -> { x, values: { fnId: y }, series }
 *   causal     values { nodeId: v | '+' | '-' }  -> { values, baseline, signs, changed }   (the do-operator)
 *   bench      values { name: value }            -> { values: { readingId: v }, breaks: [ids] }
 *   argument   values { nodeId: false }          -> { values: { nodeId: 'in'|'out'|'undecided'|'off' }, outcome }
 *   statechart values { state, ...vars }         -> { values: { event: transitionId|null }, enabled }
 *   proof      values { var: n }                 -> { values: { expr: boolean } }
 *   timeline   values {}                         -> { values: { eventId: years } }
 *   process, analogy                             -> { values: {} } with the checker's stats
 * @param {object} instrument
 * @param {Record<string, unknown>} [values]
 * @returns {{ values: Record<string, unknown> } & Record<string, unknown>}
 * @throws {RangeError|import('../util/expr.js').ExprError} unknown names, values out of range
 */
export function solve(instrument, values = {}) {
  switch (instrument?.kind) {
    case 'plot': return solvePlot(instrument, values);
    case 'causal': return solveCausal(instrument, values);
    case 'bench': return solveBench(instrument, values);
    case 'statechart': return solveChart(instrument, values);
    case 'proof': return solveProof(instrument, values);
    case 'argument': {
      const g = graphOf(instrument);
      const off = new Set(Object.entries(values).filter(([, on]) => on === false).map(([id]) => {
        if (!g.at.has(id)) throw new RangeError(`Argument has no node "${id}"`);
        return g.at.get(id);
      }));
      const labels = groundedLabels(g, off);
      return {
        values: Object.fromEntries(g.nodes.map((n, i) => [n.id, n.kind === 'question' ? 'question' : labels[i]])),
        outcome: g.nodes.filter((n, i) => n.kind === 'position' && labels[i] === 'in').map((n) => n.id),
      };
    }
    case 'timeline': return { values: Object.fromEntries((instrument.nodes ?? []).map((n) => [n.id, whenOrdinal(n.when)])) };
    case 'process': case 'analogy': return { values: {}, stats: check(instrument).stats };
    default: throw new RangeError(`Unknown instrument kind ${JSON.stringify(instrument?.kind)}`);
  }
}
