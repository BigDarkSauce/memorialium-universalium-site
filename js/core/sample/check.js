/**
 * The meaning checks of a mu-sample/1 model (computed beats asserted). Pure.
 * Shape is schema.js; here each named rule asks whether the model can honestly show what a lesson says.
 */
import { compile, ExprError } from '../util/expr.js';
import { validateSample } from './schema.js';
import { compileSample, statsAt, envOf, OBSERVABLES, SampleError } from './kernel.js';

export const RULES = Object.freeze([
  'sample-population-small', 'sample-flat', 'sample-size-exceeds', 'sample-fourfold', 'sample-draws-few',
  'sample-number', 'sample-prediction', 'sample-claim', 'sample-bias-replacement',
]);
/** Below this a list of values is a handful, not a population: its mean and spread say little. */
export const MIN_POPULATION = 30;
/** Below this many samples a pile has no shape to speak of. */
export const MIN_DRAWS = 30;
const KEY_FIELDS = Object.freeze(['key', 'correct', 'correctId', 'answer']);

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
const NAMES = new Set(OBSERVABLES.map((o) => o.id));

/**
 * The reasoning's own order: each stage is defined by the one before it (a sample is drawn from the
 * population, a mean is of a sample, the pile is of means, the spread is the pile's, the rule is a
 * statement about that spread).
 */
export const STAGES = Object.freeze(['population', 'sample', 'mean', 'pile', 'spread', 'rule']);

/** @param {string[]} items stage ids @returns {[string, string][]} [before, after] between neighbours among the items */
export function stageEdges(items) {
  const kept = STAGES.filter((s) => list(items).includes(s));
  return kept.slice(1).map((s, i) => [kept[i], s]);
}

/** An expression over the kernel's names; with `base` the "base.<name>" names too. @throws {SampleError|ExprError} */
function evaluate(c, expr, at, base) {
  const compiled = compile(String(expr));
  const known = new Set([...NAMES, ...(base ? [...NAMES].map((n) => `base.${n}`) : [])]);
  const unknown = compiled.vars.filter((v) => !known.has(v));
  if (unknown.length) throw new SampleError('sample-name', `the model has no "${unknown[0]}"`);
  return compiled.eval(envOf(c, at ?? {}, base ?? null));
}

/**
 * The outcome of a prediction, computed: the one choice whose condition the kernel calls true.
 * @param {object} c from compileSample
 * @param {{ id: string, at?: object, base?: object, choices: { id: string, when: string }[] }} prediction
 * @returns {{ correct: string|null, holds: string[] }} correct is null unless exactly one choice holds
 * @throws {SampleError|ExprError} when a condition cannot be evaluated
 */
export function predictSample(c, prediction) {
  const holds = list(prediction?.choices).filter((choice) => evaluate(c, choice.when, prediction.at, prediction.base) === true).map((choice) => choice.id);
  return { correct: holds.length === 1 ? holds[0] : null, holds };
}

const guarded = (f, onError) => { try { return f(); } catch (e) { if (e instanceof SampleError || e instanceof ExprError) return onError(e); throw e; } };

function numberFaults(c, model) {
  const out = [];
  for (const num of list(model.numbers)) {
    const id = String(num?.id);
    if (!isObj(num) || !isNum(num.value) || !Number.isInteger(num.digits) || num.digits < 0 || num.digits > 6 || (typeof num.observable !== 'string' && typeof num.expr !== 'string')) {
      out.push(fault('sample-number', id, `the number "${id}" needs a value, its decimals, and the observable or expression that gives it`));
      continue;
    }
    const got = guarded(() => evaluate(c, num.expr ?? num.observable, num.at, num.base), (e) => e);
    const scale = 10 ** num.digits;
    if (!isNum(got)) out.push(fault('sample-number', id, `the number "${id}" cannot be computed: ${String(got?.message ?? got).slice(0, 120)}`));
    else if (Math.round(got * scale) / scale !== num.value) out.push(fault('sample-number', id, `the number "${id}" is stated as ${num.value}; the kernel gives ${Math.round(got * scale) / scale}`));
  }
  return out;
}

