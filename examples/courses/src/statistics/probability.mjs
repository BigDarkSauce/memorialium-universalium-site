// Statistics for Beginners, c2.u1 "Probability & Chance": an inquiry lesson built on the deck's
// own exercise, "work the screening example with 1000 patients", as a causal graph of counts.

import { ask, doc, own, step, node, edge, lesson } from '../lib.mjs';

const screen = {
  id: 'screen', kind: 'causal', title: 'Screening 1000 people',
  epistemic: {
    represents: 'A thousand people screened for a disease with one test: how many are ill, how many test positive for each reason, and what share of the positives are ill.',
    question: 'Given a positive test, how likely is it that the person is ill, and what does that depend on?',
    assumptions: ['The test is positive in a fixed share of ill people and in a fixed share of healthy people, whoever they are.', 'The thousand are a fair cross-section, so the share who are ill is the same as in the population.'],
    simplifications: ['Counts are averages and may be fractional; a real thousand would differ by chance.', 'Everyone is tested once; nobody is tested because of symptoms.'],
    behaviour: 'deterministic',
    establishes: ['How the share of positives who are ill follows from the three inputs.', 'That the same test gives a different answer when the disease is rarer or commoner.'],
    cannot: ['Supply the inputs: the deck gives only the 5% false positive rate. The 20 in 1000 and the 90% are this lesson’s illustration.', 'Say what a positive result means for a person tested because they have symptoms; such a person is not drawn from the general thousand.', 'Tell which individual positives are the true ones.'],
    check: ask('check', 'The graph says 27% of positives are ill. Is that a fact about this test?', 1, [
      ['Yes: 27% is the accuracy of the test', 'This treats the output as a property of the test alone. It would predict 27% in every clinic, and the figure rises wherever the disease is common.', 27],
      ['No: it follows from the test together with an assumed prevalence','Right: change the prevalence and the same test gives a different share.'],
    ]),
  },
  depth: { meaning: 'Distance downstream: the three things that are given at the back, the two kinds of positive in the middle, and the answer in front.', by: 'level' },
  groups: [{ id: 'given', title: 'Given', tone: 'd' }, { id: 'counts', title: 'Positives, out of 1000 people', tone: 'a' }, { id: 'answer', title: 'The question asked', tone: 'c' }],
  nodes: [
    node('ill', 'People who are ill', { group: 'given', claims: ['k14'] }),
    node('catches', 'Positive when ill', { group: 'given', claims: ['k15'] }),
    node('alarms', 'Positive when healthy', { group: 'given', claims: ['k15', 'k16'] }),
    node('truePos', 'Ill and positive', { group: 'counts', fn: 'ill * catches / 100' }),
    node('falsePos', 'Healthy and positive', { group: 'counts', fn: '(1000 - ill) * alarms / 100' }),
    node('share', 'Share of positives who are ill', { group: 'answer', fn: '100 * truePos / (truePos + falsePos)', claims: ['k11'] }),
  ],
  edges: [
    edge('c1', 'ill', 'truePos', { sign: '+' }),
    edge('c2', 'catches', 'truePos', { sign: '+' }),
    edge('c3', 'ill', 'falsePos', { sign: '-', note: 'More ill people means fewer healthy ones to raise false alarms.' }),
    edge('c4', 'alarms', 'falsePos', { sign: '+' }),
    edge('c5', 'truePos', 'share', { sign: '+' }),
    edge('c6', 'falsePos', 'share', { sign: '-' }),
  ],
  vars: {
    ill: { label: 'People who have the disease', type: 'real', min: 1, max: 500, init: 20, unit: 'per 1000 people', source: 'illustrative', claim: 'a1' },
    catches: { label: 'Ill people the test catches', type: 'real', min: 50, max: 100, init: 90, unit: '% of the ill', source: 'illustrative', claim: 'a1' },
    alarms: { label: 'Healthy people the test alarms', type: 'real', min: 1, max: 20, init: 5, unit: '% of the healthy', source: 'document', claim: 'k16' },
  },
};

