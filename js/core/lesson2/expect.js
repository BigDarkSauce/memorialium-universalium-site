/**
 * Expectations: what a card says in prose, stated so the model can check it (computed beats asserted). Pure.
 *
 * A node may carry `expect: [{ expr, wait?, settle?, after?, committed? }]`. Each `expr` is a boolean
 * expression over the run (observables, counts, "rate.<process>", "fired.<process>", parameters) and, when
 * `after` seconds are given, over the change in that window: "d.<observable>". `wait` seconds pass before
 * the window opens. `settle` is a condition on the run: the window opens only once it holds, so "what was
 * already under way has finished" is said by the model and not by a guessed number of seconds. With
 * `committed: true` it is checked after the node's prediction has been committed, which applies its scenario.
 *
 * The check walks every reveal order the graph allows (every eligible node, every branch option), runs
 * the mechanism exactly as the room does, and reports each expectation that is false, with the path.
 */
import { compile, ExprError } from '../util/expr.js';
import { initState, eligible, reveal, choose, switchQuestion, answer, commit } from '../reason/state.js';
import { indexReason } from '../reason/graph.js';
import { stateAt } from '../reason/stage.js';
import { runConfig, beginRun, tickRun, runOn, envOfRun } from './run.js';

export { runConfig, beginRun, tickRun, runOn, envOfRun };

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fault = (code, id, message) => ({ code, id, message });
const MAX_VISITS = 12000;
const MAX_AFTER_S = 300;

function formFaults(lesson, cfg) {
  const out = [];
  const names = new Set(Object.keys(envOfRun(cfg, beginRun(cfg, { card: {}, fires: [], graphNodesVisible: [] }, null))));
  for (const o of list(lesson.mech.observables)) names.add(`d.${o.id}`);
  for (const node of list(lesson.reason.nodes)) {
    if (node.expect === undefined) continue;
    if (!Array.isArray(node.expect)) { out.push(fault('lesson-expect-form', node.id, `node "${node.id}": expect is a list`)); continue; }
    for (const e of node.expect) {
      const where = `node "${node.id}", expectation "${String(e?.expr)}"`;
      if (!isObj(e) || typeof e.expr !== 'string') { out.push(fault('lesson-expect-form', node.id, `${where}: needs an expr`)); continue; }
      for (const key of ['after', 'wait']) {
        if (e[key] !== undefined && !(typeof e[key] === 'number' && e[key] >= 0 && e[key] <= MAX_AFTER_S)) out.push(fault('lesson-expect-form', node.id, `${where}: ${key} is a number of seconds from 0 to ${MAX_AFTER_S}`));
      }
      if (e.committed === true && !isObj(node.act)) out.push(fault('lesson-expect-form', node.id, `${where}: committed needs a node that asks something`));
      // `settle` is read on the run as it stands (no window yet), so it may not use the d.<id> names.
      const parts = [[e.expr, names], ...(e.settle === undefined ? [] : [[e.settle, new Set([...names].filter((n) => !n.startsWith('d.')))]])];
      for (const [src, known] of parts) {
        if (typeof src !== 'string') { out.push(fault('lesson-expect-form', node.id, `${where}: settle is an expression`)); continue; }
        try {
          const c = compile(src);
          const unknown = c.vars.filter((v) => !known.has(v));
          if (unknown.length) out.push(fault('lesson-expect-form', node.id, `${where}: the model has no "${unknown[0]}"`));
          else if (!/[<>=!]|&&|\|\|/.test(src)) out.push(fault('lesson-expect-form', node.id, `${where}: an expectation is a comparison, true or false`));
        } catch (err) {
          if (!(err instanceof ExprError)) throw err;
          out.push(fault('lesson-expect-form', node.id, `${where}: ${err.message}`));
        }
      }
    }
  }
  return out;
}

const SETTLE_STEP_S = 0.5;

/** Carry the run on until `expr` holds (what was already under way has run out), or null when it never does in the time allowed. */
function settledRun(cfg, run, expr) {
  const c = compile(expr);
  let r = run;
  for (let t = 0; t <= MAX_AFTER_S; t += SETTLE_STEP_S) {
    if (c.eval(envOfRun(cfg, r)) === true) return r;
    r = runOn(cfg, r, SETTLE_STEP_S);
  }
  return null;
}

/**
 * Is the expectation true for this run? `wait` seconds pass first; with `settle` the run is then carried on
 * until that condition holds (the model, not a guessed number of seconds, says when what was under way has
 * finished); with `after` it is carried on that long and changes over the window are offered as d.<id>.
 * The room judges with this same function, on the run it shows.
 * @param {object} cfg from runConfig() @param {object} lesson @param {object} run @param {object} e one expectation
 * @returns {boolean}
 */
export function holds(cfg, lesson, run, e) {
  const waited = e.wait > 0 ? runOn(cfg, run, e.wait) : run;
  let start = waited;
  if (typeof e.settle === 'string') {
    try { start = settledRun(cfg, waited, e.settle); } catch (err) { if (err instanceof ExprError) return false; throw err; }
    if (start === null) return false;
  }
  const before = envOfRun(cfg, start);
  const later = e.after > 0 ? envOfRun(cfg, runOn(cfg, start, e.after)) : before;
  const env = { ...later };
  for (const o of list(lesson.mech.observables)) env[`d.${o.id}`] = later[o.id] - before[o.id];
  try { return compile(e.expr).eval(env) === true; } catch (err) { if (err instanceof ExprError) return false; throw err; }
}

