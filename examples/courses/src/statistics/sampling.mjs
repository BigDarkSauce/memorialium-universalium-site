// Statistics for Beginners, c3.u1 "Sampling": an inquiry lesson. The 1936 poll through the cook's
// spoonful of soup (an analogy whose breaks are computed), then the standard error as a curve.

import { ask, doc, own, step, node, edge, lesson } from '../lib.mjs';

const soup = {
  id: 'soup', kind: 'analogy', title: 'A spoonful of soup and a sample of voters',
  epistemic: {
    represents: 'Tasting a pot of soup from one spoonful (source) set beside judging a population from one sample (target).',
    question: 'Which facts about tasting soup carry over to sampling people, and which do not?',
    assumptions: ['Pot is matched with population, spoonful with sample, stirring with random selection, skimming from the top with a convenience list, and a bigger spoon with a bigger sample.'],
    simplifications: ['Each side is reduced to five or six things and the relations between them.', 'Soup is treated as perfectly uniform once stirred.'],
    behaviour: 'deterministic',
    establishes: ['That size helps a fair spoonful and cannot rescue an unfair one, on both sides.', 'Exactly where the comparison stops: you cannot stir a population, and a fair sample still carries error.'],
    cannot: ['Show that random selection works; the comparison only makes it plausible.', 'Say how large a sample must be; that is the second instrument.', 'Cover people who refuse to answer, for whom the soup has no counterpart at all.'],
    check: ask('check', 'The checker lists "stirring mixes the pot" as a break. Why does that matter for a pollster?', 0, [
      ['Because a population cannot be mixed; fairness has to come from how the sample is picked', 'Right: the target has no stirring of the population, only a random choice of who is asked.'],
      ['It does not; it is a detail of cooking', 'This treats breaks as noise. It would predict that any handy group of people is as good as a spoonful from a stirred pot.'],
    ]),
  },
  depth: { meaning: 'The kitchen stands in front and the poll behind it, so each matched pair lines up along the line of sight.', by: 'side' },
  groups: [{ id: 'whole', title: 'The whole and the part', tone: 'd' }, { id: 'how', title: 'How the part is taken', tone: 'b' }],
  nodes: [
    node('aPot', 'The whole pot', { side: 'A', group: 'whole' }),
    node('aSpoon', 'One spoonful', { side: 'A', group: 'whole' }),
    node('aStir', 'Stirring', { side: 'A', group: 'how' }),
    node('aSkim', 'Skimming from the top', { side: 'A', group: 'how' }),
    node('aBig', 'A bigger spoon', { side: 'A', group: 'how' }),
    node('bPop', 'The population', { side: 'B', group: 'whole', claims: ['k1'] }),
    node('bSample', 'The sample', { side: 'B', group: 'whole', claims: ['k2'] }),
    node('bRandom', 'Random selection', { side: 'B', group: 'how', claims: ['k3'] }),
    node('bList', 'A convenience list', { side: 'B', group: 'how', note: 'In 1936: telephone and car owners.', claims: ['k6'] }),
    node('bBig', 'A bigger sample', { side: 'B', group: 'how', claims: ['k12'] }),
    node('bError', 'Sampling error', { side: 'B', group: 'whole', claims: ['k9'] }),
  ],
  edges: [
    edge('s1', 'aSpoon', 'aPot', { kind: 'is part of', label: 'is part of' }),
    edge('s2', 'aSpoon', 'aPot', { kind: 'is used to judge', label: 'is used to judge' }),
    edge('s3', 'aStir', 'aPot', { kind: 'mixes', label: 'mixes' }),
    edge('s4', 'aSkim', 'aSpoon', { kind: 'biases', label: 'biases' }),
    edge('s5', 'aBig', 'aSpoon', { kind: 'steadies', label: 'steadies' }),
    edge('s6', 'aBig', 'aSkim', { kind: 'cannot undo', label: 'cannot undo' }),
    edge('t1', 'bSample', 'bPop', { kind: 'is part of', label: 'is part of' }),
    edge('t2', 'bSample', 'bPop', { kind: 'is used to judge', label: 'is used to judge' }),
    edge('t3', 'bRandom', 'bSample', { kind: 'picks', label: 'picks' }),
    edge('t4', 'bList', 'bSample', { kind: 'biases', label: 'biases' }),
    edge('t5', 'bBig', 'bSample', { kind: 'steadies', label: 'steadies' }),
    edge('t6', 'bBig', 'bList', { kind: 'cannot undo', label: 'cannot undo' }),
    edge('t7', 'bSample', 'bError', { kind: 'still carries', label: 'still carries' }),
  ],
  map: [['aPot', 'bPop'], ['aSpoon', 'bSample'], ['aStir', 'bRandom'], ['aSkim', 'bList'], ['aBig', 'bBig']],
  breaks: [
    { rel: 's3', why: 'A cook stirs the pot. Nobody can stir a population.' },
    { rel: 't3', why: 'Random selection chooses who is asked. Stirring never chooses the spoonful.' },
    { rel: 't7', why: 'Stirred spoonfuls taste alike. Two random samples still give different means.' },
  ],
};

