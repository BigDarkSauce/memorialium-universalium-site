/**
 * The words of an A7 lesson compiled from a spec (English; the documents compiled so far are English).
 * Pure. Every numeral written here is one the lesson declares on that node: computed by the kernel or
 * stated by a quoted claim. Card budgets are the shell's: a title of at most 5 words, a body of at most 28.
 */

const r1 = (v) => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '.0');
const plain = (text, fallback) => (/\d/.test(String(text ?? '')) || !String(text ?? '').trim() ? fallback : String(text).trim());
const firstWords = (text, n, chars) => {
  const words = String(text ?? '').replace(/\s+/g, ' ').trim().split(' ').slice(0, n);
  while (words.length > 1 && words.join(' ').length > chars) words.pop();
  return words.join(' ');
};

/** Figure words the pattern reads (layer., obs., label., unit.), with nothing about any one subject. */
function figureWords(label, unitKey, unitWord) {
  return {
    'layer.population': label, 'layer.sample': 'sample', 'layer.mean': 'sample mean', 'layer.pile': 'means of the samples',
    'layer.spread': 'spread of the means', 'layer.rule': 'the rule',
    'label.generated': 'generated for this lesson', 'label.putback': 'picked, then put back', 'label.decimal': '.',
    'label.bars': 'a bar: how many values', 'label.sigma_short': 'standard deviation', 'label.se_measured_short': 'spread, measured',
    'label.se_rule_short': 'by the rule', 'label.pile_squeezed': 'means (tall columns overlap)', 'label.bell': "a normal curve of the rule's width, not a measurement",
    'label.bell_first': 'the same curve at sample size', 'label.bell_short': "normal curve, rule's width", 'label.band_short': 'runs:',
    'obs.n': 'sample size', 'obs.count': 'samples drawn', 'obs.pop_size': 'population size', 'obs.mu': 'population mean',
    'obs.sigma': 'standard deviation of the population', 'obs.skew_pop': 'skewness of the population', 'obs.sample_mean': "this sample's mean",
    'obs.se_rule': 'standard error by the rule', 'obs.se_measured': 'spread of the means, measured', 'obs.mean_of_means': 'centre of the pile',
    'obs.band_lo': 'band, lower edge', 'obs.band_hi': 'band, upper edge', 'obs.skew_means': 'skewness of the means',
    'obs.pop_lo': 'smallest value', 'obs.pop_hi': 'largest value', 'obs.means_lo': 'smallest mean', 'obs.means_hi': 'largest mean',
    'obs.sample_sd': "this sample's own spread",
    [`unit.${unitKey}`]: unitWord, 'unit.1': '',
  };
}

/**
 * @param {{ s: object, label: string, unit: { title: string }, values: Record<string, Record<string, number>>, last: string }} input
 * @returns {Record<string, string>}
 */
