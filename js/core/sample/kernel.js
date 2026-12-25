/**
 * The sampling kernel: a population, samples drawn from it, their means and what the means do. Pure, seeded.
 *
 * Sample j is one stream of draws; at size n it is the first n draws of that stream. So the same sample
 * narrows as n grows, and a dot keeps its identity between a sample, its mean and the pile of means.
 * Every number a lesson shows about sampling is computed here and nowhere else.
 */
import { stream } from '../util/rng.js';
import { FORMAT, validateSample } from './schema.js';

export class SampleError extends Error {
  constructor(code, message) { super(`${code}: ${message}`); this.name = 'SampleError'; this.code = code; }
}

/** How many standard deviations of the estimate the noise band reaches each way: about 95% of runs. */
export const BAND_Z = 2;
/** The multiple of the standard error an interval reaches each way ("about two"). */
export const INTERVAL_Z = 2;

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const meanOf = (xs) => sum(xs) / xs.length;
const moment = (xs, m, k) => sum(xs.map((x) => (x - m) ** k)) / xs.length;
const caches = new WeakMap();

function generate(seed, g) {
  const rng = stream(`${FORMAT}/${seed}/population`);
  const p = g.params;
  const digits = p.round === undefined ? null : 10 ** p.round;
  const shape = {
    skewed: () => Math.min(p.cap ?? Infinity, p.low + p.scale * -Math.log(1 - rng.next())),
    normal: () => p.mean + p.sd * rng.gauss(),
    uniform: () => rng.range(p.low, p.high),
    bimodal: () => (rng.next() < (p.share ?? 0.5) ? p.a : p.b) + p.sd * rng.gauss(),
  }[g.kind];
  return Array.from({ length: g.size }, () => { const x = shape(); return digits === null ? x : Math.round(x * digits) / digits; });
}

/**
 * @param {object} model a mu-sample/1 model
 * @returns {Readonly<object>} { model, seed, id, unit, values, ids, N, mu, sigma, skew, kurtosis, median, sizes, nMax, draws, withReplacement, bias }
 * @throws {SampleError} "sample-invalid" with the first shape fault
 */
export function compileSample(model) {
  const faults = validateSample(model);
  if (faults.length) throw new SampleError('sample-invalid', faults[0].message);
  const pop = model.population;
  const values = Array.isArray(pop.values) ? pop.values.slice() : generate(model.seed, pop.generator);
  if (values.length === 0) throw new SampleError('sample-invalid', 'the population is empty');
  const mu = meanOf(values);
  const variance = moment(values, mu, 2);
  const sigma = Math.sqrt(variance);
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const nMax = model.sizes[model.sizes.length - 1];
  if (!model.withReplacement && nMax > values.length) throw new SampleError('sample-size-exceeds', `a sample of ${nMax} cannot be drawn without replacement from ${values.length}`);
  const compiled = Object.freeze({
    model, seed: model.seed, id: pop.id, unit: pop.unit,
    values: Object.freeze(values), ids: Object.freeze(values.map((_, i) => `${pop.id}.${i + 1}`)), N: values.length,
    mu, sigma, median, lo: sorted[0], hi: sorted[sorted.length - 1],
    skew: sigma > 0 ? moment(values, mu, 3) / sigma ** 3 : 0,
    kurtosis: sigma > 0 ? moment(values, mu, 4) / variance ** 2 : 3,
    sizes: Object.freeze(model.sizes.slice()), nMax, draws: model.draws,
    withReplacement: model.withReplacement, bias: model.bias ? Object.freeze({ ...model.bias }) : null,
  });
  caches.set(compiled, { draws: new Map(), means: new Map(), favoured: null });
  return compiled;
}

/** The members a biased draw favours: those above (or below) the population's median. */
function favoured(c) {
  const cache = caches.get(c);
  if (!cache.favoured) {
    const above = c.bias.kind === 'select-above';
    const all = c.values.map((_, i) => i);
    const picked = all.filter((i) => (above ? c.values[i] > c.median : c.values[i] < c.median));
    cache.favoured = picked.length ? picked : all;
  }
  return cache.favoured;
}

/** The nMax draws of sample j, fair and biased, from one stream: the same random numbers decide both. */
function drawsOf(c, j) {
  const cache = caches.get(c);
  if (cache.draws.has(j)) return cache.draws.get(j);
  const rng = stream(`${FORMAT}/${c.seed}/sample/${j}`);
  const fair = [];
  const biased = [];
  const left = c.withReplacement ? null : c.values.map((_, i) => i);
  for (let k = 0; k < c.nMax; k += 1) {
    const u1 = rng.next();
    const u2 = rng.next();
    if (left) {
      const at = Math.floor(u2 * left.length);
      fair.push(left[at]);
      left.splice(at, 1);
    } else {
      fair.push(Math.floor(u2 * c.N));
    }
    if (c.bias && c.withReplacement) {
      const pool = favoured(c);
      biased.push(u1 < c.bias.strength ? pool[Math.floor(u2 * pool.length)] : Math.floor(u2 * c.N));
    }
  }
  const out = { fair, biased };
  cache.draws.set(j, out);
  return out;
}

