// Statistics for Beginners, c4.u1 "Testing Ideas": a debate lesson. Two readings of one p-value
// as an argument map whose outcome and cruxes are computed, with a count of 1000 trials as the
// countermodel.

import { ask, doc, own, step, node, edge, lesson } from '../lib.mjs';

const dispute = {
  id: 'dispute', kind: 'argument', title: 'What does p = 0.03 let us say?',
  epistemic: {
    represents: 'Two readings of a single trial result, p = 0.03 for a new drug against the old one, with the reasons and objections on each side.',
    question: 'Which reading survives once every reason and objection is weighed, and which objections does the outcome hang on?',
    assumptions: ['A reason counts only while nothing that stands attacks it.', 'The two readings exclude each other.'],
    simplifications: ['Each reason is one node; degrees of support are not represented.', 'Only the arguments the deck raises or directly invites are on the map.'],
    behaviour: 'deterministic',
    establishes: ['Which position stands under the cautious (grounded) reading of this map.', 'Which single nodes, if removed, would change that outcome.'],
    cannot: ['Decide whether the drug works: the map weighs readings of the number, not the drug.', 'Show that no better argument for the losing side exists; it weighs only the arguments drawn.', 'Measure how strong any reason is.'],
    check: ask('check', 'The map makes "97% certain" lose. Has it shown the drug probably does not work?', 1, [
      ['Yes: the claim that it works was defeated', 'This confuses a reading of the p-value with the fact it is about. It would predict the drug failing in every later trial.'],
      ['No: it shows only that the p-value cannot be read as a degree of certainty','Right: the drug may well work. The map is about what the number licenses.'],
    ]),
  },
  groups: [{ id: 'certain', title: 'For "97% certain"', tone: 'a' }, { id: 'cautious', title: 'For "surprising, not certain"', tone: 'b' }],
  nodes: [
    node('q', 'p = 0.03. What follows?', { kind: 'question', note: 'A trial of the new drug against the old one gives p = 0.03. What may be concluded?' }),
    node('sure', '97% certain the drug is better', { kind: 'position', group: 'certain', expect: 'out', note: 'The reading that p = 0.03 leaves a 3% chance the drug is no better.' }),
    node('wary', 'Evidence against the null, not 97%', { kind: 'position', group: 'cautious', expect: 'in', note: 'Such data would be surprising if the drug were no better. That counts against the null without measuring how likely it is.' }),
    node('flip', '1 - p: chance the null is false', { kind: 'claim', group: 'certain', expect: 'out', note: 'If p is the chance that the null is true, then 1 - p is the chance that it is false.' }),
    node('custom', '"Significant" means established', { kind: 'claim', group: 'certain', expect: 'out', note: 'Below 0.05 the field calls a result significant, so the effect is established.' }),
    node('defn', 'p is about data, given the null', { kind: 'claim', group: 'cautious', expect: 'in', note: 'p is the chance of data at least this extreme if the null is true.', claims: ['k5'] }),
    node('reversed', 'That reverses a conditional', { kind: 'objection', group: 'cautious', expect: 'in', note: 'The chance of the data given the null is not the chance of the null given the data.', claims: ['k8', 'k10'] }),
    node('screening', 'Screening: mostly false alarms', { kind: 'evidence', group: 'cautious', expect: 'in', note: 'A rare disease and a 5% false positive rate gave mostly false alarms: the same reversal, with counts.', claims: ['k11'] }),
    node('label', '"Significant" only names surprise', { kind: 'objection', group: 'cautious', expect: 'in', note: 'The word is a convention for data that would be surprising under the null, not a degree of certainty.', claims: ['k7'] }),
    node('useless', 'Then p tells us nothing', { kind: 'objection', group: 'certain', expect: 'out', note: 'If p is not the chance the drug works, it says nothing about the drug.' }),
    node('counts', 'Surprising data are evidence', { kind: 'claim', group: 'cautious', expect: 'in', note: 'Surprising data count as evidence against the null hypothesis.', claims: ['k4'] }),
  ],
  edges: [
    edge('a1', 'sure', 'q', { kind: 'supports' }),
    edge('a2', 'wary', 'q', { kind: 'supports' }),
    edge('a3', 'sure', 'wary', { kind: 'attacks' }),
    edge('a4', 'wary', 'sure', { kind: 'attacks' }),
    edge('a5', 'flip', 'sure', { kind: 'supports' }),
    edge('a6', 'custom', 'sure', { kind: 'supports' }),
    edge('a7', 'defn', 'wary', { kind: 'supports' }),
    edge('a8', 'reversed', 'flip', { kind: 'attacks' }),
    edge('a9', 'screening', 'reversed', { kind: 'supports' }),
    edge('a10', 'label', 'custom', { kind: 'attacks' }),
    edge('a11', 'useless', 'wary', { kind: 'attacks' }),
    edge('a12', 'counts', 'useless', { kind: 'attacks' }),
  ],
};

