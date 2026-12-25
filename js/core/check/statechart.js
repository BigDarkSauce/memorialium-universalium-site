// Statechart checker: static gate, exhaustive search, sanity facts, authored props, mutation score.
// The result is the SPEC section 7 shape; a "holds" is only ever written after an exhaustive search.

import { modelOf, fault, domainText } from './chart-model.js';
import { explore, traceTo, configText, DEFAULT_BOUND } from './chart-explore.js';
import { compileProps, judgeProp, isTautology } from './chart-props.js';

export { DEFAULT_BOUND } from './chart-explore.js';
export { stepChart, initialChartState, STATE_NAME } from './chart-model.js';

/** `claim` is always the engine's wording of what it evaluated; `says` is the author's reading of an authored prop. */
/** @typedef {{ id: string, claim: string, says?: string, verdict: 'holds'|'violated'|'bounded'|'vacuous', detail: string, trace: string[] }} Fact */
/** @typedef {{ ok: boolean, facts: Fact[], stats: Record<string, unknown>, faults: import('./chart-model.js').Fault[] }} Report */

const steps = (n) => `${n} step${n === 1 ? '' : 's'}`;

function reachFacts(model, g, facts, faults) {
  model.states.forEach((s, i) => {
    const c = g.firstAt[i];
    const claim = `"${s.label}" can be reached`;
    if (c >= 0) { facts.push({ id: `reach:${s.id}`, claim, verdict: 'holds', detail: `In ${steps(g.depth[c])}`, trace: traceTo(model, g, c) }); return; }
    if (g.boundHit) { facts.push({ id: `reach:${s.id}`, claim, verdict: 'bounded', detail: `Not reached within the first ${g.count} configurations`, trace: [] }); return; }
    facts.push({ id: `reach:${s.id}`, claim, verdict: 'violated', detail: 'No sequence of events leads here', trace: [] });
    faults.push(fault(`nodes[${s.at}]`, 'unreachable-state', `State "${s.id}" can never be reached from the initial state`));
  });
}

function fireFacts(model, g, facts, faults) {
  model.edges.forEach((e, k) => {
    const c = g.firedAt[k];
    const claim = `Transition "${e.id}" (${e.event}) can fire`;
    if (c >= 0) { facts.push({ id: `fires:${e.id}`, claim, verdict: 'holds', detail: `First from ${configText(model, g, c)}`, trace: [...traceTo(model, g, c), e.id] }); return; }
    if (g.boundHit) { facts.push({ id: `fires:${e.id}`, claim, verdict: 'bounded', detail: `Did not fire within the first ${g.count} configurations`, trace: [] }); return; }
    const why = e.guard === null ? 'its source is never reached, or another transition always wins' : `its guard "${e.guardSrc}" is never true where it could fire`;
    facts.push({ id: `fires:${e.id}`, claim, verdict: 'violated', detail: `Never fires: ${why}`, trace: [] });
    faults.push(fault(`edges[${e.at}]`, 'dead-transition', `Transition "${e.id}" never fires: ${why}`));
  });
}