const error = {
  id: 'error', kind: 'plot', title: 'Standard error against sample size',
  epistemic: {
    represents: 'How much the mean of a random sample varies from one sample to the next, for samples of 25 to 1600 people.',
    question: 'How fast does a bigger random sample buy a steadier answer?',
    assumptions: ['The sample is random: every member of the population had an equal chance of selection.', 'The standard deviation of the population is known and fixed.'],
    simplifications: ['The "about two" standard errors of the deck is taken as exactly two.', 'The population is treated as far larger than any sample.'],
    behaviour: 'deterministic',
    establishes: ['That the standard error falls with the square root of the sample size: four times the sample for half the error.', 'How wide a 95% interval is at each sample size.'],
    cannot: ['Say anything about a biased sample: the curve assumes random selection, and no sample size on this axis repairs a bad list.', 'Tell whether one particular interval contains the true mean.', 'Supply the standard deviation; here it is borrowed from class B of the first unit.'],
    check: ask('check', 'The 1936 magazine had 2.4 million replies. Where is that poll on this curve?', 1, [
      ['Far off to the right, with an error near zero', 'This applies the curve to any large sample. It would predict that the magazine called the election correctly.', 0],
      ['Nowhere: the curve is for random samples only', 'Right: its sample came from telephone and car owners, so the assumption behind the curve fails.'],
    ]),
  },
  x: { var: 'n', min: 25, max: 1600, unit: 'people in the sample' },
  fns: [
    { id: 'se', label: 'Standard error of the mean', expr: 'sd / sqrt(n)' },
    { id: 'half', label: 'Half-width of a 95% interval', expr: '2 * sd / sqrt(n)' },
  ],
  vars: { sd: { label: 'Standard deviation of single marks', type: 'real', min: 1, max: 30, init: 15, unit: 'marks', source: 'document', claim: 'k17' } },
  marks: [
    { id: 'n100', x: 100, fn: 'se', label: '100 people: 1.5' },
    { id: 'n400', x: 400, fn: 'se', label: '400 people: 0.75' },
    { id: 'ci100', x: 100, fn: 'half', label: 'plus or minus 3' },
  ],
};

