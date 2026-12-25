/**
 * The derivation behind the sampling lesson (plan 3.13, package P4.4), as steps: the interval for the
 * model's own sample rests on its mean and on the standard error by the rule, which rests on the
 * population's spread and the sample size; turned round, the rule says what size halves the error.
 * Every number is the sampling kernel's (js/core/sample/kernel.js) at the size the learner chose; every
 * step names the lesson claim that licenses it. Pure.
 *
 *   stepsOf(lesson, { n, lang }) -> { root: 'interval', steps: { [id]: { id, title, expr, formula, value, claim, children, side } } }
 *   fmt(v, lang)                 one decimal, half up, a decimal comma in Russian
 */
import { compileSample, envOf } from '../../core/sample/kernel.js';

// Half up to one decimal first (as the lesson's cards do), then always print the one decimal: "4.0", not "4".
export const fmt = (v, lang = 'en') => { const s = (Math.round(v * 10) / 10).toFixed(1); return lang === 'ru' ? s.replace('.', ',') : s; };

const WORDS = Object.freeze({
  en: {
    interval: 'The interval for one sample', mean: 'The sample\'s mean', se: 'Standard error by the rule',
    sigma: 'Spread of the population', n: 'Sample size, chosen', half: 'Turned round: half the error',
    from: '', to: 'to', unit: 'min',
  },
  ru: {
    interval: 'Интервал для одной выборки', mean: 'Среднее выборки', se: 'Стандартная ошибка по правилу',
    sigma: 'Разброс совокупности', n: 'Объём выборки, выбран', half: 'Наоборот: ошибка вдвое меньше',
    from: 'от ', to: 'до', unit: 'мин',
  },
});

// The standard error is "SE" in English and "СО" (стандартная ошибка) in Russian.
const EXPR = Object.freeze({
  en: { interval: 'x̄ − 2 · SE  …  x̄ + 2 · SE', mean: null, se: null, sigma: 'σ = √(variance)', n: 'n', half: 'n′ = (σ ÷ (SE ÷ 2))²' },
  ru: { interval: 'x̄ − 2 · СО  …  x̄ + 2 · СО', mean: null, se: null, sigma: 'σ = √(дисперсия)', n: 'n', half: 'n′ = (σ ÷ (СО ÷ 2))²' },
});
const FORMULA = Object.freeze({ mean: 'mean', se: 'se-rule' });
const CLAIM = Object.freeze({ interval: 'c.interval', mean: 'c.mean', se: 'c.rule', sigma: 'c.sd', n: null, half: 'c.four' });
// What a step rests on (drawn below it); `half` is a consequence of the rule, drawn beside it, not below.
const CHILDREN = Object.freeze({ interval: ['mean', 'se'], se: ['sigma', 'n'] });
const AFTER = Object.freeze({ half: 'se' });

const PROVENANCE_RU = Object.freeze({
  SOURCE: 'ИСТОЧНИК', INFERENCE: 'ВЫВОД', EXTERNAL: 'ВНЕШНЕЕ', ASSUMPTION: 'ДОПУЩЕНИЕ', SIMPLIFICATION: 'УПРОЩЕНИЕ',
  ILLUSTRATION: 'ПРИМЕР', HYPOTHETICAL: 'ГИПОТЕЗА', SYNTHESIS: 'СИНТЕЗ',
});

function claimOf(lesson, id, lang) {
  if (!id) return null;
  const node = lesson.know.nodes.find((x) => x.id === id);
  if (!node) throw new RangeError(`the lesson has no claim "${id}"`);
  const text = lang === 'ru' ? lesson.strings?.ru?.[`claim.${id}`] : node.name;
  if (!text) throw new RangeError(`the claim "${id}" has no words in "${lang}"`);
  const said = lang === 'ru' ? PROVENANCE_RU[node.provenance] ?? node.provenance : node.provenance;
  return { id, provenance: said, code: node.provenance, text };
}

/** "+2 steps"; in Russian the noun agrees with the number: 1 шаг, 2 to 4 шага, 5 and on шагов (11 to 14 шагов). */
export function moreSteps(k, lang = 'en') {
  if (lang !== 'ru') return `+${k} ${k === 1 ? 'step' : 'steps'}`;
  const ten = k % 10; const hundred = k % 100;
  const noun = ten === 1 && hundred !== 11 ? 'шаг' : ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14) ? 'шага' : 'шагов';
  return `ещё ${k} ${noun}`;
}

