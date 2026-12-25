// Checkers for the graph instruments that are not statecharts: analogy, argument, proof, process,
// timeline. Each computes what the author might otherwise merely assert (SPEC law 3) and compares.
// causal, plot and bench live in kinds-model.js and kinds-bench.js and are re-exported here.

import { parse, evaluate, typeOf, vars as exprVars, ExprError } from '../util/expr.js';
import { fault } from './chart-model.js';
import { indexGraph, report, topoOrder, simpleCycles, reachable, cycleText } from './graph.js';

export { checkCausal, solveCausal, checkPlot, solvePlot } from './kinds-model.js';
export { checkBench, initialBenchState, runBench, solveBench } from './kinds-bench.js';

const BOUNDED_CAP = 200000;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// ---------------------------------------------------------------- analogy

/** Relation name of an edge: its kind, or its label when no kind is given. */
const relOf = (e) => (typeof e.raw.kind === 'string' && e.raw.kind ? e.raw.kind : String(e.raw.label ?? ''));

function analogyMap(inst, g, faults) {
  const fwd = new Map();
  const seenB = new Set();
  (Array.isArray(inst.map) ? inst.map : []).forEach((pair, i) => {
    const path = `map[${i}]`;
    if (!Array.isArray(pair) || pair.length !== 2) { faults.push(fault(path, 'map-shape', 'A map entry is a pair [sourceId, targetId]')); return; }
    const [a, b] = pair.map((id) => g.at.get(id));
    if (a === undefined || b === undefined) { faults.push(fault(path, 'ref-missing', `Map entry ${JSON.stringify(pair)} names a node that does not exist`)); return; }
    if (g.nodes[a].side !== 'A' || g.nodes[b].side !== 'B') { faults.push(fault(path, 'map-side', `Map entry ${JSON.stringify(pair)} must go from a side "A" node to a side "B" node`)); return; }
    if (fwd.has(a) || seenB.has(b)) { faults.push(fault(path, 'map-not-one-to-one', `Map entry ${JSON.stringify(pair)} reuses a node; the mapping must be one to one`)); return; }
    fwd.set(a, b);
    seenB.add(b);
  });
  return fwd;
}

/**
 * Analogy: which relations of the source survive the mapping, and which do not.
 * A source relation a1 -r-> a2 is preserved when both ends are mapped and the target has
 * map(a1) -relMap[r] ?? r-> map(a2). Everything else, on either side, is a break; the author's
 * `breaks` must name exactly that set.
 * @param {object} inst
 * @returns {import('./statechart.js').Report}
 */