const field = {
  id: 'field', kind: 'causal', title: 'A thousand drug trials',
  epistemic: {
    represents: 'A thousand trials of new drugs, some of which truly work: how many come out significant for each reason, and what share of the significant ones are false alarms.',
    question: 'Among results called significant, how many are false alarms?',
    assumptions: ['Every trial uses the 0.05 threshold, so 5% of trials of useless drugs come out significant.', 'A trial of a drug that works detects it with a fixed chance.'],
    simplifications: ['Counts are averages and may be fractional.', 'Every drug either works or does not; sizes of effect are ignored.'],
    behaviour: 'deterministic',
    establishes: ['That the share of significant results that are false alarms depends on how many of the tested drugs work.', 'That this share is not 5% and is not the p-value.'],
    cannot: ['Supply how many drugs truly work, or how often a real effect is detected; the 100 in 1000 and the 80% are this lesson’s illustration.', 'Say anything about one particular trial.', 'Turn a p-value of 0.03 into a probability that the drug works.'],
    check: ask('check', 'The graph says 36% of significant results are false alarms. Could you get that figure from the p-values alone?', 1, [
      ['Yes: it is fixed by the 0.05 threshold', 'This derives the answer from the threshold alone. It would predict 36% in every field of research, and it changes with how many tested ideas are true.', 0.05],
      ['No: it needs to know how many of the tested drugs work, which no p-value contains', 'Right: that is the prior, and it comes from outside the test.'],
    ]),
  },
  depth: { meaning: 'Distance downstream: what is given at the back, the two kinds of significant result in the middle, the answer in front.', by: 'level' },
  nodes: [
    node('working', 'Drugs that truly work'),
    node('power', 'Real effects detected'),
    node('alpha', 'Significance threshold', { claims: ['k7'] }),
    node('hits', 'Significant, drug works', { fn: 'working * power / 100' }),
    node('flukes', 'Significant, no real effect', { fn: '(1000 - working) * alpha / 100' }),
    node('wrong', 'False alarms among significant', { fn: '100 * flukes / (hits + flukes)' }),
  ],
  edges: [
    edge('c1', 'working', 'hits', { sign: '+' }),
    edge('c2', 'power', 'hits', { sign: '+' }),
    edge('c3', 'working', 'flukes', { sign: '-' }),
    edge('c4', 'alpha', 'flukes', { sign: '+' }),
    edge('c5', 'hits', 'wrong', { sign: '-' }),
    edge('c6', 'flukes', 'wrong', { sign: '+' }),
  ],
  vars: {
    working: { label: 'Trials of a treatment that works', type: 'real', min: 10, max: 900, init: 100, unit: 'per 1000 trials', source: 'illustrative', claim: 'a2' },
    power: { label: 'Power of the test', type: 'real', min: 10, max: 100, init: 80, unit: '% of real effects', source: 'illustrative', claim: 'a2' },
    alpha: { label: 'Significance threshold', type: 'real', min: 1, max: 10, init: 5, unit: '% of true nulls', source: 'document', claim: 'k7' },
  },
};

const claims = [
  doc('k1', 'The null hypothesis says that nothing is going on.', 77, 'The null hypothesis says that nothing is going on'),
  doc('k2', 'For a drug trial: the new drug works no better than the old one.', 78, 'A new drug works no better than the old one'),
  doc('k3', 'We ask how surprising the data would be if the null hypothesis were true.', 79, 'We ask how surprising the data would be if the null hypothesis were true'),
  doc('k4', 'Surprising data count as evidence against the null hypothesis.', 80, 'Surprising data count as evidence against the null hypothesis'),
  doc('k5', 'The p-value is the probability of data at least this extreme under the null hypothesis.', 82, 'The p-value is the probability of data at least this extreme under the null hypothesis'),
  doc('k6', 'A small p-value means the data would be surprising.', 83, 'A small p-value means the data would be surprising'),
  doc('k7', 'By convention a p-value below 0.05 is called significant.', 84, 'By convention a p-value below 0.05 is called significant'),
  doc('k8', 'A p-value is not the probability that the null hypothesis is true.', 85, 'A p-value is not the probability that the null hypothesis is true'),
  doc('k9', 'The section asks: could it be chance alone?', 75, 'Could it be chance alone?'),
  doc('k10', 'Bayes’ rule reverses a conditional probability.', 47, 'rule reverses a conditional probability'),
  doc('k11', 'A rare disease and a 5% false positive rate give mostly false alarms.', 50, 'A rare disease and a 5% false positive rate give mostly false alarms'),
  own('a1', 'Worked example: a trial of a new drug against the old one reports p = 0.03.'),
  own('a2', 'Illustrative count: of 1000 trials, 100 are of drugs that work and 80% of those are detected, giving 80 true significant results. Of the 900 useless drugs, 5% come out significant: 45. So 45 of 125 significant results, 36%, are false alarms.'),
  own('a3', 'Which objections the outcome hangs on is computed from the map: remove any one of "reverses a conditional", "a convention about surprise" or "surprising data count as evidence" and the cautious reading no longer wins outright.'),
];