const r100 = (v) => Math.round(v * 100) / 100;
/** Two decimals, half up, a decimal comma in Russian. */
const fmt2 = (v, lang) => { const s = r100(v).toFixed(2); return lang === 'ru' ? s.replace('.', ',') : s; };

/**
 * The arithmetic of each step. One rule with the lesson's cards: a displayed result is the kernel's value
 * rounded half up to one decimal. Rounded one-decimal operands would not close on it (29.5 + 8.1 = 37.6
 * where the model's end is 37.54), so the interval's line works on two decimals, closes exactly on them,
 * and ends with "about" and the box's numbers.
 */
function workOf(env, n, half, lang) {
  const f = (v) => fmt(v, lang); const f2 = (v) => fmt2(v, lang);
  const mean = r100(env.sample_mean); const reach = r100(2 * env.se_rule);
  const ru = lang === 'ru';
  const about = ru ? `примерно от ${f(env.ci_lo)} до ${f(env.ci_hi)}` : `about ${f(env.ci_lo)} to ${f(env.ci_hi)}`;
  return {
    interval: `${f2(mean)} − ${f2(reach)} = ${f2(mean - reach)};  ${f2(mean)} + ${f2(reach)} = ${f2(mean + reach)};  ${about}`,
    mean: ru ? `сумма ${n} значений ÷ ${n} = ${f(env.sample_mean)}` : `the sum of ${n} values ÷ ${n} = ${f(env.sample_mean)}`,
    se: `${f(env.sigma)} ÷ √${n} = ${f(env.se_rule)}`,
    sigma: ru ? `по всем ${env.pop_size} значениям совокупности` : `from all ${env.pop_size} values of the population`,
    n: ru ? 'выбран вами' : 'your choice',
    // On printed numbers (18.1 ÷ 4.0)² is 20.5, not 20: the identity is shown instead, which is exact.
    half: ru ? `σ ÷ (СО ÷ 2) = 2√n; в квадрате: 4 × ${n} = ${Math.round(half)}` : `σ ÷ (SE ÷ 2) = 2√n; squared: 4 × ${n} = ${Math.round(half)}`,
  };
}

/** @param {object} lesson a mu-lesson/2 with a mu-sample/1 model  @param {{ n: number, lang?: string }} at */
export function stepsOf(lesson, { n, lang = 'en' }) {
  const W = WORDS[lang === 'ru' ? 'ru' : 'en'];
  const c = compileSample(lesson.model);
  const env = envOf(c, { n, count: lesson.model.draws });
  const unit = (v) => `${fmt(v, lang)} ${W.unit}`;
  const half = (env.sigma / (env.se_rule / 2)) ** 2;
  const values = {
    // the model's own ends, rounded half up, as the lesson's cards print them
    interval: `${W.from}${fmt(env.ci_lo, lang)} ${W.to} ${fmt(env.ci_hi, lang)} ${W.unit}`, mean: unit(env.sample_mean), se: unit(env.se_rule),
    sigma: unit(env.sigma), n: String(n), half: String(Math.round(half)),
  };
  const work = workOf(env, n, half, lang);
  const steps = {};
  for (const id of ['interval', 'mean', 'se', 'sigma', 'n', 'half']) {
    steps[id] = Object.freeze({
      id, title: W[id], expr: EXPR[lang === 'ru' ? 'ru' : 'en'][id], formula: FORMULA[id] ?? null, value: values[id], work: work[id], number: id === 'half' ? half : null,
      // The model's own numbers a step's picture is drawn from (docs/research/43 R4b).
      nums: Object.freeze({ interval: { lo: env.ci_lo, hi: env.ci_hi, mean: env.sample_mean }, se: { sigma: env.sigma, se: env.se_rule }, half: { n, half } }[id] ?? null),
      claim: claimOf(lesson, CLAIM[id], lang), children: CHILDREN[id] ?? [], after: AFTER[id] ?? null,
    });
  }
  return { root: 'interval', n, lang, steps };
}