export function checkAnalogy(inst) {
  const faults = [];
  const g = indexGraph(inst, faults, { what: 'An analogy' });
  g.nodes.forEach((n, i) => { if (n.side !== 'A' && n.side !== 'B') faults.push(fault(`${g.paths[i]}.side`, 'side-missing', `Node "${n.id}" needs side "A" (source) or "B" (target)`)); });
  const edges = g.edges.filter((e) => {
    const same = g.nodes[e.from].side === g.nodes[e.to].side;
    if (!same) faults.push(fault(`edges[${e.i}]`, 'cross-side', `Relation "${e.id}" joins the two sides; relations stay within a side and the map joins the sides`));
    return same && (g.nodes[e.from].side === 'A' || g.nodes[e.from].side === 'B');
  });
  const map = analogyMap(inst, g, faults);
  const relMap = isObj(inst.relMap) ? inst.relMap : {};
  const targetKey = (e) => `${e.from}>${e.to}>${relOf(e)}`;
  const targets = new Map(edges.filter((e) => g.nodes[e.from].side === 'B').map((e) => [targetKey(e), e]));
  const claimed = new Set();
  const parallels = [];
  const breaks = [];
  const facts = [];
  const sentence = (e) => `${g.name(e.from)} —${relOf(e)}→ ${g.name(e.to)}`;
  for (const e of edges.filter((x) => g.nodes[x.from].side === 'A')) {
    const want = Object.hasOwn(relMap, relOf(e)) ? String(relMap[relOf(e)]) : relOf(e);
    const lost = [e.from, e.to].filter((n) => !map.has(n));
    const twin = lost.length === 0 ? targets.get(`${map.get(e.from)}>${map.get(e.to)}>${want}`) : undefined;
    if (twin) {
      claimed.add(twin.id);
      parallels.push([e.id, twin.id]);
      facts.push({ id: `rel:${e.id}`, claim: `"${sentence(e)}" carries over`, verdict: 'holds', detail: `It becomes "${sentence(twin)}"`, trace: [e.id, twin.id] });
      continue;
    }
    const reason = lost.length > 0 ? `${lost.map((n) => `"${g.name(n)}"`).join(' and ')} ${lost.length === 1 ? 'has' : 'have'} no counterpart` : `the target has no "${want}" from "${g.name(map.get(e.from))}" to "${g.name(map.get(e.to))}"`;
    breaks.push({ rel: e.id, side: 'A', reason });
    facts.push({ id: `rel:${e.id}`, claim: `"${sentence(e)}" carries over`, verdict: 'violated', detail: `Break: ${reason}`, trace: [e.id] });
  }
  for (const e of edges.filter((x) => g.nodes[x.from].side === 'B' && !claimed.has(x.id))) {
    const reason = 'nothing in the source corresponds to it';
    breaks.push({ rel: e.id, side: 'B', reason });
    facts.push({ id: `rel:${e.id}`, claim: `"${sentence(e)}" has a source counterpart`, verdict: 'violated', detail: `Break: ${reason}`, trace: [e.id] });
  }
  compareBreaks(inst, g, breaks, faults);
  if (faults.length === 0 && parallels.length === 0) faults.push(fault('map', 'analogy-empty', 'No relation survives the mapping, so there is no analogy to teach'));
  // an analogy is taught by where it stops: one whose model has only parallels asserts an identity
  if (faults.length === 0 && breaks.length === 0) faults.push(fault('breaks', 'analogy-unbroken', 'Every relation carries over, so the model never shows where the comparison stops holding. Add at least one relation, on either side, that the other side lacks, and list it in breaks with the reason'));
  return report(facts, { mapped: map.size, parallels, breaks, relations: edges.length }, faults);
}

function compareBreaks(inst, g, breaks, faults) {
  const computed = new Map(breaks.map((b) => [b.rel, b]));
  const authored = new Set();
  (Array.isArray(inst.breaks) ? inst.breaks : []).forEach((b, i) => {
    const rel = b?.rel;
    if (!g.edges.some((e) => e.id === rel)) { faults.push(fault(`breaks[${i}].rel`, 'ref-missing', `Break names relation ${JSON.stringify(rel)}, which does not exist`)); return; }
    if (authored.has(rel)) { faults.push(fault(`breaks[${i}].rel`, 'id-duplicate', `Relation "${rel}" is listed as a break twice`)); return; }
    authored.add(rel);
    if (!computed.has(rel)) faults.push(fault(`breaks[${i}]`, 'break-wrong', `"${rel}" is listed as a break, but the mapping preserves it; remove it from breaks`));
  });
  for (const [rel, b] of computed) {
    if (!authored.has(rel)) faults.push(fault('breaks', 'break-missing', `"${rel}" does not survive the mapping (${b.reason}) and must be listed in breaks with a reason`));
  }
}

// ---------------------------------------------------------------- argument

const ARG_NODES = ['question', 'position', 'claim', 'evidence', 'objection'];
const ARG_EDGES = ['supports', 'attacks'];

/**
 * Grounded labelling, the cautious reading of an argument map: the least fixed point of
 *   in  : every attacker is out, and it has no supporters or at least one supporter is in
 *   out : some attacker is in, or it has supporters and every one of them is out
 * Everything else is undecided. Question nodes take no part.
 * @param {import('./graph.js').Indexed} g
 * @param {Set<number>} [off] nodes treated as absent
 * @returns {('in'|'out'|'undecided'|'off')[]}
 */
