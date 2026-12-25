/**
 * mu-sample/1: a sampling model (plan 3.1: one model type beside mu-mech/1). Pure.
 *
 *   { format, seed, population: { id, unit, values: [...] } | { id, unit, generator: { kind, size, params } },
 *     statistic: 'mean', sizes: [5, 20], draws: 120, withReplacement: true,
 *     bias?: { kind: 'select-above' | 'select-below', strength },
 *     agreement?: { within },            how close the lesson says measured and rule are, as a share of the rule
 *     numbers?: [{ id, observable, at?, value, digits }],     numbers a lesson states, to be reproduced
 *     predictions?: [{ id, at, base?, choices: [{ id, when }], misconception? }] }
 *
 * This file states shape only; check.js states meaning.
 */

export const FORMAT = 'mu-sample/1';
export const GENERATORS = Object.freeze({
  skewed: Object.freeze(['low', 'scale']),
  normal: Object.freeze(['mean', 'sd']),
  uniform: Object.freeze(['low', 'high']),
  bimodal: Object.freeze(['a', 'b', 'sd']),
});
export const BIAS_KINDS = Object.freeze(['select-above', 'select-below']);
export const STATISTICS = Object.freeze(['mean']);
export const MAX_POPULATION = 2000;
export const MAX_DRAWS = 2000;
export const MAX_SIZE = 400;
const ID_PATTERN = /^[A-Za-z0-9_-]+$/;
/** Member ids are `<population id>.<k>`; a figure of the sampling pattern names its own marks with these. */
export const RESERVED_IDS = Object.freeze(['sample', 'lane', 'pop', 'pile', 'n']);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const fault = (code, id, message) => ({ code, id, message });

function populationFaults(p) {
  if (!isObj(p) || typeof p.id !== 'string' || !ID_PATTERN.test(p.id) || typeof p.unit !== 'string') {
    return [fault('sample-population', '', 'the population needs a plain id and a unit')];
  }
  if (RESERVED_IDS.includes(p.id)) return [fault('sample-population', p.id, `the id "${p.id}" is kept for the figure's own marks (${RESERVED_IDS.join(', ')}): give the population another`)];
  const given = Array.isArray(p.values);
  if (given === isObj(p.generator)) return [fault('sample-population', p.id, 'the population is either a list of values or a generator, not both and not neither')];
  if (given) {
    if (p.values.length > MAX_POPULATION || !p.values.every(isNum)) return [fault('sample-population', p.id, `the values are at most ${MAX_POPULATION} finite numbers`)];
    return [];
  }
  const g = p.generator;
  if (!Object.hasOwn(GENERATORS, g.kind)) return [fault('sample-generator', p.id, `unknown generator "${String(g.kind)}"; generators: ${Object.keys(GENERATORS).join(', ')}`)];
  const out = [];
  if (!whole(g.size, 1, MAX_POPULATION)) out.push(fault('sample-generator', p.id, `a generated population has a size from 1 to ${MAX_POPULATION}`));
  const params = isObj(g.params) ? g.params : {};
  for (const name of GENERATORS[g.kind]) if (!isNum(params[name])) out.push(fault('sample-generator', p.id, `the generator "${g.kind}" needs the number "${name}"`));
  const positive = { skewed: ['scale'], normal: ['sd'], bimodal: ['sd'] }[g.kind] ?? [];
  for (const name of positive) if (isNum(params[name]) && params[name] <= 0) out.push(fault('sample-generator', p.id, `"${name}" is greater than 0`));
  if (g.kind === 'uniform' && isNum(params.low) && isNum(params.high) && params.high <= params.low) out.push(fault('sample-generator', p.id, '"high" is greater than "low"'));
  if (params.round !== undefined && !whole(params.round, 0, 3)) out.push(fault('sample-generator', p.id, '"round" is a number of decimals from 0 to 3'));
  if (params.cap !== undefined && !isNum(params.cap)) out.push(fault('sample-generator', p.id, '"cap" is a number'));
  if (params.share !== undefined && !(isNum(params.share) && params.share > 0 && params.share < 1)) out.push(fault('sample-generator', p.id, '"share" lies between 0 and 1'));
  return out;
}

/**
 * @param {unknown} model
 * @returns {{ code: string, id: string, message: string }[]} empty when the shape is sound; never throws
 */
export function validateSample(model) {
  if (!isObj(model) || model.format !== FORMAT) return [fault('sample-format', '', `not a ${FORMAT} model`)];
  const out = [];
  if (!whole(model.seed, 0, 0xffffffff)) out.push(fault('sample-seed', '', 'the seed is a whole number from 0 to 4294967295'));
  out.push(...populationFaults(model.population));
  if (!STATISTICS.includes(model.statistic)) out.push(fault('sample-statistic', '', `unknown statistic "${String(model.statistic)}"; statistics: ${STATISTICS.join(', ')}`));
  const sizes = model.sizes;
  const ascending = Array.isArray(sizes) && sizes.length >= 1 && sizes.every((n, i) => whole(n, 1, MAX_SIZE) && (i === 0 || n > sizes[i - 1]));
  if (!ascending) out.push(fault('sample-sizes', '', `the sizes are whole numbers from 1 to ${MAX_SIZE}, each larger than the one before`));
  if (!whole(model.draws, 1, MAX_DRAWS)) out.push(fault('sample-draws', '', `the number of samples drawn is a whole number from 1 to ${MAX_DRAWS}`));
  if (typeof model.withReplacement !== 'boolean') out.push(fault('sample-replacement', '', 'the model says whether it samples with replacement'));
  if (model.bias !== undefined) {
    const b = model.bias;
    if (!isObj(b) || !BIAS_KINDS.includes(b.kind) || !(isNum(b.strength) && b.strength > 0 && b.strength <= 1)) {
      out.push(fault('sample-bias', '', `a bias is one of ${BIAS_KINDS.join(', ')} with a strength above 0 and at most 1`));
    }
  }
  if (model.agreement !== undefined && !(isObj(model.agreement) && isNum(model.agreement.within) && model.agreement.within > 0 && model.agreement.within < 1)) {
    out.push(fault('sample-agreement', '', 'the claimed agreement is a share of the rule between 0 and 1'));
  }
  return out;
}