const rarity = {
  id: 'rarity', kind: 'plot', title: 'The same test, as the disease gets commoner',
  epistemic: {
    represents: 'The share of positive results that are true, for every prevalence from 1 to 500 ill per 1000, with the test held fixed.',
    question: 'How much does the meaning of a positive result depend on how common the disease is?',
    assumptions: ['The test’s two rates do not change with prevalence.', 'People are screened at random from the population.'],
    simplifications: ['A smooth curve of averages; no chance variation between one thousand people and the next.'],
    behaviour: 'deterministic',
    establishes: ['That a positive result means little for a rare disease and a great deal for a common one, with the same test.', 'The prevalence at which a positive is as likely true as false.'],
    cannot: ['Say what the prevalence is for any actual disease or clinic.', 'Cover a test whose error rates differ between groups of people.', 'Say whether screening is worth doing; that needs costs and harms, which are not modelled.'],
    check: ask('check', 'Where on this curve would you read off the meaning of a second positive result on the same person?', 0, [
      ['Further right: after a positive result, that person belongs to a group in which the disease is commoner', 'Right, provided the second test errs independently of the first: the first result has changed the prior.'],
      ['At the same point: it is the same disease', 'This fixes the prior at the population figure whatever is learned. It would predict that no number of positive results could ever raise the chance.'],
    ]),
  },
  x: { var: 'ill', min: 1, max: 500, unit: 'ill per 1000 people' },
  fns: [{ id: 'share', label: 'Share of positives who are ill, %', expr: '100 * (ill * catches / 100) / (ill * catches / 100 + (1000 - ill) * alarms / 100)' }],
  vars: {
    catches: { label: 'Ill people the test catches', type: 'real', min: 50, max: 100, init: 90, unit: '% of the ill', source: 'illustrative', claim: 'a1' },
    alarms: { label: 'Healthy people the test alarms', type: 'real', min: 1, max: 20, init: 5, unit: '% of the healthy', source: 'document', claim: 'k16' },
  },
  marks: [{ id: 'rare', x: 20, fn: 'share', label: '20 per 1000: 27%' }, { id: 'again', x: 270, fn: 'share', label: '270 per 1000: 87%' }],
};

const claims = [
  doc('k1', 'An outcome is one possible result of an experiment.', 31, 'An outcome is one possible result of an experiment'),
  doc('k2', 'An event is a set of outcomes.', 32, 'An event is a set of outcomes'),
  doc('k3', 'A probability is a number between 0 and 1.', 33, 'The probability of an event is a number between 0 and 1'),
  doc('k4', 'For a fair die each outcome has probability one sixth.', 34, 'For a fair die each outcome has probability one sixth'),
  doc('k5', 'The probabilities of all outcomes add up to 1.', 37, 'The probabilities of all outcomes add up to 1'),
  doc('k6', 'The probability that an event does not happen is 1 minus its probability.', 38, 'The probability that an event does not happen is 1 minus its probability'),
  doc('k7', 'For events that cannot happen together, add the probabilities.', 39, 'For events that cannot happen together, add the probabilities'),
  doc('k8', 'For independent events, multiply the probabilities.', 40, 'For independent events, multiply the probabilities'),
  doc('k9', 'Conditional probability: the probability of A given that B has happened.', 42, 'The probability of A given that B has happened'),
  doc('k10', 'Knowing B can raise or lower the chance of A.', 43, 'Knowing B can raise or lower the chance of A'),
  doc('k11', 'A positive medical test does not mean the patient is certainly ill.', 44, 'A positive medical test does not mean the patient is certainly ill'),
  doc('k12', 'The answer depends on how rare the disease is.', 45, 'The answer depends on how rare the disease is'),
  doc('k13', 'Bayes’ rule reverses a conditional probability.', 47, 'rule reverses a conditional probability'),
  doc('k14', 'Start from the prior: how common is the disease?', 48, 'Start from the prior: how common is the disease?'),
  doc('k15', 'Update with the evidence: how often the test is positive when ill, and when healthy.', 49, 'Update with the evidence: how often is the test positive when ill, and when healthy?'),
  doc('k16', 'A rare disease and a 5% false positive rate give mostly false alarms.', 50, 'A rare disease and a 5% false positive rate give mostly false alarms'),
  doc('k17', 'The deck says to work the screening example with 1000 patients.', 51, 'Work the screening example with 1000 patients'),
  own('a1', 'Worked figures: 20 of 1000 people are ill and the test is positive for 90% of them, giving 18 true positives. Of the 980 healthy people, 5% test positive: 49 false positives. So 18 of 67 positives, about 27%, are ill.'),
  own('a2', 'With two fair dice, the chance that the total is 8 is 5 in 36. Given that the first die shows a four it is 1 in 6, which is higher; given that the first die shows a one it is zero.'),
  own('a3', 'A person with one positive result belongs to a group in which about 270 per 1000 are ill. If a second test errs independently of the first, a second positive raises the share to about 87%.'),
];