export function groundedLabels(g, off = new Set()) {
  const live = (i) => !off.has(i) && g.nodes[i].kind !== 'question';
  const label = g.nodes.map((_, i) => (off.has(i) ? 'off' : 'undecided'));
  const sources = (i, kind) => g.inn[i].map((k) => g.edges[k]).filter((e) => e.kind === kind && live(e.from)).map((e) => e.from);
  for (let changed = true; changed;) {
    changed = false;
    for (let i = 0; i < g.nodes.length; i += 1) {
      if (!live(i) || label[i] !== 'undecided') continue;
      const attackers = sources(i, 'attacks');
      const supporters = sources(i, 'supports');
      if (attackers.some((a) => label[a] === 'in') || (supporters.length > 0 && supporters.every((s) => label[s] === 'out'))) { label[i] = 'out'; changed = true; }
      else if (attackers.every((a) => label[a] === 'out') && (supporters.length === 0 || supporters.some((s) => label[s] === 'in'))) { label[i] = 'in'; changed = true; }
    }
  }
  return label;
}

/**
 * Argument map: labelling, outcome (which positions stand), and the cruxes: single nodes whose
 * removal changes the outcome.
 * @param {object} inst
 * @returns {import('./statechart.js').Report}
 */
export function checkArgument(inst) {
  const faults = [];
  const g = indexGraph(inst, faults, { nodeKinds: ARG_NODES, edgeKinds: ARG_EDGES, what: 'An argument map' });
  const positions = g.nodes.map((n, i) => (n.kind === 'position' ? i : -1)).filter((i) => i >= 0);
  if (g.nodes.length > 0 && positions.length === 0) faults.push(fault('nodes', 'argument-no-position', 'An argument map needs at least one node of kind "position"'));
  g.edges.filter((e) => e.from === e.to).forEach((e) => faults.push(fault(`edges[${e.i}]`, 'self-edge', `"${e.id}" joins a node to itself`)));
  const both = [...g.edges, ...g.edges.map((e) => ({ from: e.to, to: e.from }))];
  const tied = reachable(g.nodes.length, both, positions);
  g.nodes.forEach((n, i) => { if (!tied[i] && positions.length > 0) faults.push(fault(g.paths[i], 'argument-orphan', `"${n.id}" is not connected to any position, so it cannot bear on the outcome`)); });

  const labels = groundedLabels(g);
  const outcome = (ls) => positions.map((p) => ls[p]).join(',');
  const cruxes = [];
  g.nodes.forEach((n, i) => {
    if (n.kind === 'position' || n.kind === 'question') return;
    const without = groundedLabels(g, new Set([i]));
    if (outcome(without) === outcome(labels)) return;
    cruxes.push({ id: n.id, flips: Object.fromEntries(positions.filter((p) => without[p] !== labels[p]).map((p) => [g.nodes[p].id, [labels[p], without[p]]])) });
  });
  const words = { in: 'stands', out: 'is defeated', undecided: 'is neither established nor defeated' };
  const facts = positions.map((p) => ({
    id: `stands:${g.nodes[p].id}`, claim: `Position "${g.name(p)}" stands`, verdict: labels[p] === 'in' ? 'holds' : 'violated',
    detail: `${words[labels[p]][0].toUpperCase()}${words[labels[p]].slice(1)} under the grounded (cautious) reading${describeWhy(g, labels, p)}`, trace: [],
  }));
  for (const c of cruxes) {
    // Facts are read by a learner: they name nodes by their labels (the ids stay in stats.cruxes).
    // The labels stand in typographic quotes, as the card printed them when it had to translate ids.
    const named = (id) => `“${g.name(g.nodes.findIndex((n) => n.id === id))}”`;
    const flips = Object.entries(c.flips).map(([id, [was, now]]) => `${named(id)} goes from ${was} to ${now}`).join('; ');
    facts.push({ id: `crux:${c.id}`, claim: `${named(c.id)} is a crux`, verdict: 'holds', detail: `Without it, ${flips}`, trace: [] });
  }
  g.nodes.forEach((n, i) => {
    if (n.expect === undefined || n.kind === 'question') return;
    if (n.expect !== labels[i]) faults.push(fault(`${g.paths[i]}.expect`, 'label-unexpected', `"${n.id}" is marked ${JSON.stringify(n.expect)} but the map makes it ${labels[i]}`));
  });
  const stats = {
    labels: Object.fromEntries(g.nodes.map((n, i) => [n.id, n.kind === 'question' ? 'question' : labels[i]])),
    outcome: positions.filter((p) => labels[p] === 'in').map((p) => g.nodes[p].id),
    cruxes,
  };
  return report(facts, stats, faults);
}

