/**
 * Pattern A7, file 3: STATE. Everything a drawing of the sampling machine needs, as plain numbers and ids,
 * for one state and one run. Pure. A7 has no bodies, layout or lifts: this one function stands where A1 has
 * bodies.js, layout.js and lifts.js. The drawing (wave 2) maps this state to a mu-fig/1 figure and reads
 * numbers from nowhere else.
 */
import { sampleAt, meansAt, statsAt, biasAt, OBSERVABLES, STAGES, INTERVAL_Z } from '../../core/sample/index.js';
import { sampleConfig, envAt } from '../../core/lesson2/sample-run.js';
import { begin } from './beats.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const UNIT_OF = new Map(OBSERVABLES.map((o) => [o.id, o.unit]));

/**
 * What a sum asks for, for the node's stamp: the last step the learner must give, the case's own standard
 * error where the sum states a spread and a size (a width for the stamp, never written), and whether the sum
 * sets it beside the same sum for a smaller sample (a step named "was").
 * @returns {{ step: string|null, se: number|null, compare: boolean }|null}
 */
function askedOf(act) {
  if (!isObj(act) || act.type !== 'derive') return null;
  const steps = list(act.steps).filter(isObj);
  const sigma = act.given?.sigma?.value; const n = act.given?.n?.value;
  const se = typeof sigma === 'number' && typeof n === 'number' && n > 0 ? sigma / Math.sqrt(n) : null;
  return { step: steps.filter((x) => x.ask).at(-1)?.id ?? null, se, compare: steps.some((x) => x.id === 'was') };
}

/** The words a drawing may write: every `layer.*`, `obs.*`, `label.*` and `unit.*` string of the lesson, in `lang`. */
function wordsOf(lesson, lang) {
  const words = {};
  for (const l of ['en', lang]) for (const [k, v] of Object.entries(isObj(lesson.strings?.[l]) ? lesson.strings[l] : {})) if (/^(layer|obs|label|unit)\./.test(k) && typeof v === 'string') words[k] = v;
  return words;
}

const sweeps = new WeakMap();
/** Every mean and its statistics at every sample size the learner can set: what a drag of n needs. Kept per model. */
function sweepOf(c, count, biased) {
  const kept = sweeps.get(c) ?? new Map(); sweeps.set(c, kept);
  const key = `${count}|${biased}`;
  if (!kept.has(key)) {
    const o = { biased }; const rows = {};
    for (let n = 1; n <= c.nMax; n += 1) { const st = statsAt(c, n, count, o); rows[n] = { means: meansAt(c, n, count, o).map((m) => m.x), seRule: st.seRule, seMeasured: st.seMeasured, meanOfMeans: st.meanOfMeans }; }
    kept.set(key, Object.freeze({ count, min: 1, max: c.nMax, rows }));
  }
  return kept.get(key);
}

export function wordOf(lesson, key, lang, fallback) {
  for (const l of [lang, 'en']) if (isObj(lesson.strings?.[l]) && Object.hasOwn(lesson.strings[l], key)) return lesson.strings[l][key];
  return fallback;
}

/** A round axis that holds every value of the population: { min, max, step } in the population's unit. */
function axisOf(c) {
  const lo = Math.min(...c.values);
  const hi = Math.max(...c.values);
  const span = hi - lo || 1;
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((s) => span / s <= 10) ?? 10 ** Math.ceil(Math.log10(span / 10));
  return { min: Math.floor(lo / step) * step, max: Math.ceil(hi / step) * step, step };
}

/**
 * @param {object} lesson @param {object} compiled from compile() @param {object} s the core's stateAt result
 * @param {object|null} run from begin()/tick(); without it the state is held at the node's count
 * @param {{ lang?: string }} [opts]
 * @returns {{
 *   node: string|null, asks: string|null, phase: string, layers: string[], focus: string[],
 *   n: number, count: number, target: number, running: boolean, held: boolean, biased: boolean,
 *   axis: { min: number, max: number, step: number, unit: string, label: string },
 *   population: { id: string, x: number }[], truth: { mu: number, sigma: number }, generated: boolean,
 *   sample: { id: string, n: number, members: string[], values: number[], mean: number }|null,
 *   means: { id: string, x: number, members: string[] }[],
 *   stats: { n, count, mu, sigma, seRule, seMeasured, meanOfMeans, centre, noiseBand: { lo, hi, halfWidth }, skewPopulation, skewMeans, inBand: boolean },
 *   shows: { population, sample, mean, sample2, pile, spread, rule, band, slider, interval, bias, formula, curve: boolean },
 *   formula: { id: string, terms: { id: string, of: string, value: number }[] }|null,
 *   interval: { of: string, lo: number, hi: number, mean: number, z: number, holdsTruth: boolean }|null,
 *   bias: { kind: string, strength: number, centre: number, expected: number, shift: number, shiftInSe: number }|null,
 *   range: { pop: { lo: number, hi: number }, means: { lo: number, hi: number } }|null,
 *   readouts: { id: string, key: string, label: string, value: number, unit: string }[],
 *   free: { n: { min: number, max: number, step: number, marks: number[], value: number, enabled: boolean } },
 *   coming: { id: string, x: number }[], words: Record<string, string>,
 *   sweep: { count: number, min: number, max: number, rows: Record<number, { means: number[], seRule: number, seMeasured: number, meanOfMeans: number }> }|null
 * }}
 *   population: every member, always the same ids (a member in a sample is one of these ids).
 *   sample: the sample looked at now (present from the layer "sample" on); its members fall from the population.
 *   means: one dot per sample drawn so far (present from the layer "mean" on); means[j - 1].id is "sample.j", so
 *   the sample looked at and its dot in the pile share an id. count is how many are drawn so far; target is
 *   how many the node's card speaks of; held is true once count has reached it.
 *   stats are for exactly the means listed. Under a bias the formula's spread term is the spread of one
 *   biased draw (of: "bias"), not the population's. formula terms carry the layer each is read from (`of`), so a
 *   term can be drawn from, and keyed in colour to, the thing it measures.
 */
