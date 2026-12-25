/**
 * The pure rules of running a model in the lesson room: one firing per step, the learner's parameter
 * values, which nodes run the model and which show a figure.
 */

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
// What a run has done so far, as a count: firings of a mechanism, or whole samples drawn by a sampling run.
const firedTotal = (run) => (isObj(run?.kernelState?.fired)
  ? Object.values(run.kernelState.fired).reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0)
  : Number.isFinite(run?.drawn) ? Math.floor(run.drawn + 1e-9) : 0);
const SETTLE_STEPS = 400;

/**
 * Carry a run that holds itself to its hold (a picture reached by Back, a reload or with motion reduced
 * shows the count its card speaks of, not a run in the middle). A run that never says `done` is given up on.
 * @param {(run: object, dt: number) => object} tick the pattern's tick, already bound to its lesson
 * @param {object|null} run @returns {object|null} the run at its hold, or as far as it would go
 */
export function settleRun(tick, run) {
  let next = run;
  for (let i = 0; i < SETTLE_STEPS && next && next.done !== true; i += 1) {
    const after = tick(next, 0.25);
    if (after === next) break;
    next = after;
  }
  return next;
}
const timeOf = (run) => run?.kernelState?.t ?? run?.t ?? 0;

const HOLD_MIN_S = 3;
const HOLD_MAX_S = 60;

/**
 * The run a node starts from, as the lesson itself reaches it: each earlier node of the path begun in turn
 * (the pattern warms each for its own declared time) and carried no further. However long the learner
 * lingered on the way, the node then starts where the lesson checker saw it start, so its card is true.
 * @param {(sv: object, prev: object|null) => object} begin the pattern's begin, already bound to its lesson
 * @param {(i: number) => object} coreAt the core's state with only the first i + 1 revealed nodes shown
 * @param {number} cursor index of the node shown now; below 0 at the opening of a question
 * @returns {object} the run
 */
export function canonicalRun(begin, coreAt, cursor) {
  if (!(cursor >= 0)) return begin(coreAt(cursor), null);
  let run = null;
  for (let i = 0; i <= cursor; i += 1) run = begin(coreAt(i), run);
  return run;
}

/**
 * Seconds of model time after which a node's model holds until the learner asks for more: as long as the
 * node's own statements were checked over (their wait and their span), never under three seconds.
 * @param {{ expect?: { wait?: number, after?: number }[] }|undefined} node
 */
export function holdAfter(node) {
  const spans = list(node?.expect).map((e) => (Number.isFinite(e?.wait) ? Math.max(0, e.wait) : 0) + (Number.isFinite(e?.after) ? Math.max(0, e.after) : 0));
  return Math.min(HOLD_MAX_S, Math.max(HOLD_MIN_S, ...spans));
}

/**
 * Advance a run until one more firing has been counted, or the time limit has passed.
 * @param {(run: object, dt: number) => object} tick the pattern's tick, already bound to its lesson
 * @param {object|null} run
 * @param {{ dt?: number, maxSeconds?: number }} [o]
 * @returns {object|null} a new run
 */
export function stepOneFiring(tick, run, { dt = 0.05, maxSeconds = 10 } = {}) {
  if (!run) return run;
  const step = Number.isFinite(dt) && dt > 0 ? dt : 0.05;
  const limit = Math.max(1, Math.ceil((Number.isFinite(maxSeconds) && maxSeconds > 0 ? maxSeconds : 10) / step));
  const before = firedTotal(run);
  const start = timeOf(run);
  let next = run;
  for (let i = 0; i < limit; i += 1) {
    if (next.done === true && Number.isFinite(next.drawn)) break;     // a run at its hold has nothing more to draw
    next = tick(next, step);
    if (firedTotal(next) > before || timeOf(next) - start >= maxSeconds - 1e-9) break;
  }
  return next;
}

/** Does the run already hold these parameter values (those it knows)? */
export function paramsApplied(run, params) {
  const own = run?.kernelState?.params ?? run?.params;
  if (!isObj(own)) return false;
  return Object.entries(params ?? {}).every(([k, v]) => !Object.hasOwn(own, k) || own[k] === v);
}

/** The run with the learner's values for the parameters it has. The run handed in is not changed. */
export function withLearnerParams(run, params) {
  if (!run) return run;
  const own = run.kernelState?.params;
  if (isObj(own)) {
    const known = Object.fromEntries(Object.entries(params ?? {}).filter(([k]) => Object.hasOwn(own, k)));
    return { ...run, kernelState: { ...run.kernelState, params: { ...own, ...known } } };
  }
  return Object.hasOwn(run, 'params') ? { ...run, params: { ...run.params, ...params } } : run;
}

/**
 * Does this node run the model? The pattern's own list decides where it gives one (`compiled.runs`: an
 * array, a Set or a record of node ids); else a node runs when the core says processes fire, or a stream flows.
 */
export function runsHere(compiled, node, sv, flowing) {
  const runs = compiled?.runs;
  if (runs !== undefined && runs !== null) {
    if (!node) return false;
    if (Array.isArray(runs)) return runs.includes(node);
    if (runs instanceof Set) return runs.has(node);
    if (isObj(runs)) return Boolean(Object.hasOwn(runs, node) && runs[node]);
  }
  return list(sv?.fires).length > 0 || Boolean(flowing);
}

/**
 * Which figures stand at a node: the ones the node declares (`figures`), among those the pattern has; a
 * node that declares none gets the pattern's figures only where the model runs.
 * @param {{ figures?: string[] }} compiled
 * @param {{ figures?: string[] }|null} nodeDef the lesson's node
 * @param {boolean} runs
 * @returns {string[]}
 */
export function figuresHere(compiled, nodeDef, runs) {
  // A lesson whose picture is itself a figure has no figures beside it, unless its pattern names some.
  const have = list(compiled?.sideFigures ?? (compiled?.view === 'figure' ? [] : compiled?.figures));
  if (Array.isArray(nodeDef?.figures)) return have.filter((k) => nodeDef.figures.includes(k));
  return runs ? [...have] : [];
}