function describeWhy(g, labels, p) {
  const from = (kind, want) => g.inn[p].map((k) => g.edges[k]).filter((e) => e.kind === kind && labels[e.from] === want).map((e) => `"${g.name(e.from)}"`);
  if (labels[p] === 'out') {
    const by = from('attacks', 'in');
    return by.length > 0 ? `: attacked by ${by.join(', ')}, which stands` : ': every support for it is defeated';
  }
  if (labels[p] === 'undecided') return ': it depends on a dispute the map does not settle';
  return '';
}

// ---------------------------------------------------------------- proof

const PROOF_NODES = ['definition', 'assumption', 'lemma', 'step', 'theorem'];
const DERIVED = ['lemma', 'step', 'theorem'];

const LINE_TOLERANCE = 0.005;
const closeTo = (a, b) => Math.abs(a - b) <= LINE_TOLERANCE * Math.max(Math.abs(a), Math.abs(b)) + 1e-9;
/** A result written at the end of a line's label: "20 × 0.05 = 1". */
const LABEL_RESULT = /=\s*([-−]?\d+(?:[.,]\d+)?)\s*%?\s*$/u;

/**
 * A proof line that states arithmetic may carry it in machine-readable form: `expr` (over the
 * instrument's variables at their starting values) and `value`, the result the line states. The
 * engine evaluates the expression and compares; a label that ends in "= number" must then show
 * the same number. A line without `expr` is the author's word: its label is not read.
 */
function lineValue(inst, n, path, facts, faults) {
  if (n.expr === undefined && n.value === undefined) return;
  if (n.expr === undefined || typeof n.value !== 'number' || !Number.isFinite(n.value)) {
    faults.push(fault(`${path}.${n.expr === undefined ? 'expr' : 'value'}`, 'line-value', `Line "${n.id}" needs both expr (the arithmetic it states) and value (a number, its result), or neither`));
    return;
  }
  const env = Object.fromEntries(Object.entries(isObj(inst.vars) ? inst.vars : {}).filter(([, d]) => isObj(d)).map(([name, d]) => [name, d.init]));
  let got;
  try { got = evaluate(parse(typeof n.expr === 'number' ? String(n.expr) : n.expr), env); } catch (err) {
    if (!(err instanceof ExprError)) throw err;
    faults.push(fault(`${path}.expr`, err.code === 'type' ? 'expr-type' : 'expr-parse', err.message));
    return;
  }
  if (typeof got !== 'number' || !Number.isFinite(got)) { faults.push(fault(`${path}.expr`, 'expr-type', `"${n.expr}" must give a number`)); return; }
  const shown = Number(got.toPrecision(6));
  const ok = closeTo(n.value, got);
  facts.push({ id: `line:${n.id}`, claim: `${n.expr} = ${n.value}`, verdict: ok ? 'holds' : 'violated', detail: ok ? 'Evaluated by the engine' : `The engine gets ${shown}`, trace: [] });
  if (!ok) faults.push(fault(`${path}.value`, 'line-value', `Line "${n.id}" states ${n.value}, but ${n.expr} gives ${shown}; the line and its arithmetic must agree`));
  const said = typeof n.label === 'string' ? LABEL_RESULT.exec(n.label) : null;
  if (said && !closeTo(Number(said[1].replace('−', '-').replace(',', '.')), got)) faults.push(fault(`${path}.label`, 'line-label', `Line "${n.id}" is labelled ${JSON.stringify(n.label)}, but ${n.expr} gives ${shown}; correct the label`));
}

