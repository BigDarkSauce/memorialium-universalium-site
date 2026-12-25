/**
 * Pattern A7 from a filled spec (S6, plan 3.15): a sampling unit of a document becomes a mu-lesson/2 lesson.
 * Pure. The spec carries only what the document states, each with a verified quote: what the values are,
 * their mean and spread, the sample sizes, and claims. Code builds the rest: a population generated around
 * the stated mean and spread (labelled ILLUSTRATION), samples, the pile of means and the rule, with every
 * number on a card computed by the kernel or stated by a quoted claim. What the text does not state is
 * refused, never filled in.
 */
import { reasonOf } from './from-spec-graph.js';
import { figureFaults } from './check.js';
import { lessonStrings } from './from-spec-words.js';

const fault = (code, message) => ({ code, id: '', message });
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);

/** Population drawn for the lesson, and samples taken from it. */
export const FROM_SPEC = Object.freeze({ populationSize: 200, draws: 120, maxSizes: 3, maxSize: 400, minSize: 2 });
/** A claim that names the standard error (the rule the lesson teaches). */
const RULE = /standard error|стандартн\w* ошибк/i;
const PRECISION = /precis|reliab|accura|точн|надёжн|надежн/i;

/** A small stable number from text, for the model's seed. */
function seedOf(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
  return h % 1000000;
}

/**
 * The sizes the model can draw: the stated ones, plus four times the smallest when no stated pair is
 * fourfold (the kernel's rule: "four times the sample halves the error" must be showable). That added size
 * is the model's, not the text's, and the contract says so.
 */
export function modelSizes(stated) {
  if (stated.some((n) => stated.includes(4 * n)) || 4 * stated[0] > FROM_SPEC.maxSize) return stated;
  return [...new Set([...stated, 4 * stated[0]])].sort((a, b) => a - b);
}

const anchorOf =(kind, loc) => (kind === 'pptx' ? { slide: Math.max(1, loc ?? 1) } : { page: Math.max(1, loc ?? 1) });
const unitKey = (u) => (String(u ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16) || '1');

/** What the spec states, checked; faults when the unit cannot honestly be a sampling machine. */
function stated(spec) {
  const faults = [];
  const pop = isObj(spec?.population) ? spec.population : null;
  if (!pop || !pop.quote || !pop.label) faults.push(fault('a7-needs-population', 'the text does not say, in a quote, what the values are'));
  const nums = list(spec?.numbers);
  const one = (name) => nums.find((n) => n.name === name && Number.isFinite(n.value));
  const mean = one('mean');
  const sd = one('sd');
  if (!mean) faults.push(fault('a7-needs-number', 'the text states no mean for the values'));
  if (!sd || !(sd.value > 0)) faults.push(fault('a7-needs-number', 'the text states no spread (standard deviation) for the values'));
  const sizes = [...new Set(nums.filter((n) => n.name === 'n' && Number.isInteger(n.value) && n.value >= FROM_SPEC.minSize && n.value <= FROM_SPEC.maxSize).map((n) => n.value))]
    .sort((a, b) => a - b).slice(0, FROM_SPEC.maxSizes);
  if (sizes.length === 0) faults.push(fault('a7-needs-number', `the text states no sample size from ${FROM_SPEC.minSize} to ${FROM_SPEC.maxSize}`));
  const claims = list(spec?.claims?.claims);
  const rule = claims.find((c) => RULE.test(c.text)) ?? claims.find((c) => RULE.test(c.quote));
  if (!rule) faults.push(fault('a7-needs-rule', 'no quoted claim names the standard error, so the rule would be the lesson\'s, not the text\'s'));
  const precision = claims.find((c) => c !== rule && PRECISION.test(`${c.text} ${c.quote}`)) ?? null;
  const sizeQuotes = sizes.map((v) => nums.find((n) => n.name === 'n' && n.value === v));
  return { faults, pop, mean, sd, sizes, sizeQuotes, rule, precision };
}

function knowOf(s, kind, label) {
  const src = (id, name, quote, loc) => ({ id, type: 'claim', name, provenance: 'SOURCE', quote, anchor: anchorOf(kind, loc) });
  const nodes = [
    src('c.population', `each value is one of the ${s.pop.label}`, s.pop.quote, s.pop.loc),
    src('c.mean', `the ${label} average ${s.mean.value}`, s.mean.quote, s.mean.loc),
    src('c.sd', `the ${label} spread by about ${s.sd.value}`, s.sd.quote, s.sd.loc),
    { id: 'c.generated', type: 'claim', name: `the population shown is ${FROM_SPEC.populationSize} values generated for this lesson around the stated mean and spread`, provenance: 'ILLUSTRATION', note: 'The text gives no individual values. They come from a seeded generator with a normal shape, an assumption of this lesson, and are labelled as generated on the first card.' },
    src('c.rule', s.rule.text, s.rule.quote, s.rule.loc),
    { id: 'c.pile', type: 'claim', name: 'means of many samples from one population pile up around its mean, closer together than single values', provenance: 'INFERENCE', premises: ['c.population', 'c.rule'] },
  ];
  const seenQuotes = new Set();
  s.sizeQuotes.forEach((n, k) => {
    if (seenQuotes.has(n.quote)) return;
    seenQuotes.add(n.quote);
    nodes.push(src(`c.size${k + 1}`, `samples of ${n.value} are taken`, n.quote, n.loc));
  });
  if (s.precision) nodes.push(src('c.precision', s.precision.text, s.precision.quote, s.precision.loc));
  const relations = [
    { id: 'r.generated', type: 'supports', from: 'c.mean', to: 'c.generated', provenance: 'INFERENCE', premises: ['c.mean', 'c.sd'] },
    { id: 'r.pile', type: 'implies', from: 'c.rule', to: 'c.pile', provenance: 'INFERENCE', premises: ['c.rule'] },
  ];
  return { format: 'mu-know/1', nodes, relations };
}