function sanityFacts(model, g, facts, faults) {
  const open = (found, clean) => (found ? 'violated' : g.boundHit ? 'bounded' : clean);
  const partial = `No case in the first ${g.count} configurations; the search stopped at the cap`;

  const dead = g.deadlocks[0];
  facts.push({
    id: 'deadlock-free', claim: 'The chart never gets stuck outside an end state', verdict: open(dead !== undefined, 'holds'),
    detail: dead !== undefined ? `Stuck in ${configText(model, g, dead)}: no transition is enabled and the state is not terminal` : g.boundHit ? partial : 'Every non-terminal configuration has a way on',
    trace: dead !== undefined ? traceTo(model, g, dead) : [],
  });
  if (dead !== undefined) faults.push({ ...fault(`nodes[${model.states[g.st[dead]].at}]`, 'deadlock', `Deadlock: after ${steps(g.depth[dead])} the chart is stuck in ${configText(model, g, dead)}, which is not a terminal state`), trace: traceTo(model, g, dead) });

  const nd = g.nondet[0];
  const ndIds = nd ? nd.edges.map((k) => model.edges[k].id) : [];
  facts.push({
    id: 'deterministic', claim: 'One event never has two possible outcomes', verdict: open(Boolean(nd), 'holds'),
    detail: nd ? `In ${configText(model, g, nd.cfg)} the event "${nd.event}" enables ${ndIds.map((x) => `"${x}"`).join(' and ')}` : g.boundHit ? partial : 'At most one transition is enabled per event in every configuration',
    trace: nd ? traceTo(model, g, nd.cfg) : [],
  });
  for (const n of g.nondet) {
    const ids = n.edges.map((k) => model.edges[k].id);
    faults.push({ ...fault(`edges[${model.edges[n.edges[0]].at}]`, 'nondeterminism', `In ${configText(model, g, n.cfg)} the event "${n.event}" enables both ${ids.map((x) => `"${x}"`).join(' and ')}; make their guards exclusive`), trace: traceTo(model, g, n.cfg) });
  }

  const esc = g.escapes[0];
  const escText = (x) => (x.message ? `"${model.edges[x.edge].id}" cannot compute ${model.vars[x.v].name} in ${configText(model, g, x.cfg)}: ${x.message}` : `"${model.edges[x.edge].id}" would set ${model.vars[x.v].name} to ${JSON.stringify(x.value)} in ${configText(model, g, x.cfg)}, outside ${domainText(model.vars[x.v])}`);
  facts.push({
    id: 'range-safe', claim: 'Every variable stays inside its declared range', verdict: open(Boolean(esc), 'holds'),
    detail: esc ? escText(esc) : g.boundHit ? partial : 'No assignment leaves its range in any reachable configuration',
    trace: esc ? [...traceTo(model, g, esc.cfg), model.edges[esc.edge].id] : [],
  });
  for (const x of g.escapes) faults.push({ ...fault(`edges[${model.edges[x.edge].at}].effect.${model.vars[x.v].name}`, 'range', `${escText(x)}. Add a guard or widen the range; values are never clamped`), trace: [...traceTo(model, g, x.cfg), model.edges[x.edge].id] });
  for (const x of g.guardErrors) faults.push({ ...fault(`edges[${model.edges[x.edge].at}].guard`, 'guard-error', `Guard of "${model.edges[x.edge].id}" cannot be evaluated in ${configText(model, g, x.cfg)}: ${x.message}`), trace: traceTo(model, g, x.cfg) });
}

function finishFact(model, g, facts) {
  if (!model.states.some((s) => s.kind === 'terminal')) return;
  const prop = { kind: 'always-can-reach', pred: { text: 'an end state', test: (gr, c) => model.states[gr.st[c]].kind === 'terminal' } };
  const r = judgeProp(prop, model, g);
  facts.push({ id: 'can-finish', claim: 'From anywhere, the chart can still reach an end state', ...r });
}

function propFacts(props, model, g, facts, faults) {
  for (const p of props) {
    const r = judgeProp(p, model, g);
    facts.push({ id: p.id, claim: p.claim, ...(p.says ? { says: p.says } : {}), verdict: r.verdict, detail: r.detail, trace: r.trace });
    if (r.verdict !== 'vacuous' && isTautology(p, model)) { faults.push(fault(p.path, 'prop-tautology', `Prop "${p.claim}" cannot fail: it has the same truth value for every state and every value in range, so it says nothing about this chart${p.says ? ` and cannot stand behind "${p.says}"` : ''}. Write a prop that a wrong chart would break`)); continue; }
    if (r.verdict === 'vacuous') faults.push(fault(p.path, 'prop-vacuous', `Prop "${p.claim}" is vacuous: ${r.detail}`));
    else if (r.verdict !== 'bounded' && r.verdict !== p.expect) {
      faults.push({ ...fault(p.path, 'prop-unexpected', `Prop "${p.claim}" was expected to ${p.expect === 'holds' ? 'hold' : 'be violated'} but ${r.verdict === 'holds' ? 'holds' : 'is violated'}: ${r.detail}`), trace: r.trace });
    }
  }
}

function guardHoles(model, g) {
  const holes = [];
  let ignored = 0;
  model.states.forEach((s, i) => {
    if (s.kind === 'terminal' || g.firstAt[i] < 0) return;
    ignored += model.events.filter((ev) => !model.table[i].has(ev)).length;
    for (const [event, row] of g.handled[i]) {
      if (row.yes > 0 && row.no > 0) holes.push({ state: s.id, event, example: configText(model, g, row.firstNo), trace: traceTo(model, g, row.firstNo) });
    }
  });
  return { holes, ignored };
}

/**
 * Check a statechart instrument.
 * @param {object} chart
 * @param {{ bound?: number }} [opts] bound defaults to 200,000 configurations; hitting it is a fault
 * @returns {Report}
 */