function boundedClaim(b, path, facts, faults, index) {
  const before = faults.length;
  const names = isObj(b?.forall) ? Object.keys(b.forall) : [];
  if (names.length === 0) faults.push(fault(`${path}.forall`, 'bounded-shape', 'A bounded claim needs forall: { variable: [lo, hi] }'));
  const ranges = names.map((n) => b.forall[n]);
  ranges.forEach((r, i) => {
    if (!Array.isArray(r) || r.length !== 2 || !r.every(Number.isInteger) || r[0] > r[1]) faults.push(fault(`${path}.forall.${names[i]}`, 'bounded-shape', `Range of "${names[i]}" must be [lo, hi] with whole numbers lo <= hi`));
  });
  let ast = null;
  try {
    ast = parse(b?.expr);
    const unknown = exprVars(ast).filter((n) => !names.includes(n));
    if (unknown.length > 0) faults.push(fault(`${path}.expr`, 'expr-name', `"${b.expr}" uses ${unknown.join(', ')}, which forall does not bind`));
    else if (typeOf(ast, Object.fromEntries(names.map((n) => [n, 'number']))) !== 'boolean') faults.push(fault(`${path}.expr`, 'expr-type', `"${b.expr}" must be true or false`));
  } catch (err) {
    if (!(err instanceof ExprError)) throw err;
    faults.push(fault(`${path}.expr`, err.code === 'type' ? 'expr-type' : 'expr-parse', err.message));
  }
  if (faults.length > before) return;
  const expect = b.expect ?? 'holds';
  const total = ranges.reduce((p, [lo, hi]) => p * (hi - lo + 1), 1);
  const point = ranges.map(([lo]) => lo);
  const scope = names.map((n, i) => `${n} from ${ranges[i][0]} to ${ranges[i][1]}`).join(', ');
  const id = `bounded:${index}`;
  const claim = `${b.expr} for all ${scope}`;
  let tried = 0;
  for (; tried < Math.min(total, BOUNDED_CAP); tried += 1) {
    const env = Object.fromEntries(names.map((n, i) => [n, point[i]]));
    let ok = false;
    let note = '';
    try { ok = evaluate(ast, env) === true; } catch (err) { if (!(err instanceof ExprError)) throw err; note = ` (${err.message})`; }
    if (!ok) {
      const at = names.map((n, i) => `${n} = ${point[i]}`).join(', ');
      facts.push({ id, claim, verdict: 'violated', detail: `Counterexample: ${at}${note}`, trace: [] });
      if (expect !== 'violated') faults.push(fault(path, 'bounded-violated', `"${b.expr}" fails at ${at}${note}`));
      return;
    }
    for (let i = names.length - 1; i >= 0; i -= 1) { if (point[i] < ranges[i][1]) { point[i] += 1; break; } point[i] = ranges[i][0]; }
  }
  if (tried < total) {
    facts.push({ id, claim, verdict: 'bounded', detail: `True for the first ${tried} of ${total} cases; the rest were not tried`, trace: [] });
    faults.push(fault(path, 'bound-hit', `The bounded claim has ${total} cases, more than the ${BOUNDED_CAP} that are checked; narrow the ranges`));
    return;
  }
  facts.push({ id, claim, verdict: 'holds', detail: `True in all ${total} cases. This is a check of small cases, not the proof`, trace: [] });
  if (expect === 'violated') faults.push(fault(path, 'bounded-unexpected', `"${b.expr}" was expected to fail somewhere in ${scope}, but it holds in all ${total} cases`));
}

/**
 * Proof: a `uses` edge runs from a line to what it relies on. Checks: no circular reasoning,
 * every derived line is justified, givens are not derived, nothing is left unused, and the
 * optional bounded claims hold on every small case.
 * @param {object} inst
 * @returns {import('./statechart.js').Report}
 */