function predictionFaults(c, model) {
  const out = [];
  for (const p of list(model.predictions)) {
    const id = String(p?.id);
    const bad = (why) => out.push(fault('sample-prediction', id, `prediction "${id}": ${why}`));
    if (!isObj(p) || list(p.choices).length < 2 || list(p.choices).some((ch) => !isObj(ch) || typeof ch.id !== 'string' || typeof ch.when !== 'string')) { bad('needs two or more choices, each with a condition'); continue; }
    const told = KEY_FIELDS.find((f) => Object.hasOwn(p, f));
    if (told) { bad(`may not carry its own answer ("${told}"); the kernel computes it`); continue; }
    const result = guarded(() => predictSample(c, p), (e) => e);
    if (result instanceof Error) bad(result.message.slice(0, 140));
    else if (result.holds.length !== 1) bad(`${result.holds.length} of its choices are true (${result.holds.join(', ') || 'none'}); exactly one must be`);
    else if (p.misconception !== undefined && (p.misconception === result.correct || !p.choices.some((ch) => ch.id === p.misconception))) bad('its misconception is a wrong choice of its own');
  }
  return out;
}

function agreementFaults(c, model) {
  if (model.draws < MIN_DRAWS) return [fault('sample-draws-few', '', `${model.draws} samples make no pile to read a spread from; at least ${MIN_DRAWS}`)];
  if (!isObj(model.agreement)) return [];
  for (const n of c.sizes) {
    const st = statsAt(c, n, model.draws);
    // Without replacement a sample of everyone has one possible mean: there is no spread to agree with.
    if (!(st.seRule > 0)) return [fault('sample-size-exceeds', c.id, `a sample of ${n} without replacement is the whole population of ${c.N}: its mean never varies`)];
    const share = st.noiseBand.halfWidth / st.seRule;
    if (share > model.agreement.within) {
      return [fault('sample-draws-few', '', `with ${model.draws} samples of ${n} the measured spread wanders ${Math.round(share * 100)}% either side of the rule; the lesson claims agreement within ${Math.round(model.agreement.within * 100)}%`)];
    }
  }
  return [];
}

/**
 * @param {unknown} model a mu-sample/1 model
 * @param {{ claims?: Set<string> }} [opts] the lesson's claim ids; with them, every cited claim must exist
 * @returns {{ code: string, id: string, message: string }[]} shape faults, or the faults of the rules in RULES
 */
export function checkSample(model, opts = {}) {
  const shape = validateSample(model);
  if (shape.length) return shape;
  let c;
  try { c = compileSample(model); } catch (e) {
    if (e?.code !== 'sample-size-exceeds') throw e;
    return [fault('sample-size-exceeds', model.population.id, e.message)];
  }
  const out = [];
  if (c.N < MIN_POPULATION) out.push(fault('sample-population-small', c.id, `a population of ${c.N} is a handful; at least ${MIN_POPULATION}`));
  if (!(c.sigma > 0)) return [...out, fault('sample-flat', c.id, 'every member of the population has the same value: there is no sampling error to show')];
  if (!c.withReplacement && c.nMax > c.N) out.push(fault('sample-size-exceeds', c.id, `a sample of ${c.nMax} cannot be drawn without replacement from ${c.N}`));
  if (model.bias && !c.withReplacement) out.push(fault('sample-bias-replacement', '', 'a biased draw is defined here only with replacement'));
  if (out.length) return out;
  if (!c.sizes.some((n) => c.sizes.includes(4 * n))) out.push(fault('sample-fourfold', '', `no size in ${c.sizes.join(', ')} is four times another, so "four times the sample halves the error" cannot be shown`));
  out.push(...agreementFaults(c, model));
  if (opts.claims instanceof Set) {
    for (const [what, part] of [['the population', model.population], ['the bias', model.bias], ['the rule', model.rule]]) {
      if (isObj(part) && part.claim !== undefined && !opts.claims.has(part.claim)) out.push(fault('sample-claim', String(part.claim), `${what} cites "${String(part.claim)}", which is not a claim of this lesson`));
    }
  }
  return [...out, ...numberFaults(c, model), ...predictionFaults(c, model)];
}