function checkNode(cfg, lesson, graph, state, qid, run, path, out, seen) {
  const s = stateAt(lesson, state.questions[qid]);
  let next = beginRun(cfg, s, run);
  let after = state;
  const node = indexReason(graph).node(s.card.node);
  const report = (e) => {
    const key = `${node.id}|${e.expr}|${path.join('>')}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(fault('lesson-expect', node.id, `node "${node.id}" says "${e.expr}"${e.after ? ` after ${e.after} s` : ''}, and the model disagrees on the path ${path.join(' > ')}`));
  };
  for (const e of list(node.expect).filter((x) => isObj(x) && x.committed !== true)) if (!holds(cfg, lesson, next, e)) report(e);
  if (isObj(node.act)) {
    after = commit(graph, answer(graph, state, node.id, list(node.act.choices)[0]), node.id, { correct: true });
    next = beginRun(cfg, stateAt(lesson, after.questions[qid]), next);
    for (const e of list(node.expect).filter((x) => isObj(x) && x.committed === true)) if (!holds(cfg, lesson, next, e)) report(e);
  }
  return { state: after, run: next };
}

/** One situation: which nodes are revealed, which options taken, and which node was revealed last. */
const situation = (state, qid, last) => {
  const qs = state.questions[qid];
  return `${[...qs.revealed].sort().join(',')}|${Object.values(qs.chosen).sort().join(',')}|${last}`;
};

/**
 * Every situation is checked once, by the first order that reaches it: with many open nodes the orders
 * multiply faster than any budget, while the situations stay countable. (The run's clock differs between
 * orders; an expectation that only holds for one timing should say so with `wait` and `after`.)
 */
function walk(graph, qid, state, carry, path, justChose, budget, visit, seen) {
  if (budget.left <= 0) return;
  for (const id of eligible(graph, state)) {
    if (budget.left <= 0) return;
    const revealed = reveal(graph, state, id);
    const key = `@${situation(revealed, qid, id)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    budget.left -= 1;
    const step = visit(revealed, carry, [...path, id]);
    walk(graph, qid, step.state, step.carry, [...path, id], false, budget, visit, seen);
  }
  if (justChose) return;
  const qs = state.questions[qid];
  const ix = indexReason(graph);
  for (const offering of qs.revealed.map((id) => ix.node(id)).filter((n) => isObj(n?.offers))) {
    for (const option of list(offering.offers.options)) {
      const pending = ix.nodesOf(qid).some((n) => n.option === option.id && !qs.revealed.includes(n.id));
      if (!pending || qs.chosen[offering.offers.id] === option.id) continue;
      walk(graph, qid, choose(graph, state, option.id), carry, [...path, `(${option.id})`], true, budget, visit, seen);
    }
  }
}

/**
 * Visit every situation of one question once (see above), whatever the model: `visit(state, carry, path)`
 * is called with the node just revealed last in `path` and returns the state and carry to go on with.
 * Other questions are finished first, so cross-question nodes are open.
 * @returns {boolean} false when the budget of visits ran out before every situation was seen
 */
export function walkSituations(graph, qid, visit, carry = null, seen = new Set()) {
  const budget = { left: MAX_VISITS };
  walk(graph, qid, switchQuestion(graph, prefill(graph, qid), qid), carry, [], false, budget, visit, seen);
  return budget.left > 0;
}

/** A learner who has finished every other question (first options taken), so cross-question nodes are open. */
function prefill(graph, qid) {
  let state = initState(graph);
  const ix = indexReason(graph);
  for (const other of list(graph.questions).filter((q) => q.id !== qid)) {
    state = switchQuestion(graph, state, other.id);
    for (let guard = 0; guard < 500; guard += 1) {
      const open = eligible(graph, state);
      if (open.length) { state = reveal(graph, state, open[0]); continue; }
      const qs = state.questions[other.id];
      const offering = ix.branches(other.id).find((b) => qs.revealed.includes(b.node) && qs.chosen[b.id] === undefined);
      if (!offering) break;
      state = choose(graph, state, offering.options[0].id);
    }
  }
  return state;
}

/**
 * @param {object} lesson a mu-lesson/2 lesson whose inner parts are already valid
 * @returns {{ code: string, id: string, message: string }[]} codes lesson-expect-form, lesson-expect, lesson-expect-bound
 */
/** The fast half: is every expectation well formed and about things the model has? No run beyond one start. */
export const expectFormFaults = (lesson) => formFaults(lesson, runConfig(lesson));

export function checkExpectations(lesson) {
  const cfg = runConfig(lesson);
  const form = formFaults(lesson, cfg);
  if (form.length) return form;
  const graph = lesson.reason;
  const out = [];
  for (const q of list(graph.questions)) {
    const seen = new Set();
    const visit = (state, run, path) => { const step = checkNode(cfg, lesson, graph, state, q.id, run, path, out, seen); return { state: step.state, carry: step.run }; };
    if (!walkSituations(graph, q.id, visit, null, seen)) out.push(fault('lesson-expect-bound', q.id, `question "${q.id}" has more than ${MAX_VISITS} reveal steps; the check stopped there`));
  }
  return out;
}