export function checkProof(inst) {
  const faults = [];
  const facts = [];
  const g = indexGraph(inst, faults, { nodeKinds: PROOF_NODES, edgeKinds: ['uses'], what: 'A proof' });
  const theorems = g.nodes.map((n, i) => (n.kind === 'theorem' ? i : -1)).filter((i) => i >= 0);
  if (g.nodes.length > 0 && theorems.length === 0) faults.push(fault('nodes', 'proof-no-theorem', 'A proof needs at least one node of kind "theorem"'));
  const { cycles } = simpleCycles(g.nodes.length, g.edges, 4);
  for (const c of cycles) {
    faults.push({ ...fault(`edges[${g.edges[c[0]].i}]`, 'proof-cycle', `Circular reasoning: ${cycleText(g, c)}`), trace: c.map((k) => g.edges[k].id) });
  }
  facts.push({ id: 'acyclic', claim: 'No line relies on itself', verdict: cycles.length === 0 ? 'holds' : 'violated', detail: cycles.length === 0 ? 'The lines can be read in an order where each relies only on earlier ones' : `Circular: ${cycleText(g, cycles[0])}`, trace: cycles.length === 0 ? [] : cycles[0].map((k) => g.edges[k].id) });
  g.nodes.forEach((n, i) => {
    if (DERIVED.includes(n.kind) && g.out[i].length === 0) faults.push(fault(g.paths[i], 'proof-unjustified', `${n.kind} "${n.id}" relies on nothing; a derived line needs at least one "uses" edge`));
    if (n.kind === 'assumption' && g.out[i].length > 0) faults.push(fault(g.paths[i], 'proof-given-derived', `Assumption "${n.id}" is given, so it cannot use other lines`));
    if (n.kind === 'definition' && g.out[i].some((k) => g.nodes[g.edges[k].to].kind !== 'definition')) faults.push(fault(g.paths[i], 'proof-given-derived', `Definition "${n.id}" may rely only on other definitions`));
  });
  const needed = reachable(g.nodes.length, g.edges, theorems);
  g.nodes.forEach((n, i) => {
    if (needed[i] || theorems.length === 0) return;
    const code = n.kind === 'assumption' ? 'assumption-unused' : 'line-unused';
    faults.push(fault(g.paths[i], code, `${n.kind} "${n.id}" is never used on the way to a theorem; drop it or show where it is needed`));
    if (n.kind === 'assumption') facts.push({ id: `used:${n.id}`, claim: `Assumption "${g.name(i)}" is needed`, verdict: 'violated', detail: 'No theorem relies on it, directly or through other lines', trace: [] });
  });
  g.nodes.forEach((n, i) => lineValue(inst, n, g.paths[i], facts, faults));
  const order = cycles.length === 0 ? topoOrder(g.nodes.length, g.edges.map((e) => ({ from: e.to, to: e.from }))).order.map((i) => g.nodes[i].id) : [];
  const bounded =inst.bounded === undefined || inst.bounded === null ? [] : Array.isArray(inst.bounded) ? inst.bounded : [inst.bounded];
  bounded.forEach((b, i) => boundedClaim(b, Array.isArray(inst.bounded) ? `bounded[${i}]` : 'bounded', facts, faults, i));
  return report(facts, { order, lines: g.nodes.length, assumptions: g.nodes.filter((n) => n.kind === 'assumption').map((n) => n.id) }, faults);
}

// ---------------------------------------------------------------- process

/**
 * Process: every stage must lie on a path from a source (a stage nothing flows into; in a pure
 * loop, the first stage). Loops are named.
 * @param {object} inst
 * @returns {import('./statechart.js').Report}
 */
export function checkProcess(inst) {
  const faults = [];
  const g = indexGraph(inst, faults, { what: 'A process' });
  const n = g.nodes.length;
  if (inst.layout !== undefined && !['ring', 'layered', 'stack'].includes(inst.layout)) faults.push(fault('layout', 'layout-kind', `layout is ${JSON.stringify(inst.layout)}; expected ring, layered or stack`));
  let sources = g.nodes.map((_, i) => i).filter((i) => g.inn[i].filter((k) => g.edges[k].from !== i).length === 0);
  if (sources.length === 0 && n > 0) sources = [0];
  const fed = reachable(n, g.edges, sources);
  const facts = g.nodes.map((node, i) => {
    if (!fed[i]) faults.push(fault(g.paths[i], 'process-unfed', `Stage "${node.id}" is not on any path from a source (${sources.map((s) => g.nodes[s].id).join(', ')})`));
    return { id: `fed:${node.id}`, claim: `"${g.name(i)}" is on a path from a source`, verdict: fed[i] ? 'holds' : 'violated', detail: fed[i] ? '' : 'Nothing flows into it from where the process starts', trace: [] };
  });
  g.nodes.forEach((node, i) => { if (n > 1 && g.inn[i].length === 0 && g.out[i].length === 0) faults.push(fault(g.paths[i], 'process-isolated', `Stage "${node.id}" has no flows at all`)); });
  const { cycles, truncated } = simpleCycles(n, g.edges);
  cycles.forEach((c, i) => facts.push({ id: `loop:${i}`, claim: `Loop: ${cycleText(g, c)}`, verdict: 'holds', detail: `${c.length} flow${c.length === 1 ? '' : 's'} bring the process back to "${g.name(g.edges[c[0]].from)}"`, trace: c.map((k) => g.edges[k].id) }));
  if (inst.layout === 'ring' && !cycles.some((c) => c.length === n)) faults.push(fault('layout', 'ring-not-cycle', 'layout "ring" needs one loop that passes through every stage; use "layered" for this process'));
  if (inst.layout === 'stack' && cycles.length > 0) faults.push(fault('layout', 'stack-has-loop', 'layout "stack" cannot show a loop; use "ring" or "layered"'));
  const stats = { sources: sources.map((s) => g.nodes[s].id), sinks: g.nodes.filter((_, i) => g.out[i].length === 0).map((x) => x.id), loops: cycles.map((c) => c.map((k) => g.edges[k].id)), loopsTruncated: truncated };
  return report(facts, stats, faults);
}

