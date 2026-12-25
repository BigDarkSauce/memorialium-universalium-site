// Mutation score of a chart's checks: a mutant is killed when a property that is ok on the chart is not
// ok on the mutant. Mutants that behave the same as the chart (bounded trace equivalence) are excluded and
// counted; mutants that are not valid charts are counted as stillborn. score = killed / (killed + survived).
import { checkChart } from './check.js';
import { validateChart } from './schema.js';
import { modelOf, initial, step, keyOf, ChartError } from './engine.js';
import { mutants, OPERATORS } from './operators.js';

export { mutants, OPERATORS };
export const EQUIVALENCE_BOUND = 50000;

const observe = (c) => `${[...c.active].sort().join(',')}|${JSON.stringify(c.values)}`;

/**
 * Bounded trace equivalence over the union of both charts' events: walk pairs of configurations and
 * compare what is observable (active states and values) after every event sequence.
 * @returns {{ verdict: 'equivalent'|'different'|'undecided', path?: string[] }}
 */
export function equivalent(a, b, bound = EQUIVALENCE_BOUND) {
  const [A, B] = [modelOf(a), modelOf(b)];
  const events = [...new Set([...A.events, ...B.events])];
  const start = [initial(A), initial(B)];
  if (observe(start[0]) !== observe(start[1])) return { verdict: 'different', path: [] };
  const seen = new Set([`${keyOf(start[0])}#${keyOf(start[1])}`]);
  const queue = [{ pair: start, path: [] }];
  while (queue.length) {
    const { pair, path } = queue.shift();
    for (const ev of events) {
      const next = [step(A, pair[0], ev).config, step(B, pair[1], ev).config];
      if (observe(next[0]) !== observe(next[1])) return { verdict: 'different', path: [...path, ev] };
      const k = `${keyOf(next[0])}#${keyOf(next[1])}`;
      if (seen.has(k)) continue;
      if (seen.size >= bound) return { verdict: 'undecided' };
      seen.add(k);
      queue.push({ pair: next, path: [...path, ev] });
    }
  }
  return { verdict: 'equivalent' };
}

// A fault of the chart caught while stepping it kills a mutant only under the rule it breaks: an
// eventless loop is what the "no-eventless-loop" property names; any other ChartError is named by its
// code. An error that is not a ChartError is a bug of the engine, never a kill.
const FAULT_RULE = Object.freeze({ 'eventless-loop': 'no-eventless-loop' });
function faultKill(e) {
  if (!(e instanceof ChartError)) throw e;
  return { status: 'killed', by: [FAULT_RULE[e.code] ?? `chart-error:${e.code}`], detail: e.message };
}

function judge(chart, base, m, bound) {
  if (validateChart(m.chart, { grounded: false }).length) return { status: 'stillborn', by: [] };
  let same;
  try { same = equivalent(chart, m.chart); } catch (e) { return faultKill(e); }
  if (same.verdict === 'equivalent') return { status: 'equivalent', by: [] };
  let report;
  try { report = checkChart(m.chart, { bound }); } catch (e) { return faultKill(e); }
  const now = new Map(report.results.map((r) => [r.id, r]));
  // Only a property the mutant violates kills it; one that turns unknown (a cut search) does not.
  const by = base.filter((r) => r.ok && now.get(r.id) && !now.get(r.id).ok && now.get(r.id).verdict === 'violated').map((r) => r.id);
  // A property that expected "violated" and now holds also catches it.
  by.push(...base.filter((r) => r.ok && r.expect === 'violated' && now.get(r.id)?.verdict === 'holds').map((r) => r.id));
  return by.length ? { status: 'killed', by } : { status: 'survived', by: [], path: same.path };
}

/**
 * @param {object} chart a valid mu-chart/2 document
 * @param {{ bound?: number }} [opts] the checker's bound (its default when absent)
 * @returns {{ total, killed, survived, equivalent, stillborn, score, rows, byOperator }}
 */
export function mutationScore(chart, opts = {}) {
  const base = checkChart(chart, { bound: opts.bound }).results;
  const rows = mutants(chart).map((m) => ({ op: m.op, at: m.at, ...judge(chart, base, m, opts.bound) }));
  const n = (s, list = rows) => list.filter((r) => r.status === s).length;
  const killed = n('killed');
  const survived = n('survived');
  const byOperator = {};
  for (const op of OPERATORS) {
    const mine = rows.filter((r) => r.op === op);
    if (!mine.length) continue;
    const k = n('killed', mine); const s = n('survived', mine);
    byOperator[op] = { killed: k, survived: s, equivalent: n('equivalent', mine), stillborn: n('stillborn', mine), score: k + s ? k / (k + s) : null };
  }
  return { total: rows.length, killed, survived, equivalent: n('equivalent'), stillborn: n('stillborn'),
    score: killed + survived === 0 ? null : killed / (killed + survived), rows, byOperator };
}