export function lessonStrings({ s, label, unit, values, added }) {
  const name = plain(label, 'values');
  const unitWord = plain(s.pop.unit, '');
  const unitKey = String(s.pop.unit ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16) || '1';
  const u = unitWord ? ` ${unitWord}` : '';
  const v = values;
  const closer = s.sizes[0] >= 4 ? ', closer together than single values' : '';
  const strings = {
    title: firstWords(plain(unit.title, 'A sampling machine'), 5, 34) || 'A sampling machine',
    // The figure's axis names the population by what the text says it is (not the model id "values").
    'name.values': name,
    'q1.label': 'How precise is a mean?',
    'q1.hook': 'Where can a mean land?',
    'q1.hookBody': 'Average one sample, then another: the two averages differ. How far apart can they fall, and what decides it?',
    'n1.title': 'The population',
    'n1.body': `Each dot is one of ${v.n1.pop_size} values generated for this lesson. The text states an average of ${s.mean.value} and a spread of about ${s.sd.value}.`,
    'n2.title': 'One sample',
    'n2.body': `One sample of ${v.n2.n} is drawn at random, each pick put back. Its mean is ${r1(v.n2.sample_mean)}${u}.`,
    'n3.title': 'The means pile up',
    'n3.body': `${v.n3.count} samples of ${v.n3.n}, each mean one dot: they pile up near ${r1(v.n3.mean_of_means)}${closer}.`,
    'n4.title': 'How far a mean misses',
    // "may miss" read as a bound (and became "the maximum deviation" in Russian): it is the typical miss.
    'n4.body': `The means spread by ${r1(v.n4.se_measured)}${u}, measured. That is the typical miss of one sample's mean, not the largest.`,
    'n5.title': 'The rule predicts it',
    'n5.body': `The standard error: the spread of the values, ${r1(v.n5.sigma)}, divided by the square root of ${v.n5.n}. That gives ${r1(v.n5.se_rule)}${u}.`,
    'contract.represents': `Samples drawn from a population generated around the mean and spread the text states, each sample's mean, and the pile those means make.`,
    'contract.behaviour': 'Samples are drawn at random with replacement; the spread of their means is measured and set beside the rule.',
    'contract.validation': 'Every number on a card is computed by the model or stated by a quoted claim; the checker walks every path.',
    'contract.limit.1': 'The values are generated: the text gives none, and their normal shape is this lesson\'s assumption.',
    'contract.limit.2': 'Sampling is with replacement from a generated population.',
    'contract.omit.1': 'No interval, no biased sampling and no derivation of the rule.',
    ...figureWords(name, unitKey, unitWord),
  };
  if (added?.length) strings['contract.limit.3'] = `The model can also draw samples of ${added.join(' and ')}, four times the smallest stated size; the text does not name that size.`;
  Object.assign(strings, {
    'n2b.title': 'Another sample, another mean',
    'n2b.body': `A second sample of ${v.n2b.n} has mean ${r1(v.n2b.sample_mean)}${u}, not ${r1(v['n2b.base1'])}. Two random samples from one population give different means.`,
  });
  if (v.n2p) {
    Object.assign(strings, {
      'n2p.title': 'Before you look',
      'n2p.body': `Suppose ${v.draws} samples of ${v.n2p.n} are drawn and each mean is dropped as a dot. Will the means spread as widely as single values?`,
      'n2p.choice.narrower': 'No: the means spread less',
      'n2p.choice.same': 'Yes: as widely as single values',
    });
  }
  if (v.n4r) {
    Object.assign(strings, {
      'o.range.label': 'Compare how far they reach',
      'o.inside.label': 'Look inside one sample',
      'n4r.title': 'How far they reach',
      'n4r.body': `Single values reach from ${r1(v.n4r.pop_lo)} to ${r1(v.n4r.pop_hi)}; the ${v.n4r.count} means only from ${r1(v.n4r.means_lo)} to ${r1(v.n4r.means_hi)}.`,
      'n4i.title': 'Inside one sample',
      'n4i.body': `One sample's own values spread by ${r1(v.n4i.sample_sd)}${u}, close to the population's ${r1(v.n4i.sigma)}. Only its mean is one dot in the pile.`,
    });
  }
  Object.assign(strings, {
    'q2.label': 'A bigger sample',
    'q2.hook': 'What does size buy?',
    'q2.hookBody': 'Samples can be made larger. How much closer together do their means fall as they grow?',
    'm1.title': 'The same pile',
    'm1.body': `Again ${v.m1.count} samples of ${v.m1.n}, each mean one dot, from the same population.`,
    'm2.title': 'Four times as many',
    'm2.body': `With samples of ${v.m2.n}, the means spread by ${r1(v.m2.se_measured)}${u}, measured, against ${r1(v['m2.base'].se_measured)} before.`,
    'm3.title': 'Why half, not a quarter',
    'm3.body': `The sample size sits under a square root: four times the sample halves the standard error, ${r1(v['m3.base'].se_rule)} becomes ${r1(v.m3.se_rule)}.`,
    'm4.title': 'Try it yourself',
    'm4.body': `Drag the sample size. At ${v.m4.n} the rule gives ${r1(v.m4.se_rule)}${u}.`,
    'layer.slider': 'sample size',
  });
  return strings;
}