// ---------------------------------------------------------------- timeline

const DATE = /^(-?\d{1,6})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/;
const ERA = /^(\d{1,6})\s*(bce?|до\s*н\.?\s*э\.?)$/i;

/**
 * Turn `when` into a sortable number of years. Accepts a number (a year), "1848", "1848-02",
 * "1848-02-24", "-44", "44 BC", "44 до н. э.".
 * @param {unknown} when
 * @returns {number | null} null when it cannot be read
 */
export function whenOrdinal(when) {
  if (typeof when === 'number') return Number.isFinite(when) ? when : null;
  if (typeof when !== 'string') return null;
  const text = when.trim();
  const era = ERA.exec(text);
  if (era) return -Number(era[1]);
  const m = DATE.exec(text);
  if (!m) return null;
  const month = m[2] === undefined ? 1 : Number(m[2]);
  const day = m[3] === undefined ? 1 : Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return Number(m[1]) + (month - 1) / 12 + (day - 1) / 372;
}

/**
 * Timeline: every event has a readable `when`, and no "led-to" edge runs backwards in time.
 * @param {object} inst
 * @returns {import('./statechart.js').Report}
 */
export function checkTimeline(inst) {
  const faults = [];
  const g = indexGraph(inst, faults, { edgeKinds: ['led-to'], what: 'A timeline' });
  const at = g.nodes.map((n, i) => {
    const t = whenOrdinal(n.when);
    if (t === null) faults.push(fault(`${g.paths[i]}.when`, 'when-unreadable', `Event "${n.id}" has when ${JSON.stringify(n.when)}; use a year, YYYY-MM, YYYY-MM-DD or "44 BC"`));
    return t;
  });
  const facts = [];
  for (const e of g.edges) {
    if (at[e.from] === null || at[e.to] === null) continue;
    const ok = at[e.from] <= at[e.to] && e.from !== e.to;
    facts.push({ id: `order:${e.id}`, claim: `"${g.name(e.from)}" comes before "${g.name(e.to)}"`, verdict: ok ? 'holds' : 'violated', detail: `${g.nodes[e.from].when} then ${g.nodes[e.to].when}`, trace: [e.id] });
    if (!ok) faults.push(fault(`edges[${e.i}]`, 'timeline-order', `"${e.id}" says "${g.nodes[e.from].id}" (${g.nodes[e.from].when}) led to "${g.nodes[e.to].id}" (${g.nodes[e.to].when}), which is earlier`));
  }
  const { cycles } = simpleCycles(g.nodes.length, g.edges, 2);
  for (const c of cycles.filter((x) => x.length > 1)) faults.push({ ...fault(`edges[${g.edges[c[0]].i}]`, 'timeline-cycle', `Events lead to each other in a circle: ${cycleText(g, c)}`), trace: c.map((k) => g.edges[k].id) });
  const known = g.nodes.map((n, i) => i).filter((i) => at[i] !== null).sort((a, b) => at[a] - at[b] || a - b);
  const stats = { order: known.map((i) => g.nodes[i].id), from: known.length ? at[known[0]] : null, to: known.length ? at[known[known.length - 1]] : null };
  return report(facts, stats, faults);
}
