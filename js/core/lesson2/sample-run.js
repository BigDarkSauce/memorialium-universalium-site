/**
 * Running a lesson's sampling model under its reasoning graph (computed beats asserted). Pure.
 *
 * Where a mechanism has a clock, a sampling model has a setting: which sample size, how many samples drawn,
 * which sample is the one looked at, fair or biased. Each node may change part of the setting; the setting
 * shown is the fold over the nodes shown now, in reveal order. A committed prediction applies its scenario.
 * The validator, the pattern and the room read the setting and its numbers through these functions only.
 */
import { compile, ExprError } from '../util/expr.js';
import { FORMAT as SAMPLE_FORMAT, compileSample, envOf, OBSERVABLES, SampleError } from '../sample/index.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const SETTING_KEYS = Object.freeze(['n', 'count', 'sample', 'biased']);
export const SAMPLE_NAMES = Object.freeze(OBSERVABLES.map((o) => o.id));

/** @returns {boolean} whether this lesson's model is a sampling model (it then has `model` and no `mech`) */
export const isSampleLesson = (lesson) => isObj(lesson?.model) && lesson.model.format === SAMPLE_FORMAT;

const configs = new WeakMap();

/**
 * What a run needs to know of a lesson. Cached per lesson object.
 * @param {object} lesson a mu-lesson/2 lesson whose model is mu-sample/1
 * @returns {{ compiled: object, defaults: object, nodes: Record<string, object>, predictions: Map<string, object> }}
 * @throws {SampleError} when the model does not compile
 */
export function sampleConfig(lesson) {
  if (configs.has(lesson)) return configs.get(lesson);
  const compiled = compileSample(lesson.model);
  const nodes = {};
  for (const n of list(lesson.reason?.nodes)) {
    nodes[n.id] = { question: n.question, kind: n.kind, setting: isObj(n.setting) ? n.setting : {}, free: list(n.free), prediction: n.act?.type === 'predict' || (isObj(n.act) && n.act.type === undefined) ? n.act.prediction : undefined };
  }
  const cfg = Object.freeze({
    compiled, nodes,
    defaults: Object.freeze({ n: compiled.sizes[0], count: 0, sample: 1, biased: false }),
    predictions: new Map(list(lesson.model.predictions).map((p) => [p.id, p])),
  });
  configs.set(lesson, cfg);
  return cfg;
}

/** Why a setting cannot be shown by this model, or null. */
export function settingFault(cfg, setting) {
  const c = cfg.compiled;
  for (const key of Object.keys(setting)) if (!SETTING_KEYS.includes(key)) return `"${key}" is not part of a setting (${SETTING_KEYS.join(', ')})`;
  const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  if (setting.n !== undefined && !whole(setting.n, 1, c.nMax)) return `a sample size is a whole number from 1 to ${c.nMax}`;
  if (setting.count !== undefined && !whole(setting.count, 0, c.draws)) return `a number of samples is a whole number from 0 to ${c.draws}, what the model draws`;
  if (setting.sample !== undefined && !whole(setting.sample, 1, c.draws)) return `a sample is numbered from 1 to ${c.draws}`;
  if (setting.biased !== undefined && typeof setting.biased !== 'boolean') return '"biased" is true or false';
  if (setting.biased === true && !c.bias) return 'the model declares no bias';
  return null;
}

/**
 * The setting for a state: the model's defaults, then each shown node's own, in reveal order; then, when
 * the card's prediction is committed, that prediction's scenario; then the learner's own values where the
 * node shown now frees them.
 * @param {object} cfg from sampleConfig() @param {object} s the core's stateAt result
 * @param {Record<string, number>} [params] the learner's values (only names the current node frees are read)
 * @returns {{ n: number, count: number, sample: number, biased: boolean }}
 */
export function settingAt(cfg, s, params = {}) {
  let setting = { ...cfg.defaults };
  for (const id of list(s?.graphNodesVisible)) setting = { ...setting, ...(cfg.nodes[id]?.setting ?? {}) };
  const here = cfg.nodes[s?.card?.node];
  if (here && s.card.act?.committed === true && here.prediction !== undefined) setting = { ...setting, ...(cfg.predictions.get(here.prediction)?.at ?? {}) };
  for (const name of here?.free ?? []) {
    const value = params?.[name];
    if (value !== undefined && settingFault(cfg, { [name]: value }) === null) setting = { ...setting, [name]: value };
  }
  return setting;
}

/** The names an expectation or a number may use; with a base, the "base.<name>" names too. */
export const namesFor = (withBase) => new Set([...SAMPLE_NAMES, ...(withBase ? SAMPLE_NAMES.map((n) => `base.${n}`) : [])]);

/** The kernel's numbers for a setting, by name. `at` overrides part of the setting; `base` is a second setting, offered as base.<name>. */
export function envAt(cfg, setting, at = null, base = null) {
  const here = { ...setting, ...(isObj(at) ? at : {}) };
  return envOf(cfg.compiled, here, isObj(base) ? { ...setting, ...base } : null);
}

/**
 * Is the expectation true at this setting? The room judges with this same function, on the setting it shows.
 * @param {{ expr: string, at?: object, base?: object }} e
 * @returns {boolean} false too when the expression cannot be evaluated
 */
export function holdsAt(cfg, setting, e) {
  try { return compile(e.expr).eval(envAt(cfg, setting, e.at, e.base)) === true; } catch (err) {
    if (err instanceof ExprError || err instanceof SampleError) return false;
    throw err;
  }
}

/**
 * A stated number against the kernel: the value of `computed` (an observable or an expression) at the
 * node's setting, rounded to `digits` decimals.
 * @param {{ value: number, computed: string, at?: object, base?: object, digits?: number }} num
 * @returns {number} NaN when it cannot be computed
 */
export function computedAt(cfg, setting, num) {
  try {
    const got = compile(String(num.computed)).eval(envAt(cfg, setting, num.at, num.base));
    const scale = 10 ** (Number.isInteger(num.digits) ? num.digits : 0);
    return typeof got === 'number' ? Math.round(got * scale) / scale : NaN;
  } catch (err) {
    if (err instanceof ExprError || err instanceof SampleError) return NaN;
    throw err;
  }
}