const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

function guard(c, j, n, biased) {
  if (!caches.has(c)) throw new SampleError('sample-uncompiled', 'not a compiled sampling model');
  if (!whole(j, 1, 0xffff)) throw new SampleError('sample-range', `no sample number ${String(j)}; samples are numbered from 1`);
  if (!whole(n, 1, c.nMax)) throw new SampleError('sample-range', `a sample size is from 1 to ${c.nMax}, the largest the model declares; got ${String(n)}`);
  if (biased && !(c.bias && c.withReplacement)) throw new SampleError('sample-bias', 'this model declares no bias to draw with');
}

/**
 * Sample j at size n: the first n draws of stream j.
 * @param {object} c from compileSample @param {number} j from 1 @param {number} n from 1 to the model's largest size
 * @param {{ biased?: boolean }} [opts]
 * @returns {{ id: string, n: number, members: string[], values: number[], mean: number }} members are population member ids
 * @throws {SampleError} "sample-range", "sample-bias"
 */
export function sampleAt(c, j, n, opts = {}) {
  const biased = opts.biased === true;
  guard(c, j, n, biased);
  const indices = drawsOf(c, j)[biased ? 'biased' : 'fair'].slice(0, n);
  const values = indices.map((i) => c.values[i]);
  return { id: `sample.${j}`, n, members: indices.map((i) => c.ids[i]), values, mean: meanOf(values) };
}

/**
 * The means of samples 1 to count, each at size n.
 * @returns {{ id: string, x: number, members: string[] }[]}
 */
export function meansAt(c, n, count, opts = {}) {
  const biased = opts.biased === true;
  if (!whole(count, 0, 0xffff)) throw new SampleError('sample-range', `a number of samples is a whole number from 0; got ${String(count)}`);
  guard(c, 1, n, biased);
  const cache = caches.get(c).means;
  const key = `${n}|${biased}`;
  const have = cache.get(key) ?? [];
  for (let j = have.length + 1; j <= count; j += 1) {
    const s = sampleAt(c, j, n, { biased });
    have.push(Object.freeze({ id: s.id, x: s.mean, members: Object.freeze(s.members) }));
  }
  cache.set(key, have);
  return have.slice(0, count);
}

/** The spread of one draw and its fourth-moment ratio, fair or biased, and where a draw is centred. */
function drawMoments(c, biased) {
  if (!biased) return { centre: c.mu, sd: c.sigma, kurtosis: c.kurtosis };
  const pool = favoured(c);
  const s = c.bias.strength;
  const weight = c.values.map(() => (1 - s) / c.N);
  for (const i of pool) weight[i] += s / pool.length;
  const centre = sum(c.values.map((x, i) => x * weight[i]));
  const m2 = sum(c.values.map((x, i) => weight[i] * (x - centre) ** 2));
  const m4 = sum(c.values.map((x, i) => weight[i] * (x - centre) ** 4));
  return { centre, sd: Math.sqrt(m2), kurtosis: m2 > 0 ? m4 / m2 ** 2 : 3 };
}

const sdOf = (xs) => {
  if (xs.length < 2) return 0;
  const m = meanOf(xs);
  return Math.sqrt(sum(xs.map((x) => (x - m) ** 2)) / (xs.length - 1));
};

/**
 * What the pile of `count` means at size n does, beside what the rule says it should.
 *   seRule      sigma / root n (times the finite-population factor when sampling without replacement)
 *   seMeasured  the standard deviation of the means themselves (divisor count - 1); 0 below two means
 *   noiseBand   where seMeasured lands in about 95% of runs of this many samples: the rule plus or minus
 *               BAND_Z standard deviations of a spread estimated from `count` means. It is why measured and
 *               rule differ, computed and not excused. With fewer than two means it is the whole line from 0.
 * @returns {{ n, count, mu, sigma, seRule, seMeasured, meanOfMeans, centre, noiseBand: { lo, hi, halfWidth }, skewPopulation, skewMeans }}
 */
export function statsAt(c, n, count, opts = {}) {
  const biased = opts.biased === true;
  const xs = meansAt(c, n, count, opts).map((m) => m.x);
  const draw = drawMoments(c, biased);
  const fpc = c.withReplacement || c.N < 2 ? 1 : Math.sqrt((c.N - n) / (c.N - 1));
  const seRule = (draw.sd / Math.sqrt(n)) * fpc;
  // A mean of n draws has a fourth-moment ratio of 3 + (k - 3) / n; a spread estimated from `count` such
  // means has a standard deviation of about se * root((that - 1) / (4 count)).
  const kMeans = 3 + (draw.kurtosis - 3) / n;
  const halfWidth = count >= 2 ? BAND_Z * seRule * Math.sqrt(Math.max(0, kMeans - 1) / (4 * count)) : seRule;
  const seMeasured = sdOf(xs);
  const mean = xs.length ? meanOf(xs) : draw.centre;
  const third = xs.length >= 3 && seMeasured > 0 ? moment(xs, mean, 3) / moment(xs, mean, 2) ** 1.5 : 0;
  return {
    n, count, mu: c.mu, sigma: c.sigma, seRule, seMeasured, meanOfMeans: mean, centre: draw.centre,
    noiseBand: { lo: Math.max(0, seRule - halfWidth), hi: seRule + halfWidth, halfWidth },
    skewPopulation: c.skew, skewMeans: third,
  };
}

