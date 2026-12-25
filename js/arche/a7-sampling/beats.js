/**
 * Pattern A7, file 2: BEATS. The order a lesson of this pattern reveals things in, and what runs at a node.
 * A run is "samples drawn so far": it counts up to the number the node's card speaks of and holds there.
 * Nothing is random at run time: the samples are the kernel's, by number. Pure.
 */
import { sampleConfig, settingAt, settingFault } from '../../core/lesson2/sample-run.js';

export const SKELETON = Object.freeze([
  { kind: 'whole', slot: 'population', required: true },
  { kind: 'part', slot: 'sample', required: true },
  { kind: 'transform', slot: 'mean', required: true },
  { kind: 'repeat', slot: 'sample2' },
  { kind: 'predict', slot: 'pile' },
  { kind: 'run', slot: 'pile', required: true },
  { kind: 'name', slot: 'spread' },
  { kind: 'formula', slot: 'rule' },
  { kind: 'reveal', slot: 'band' },
  { kind: 'vary', slot: 'slider' },
  { kind: 'break', slot: 'bias' },
  { kind: 'recap', slot: 'population' },
]);

/** Seconds a node takes to draw the samples it adds, however many they are. */
export const FILL_S = 4;
const MAX_STEP_S = 0.25;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Start, or carry on, the run for a state. Call it on every state change, handing in the previous run.
 * A state opened with no run before it (a restored lesson, a thumbnail) starts held at its count; a node
 * reached from the one before it in the same question draws up from what was already there.
 * @param {object} s the core's stateAt result
 * @param {object|null} prev the run before this state change
 * @param {{ params?: Record<string, number> }} [opts] the learner's values; only names the node frees are read
 * @returns {{ question: string|null, node: string|null, setting: object, from: number, drawn: number, target: number, t: number, params: object, done: boolean }}
 * @throws {RangeError} when a learner's value is one the node does not free or the model cannot show
 */
export function begin(lesson, compiled, s, prev = null, opts = {}) {
  const cfg = sampleConfig(lesson);
  const node = s?.card?.node ?? null;
  const question = s?.card?.question ?? cfg.nodes[node]?.question ?? null;
  const sameNode = isObj(prev) && prev.node === node && prev.question === question;
  const free = cfg.nodes[node]?.free ?? [];
  const asked = isObj(opts.params) ? opts.params : {};
  for (const [name, value] of Object.entries(asked)) {
    if (!free.includes(name)) throw new RangeError(`"${name}" cannot be set here`);
    const why = settingFault(cfg, { [name]: value });
    if (why) throw new RangeError(why);
  }
  const params = { ...(sameNode ? prev.params : {}), ...asked };
  const setting = settingAt(cfg, s, params);
  const target = setting.count;
  const carried = isObj(prev) && prev.question === question;
  const drawn = carried ? Math.min(prev.drawn, target) : target;
  const from = sameNode && prev.target === target ? prev.from : drawn;
  return { question, node, setting, from, drawn, target, t: sameNode ? prev.t : 0, params, done: drawn >= target };
}

/** The learner sets a value the node frees (the sample size). Returns a new run. @throws {RangeError} */
export const setParams = (lesson, compiled, s, run, params) => begin(lesson, compiled, s, run, { params });

/**
 * Advance a run: more samples are drawn, at a rate that fills the node's count in FILL_S seconds, then it holds.
 * @param {number} dt seconds; clamped to 0..0.25, and a step that is not positive changes nothing
 * @returns {object} a new run
 */
export function tick(lesson, compiled, run, dt) {
  if (!(dt > 0) || !isObj(run)) return run;
  const step = Math.min(MAX_STEP_S, dt);
  if (run.drawn >= run.target) return run.done ? { ...run, t: run.t + step } : { ...run, t: run.t + step, done: true };
  const rate = Math.max(1, (run.target - run.from) / FILL_S);
  const drawn = Math.min(run.target, run.drawn + rate * step);
  return { ...run, drawn, t: run.t + step, done: drawn >= run.target };
}

/** Is anything still being drawn? */
export const running = (run) => isObj(run) && run.drawn < run.target;