export function checkStatechart(chart, opts = {}) {
  const bound = opts.bound ?? DEFAULT_BOUND;
  const compiled = modelOf(chart);
  const faults = compiled.faults.slice();
  const { model } = compiled;
  if (!model) return { ok: false, facts: [], stats: { exhaustive: false, configurations: 0 }, faults };
  const props = compileProps(chart, model, faults);
  const g = explore(model, bound);
  const facts = [];
  reachFacts(model, g, facts, faults);
  fireFacts(model, g, facts, faults);
  sanityFacts(model, g, facts, faults);
  finishFact(model, g, facts);
  propFacts(props, model, g, facts, faults);
  if (g.boundHit) faults.push(fault('', 'bound-hit', `The search stopped at ${bound} configurations (depth ${g.maxDepth}) without finishing. Shrink the variable ranges until the search is exhaustive; a bounded search proves nothing`));
  const { holes, ignored } = guardHoles(model, g);
  const stats = {
    states: model.states.length, transitions: model.edges.length, events: model.events.length, vars: model.vars.length,
    possible: g.possible, configurations: g.count, steps: g.steps, depth: g.maxDepth,
    exhaustive: !g.boundHit, bound, boundHit: g.boundHit, guardHoles: holes, ignoredPairs: ignored,
    props: props.length, propsAsExpected: props.filter((p) => facts.find((f) => f.id === p.id)?.verdict === p.expect).length,
  };
  return { ok: faults.length === 0, facts, stats, faults };
}

/** Single-edit mutants of a chart: delete a transition, negate a guard, drop one assignment. */
function mutants(chart) {
  const out = [];
  const edges = Array.isArray(chart.edges) ? chart.edges : [];
  edges.forEach((e, i) => {
    const swap = (edge) => ({ ...chart, edges: edges.map((x, k) => (k === i ? edge : x)) });
    out.push({ id: `delete:${e.id}`, op: 'delete', edge: e.id, chart: { ...chart, edges: edges.filter((_, k) => k !== i) } });
    if (typeof e.guard === 'string') out.push({ id: `negate:${e.id}`, op: 'negate', edge: e.id, chart: swap({ ...e, guard: `!(${e.guard})` }) });
    for (const name of Object.keys(e.effect ?? {})) {
      const { [name]: _dropped, ...rest } = e.effect;
      out.push({ id: `drop:${e.id}.${name}`, op: 'drop', edge: e.id, chart: swap({ ...e, effect: rest }) });
    }
  });
  return out;
}

/**
 * Mutation score: what share of single-edit mutants does the checker notice? A mutant is killed
 * when the mutated chart is no longer accepted (a sanity fault appears or a prop changes side).
 * Survivors point at a missing prop or a redundant transition.
 * @param {object} chart
 * @param {{ bound?: number }} [opts]
 * @returns {{ baselineOk: boolean, total: number, killed: number, score: number,
 *   survivors: { id: string, op: string, edge: string }[],
 *   breaks: { mutant: string, op: string, edge: string, fact: string, claim: string, trace: string[] }[] }}
 *   `breaks` are mutants that flip exactly one authored prop with a counterexample of at most six
 *   steps: ready-made "predict what breaks" prompts
 */
export function mutationScore(chart, opts = {}) {
  const base = checkStatechart(chart, opts);
  if (!base.ok) return { baselineOk: false, total: 0, killed: 0, score: 0, survivors: [], breaks: [] };
  const propIds = new Set((Array.isArray(chart.props) ? chart.props : []).map((p, i) => (typeof p.id === 'string' && p.id ? p.id : `prop:${i}`)));
  const verdictOf = (report) => new Map(report.facts.filter((f) => propIds.has(f.id)).map((f) => [f.id, f]));
  const before = verdictOf(base);
  const survivors = [];
  const breaks = [];
  const all = mutants(chart);
  for (const m of all) {
    const r = checkStatechart(m.chart, opts);
    if (r.ok) { survivors.push({ id: m.id, op: m.op, edge: m.edge }); continue; }
    const after = verdictOf(r);
    const flipped = [...after.values()].filter((f) => before.get(f.id)?.verdict !== f.verdict);
    if (flipped.length === 1 && flipped[0].verdict === 'violated' && flipped[0].trace.length <= 6) {
      breaks.push({ mutant: m.id, op: m.op, edge: m.edge, fact: flipped[0].id, claim: flipped[0].claim, trace: flipped[0].trace });
    }
  }
  const killed = all.length - survivors.length;
  return { baselineOk: true, total: all.length, killed, score: all.length === 0 ? 0 : killed / all.length, survivors, breaks };
}