const sides = ['q', 'sure', 'wary', 'a1', 'a2', 'a3', 'a4'];

const steps = [
  step('s1', 'question', 'Could it be chance alone?', 'A new drug is tried against the old one and the patients on it do better. The null hypothesis says nothing is going on: the new drug works no better. The trial reports p = 0.03. What may be concluded?', 'dispute', { frame: 'overview', reveal: ['q'] }, { claims: ['k1', 'k2', 'k9', 'a1'] }),
  step('s2', 'positions', 'Two readings of one number', 'One reading: it is 97% certain the new drug is better. The other: such data would be surprising if the drug were no better, which is evidence against the null but not a 97% certainty. They cannot both be right.', 'dispute', { frame: 'overview', reveal: sides, focus: ['sure', 'wary'] }, {
    // the lesson's own question is put to the learner before anything is revealed (the rule comes in s5)
    ask: ask('predict', 'Before the case is argued: which reading of p = 0.03 will stand?', 1, [
      ['It is 97% certain that the new drug is better', 'This reads p as the chance that the null hypothesis is true, so that one minus p is the chance the drug works. It would predict that a p-value can be turned into a certainty without knowing anything else about the drug.', 97],
      ['Such data would be surprising if the drug were no better; that is evidence, not a degree of certainty','Right: p is a statement about the data on the supposition that the null is true.'],
      ['Neither: a single p-value tells us nothing at all', 'This throws the number away. It would predict that p = 0.03 and p = 0.6 leave us equally informed.'],
    ]),
    claims: ['k3', 'k6'],
  }),
  step('s3', 'steelman', 'The best case for 97%', 'Give the first reading its due. If p is the chance that the null is true, then one minus p is the chance it is false: 97%. And the field itself calls anything below 0.05 significant. Surely a significant result is an established one.', 'dispute', { frame: 'component', reveal: [...sides, 'flip', 'custom', 'a5', 'a6'], focus: ['flip', 'custom'] }, { claims: ['k7'] }),
  step('s4', 'evidence', 'What a p-value is', 'The deck defines it: the p-value is the probability of data at least this extreme under the null hypothesis. It starts by supposing the null true and asks about the data. It says nothing yet about the chance of the null.', 'dispute', { frame: 'component', reveal: [...sides, 'flip', 'custom', 'defn', 'a5', 'a6', 'a7'], focus: ['defn'] }, { claims: ['k5', 'k3'] }),
  step('s5', 'crux', 'The reversal', 'Here is the crux. "The chance of these data if the null is true" and "the chance the null is true given these data" are different quantities. Reading one as the other reverses a conditional probability, the screening mistake again. A p-value is not the probability that the null is true.', 'dispute', { frame: 'mechanism', reveal: [...sides, 'flip', 'custom', 'defn', 'reversed', 'screening', 'a5', 'a6', 'a7', 'a8', 'a9'], focus: ['reversed', 'flip'], play: { path: ['a9', 'a8'] }, mark: [{ id: 'reversed', as: 'crux' }] }, { reveal: 'rule', claims: ['k8', 'k10', 'k11'] }),
  step('s6', 'countermodel', 'Count a thousand trials', 'Test it with numbers. Take 1000 drug trials. Suppose 100 of the drugs truly work and a trial detects a working drug 80% of the time. Every trial uses the 0.05 threshold.', 'field', { frame: 'overview', reveal: ['working', 'power', 'alpha', 'hits', 'flukes', 'c1', 'c2', 'c3', 'c4'], set: { working: 100, power: 80, alpha: 5 } }, {
    claims: ['a2'],
    ask: ask('predict', 'Of the results that come out significant, what share are false alarms?', 2, [
      ['5%: that is what the threshold means', 'This reads the threshold as the error rate among significant results. It would predict 5% whether one drug in ten works or none does.', 5],
      ['3%, as for the trial with p = 0.03', 'This reads a p-value as the chance the result is wrong. It would predict that a field testing only useless drugs is still right 97% of the time.', 3],
      ['About 36%', 'Right: 45 false alarms against 80 true detections.', 36],
      ['It cannot be worked out, even in principle', 'This gives up too early. With the share of working drugs supplied, the count is simple arithmetic.'],
    ], { expr: 'wrong', set: { working: 100, power: 80, alpha: 5 } }), // 45 of 125
  }),
  step('s7', 'countermodel', 'Forty-five in a hundred and twenty-five', 'About 36%. The 100 working drugs yield 80 significant results. The 900 useless ones yield 45, at 5% each. More than a third of the significant results are false alarms, and every one of them has a p-value below 0.05.', 'field', { frame: 'mechanism', reveal: 'all', set: { working: 100, power: 80, alpha: 5 }, play: { path: ['c4', 'c6'] }, mark: [{ id: 'hits', as: '80' }, { id: 'flukes', as: '45' }, { id: 'wrong', as: '36%' }], pop: 1 }, { reveal: 'surprise', claims: ['a2', 'k7'] }),
  step('s8', 'revision', 'What "significant" promises', 'So the second support fails too.', 'dispute', { frame: 'component', reveal: [...sides, 'flip', 'custom', 'defn', 'reversed', 'screening', 'label', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10'], focus: ['custom', 'label'] }, {
    claims: ['k7', 'k6'],
    contrast: {
      misconception: { say: 'Significant means proven. Once p falls below 0.05 the effect is real, and the smaller the p-value the more certain it is that the drug works.', view: { frame: 'component', reveal: [...sides, 'custom', 'a6'], focus: ['custom'] } },
      corrected: { say: 'By convention a p-value below 0.05 is called significant. The word marks data that would be surprising under the null. How often significant results are true depends on something the test never sees: how many tested ideas were true.', view: { frame: 'component', reveal: [...sides, 'custom', 'label', 'a6', 'a10'], focus: ['label'] } },
    },
  }),
  step('s9', 'synthesis', 'What stands', 'One objection to the cautious reading remains: then p tells us nothing. The deck answers it: surprising data count as evidence against the null. With every reason weighed, the cautious reading stands and "97% certain" falls. Three nodes carry that outcome.', 'dispute', { frame: 'overview', reveal: 'all', mark: [{ id: 'wary', as: 'stands' }, { id: 'sure', as: 'falls' }, { id: 'reversed', as: 'crux' }, { id: 'label', as: 'crux' }, { id: 'counts', as: 'crux' }] }, { reveal: 'explain', claims: ['k4', 'k8', 'a3'] }),
  step('s10', 'next', 'What the map did not settle', 'The map judged a reading of a number. It did not judge the drug, and it weighed only the arguments drawn on it. To say how likely the drug is to work you would need a prior, as in screening.', 'dispute', { frame: 'overview', reveal: 'all', focus: ['q'] }, { reveal: 'boundary', claims: ['k10'] }),
  step('s11', 'next', 'A headline', 'A newspaper reports: "Study finds chocolate improves memory (p = 0.04). There is only a 4% chance the result is a fluke."', 'field', { frame: 'mechanism', reveal: 'all', set: { working: 100, power: 80, alpha: 5 } }, {
    reveal: 'transfer', claims: ['k5', 'k8'],
    ask: ask('transfer', 'What is wrong with the second sentence?', 1, [
      ['Nothing: p = 0.04 means a 4% chance of a fluke', 'This is the reversal itself. It would predict that only 4% of such headlines fail to hold up, whatever is being tested.', 0.04],
      ['It reads the chance of such data if chocolate does nothing as the chance that chocolate does nothing','Right: the p-value supposes the null and asks about the data. The chance of a fluke also depends on how plausible the idea was beforehand.'],
      ['The threshold should have been 0.01', 'This moves the line without changing the reading. It would predict the same mistaken sentence, with 1% in place of 4%.', 0.01],
      ['p-values cannot be used for studies of food', 'This blames the subject matter. The definition of a p-value does not depend on what is being tested.'],
    ]),
  }),
];

export default lesson({
  id: 'stats-c4-u1', unit: 'c4.u1', title: 'Testing Ideas', grammar: 'debate',
  question: 'A trial gives p = 0.03. Is it 97% certain that the drug works?',
  hook: { kind: 'paradox', text: 'A p-value of 0.03 sounds like "3% chance we are wrong". Yet in a field where every result has p below 0.05, a third of the findings can be false. How?', resolvedIn: 's7' },
  instruments: [dispute, field], steps, claims,
  intents: [{ kind: 'statement', query: 'American Statistical Association statement on p-values 2016' }],
});
