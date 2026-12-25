// The chart checker: explore, then report the sanity properties of note 23 (rules R6 to R8) and the
// chart's declared props, each with a verdict, a witness or shortest counterexample, and the bound.
import { LIMITS } from './schema.js';
import { explore, pathTo, predicate } from './explore.js';
import { propResult } from './props.js';

const sentence = {
  'states-reachable': 'every state can be reached',
  'transitions-fire': 'every transition can fire',
  'no-deadlock': 'every configuration that is not an end has an event that changes it',
  deterministic: 'no event enables two transitions of one state at once',
  'no-region-conflict': 'no two regions take moves whose exits overlap in one step',
  'guards-satisfiable': 'every guard is true somewhere its state is active',
  'in-range': 'no assignment leaves its declared range',
  'no-eventless-loop': `no chain of eventless moves runs longer than ${LIMITS.microsteps} steps`,
};

const result = (id, verdict, extra = {}) => ({ id, property: id, text: sentence[id], source: 'checker', expect: 'holds', verdict, ok: verdict === 'holds', ...extra });
// A counterexample found while firing an event from a configuration ends with that event (fix round 2).
const universal = (g, id, failAt, detail, event = null) => (failAt !== null
  ? result(id, 'violated', { path: [...pathTo(g, failAt), ...(event ? [event] : [])], detail })
  : result(id, g.exhaustive ? 'holds' : 'unknown'));

function existential(g, id, missing) {
  if (!missing.length) return result(id, 'holds');
  return result(id, g.exhaustive ? 'violated' : 'unknown', { detail: missing.join(', ') });
}

function isEnd(g, cfg) {
  const root = g.M.states.get(g.M.root);
  const on = new Set(cfg.active);
  return root.kids.some((k) => on.has(k) && g.M.states.get(k).type === 'final');
}

function guardsResult(g) {
  const missing = [];
  for (const t of g.M.transitions.filter((x) => x.guardSrc !== null)) {
    // an eventless or done move fires the moment its guard holds, so no settled configuration shows the
    // guard true with its state active: for those, having fired is the evidence
    if (t.ev === '' || t.ev.startsWith('done.')) {
      if (!g.fired.has(t.key)) missing.push(t.key);
      continue;
    }
    const holds = predicate(g.M, t.guardSrc);
    try {
      if (!g.cfgs.some((c) => c.active.includes(t.src) && holds(c))) missing.push(t.key);
    } catch (e) {
      if (e.name !== 'ChartError') throw e;
      return result('guards-satisfiable', 'unknown', { detail: e.message });
    }
  }
  return existential(g, 'guards-satisfiable', missing);
}

function sanity(g) {
  if (g.error) {
    return Object.keys(sentence).map((id) => (id === 'no-eventless-loop' && g.error.code === 'eventless-loop'
      ? result(id, 'violated', { detail: g.error.message }) : result(id, 'unknown', { detail: `not explored: ${g.error.message}` })));
  }
  const seen = new Set(g.cfgs.flatMap((c) => c.active));
  const states = g.M.order.filter((id) => g.M.states.get(id).type !== 'history');
  // a configuration whose successors were cut by the bound is not known to be stuck
  const dead = g.cfgs.findIndex((c, i) => !isEnd(g, c) && !g.partial.has(i) && !(g.succ[i] ?? []).length);
  const first = (list) => (list.length ? list[0].at : null);
  return [
    existential(g, 'states-reachable', states.filter((id) => !seen.has(id))),
    existential(g, 'transitions-fire', g.M.transitions.filter((t) => !g.fired.has(t.key)).map((t) => t.key)),
    universal(g, 'no-deadlock', dead < 0 ? null : dead),
    universal(g, 'deterministic', first(g.nondet), g.nondet[0] && `${g.nondet[0].state} on ${g.nondet[0].event}: ${g.nondet[0].keys.join(', ')}`, g.nondet[0]?.fired),
    universal(g, 'no-region-conflict', first(g.conflicts), g.conflicts[0] && `${g.conflicts[0].kept} against ${g.conflicts[0].dropped}`, g.conflicts[0]?.fired),
    guardsResult(g),
    universal(g, 'in-range', first(g.escapes), g.escapes[0] && `${g.escapes[0].var} = ${g.escapes[0].value} at ${g.escapes[0].at}`, g.escapes[0]?.fired),
    // A loop could hide in a configuration the bound never reached.
    result('no-eventless-loop', g.exhaustive ? 'holds' : 'unknown', g.exhaustive ? {} : { detail: 'the search was cut by the bound' }),
  ];
}

/**
 * @param {object} chart a mu-chart/2 document
 * @param {{ bound?: number }} [opts]
 * @returns {{ header: object, results: object[] }}
 */
export function checkChart(chart, opts = {}) {
  const g = explore(chart, { bound: opts.bound ?? LIMITS.configurations });
  const header = {
    configurations: g.cfgs.length, exhaustive: g.exhaustive, bound: g.bound, events: [...g.M.events],
    assumptions: ['any declared event may arrive in any configuration', 'time appears only as named events'],
  };
  const results = [...sanity(g), ...(chart.props ?? []).map((p) => propResult(g, p))];
  return { header, results };
}

/** Plain lines a plate can print: the header, then one line per result. */
export function reportLines(report) {
  const h = report.header;
  const head = `${h.configurations} configurations, ${h.exhaustive ? 'exhaustive' : `cut at the bound of ${h.bound}`}; events: ${h.events.join(', ')}; assumed: ${h.assumptions.join('; ')}`;
  const lines = report.results.map((r) => {
    const path = r.path && r.path.length ? ` [${r.path.join(' > ')}]` : '';
    const mark = r.ok ? 'as expected' : `expected ${r.expect}`;
    return `${r.verdict} (${mark}): ${r.text}${path}${r.detail ? ` (${r.detail})` : ''}`;
  });
  return [head, ...lines];
}
