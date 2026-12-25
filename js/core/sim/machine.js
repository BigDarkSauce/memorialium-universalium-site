// Kernel `machine`: a statechart with a token and variables. It wraps the engine the checker
// proves things about (`core/check/statechart.js`), so what the scene plays is what was checked.
//
// rule.net   = { chart: { nodes, edges, vars?, groups?, props? },   // SPEC section 6 statechart
//                script?: [eventLabel], loop?: boolean }
//   With a script the events are sent in order, one every `every` seconds; without one the first
//   enabled event (authoring order) is sent, so the chart walks by itself.
// rule.params: "every" seconds between events.
// out: "state" (id of the current state), "at.<stateId>" 0|1, every chart variable by name,
//   "fired", "blocked" (counts), "ended" 0|1.
// events: fire (who = transition id), blocked (who = event label), end.
// learner verb: { verb: "send", value: eventLabel }.

import { checkStatechart, initialChartState, stepChart } from '../check/statechart.js';
import { begin, checkParams, ev, fault, isObj, list, pv, verdict } from './kernel.js';

const NO_EVENT = '\u0000';
const reports = new WeakMap();
function reportOf(chart) {
  if (!isObj(chart)) return { ok: false, faults: [{ path: 'rule.net.chart', code: 'chart-shape', message: 'A machine needs rule.net.chart' }] };
  if (!reports.has(chart)) reports.set(chart, checkStatechart(chart));
  return reports.get(chart);
}

const isTerminal = (chart, id) => list(chart.nodes).some((n) => n.id === id && n.kind === 'terminal');

function send(s, event, t) {
  const r = stepChart(s.chart, s.cfg, event);
  if (r.fired === null) return { ...s, blocked: s.blocked + 1, fired: [...s.fired, ev('blocked', t, event)] };
  const fired = [...s.fired, ev('fire', t, r.fired)];
  const ended = isTerminal(s.chart, r.state.at);
  if (ended) fired.push(ev('end', t));
  return { ...s, cfg: r.state, count: s.count + 1, ended, fired };
}

function nextEvent(s) {
  if (s.script.length > 0) {
    if (s.at >= s.script.length && !s.loop) return null;
    return s.script[s.at % s.script.length];
  }
  const { enabled } = stepChart(s.chart, s.cfg, NO_EVENT);
  return enabled.length > 0 ? enabled[0].event : null;
}

export const machine = {
  name: 'machine',
  slots: { states: 'many', token: 'one?', gauges: 'many?' },
  accepts: { states: ['subject', 'agent', 'store', 'path', 'gauge', 'setting'], token: ['subject', 'agent'], gauges: ['gauge'] },
  params: { every: { min: 0.05, max: 60, unit: 's', default: 1 } },
  per: {},
  events: ['fire', 'blocked', 'end'],
  verbs: ['send'],
  dt: 1 / 60,

  check(params, wiring) {
    const chart = wiring?.net?.chart;
    const report = reportOf(chart);
    const faults = report.faults.map((f) => fault(`rule.net.chart${f.path ? `.${f.path}` : ''}`, f.code, f.message));
    const labels = new Set(list(chart?.edges).map((e) => e?.label));
    list(wiring?.net?.script).forEach((e, i) => { if (!labels.has(e)) faults.push(fault(`rule.net.script[${i}]`, 'net-shape', `Script sends ${JSON.stringify(e)}, which is not the label of any transition`)); });
    return [...faults, ...checkParams(machine, params, wiring)];
  },

  init(params, wiring) {
    const net = wiring?.net ?? {};
    const cfg = initialChartState(net.chart);
    return { t: 0, fired: [], p: params ?? {}, chart: net.chart, script: list(net.script), loop: net.loop === true, cfg, at: 0, acc: 0, count: 0, blocked: 0, ended: isTerminal(net.chart, cfg.at) };
  },

  step(state, dt, inputs) {
    let s = begin(state, inputs);
    const every = pv(s.p, 'every', machine.params.every);
    if (inputs?.act?.verb === 'send' && typeof inputs.act.value === 'string') s = send(s, inputs.act.value, s.t);
    let acc = s.acc + Math.max(dt, 0);
    const end = s.t + Math.max(dt, 0);
    while (acc >= every - 1e-9 && !s.ended) {
      acc -= every;
      const event = nextEvent(s);
      if (event === null) { acc = 0; break; }
      s = { ...send(s, event, end), at: s.at + 1 };
    }
    return { ...s, t: end, acc: s.ended ? 0 : acc };
  },

  out(state) {
    const o = { state: state.cfg.at, ...state.cfg.vars, fired: state.count, blocked: state.blocked, ended: state.ended ? 1 : 0 };
    for (const n of list(state.chart.nodes)) o[`at.${n.id}`] = n.id === state.cfg.at ? 1 : 0;
    return o;
  },

  invariants(_state0, state) {
    const report = reportOf(state.chart);
    const known = list(state.chart.nodes).some((n) => n.id === state.cfg.at);
    return [
      verdict('chart-checked', report.ok, report.ok ? 'The checker accepts this chart: no deadlock, no unreachable state, every prop as expected' : report.faults[0]?.message ?? 'The checker rejects this chart'),
      verdict('state-valid', known, `The token is in "${state.cfg.at}"`),
    ];
  },
};
