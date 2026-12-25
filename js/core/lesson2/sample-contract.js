/**
 * The epistemic contract (MASTER_PROMPT 7.2) of a lesson whose model is a sampling model, generated from
 * the model and the kernel. Pure. The lesson keeps as strings only what cannot be computed: what the
 * model represents, how it behaves, and its limits. The validation is computed here: at each sample size,
 * what the rule says, what the pile measured, and the band a run of that many samples lands in.
 */
import { statsAt, biasAt, STAGES, OBSERVABLES } from '../sample/index.js';
import { sampleConfig } from './sample-run.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);

function reader(lesson, lang) {
  const en = isObj(lesson.strings?.en) ? lesson.strings.en : {};
  const own = isObj(lesson.strings?.[lang]) ? lesson.strings[lang] : {};
  return (key, fallback = '') => (Object.hasOwn(own, key) ? own[key] : Object.hasOwn(en, key) ? en[key] : fallback);
}

const claimsLabelled = (lesson, label, t) => list(lesson.know?.nodes)
  .filter((n) => n.type === 'claim' && n.provenance === label)
  .map((n) => ({ id: n.id, text: t(`claim.${n.id}`, n.name), ...(n.note ? { note: t(`claim.${n.id}.note`, n.note) } : {}) }));

/**
 * @param {object} lesson a mu-lesson/2 lesson whose model is mu-sample/1 @param {string} [lang]
 * @returns {object} the fields of the mechanism contract (so one drawer shows both), plus:
 *   stochastic, seeded, seed, checks: [{ n, count, seRule, seMeasured, lo, hi, inside }], bias: {...}|null, external: [...]
 */
export function sampleContractOf(lesson, lang = 'en') {
  const t = reader(lesson, lang);
  const { compiled: c } = sampleConfig(lesson);
  const notes = isObj(lesson.contract) ? lesson.contract : {};
  const model = lesson.model;
  const generated = isObj(model.population.generator);
  const param = (id, value, extra = {}) => ({ id, name: t(`param.${id}`, id), value, provenance: 'ASSUMPTION', ...extra });
  const parameters = [
    param('seed', model.seed, { unit: '1' }),
    param('pop_size', c.N, { unit: '1' }),
    ...(generated ? Object.entries(model.population.generator.params).map(([id, value]) => param(`gen.${id}`, value, { unit: id === 'round' ? '1' : c.unit })) : []),
    param('sizes', model.sizes.join(', '), { unit: '1' }),
    param('draws', model.draws, { unit: '1' }),
    param('withReplacement', model.withReplacement),
    ...(model.bias ? [param('bias', `${t(`bias.${model.bias.kind}`, model.bias.kind)} ${model.bias.strength}`)] : []),
  ];
  const checks = c.sizes.map((n) => {
    const st = statsAt(c, n, c.draws);
    return { n, count: c.draws, seRule: st.seRule, seMeasured: st.seMeasured, lo: st.noiseBand.lo, hi: st.noiseBand.hi, inside: st.seMeasured >= st.noiseBand.lo && st.seMeasured <= st.noiseBand.hi };
  });
  return {
    represents: t(notes.represents),
    questions: list(lesson.reason?.questions).map((q) => t(`${q.id}.hook`)),
    entities: [
      { id: c.id, name: t(`name.${c.id}`, c.id), type: generated ? t('type.generated', 'generated population') : t('type.given', 'given population'), size: c.N, unit: c.unit, mu: c.mu, sigma: c.sigma },
      { id: 'sample', name: t('stage.sample', 'sample'), type: t('type.draws', 'draws'), sizes: c.sizes.slice() },
      { id: 'statistic', name: t(`statistic.${model.statistic}`, model.statistic), type: t('type.statistic', 'statistic') },
    ],
    relations: STAGES.slice(1).map((id, i) => ({ id: `${STAGES[i]}>${id}`, name: `${t(`stage.${STAGES[i]}`, STAGES[i])} → ${t(`stage.${id}`, id)}` })),
    parameters,
    observables: OBSERVABLES.map((o) => ({ id: o.id, label: t(`obs.${o.id}`, o.id), unit: o.unit === 'x' ? c.unit : o.unit })),
    assumptions: [
      ...claimsLabelled(lesson, 'ASSUMPTION', t),
      ...parameters.map((p) => ({ id: p.id, text: `${p.name} = ${String(p.value)}` })),
    ],
    disputed: [],
    initial: [],
    simplifications: claimsLabelled(lesson, 'SIMPLIFICATION', t),
    illustrations: claimsLabelled(lesson, 'ILLUSTRATION', t),
    hypothetical: claimsLabelled(lesson, 'HYPOTHETICAL', t),
    uncertain: claimsLabelled(lesson, 'UNCERTAIN', t),
    // Statements from outside the document; a record that was not fetched says so.
    external: list(lesson.know?.nodes).filter((n) => n.type === 'claim' && n.provenance === 'EXTERNAL')
      .map((n) => ({ id: n.id, text: t(`claim.${n.id}`, n.name), fetched: n.record?.fetched !== false && n.record?.fetched !== undefined,
        // A record whose text nobody read is a pointer, not a check: the contract carries that too.
        read: n.record?.fetched !== false && n.record?.fetched !== undefined && n.record?.read !== false,
        record: { id: String(n.record?.id ?? ''), title: String(n.record?.title ?? ''), year: n.record?.year ?? null, lang: typeof n.record?.lang === 'string' ? n.record.lang : 'en' }, ...(n.note ? { note: t(`claim.${n.id}.note`, n.note) } : {}) })),
    omitted: list(notes.omitted).map((key) => t(key)),
    // The same seed gives the same samples: the run is repeatable, the thing it models is chance.
    deterministic: true, stochastic: true, seeded: true, seed: model.seed,
    behaviour: t(notes.behaviour),
    validation: t(notes.validation),
    checks,
    bias: model.bias ? c.sizes.map((n) => { const b = biasAt(c, n, c.draws); return { n, centre: b.centre, expected: b.expected, mu: b.mu, shift: b.shift, shiftInSe: b.shiftInSe }; }) : null,
    limits: list(notes.limits).map((key) => t(key)),
  };
}