const steps = [
  step('s1', 'curiosity', 'A positive result', 'You are screened for a rare disease. The test wrongly flags only 5% of healthy people, and yours comes back positive. Before working anything out, notice how sure you feel that you are ill.', 'screen', { frame: 'overview', reveal: ['alarms', 'share'] }, { claims: ['k11'] }),
  step('s2', 'orientation', 'The rules in one breath', 'A probability is a number between 0 and 1, and the probabilities of all outcomes add up to 1. For a fair die each outcome has one sixth. Add for events that cannot happen together; multiply for independent ones; subtract from 1 for "does not happen".', 'screen', { frame: 'overview', reveal: ['ill', 'catches', 'alarms'] }, { claims: ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8'], fold: ['An outcome is one possible result of an experiment; an event is a set of outcomes.'] }),
  step('s3', 'inspection', 'Given that', 'A conditional probability is the chance of A given that B has happened. Two dice: a total of 8 has chance 5 in 36. Given that the first die shows a four, it is 1 in 6. Given a one, it is zero. Knowing B can raise or lower the chance of A.', 'screen', { frame: 'component', reveal: ['ill', 'catches', 'alarms', 'truePos', 'falsePos', 'c1', 'c2', 'c3', 'c4'], focus: ['catches', 'alarms'] }, { claims: ['k9', 'k10', 'a2'] }),
  step('s4', 'prediction', 'Work it with 1000 patients', 'Do what the deck asks: take 1000 people. Suppose 20 of them are ill and the test is positive for 90% of the ill. It is also positive for 5% of the healthy.', 'screen', { frame: 'mechanism', reveal: ['ill', 'catches', 'alarms', 'truePos', 'falsePos', 'c1', 'c2', 'c3', 'c4'], set: { ill: 20, catches: 90, alarms: 5 } }, {
    claims: ['k17', 'a1'],
    ask: ask('predict', 'Of the people who test positive, about what share are actually ill?', 2, [
      ['About 95%', 'This reads "5% false positives" as "a positive is wrong 5% of the time". It would predict the same 95% however rare the disease.', 95],
      ['About 90%', 'This takes the chance of a positive when ill for the chance of being ill when positive. It would predict that the healthy people, who are most of the thousand, never matter.', 90],
      ['About 27%', 'Right: 18 ill people test positive, and so do 49 healthy ones.', 27],
      ['About 2%', 'This ignores the test and keeps the prior. It would predict that testing tells you nothing at all.', 2],
    ], { expr: 'share', set: { ill: 20, catches: 90, alarms: 5 } }), // 18 of 67 is 26.9%, which "about 27%" states
  }),
  step('s5', 'explanation', 'Eighteen against forty-nine', 'About 27%. Of 20 ill people, 18 test positive. Of 980 healthy people, 5% do: 49. So 67 people hold a positive result and only 18 of them are ill. A rare disease and a 5% false positive rate give mostly false alarms.', 'screen', { frame: 'mechanism', reveal: 'all', set: { ill: 20, catches: 90, alarms: 5 }, play: { path: ['c4', 'c6'] }, mark: [{ id: 'truePos', as: '18' }, { id: 'falsePos', as: '49' }, { id: 'share', as: '27%' }] }, { reveal: 'rule', claims: ['k16', 'a1'] }),
  step('s6', 'explanation', 'Two different questions', 'Why does 95% feel right?', 'screen', { frame: 'mechanism', reveal: 'all', set: { ill: 20, catches: 90, alarms: 5 } }, {
    claims: ['k13', 'k14', 'k15'],
    contrast: {
      misconception: { say: 'The test is wrong for only 5% of healthy people, so a positive result is 95% likely to be right. How common the disease is has nothing to do with it.', view: { frame: 'mechanism', reveal: ['alarms', 'falsePos', 'share', 'c4', 'c6'], set: { ill: 20, catches: 90, alarms: 5 }, focus: ['alarms'] } },
      corrected: { say: '5% is the chance of a positive given healthy. You want the chance of healthy given a positive. Bayes’ rule reverses a conditional probability: start from the prior, how common the disease is, then update with how often the test is positive when ill and when healthy.', view: { frame: 'mechanism', reveal: 'all', set: { ill: 20, catches: 90, alarms: 5 }, focus: ['ill', 'share'], mark: [{ id: 'ill', as: 'the prior' }] } },
    },
  }),
  step('s7', 'intervention', 'Change how rare it is', 'Leave the test alone and change only the prior. With 300 ill per 1000, the same positive result means illness about 89 times in 100. The answer depends on how rare the disease is.', 'rarity', { frame: 'overview', reveal: 'all', set: { ill: 300, catches: 90, alarms: 5 }, mark: [{ id: 'rare', as: '27%' }] }, { reveal: 'explain', claims: ['k12', 'k14'] }),
  step('s8', 'reflection', 'What was given and what was supposed', 'Only one number here is the deck’s: the 5%. Twenty in a thousand and 90% are this lesson’s. And the whole calculation is for people screened at random. Someone tested because of symptoms starts from a different prior.', 'screen', { frame: 'overview', reveal: 'all', set: { ill: 20, catches: 90, alarms: 5 }, focus: ['ill', 'catches'], pop: 1 }, { reveal: 'boundary', claims: ['k16', 'a1'] }),
  step('s9', 'transfer', 'Test again', 'A person who has tested positive is tested a second time, with a test whose mistakes have nothing to do with the first one’s. It is positive again.', 'rarity', { frame: 'mechanism', reveal: 'all', set: { ill: 270, catches: 90, alarms: 5 }, mark: [{ id: 'again', as: 'second positive' }] }, {
    reveal: 'transfer', claims: ['a3', 'k8'],
    ask: ask('transfer', 'About how likely is it now that the person is ill?', 1, [
      ['Still about 27%: it is the same test', 'This keeps the prior fixed at the population figure. It would predict that repeating a test can never tell you more.', 27],
      ['About 87%', 'Right: the prior is now about 270 in 1000, not 20, and the curve at 270 reads about 87%.', 87],
      ['About 54%: twice 27%', 'This adds the two results. It would predict more than 100% after four positives.', 54],
      ['Certain', 'This counts two positives as proof. It would predict no healthy person ever testing positive twice, and about 1 in 400 would.'],
    ], { expr: 'share', set: { ill: 270, catches: 90, alarms: 5 } }), // the curve at the prior the first positive left: 86.9%
  }),
];

export default lesson({
  id: 'stats-c2-u1', unit: 'c2.u1', title: 'Probability & Chance', grammar: 'inquiry',
  question: 'What does a positive test tell you, and why does the answer depend on how rare the disease is?',
  hook: { kind: 'stakes', text: 'A screening test wrongly flags only 5% of healthy people. Yours is positive. How worried should you be?', resolvedIn: 's5' },
  instruments: [screen, rarity], steps, claims,
  intents: [{ kind: 'figure', query: 'positive predictive value depends on prevalence screening' }],
});