const claims = [
  doc('k1', 'The population is everyone we want to know about.', 55, 'The population is everyone we want to know about'),
  doc('k2', 'A sample is the part we actually measure.', 56, 'A sample is the part we actually measure'),
  doc('k3', 'A random sample gives every member an equal chance of selection.', 57, 'A random sample gives every member an equal chance of selection'),
  doc('k4', 'A biased sample misleads however large it is.', 58, 'A biased sample misleads however large it is'),
  doc('k5', 'In 1936 a magazine polled 2.4 million readers and called the election wrongly.', 60, 'In 1936 a magazine polled 2.4 million readers and called the election wrongly'),
  doc('k6', 'Its sample came from telephone and car owners.', 61, 'Its sample came from telephone and car owners'),
  doc('k7', 'A random sample of a few thousand voters did better.', 62, 'A random sample of a few thousand voters did better'),
  doc('k8', 'How the sample is chosen matters more than its size.', 63, 'How the sample is chosen matters more than its size'),
  doc('k9', 'Two random samples from one population give different means.', 65, 'Two random samples from one population give different means'),
  doc('k10', 'The standard error measures how much sample means vary.', 66, 'The standard error measures how much sample means vary'),
  doc('k11', 'It equals the standard deviation divided by the square root of the sample size.', 67, 'It equals the standard deviation divided by the square root of the sample size'),
  doc('k12', 'Four times the sample halves the standard error.', 68, 'Four times the sample halves the standard error'),
  doc('k13', 'A confidence interval is a range of plausible values for the population mean.', 70, 'A confidence interval is a range of plausible values for the population mean'),
  doc('k14', 'A 95% interval is the sample mean plus or minus about two standard errors.', 71, 'A 95% interval is the sample mean plus or minus about two standard errors'),
  doc('k15', 'Larger samples give narrower intervals.', 72, 'Larger samples give narrower intervals'),
  doc('k16', 'The interval describes the method, not one particular sample.', 73, 'The interval describes the method, not one particular sample'),
  doc('k17', 'Class B has a standard deviation of 15 marks.', 25, 'Standard deviation A | 70 | 4 B | 70 | 15'),
  own('a1', 'Judging a pot of soup from one spoonful works like sampling: a fair spoonful stands for the pot, a bigger spoon steadies the verdict, and a spoon that only skims the top misleads at any size.'),
  own('a2', 'With a standard deviation of 15 marks, a random sample of 100 has a standard error of 1.5 marks and a sample of 400 has 0.75; a 95% interval from 100 pupils is the sample mean plus or minus about 3 marks.'),
  own('a3', '"Describes the method" means: if the sampling were repeated many times, about 95 of every 100 intervals built this way would contain the population mean. Any one interval either contains it or does not.'),
  own('a4', 'To bring the standard error down from 1.5 to 0.5 marks takes nine times the sample: 900 pupils instead of 100.'),
];

const fair = ['aPot', 'aSpoon', 'aBig', 'aSkim', 'bPop', 'bSample', 'bBig', 'bList', 's1', 's2', 's4', 's5', 's6', 't1', 't2', 't4', 't5', 't6'];