/**
 * Where a biased pile settles and how far that is from the truth.
 * @returns {{ centre: number, expected: number, mu: number, shift: number, shiftInSe: number, seMeasured: number, seRule: number }}
 *   centre: the mean of the biased means; expected: where a biased draw is centred, exactly; shift: centre - mu
 * @throws {SampleError} "sample-bias" when the model declares none
 */
export function biasAt(c, n, count) {
  const st = statsAt(c, n, count, { biased: true });
  const shift = st.meanOfMeans - c.mu;
  return { centre: st.meanOfMeans, expected: st.centre, mu: c.mu, shift, shiftInSe: st.seMeasured > 0 ? shift / st.seMeasured : 0, seMeasured: st.seMeasured, seRule: st.seRule };
}

/** Every number the kernel offers by name, with the kind of unit it carries ("x": the population's unit). */
export const OBSERVABLES = Object.freeze([
  ['n', '1'], ['count', '1'], ['pop_size', '1'], ['mu', 'x'], ['sigma', 'x'], ['skew_pop', '1'],
  ['sample_mean', 'x'], ['se_rule', 'x'], ['se_measured', 'x'], ['mean_of_means', 'x'], ['band_lo', 'x'], ['band_hi', 'x'],
  ['skew_means', '1'], ['centre_shift', 'x'], ['shift_in_se', '1'], ['ci_lo', 'x'], ['ci_hi', 'x'], ['coverage', '1'], ['biased', '1'],
  // How far single values reach, and how far the means drawn so far reach (the centre of a draw before any mean).
  ['pop_lo', 'x'], ['pop_hi', 'x'], ['means_lo', 'x'], ['means_hi', 'x'],
  // Half the width of an interval; how many of the run's intervals hold the population mean; one sample's own spread.
  ['ci_reach', 'x'], ['covered', '1'], ['missed', '1'], ['sample_sd', 'x'],
].map(([id, unit]) => Object.freeze({ id, unit })));

function namesAt(c, at) {
  const n = at.n ?? c.sizes[0];
  const count = at.count ?? 0;
  const biased = at.biased === true;
  const st = statsAt(c, n, count, { biased });
  const one = sampleAt(c, at.sample ?? 1, n, { biased });
  // An interval as the source gives it: the sample mean plus or minus about two standard errors.
  const reach = INTERVAL_Z * st.seRule;
  const means = meansAt(c, n, count, { biased });
  const covered = means.filter((m) => Math.abs(m.x - c.mu) <= reach).length;
  return {
    n, count, pop_size: c.N, mu: c.mu, sigma: c.sigma, skew_pop: c.skew,
    sample_mean: one.mean, se_rule: st.seRule, se_measured: st.seMeasured, mean_of_means: st.meanOfMeans,
    band_lo: st.noiseBand.lo, band_hi: st.noiseBand.hi, skew_means: st.skewMeans,
    centre_shift: st.meanOfMeans - c.mu, shift_in_se: st.seMeasured > 0 ? (st.meanOfMeans - c.mu) / st.seMeasured : 0,
    ci_lo: one.mean - reach, ci_hi: one.mean + reach, coverage: means.length ? covered / means.length : 0, biased: biased ? 1 : 0,
    ci_reach: reach, covered, missed: means.length - covered,
    // The looked-at sample's own spread: its values about its own mean, with the divisor the population's sigma has.
    sample_sd: Math.sqrt(one.values.reduce((a, v) => a + (v - one.mean) ** 2, 0) / one.values.length),
    pop_lo: c.lo, pop_hi: c.hi,
    means_lo: means.length ? Math.min(...means.map((m) => m.x)) : st.centre, means_hi: means.length ? Math.max(...means.map((m) => m.x)) : st.centre,
  };
}

/**
 * The kernel's numbers at a setting, by name, for an expression. With `base`, the same names at that
 * setting come as "base.<name>", so "se_rule < 0.6 * base.se_rule" can be said.
 * @param {{ n?: number, count?: number, biased?: boolean, sample?: number }} at
 * @param {object} [base]
 * @returns {Record<string, number>}
 */
export function envOf(c, at = {}, base = null) {
  const env = namesAt(c, at);
  if (base) for (const [name, value] of Object.entries(namesAt(c, base))) env[`base.${name}`] = value;
  return env;
}