export function stateOf(lesson, compiled, s, run = null, opts = {}) {
  const lang = opts.lang ?? 'en';
  const cfg = sampleConfig(lesson);
  const c = cfg.compiled;
  const r = run ?? begin(lesson, compiled, s, null);
  const setting = r.setting;
  const present = new Set(list(s?.ids));
  const has = (id) => present.has(id);
  const count = Math.max(0, Math.min(r.target, Math.floor(r.drawn + 1e-9)));
  const biased = setting.biased === true;
  const o = { biased };
  const stats = statsAt(c, setting.n, has('mean') ? count : 0, o);
  const sample = has('sample') ? sampleAt(c, setting.sample, setting.n, o) : null;
  const reach = INTERVAL_Z * stats.seRule;
  const env = envAt(cfg, { ...setting, count: has('mean') ? count : 0 });
  const axis = axisOf(c);
  const nodeDef = list(lesson.reason?.nodes).find((n) => n.id === s?.card?.node) ?? null;
  return {
    node: s?.card?.node ?? null,
    // What the node asks of the learner, if anything: "predict", "derive", "rebuild" or "transfer" (a thumbnail marks it).
    asks: nodeDef?.act?.type ?? null,
    // For the node's stamp in the graph only (figure-thumb.js): the node's kind, and what a sum asks for.
    kind: typeof nodeDef?.kind === 'string' ? nodeDef.kind : null,
    nodeType: typeof nodeDef?.type === 'string' ? nodeDef.type : null,
    asked: askedOf(nodeDef?.act),
    phase: [...STAGES].reverse().find(has) ?? 'empty',
    layers: [...present], focus: list(s?.focus).filter(has),
    n: setting.n, count, target: r.target, running: r.drawn < r.target, held: r.drawn >= r.target, biased,
    axis: { ...axis, unit: c.unit, label: wordOf(lesson, `name.${c.id}`, lang, c.id) },
    population: has('population') ? c.values.map((x, i) => ({ id: c.ids[i], x })) : [],
    truth: { mu: c.mu, sigma: c.sigma }, generated: isObj(lesson.model.population.generator),
    sample: sample ? { id: sample.id, n: sample.n, members: sample.members, values: sample.values, mean: sample.mean } : null,
    means: has('mean') ? meansAt(c, setting.n, count, o).map((m) => ({ id: m.id, x: m.x, members: [...m.members] })) : [],
    // For the drawing (wave 2): the means this node will still draw (so each has its place before it lands),
    // the lesson's words in this language, and, where the learner may drag n, every size's means.
    coming: has('mean') ? meansAt(c, setting.n, r.target, o).slice(count).map((m) => ({ id: m.id, x: m.x })) : [],
    words: wordsOf(lesson, lang),
    sweep: has('mean') && (cfg.nodes[s?.card?.node]?.free ?? []).includes('n') ? sweepOf(c, r.target, biased) : null,
    stats: { ...stats, inBand: stats.seMeasured >= stats.noiseBand.lo && stats.seMeasured <= stats.noiseBand.hi },
    shows: {
      population: has('population'), sample: has('sample'), mean: has('mean'), sample2: has('sample2'), pile: has('pile'),
      spread: has('spread'), rule: has('rule'), band: has('band'), slider: has('slider'), interval: has('interval'), bias: has('bias') && biased,
      formula: has('rule'), curve: false,
    },
    formula: has('rule') ? { id: 'standard-error', terms: [{ id: 'se', of: 'spread', value: stats.seRule }, { id: 'sigma', of: biased ? 'bias' : 'population', value: stats.seRule * Math.sqrt(setting.n) }, { id: 'n', of: 'sample', value: setting.n }] } : null,
    // One sample's interval is on the sheet until the node turns to every sample's (then `coverage` has them all).
    interval: has('interval') && sample && !(has('coverage') && list(s?.focus).includes('coverage')) ? { of: sample.id, lo: sample.mean - reach, hi: sample.mean + reach, mean: sample.mean, z: INTERVAL_Z, holdsTruth: Math.abs(sample.mean - c.mu) <= reach } : null,
    // Every drawn sample's own interval, where the node looks at them together: which hold the population mean.
    coverage: has('coverage') && list(s?.focus).includes('coverage') && count > 0
      ? meansAt(c, setting.n, count, o).map((m) => ({ id: m.id, lo: m.x - reach, hi: m.x + reach, holds: Math.abs(m.x - c.mu) <= reach }))
      : null,
    bias: has('bias') && biased && count > 0 ? { kind: c.bias.kind, strength: c.bias.strength, ...biasAt(c, setting.n, count) } : null,
    // Where the node reads out how far single values and means reach, the two ranges are drawn on one scale.
    range: has('mean') && count > 0 && list(s?.readouts).includes('means_lo') ? { pop: { lo: env.pop_lo, hi: env.pop_hi }, means: { lo: env.means_lo, hi: env.means_hi } } : null,
    readouts: list(s?.readouts).filter((id) => UNIT_OF.has(id)).map((id) => ({ id, key: `obs.${id}`, label: wordOf(lesson, `obs.${id}`, lang, id), value: env[id], unit: UNIT_OF.get(id) === 'x' ? c.unit : UNIT_OF.get(id) })),
    free: { n: { min: 1, max: c.nMax, step: 1, marks: [...c.sizes], value: setting.n, enabled: (cfg.nodes[s?.card?.node]?.free ?? []).includes('n') } },
  };
}