const steps = [
  step('s1', 'curiosity', 'Two polls, 1936', 'Before an election in 1936 a magazine polled 2.4 million of its readers. Another poll asked a few thousand voters chosen at random. The two polls disagreed.', 'soup', { frame: 'overview', reveal: ['bPop', 'bSample', 't1', 't2'] }, {
    claims: ['k5', 'k7'],
    ask: ask('predict', 'Which poll called the election correctly?', 1, [
      ['The magazine: 2.4 million answers must beat a few thousand', 'This holds that accuracy comes from size alone. It would predict that the largest poll ever taken was also the most accurate.', 2400000],
      ['The few thousand chosen at random', 'Right: the small random sample did better.'],
      ['Neither could: no sample can speak for a whole country', 'This rejects sampling altogether. It would predict that a few thousand voters cannot do better than a guess.'],
    ]),
  }),
  step('s2', 'orientation', 'The few thousand were right', 'The magazine called the election wrongly; the random sample did better. The population is everyone we want to know about. A sample is the part we actually measure. The magazine’s sample came from telephone and car owners.', 'soup', { frame: 'component', reveal: ['bPop', 'bSample', 'bList', 't1', 't2', 't4'], focus: ['bList'], mark: [{ id: 'bList', as: '2.4 million' }] }, { reveal: 'surprise', claims: ['k1', 'k2', 'k5', 'k6', 'k7'] }),
  step('s3', 'explanation', 'A cook’s spoonful', 'A cook judges a whole pot from one spoonful. A bigger spoon steadies the verdict. But if the spoon only skims the top, no size of spoon will find the dumplings at the bottom. All of that carries over to polling.', 'soup', { frame: 'mechanism', reveal: fair, focus: ['s4', 's6', 't4', 't6'], pop: 1 }, { reveal: 'explain', claims: ['k4', 'k8', 'a1'] }),
  step('s4', 'inspection', 'Where the soup stops helping', 'Three relations do not carry over. The cook stirs the pot; nobody can stir a population, so fairness must come from random selection of who is asked. And two fair spoonfuls taste alike, while two random samples give different means.', 'soup', { frame: 'overview', reveal: 'all', focus: ['s3', 't3', 't7'], mark: [{ id: 's3', as: 'no counterpart' }, { id: 't7', as: 'only in sampling' }] }, { reveal: 'boundary', claims: ['k3', 'k9', 'a1'] }),
  step('s5', 'prediction', 'How much steadier?', 'So even a fair sample wobbles. The standard error measures how much sample means vary. Say marks have a standard deviation of 15, and a random sample of 100 pupils gives a standard error of 1.5 marks.', 'error', { frame: 'overview', reveal: ['n100'], set: { sd: 15, n: 100 } }, {
    claims: ['k10', 'k17', 'a2'],
    ask: ask('predict', 'How many pupils must be sampled to cut that error in half?', 2, [
      ['150', 'This expects error to fall quickly with each extra person. It would predict near-perfect answers from a few hundred.', 150],
      ['200: twice the pupils, half the error', 'This makes error inversely proportional to sample size. It would predict a tenfold gain from ten times the sample; the true gain is about threefold.', 200],
      ['400: four times as many', 'Right: the error falls with the square root of the sample size.', 400],
      ['No number will do; the error is fixed by the population', 'This confuses the standard deviation of pupils with the standard error of a mean. It would predict that sample size never matters.'],
    ], { expr: '(sd / (se / 2)) ^ 2', set: { sd: 15, n: 100 } }), // the sample size at which the curve reads half of what it reads at 100
  }),
  step('s6', 'explanation', 'The square root', 'Four hundred. The standard error equals the standard deviation divided by the square root of the sample size, so four times the sample halves the standard error. Precision is bought at a steeply rising price.', 'error', { frame: 'mechanism', reveal: ['se', 'n100', 'n400'], set: { sd: 15, n: 400 }, mark: [{ id: 'n100', as: '1.5' }, { id: 'n400', as: '0.75' }] }, { reveal: 'rule', claims: ['k11', 'k12', 'a4'], fold: ['A third of the error costs nine times the sample: 900 pupils for a standard error of 0.5 marks.'] }),
  step('s7', 'consequence', 'A range instead of a number', 'A confidence interval is a range of plausible values for the population mean: for 95%, the sample mean plus or minus about two standard errors. From 100 pupils that is plus or minus 3 marks. Larger samples give narrower intervals.', 'error', { frame: 'mechanism', reveal: 'all', set: { sd: 15, n: 100 }, focus: ['half'], mark: [{ id: 'ci100', as: '±3' }] }, { claims: ['k13', 'k14', 'k15', 'a2'] }),
  step('s8', 'reflection', 'Ninety-five percent of what?', 'Your sample of 100 pupils gives an interval from 67 to 73.', 'error', { frame: 'mechanism', reveal: 'all', set: { sd: 15, n: 100 } }, {
    claims: ['k16', 'a3'],
    contrast: {
      misconception: { say: 'There is a 95% chance that the true mean lies between 67 and 73. The 95% is a statement about this interval.', view: { frame: 'mechanism', reveal: ['half', 'ci100'], set: { sd: 15, n: 100 }, focus: ['ci100'] } },
      corrected: { say: 'The interval describes the method, not one particular sample. Of every 100 intervals built this way from fresh samples, about 95 would contain the true mean. This one either does or does not.', view: { frame: 'mechanism', reveal: 'all', set: { sd: 15, n: 100 }, focus: ['half'] } },
    },
  }),
  step('s9', 'transfer', 'Half a million clicks', 'A news site runs an online poll and half a million visitors click an answer. A polling firm asks the same question of 1000 people chosen at random.', 'soup', { frame: 'overview', reveal: 'all', focus: ['bList', 'bBig', 't6'] }, {
    reveal: 'transfer', claims: ['k4', 'k8'],
    ask: ask('transfer', 'Which result should you trust more, and why?', 0, [
      ['The random sample: the visitors chose themselves, and no number of them undoes that','Right: how the sample is chosen matters more than its size. The site’s visitors are the telephone and car owners of 1936.'],
      ['The online poll: its standard error is tiny','This applies the square-root curve to a sample that was not random. It would predict that the 1936 magazine was right.'],
      ['Average them','This treats bias as noise that cancels. It would predict that mixing a skimmed spoonful with a fair one gives a fair taste.'],
    ]),
  }),
];

export default lesson({
  id: 'stats-c3-u1', unit: 'c3.u1', title: 'Sampling', grammar: 'inquiry',
  question: 'When can a few people speak for many, and how far can their answer be trusted?',
  hook: { kind: 'paradox', text: 'In 1936 one poll collected 2.4 million answers and another a few thousand. The small one was right. How can a few thousand beat 2.4 million?', resolvedIn: 's3' },
  instruments: [soup, error], steps, claims,
  intents: [{ kind: 'history', query: 'Literary Digest poll 1936 Gallup' }],
});