/**
 * @param {{ population: object|null, numbers: object[], claims: { claims: object[], relations: object[] } }} spec verified fields only
 * @param {{ id: string, title: string, blocks: object[], range: { from: number, to: number }, source: { name: string, hash: string, kind?: string } }} unit
 * @param {{ lang?: string }} [opts]
 * @returns {{ lesson: object } | { faults: { code: string, id: string, message: string }[] }}
 */
export function fromSpec(spec, unit, opts = {}) {
  const s = stated(spec);
  if (s.faults.length) return { faults: s.faults };
  const locOf = (block) => unit.blocks.find((b) => b.i === block)?.loc ?? 1;
  for (const item of [s.pop, s.mean, s.sd, s.rule, s.precision, ...s.sizeQuotes]) if (item) item.loc = item.loc ?? locOf(item.block);
  // A stated size whose pile the figure cannot draw is left out, largest first, and the contract says so.
  const left = [];
  for (;;) {
    const lesson = build(s, unit, left);
    const undrawable = figureFaults(lesson).some((f) => f.code === 'lesson-figure');
    if (!undrawable) return { lesson };
    if (s.sizes.length <= 1) return { faults: figureFaults(lesson).slice(0, 4) };
    left.push(s.sizes.pop());
    s.sizeQuotes = s.sizeQuotes.filter((q) => s.sizes.includes(q.value));
    void opts;
  }
}

function build(s, unit, left) {
  const label = s.pop.label;
  const kind = unit.source?.kind ?? 'pdf';
  const know = knowOf(s, kind, label);
  const model = {
    format: 'mu-sample/1', seed: seedOf(`${unit.source?.hash}|${unit.id}`),
    population: { id: 'values', unit: unitKey(s.pop.unit), claim: 'c.generated', generator: { kind: 'normal', size: FROM_SPEC.populationSize, params: { mean: s.mean.value, sd: s.sd.value } } },
    statistic: 'mean', sizes: modelSizes(s.sizes), draws: FROM_SPEC.draws, withReplacement: true, rule: { claim: 'c.rule' },
  };
  const added = model.sizes.filter((n) => !s.sizes.includes(n));
  const { reason, values, predictions } = reasonOf(s, model, know.nodes.find((n) => n.id.startsWith('c.size'))?.id ?? 'c.population');
  if (predictions.length) model.predictions = predictions;
  const blocks = [...new Set(know.nodes.filter((n) => n.provenance === 'SOURCE').map((n) => [s.pop, s.mean, s.sd, s.rule, s.precision, ...s.sizeQuotes].find((x) => x?.quote === n.quote)?.block).filter(Number.isInteger))].sort((a, b) => a - b);
  const lesson = {
    format: 'mu-lesson/2',
    id: `c-${String(unit.source?.hash ?? 'doc').slice(0, 8)}-${unit.id.replace(/[^A-Za-z0-9-]/g, '-')}`,
    authored: 'Compiled from a document by the S6 pipeline (A7 from a filled spec); no hand edits.',
    languages: ['en'],
    source: { name: unit.source?.name ?? '', hash: unit.source?.hash ?? '', unit: unit.title, blocks },
    pattern: { id: 'a7-sampling', view: 'figure' },
    layers: [{ id: 'population' }, { id: 'sample', in: 'population' }, { id: 'mean', in: 'sample' }, { id: 'pile', in: 'mean' }, { id: 'spread', in: 'pile' }, { id: 'rule', in: 'spread' }, { id: 'slider', in: 'pile' }],
    model,
    know: { ...know, id: 'know' },
    reason,
    contract: { represents: 'contract.represents', behaviour: 'contract.behaviour', validation: 'contract.validation', limits: ['contract.limit.1', 'contract.limit.2', ...(added.length ? ['contract.limit.3'] : []), ...(left.length ? ['contract.limit.4'] : [])], omitted: ['contract.omit.1'] },
    gaps: ['The text\'s individual values are not given, so the population is generated; its shape (normal) is this lesson\'s assumption.'],
    strings: { en: { ...lessonStrings({ s, label, unit, values, added }), ...(left.length ? { 'contract.limit.4': `The text also names samples of ${left.join(' and ')}; their means bunch too tightly for this figure to draw, so the lesson stops at ${s.sizes.at(-1)}.` } : {}) } },
  };
  return lesson;
}
