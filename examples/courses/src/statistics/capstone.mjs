// Statistics for Beginners, capstone: one statechart for the whole deck. A study is followed from
// its question to its report, with the truth about the effect, the sample size and the way the
// sample was drawn as variables. Every state and transition names the unit it comes from.

import { ask, doc, own, step, node, edge, glyph, lesson } from '../lib.mjs';

const bell = [[14, 76], [28, 72], [38, 54], [46, 30], [50, 26], [54, 30], [62, 54], [72, 72], [86, 76]];

const G = {
  question: glyph(
    ['path', [50, 40], [32, 44], 'ink', 'none', { pts: [[36, 32], [40, 20], [54, 16], [64, 26], [60, 40], [50, 50], [50, 62]] }],
    ['circle', [50, 78], [9, 9], 'accent', 'solid', { h: 8 }],
  ),
  plan: glyph(
    ['rect', [50, 50], [56, 68], 'paper', 'solid', { h: 4 }],
    ['rect', [50, 50], [56, 68], 'ink', 'none', { h: 4 }],
    ['line', [50, 32], [36, 0], 'ink', 'none', { pts: [[32, 32], [68, 32]] }],
    ['line', [50, 46], [36, 0], 'ink', 'none', { pts: [[32, 46], [68, 46]] }],
    ['line', [44, 60], [24, 0], 'ink', 'none', { pts: [[32, 60], [56, 60]] }],
    ['path', [62, 72], [14, 10], 'accent', 'none', { pts: [[55, 71], [60, 77], [70, 66]] }],
  ),
  sample: glyph(
    ['ring', [50, 50], [84, 84], 'd', 'none', { h: 4 }],
    ['dots', [50, 50], [60, 60], 'ink', 'solid', { h: 4 }],
    ['ring', [62, 40], [30, 30], 'accent', 'none', { h: 8 }],
    ['dots', [62, 40], [18, 18], 'accent', 'solid', { h: 8 }],
  ),
  summary: glyph(
    ['path', [50, 52], [72, 50], 'd', 'none', { pts: bell }],
    ['line', [50, 52], [0, 52], 'accent', 'none', { pts: [[50, 26], [50, 78]] }],
    ['line', [50, 78], [76, 0], 'ink', 'none', { pts: [[12, 78], [88, 78]] }],
  ),
  interval: glyph(
    ['line', [50, 50], [64, 0], 'ink', 'none', { pts: [[18, 50], [82, 50]] }],
    ['line', [18, 50], [0, 24], 'ink', 'none', { pts: [[18, 38], [18, 62]] }],
    ['line', [82, 50], [0, 24], 'ink', 'none', { pts: [[82, 38], [82, 62]] }],
    ['circle', [50, 50], [12, 12], 'accent', 'solid', { h: 10 }],
  ),
  null: glyph(
    ['rect', [34, 56], [20, 44], 'b', 'hatch', { h: 20 }],
    ['rect', [66, 56], [20, 44], 'b', 'hatch', { h: 20 }],
    ['line', [50, 30], [56, 0], 'ink', 'none', { pts: [[22, 30], [78, 30]] }],
    ['line', [50, 80], [70, 0], 'ink', 'none', { pts: [[15, 80], [85, 80]] }],
  ),
  pvalue: glyph(
    ['path', [50, 52], [72, 50], 'ink', 'none', { pts: bell }],
    ['path', [78, 70], [18, 14], 'accent', 'solid', { pts: [[70, 77], [70, 69], [76, 73], [86, 76], [86, 77]] }],
    ['line', [70, 60], [0, 36], 'accent', 'none', { pts: [[70, 42], [70, 78]] }],
    ['line', [50, 78], [76, 0], 'ink', 'none', { pts: [[12, 78], [88, 78]] }],
  ),
  significant: glyph(
    ['line', [40, 50], [0, 60], 'ink', 'none', { pts: [[40, 20], [40, 80]] }],
    ['circle', [70, 50], [18, 18], 'accent', 'solid', { h: 14 }],
    ['line', [56, 50], [14, 0], 'accent', 'none', { pts: [[44, 50], [58, 50]] }],
    ['dots', [24, 50], [16, 44], 'ink', 'solid', { h: 4 }],
  ),
  notsig: glyph(
    ['line', [60, 50], [0, 60], 'ink', 'none', { pts: [[60, 20], [60, 80]] }],
    ['circle', [38, 50], [18, 18], 'd', 'wash', { h: 10 }],
    ['dots', [28, 50], [30, 44], 'ink', 'solid', { h: 4 }],
  ),
  falsealarm: glyph(
    ['path', [50, 46], [48, 48], 'a', 'wash', { pts: [[26, 68], [30, 44], [40, 26], [50, 22], [60, 26], [70, 44], [74, 68]] }],
    ['circle', [50, 76], [10, 10], 'a', 'solid', { h: 10 }],
    ['line', [16, 34], [10, 8], 'accent', 'none', { pts: [[12, 30], [20, 38]] }],
    ['line', [84, 34], [10, 8], 'accent', 'none', { pts: [[88, 30], [80, 38]] }],
    ['ring', [50, 50], [14, 14], 'ink', 'none', { h: 2 }],
  ),
  miss: glyph(
    ['ring', [42, 54], [56, 56], 'ink', 'none', { h: 6 }],
    ['ring', [42, 54], [30, 30], 'ink', 'none', { h: 6 }],
    ['circle', [42, 54], [8, 8], 'ink', 'solid', { h: 8 }],
    ['circle', [84, 22], [12, 12], 'accent', 'solid', { h: 10 }],
  ),
  report: glyph(
    ['rect', [50, 50], [52, 70], 'paper', 'solid', { h: 4 }],
    ['rect', [50, 50], [52, 70], 'ink', 'none', { h: 4 }],
    ['line', [50, 28], [34, 0], 'ink', 'none', { pts: [[33, 28], [67, 28]] }],
    ['line', [50, 40], [34, 0], 'ink', 'none', { pts: [[33, 40], [67, 40]] }],
    ['line', [50, 52], [34, 0], 'accent', 'none', { pts: [[33, 52], [67, 52]] }],
    ['line', [50, 64], [34, 0], 'ink', 'none', { pts: [[33, 64], [67, 64]] }],
  ),
};

const chart = {
  id: 'study', kind: 'statechart', title: 'One study, from question to report',
  epistemic: {
    represents: 'The course of a single study: a question, a sample, its description, a test, and what the test’s verdict turns out to be once the truth is known.',
    question: 'Which combinations of truth, sample size and sampling method can end in a false alarm or a miss?',
    assumptions: [
      'Whether an effect exists is settled before the study begins and does not change.',
      'A true null hypothesis can come out significant in a study of any size, because the 0.05 threshold lets some through.',
      'Any event may arrive whenever its condition holds.',
    ],
    simplifications: [
      'Power is all or nothing: a large random study never misses a real effect here. In truth a large study misses rarely, not never.',
      'Sample size has three levels and the sample is either random or drawn from whoever is handy.',
      'The chart shows what can happen, never how often.',
    ],
    behaviour: 'deterministic',
    establishes: [
      'That a false alarm is possible at every sample size, and only when nothing is going on.',
      'That in this model a miss requires a study that is small or badly drawn.',
      'That every run, whatever its verdict, ends in a report.',
    ],
    cannot: [
      'Give any probability: no p-value, power or error rate can be read from it.',
      'Say how large "large" must be for a real study.',
      'Represent a biased sample that happens to give the right answer, or bias that exaggerates an effect rather than hiding it.',
      'Show the truth to the researcher: in the chart the truth is a variable; in a real study it is never observed.',
    ],
    check: ask('check', 'The checker proves that a large random study never ends in a miss. Is that true of real studies?', 1, [
      ['Yes: it was checked in every configuration', 'This takes a property of the model for a property of the world. It would predict that no large, well-run trial has ever overlooked a real effect.'],
      ['No: it follows from treating power as all or nothing, which the card lists as a simplification', 'Right: the checker establishes what the chart contains. A real large study misses rarely, not never.'],
    ]),
  },
  depth: { meaning: 'Each layer is a stage of a study: design at the back, then description, then the test, and in front the truth about the verdict, which the researcher never sees directly.', by: 'group' },
  groups: [
    { id: 'design', title: 'Design', tone: 'd' },
    { id: 'describe', title: 'Describe', tone: 'e' },
    { id: 'test', title: 'Test', tone: 'b' },
    { id: 'truth', title: 'What it turned out to be', tone: 'a' },
  ],
  nodes: [
    node('question', 'A claim to test', { kind: 'initial', group: 'design', glyph: G.question, note: 'The study begins with a claim, and with a truth about it that nobody can see.', from: ['c4.u1'], claims: ['k1'] }),
    node('plan', 'Sample size planned', { kind: 'state', group: 'design', glyph: G.plan, note: 'How many to sample is decided before any data are collected.', from: ['c4.u2', 'c3.u1'], claims: ['k2'] }),
    node('sample', 'Sample drawn', { kind: 'state', group: 'design', glyph: G.sample, note: 'The part of the population that is actually measured.', from: ['c3.u1'], claims: ['k3'] }),
    node('summary', 'Centre and spread', { kind: 'state', group: 'describe', glyph: G.summary, note: 'The sample is summarised by a mean and a standard deviation.', from: ['c1.u1'], claims: ['k4'] }),
    node('interval', 'Standard error', { kind: 'state', group: 'describe', glyph: G.interval, note: 'How far sample means vary, and the interval of plausible values built from it.', from: ['c3.u1'], claims: ['k5'] }),
    node('null', 'Null hypothesis', { kind: 'state', group: 'test', glyph: G.null, note: 'The supposition that nothing is going on.', from: ['c4.u1'], claims: ['k1'] }),
    node('pvalue', 'p-value', { kind: 'state', group: 'test', glyph: G.pvalue, note: 'The probability of data at least this extreme, given the null hypothesis.', from: ['c4.u1', 'c2.u1'], claims: ['k6', 'k7'] }),
    node('significant', 'Significant', { kind: 'state', group: 'test', glyph: G.significant, note: 'p fell below 0.05, so by convention the result is called significant.', from: ['c4.u1'], claims: ['k8'] }),
    node('notsig', 'Not significant', { kind: 'state', group: 'test', glyph: G.notsig, note: 'p did not fall below 0.05.', from: ['c4.u1'], claims: ['k8'] }),
    node('falsealarm', 'False alarm', { kind: 'state', group: 'truth', glyph: G.falsealarm, note: 'A type I error: a true null hypothesis was rejected.', from: ['c4.u2'], claims: ['k9'] }),
    node('miss', 'Missed effect', { kind: 'state', group: 'truth', glyph: G.miss, note: 'A type II error: a real effect was not detected.', from: ['c4.u2'], claims: ['k10'] }),
    node('report', 'Reported', { kind: 'terminal', group: 'truth', glyph: G.report, note: 'Every test that was run is written up, whatever its verdict.', from: ['c4.u2'], claims: ['k11'] }),
  ],
  vars: {
    effect: { label: 'Whether the effect is real', type: 'enum', values: ['none', 'real'], init: 'none', unit: 'the truth about the effect', source: 'illustrative', claim: 'a1' },
    n: { label: 'Sample size', type: 'int', min: 1, max: 3, init: 1, unit: 'sample size level (1 small, 3 large)', source: 'illustrative', claim: 'a1' },
    drawn: { label: 'How the sample was drawn', type: 'enum', values: ['random', 'handy'], init: 'random', unit: 'how the sample was chosen', source: 'document', claim: 'k3' },
  },
  edges: [
    edge('t1', 'question', 'plan', { label: 'an effect exists', effect: { effect: "'real'" }, units: ['c4.u1'] }),
    edge('t2', 'question', 'plan', { label: 'nothing is going on', units: ['c4.u1'] }),
    edge('t3', 'plan', 'plan', { label: 'enlarge the planned sample', guard: 'n < 3', effect: { n: 'n + 1' }, units: ['c4.u2', 'c3.u1'] }),
    edge('t4', 'plan', 'sample', { label: 'draw at random', units: ['c3.u1'] }),
    edge('t5', 'plan', 'sample', { label: 'ask whoever is handy', effect: { drawn: "'handy'" }, units: ['c3.u1'] }),
    edge('t6', 'sample', 'summary', { label: 'compute mean and spread', units: ['c1.u1'] }),
    edge('t7', 'summary', 'interval', { label: 'compute the standard error', units: ['c3.u1'] }),
    edge('t8', 'interval', 'null', { label: 'suppose nothing is going on', units: ['c4.u1'] }),
    edge('t9', 'null', 'pvalue', { label: 'ask how surprising the data are', units: ['c4.u1', 'c2.u1'] }),
    edge('t10', 'pvalue', 'significant', { label: 'p below 0.05', units: ['c4.u1'] }),
    edge('t11', 'pvalue', 'notsig', { label: 'p not below 0.05', guard: "effect == 'none' || n < 3 || drawn == 'handy'", units: ['c4.u2', 'c3.u1'] }),
    edge('t12', 'significant', 'report', { label: 'the effect was real', guard: "effect == 'real'", units: ['c4.u2'] }),
    edge('t13', 'significant', 'falsealarm', { label: 'there was no effect', guard: "effect == 'none'", units: ['c4.u2'] }),
    edge('t14', 'notsig', 'miss', { label: 'the effect was real', guard: "effect == 'real'", units: ['c4.u2'] }),
    edge('t15', 'notsig', 'report', { label: 'there was no effect', guard: "effect == 'none'", units: ['c4.u2'] }),
    edge('t16', 'falsealarm', 'report', { label: 'report it with the rest', units: ['c4.u2'] }),
    edge('t17', 'miss', 'report', { label: 'report it with the rest', units: ['c4.u2'] }),
  ],
  props: [
    { id: 'p-alarm', kind: 'reach', expr: "state == 'falsealarm' && n == 3 && drawn == 'random'", expect: 'holds', text: 'Even a large random study can end in a false alarm' },
    { id: 'p-typeI', kind: 'invariant', expr: "state != 'falsealarm' || effect == 'none'", expect: 'holds', text: 'A false alarm happens only when nothing is going on' },
    { id: 'p-large', kind: 'never', expr: "state == 'miss' && n == 3 && drawn == 'random'", expect: 'holds', text: 'A large random study does not miss a real effect (in this model)' },
    { id: 'p-bias', kind: 'reach', expr: "state == 'miss' && n == 3 && drawn == 'handy'", expect: 'holds', text: 'A badly drawn sample can miss a real effect however large it is' },
    { id: 'p-proof', kind: 'never', expr: "state == 'significant' && effect == 'none'", expect: 'violated', text: 'A significant result is never a false alarm' },
    { id: 'p-report', kind: 'response', from: 'pvalue', to: 'report', expect: 'holds', text: 'Every test that is run ends in the report' },
  ],
};

const claims = [
  doc('k1', 'The null hypothesis says that nothing is going on.', 77, 'The null hypothesis says that nothing is going on'),
  doc('k2', 'Plan the sample size before collecting data.', 94, 'Plan the sample size before collecting data'),
  doc('k3', 'A random sample gives every member an equal chance of selection.', 57, 'A random sample gives every member an equal chance of selection'),
  doc('k4', 'Mean and median both describe the centre of a distribution.', 8, 'Both describe the centre of a distribution'),
  doc('k5', 'The standard error is the standard deviation divided by the square root of the sample size.', 67, 'It equals the standard deviation divided by the square root of the sample size'),
  doc('k6', 'The p-value is the probability of data at least this extreme under the null hypothesis.', 82, 'The p-value is the probability of data at least this extreme under the null hypothesis'),
  doc('k7', 'A conditional probability is the probability of A given that B has happened.', 42, 'The probability of A given that B has happened'),
  doc('k8', 'By convention a p-value below 0.05 is called significant.', 84, 'By convention a p-value below 0.05 is called significant'),
  doc('k9', 'A type I error rejects a true null hypothesis: a false alarm.', 87, 'A type I error rejects a true null hypothesis: a false alarm'),
  doc('k10', 'A type II error misses a real effect.', 88, 'A type II error misses a real effect'),
  doc('k11', 'Report every test that was run, not only the significant ones.', 95, 'Report every test that was run, not only the significant ones'),
  doc('k12', 'Small studies have low power and often miss real effects.', 92, 'Small studies have low power and often miss real effects'),
  doc('k13', 'A biased sample misleads however large it is.', 58, 'A biased sample misleads however large it is'),
  doc('k14', 'A p-value is not the probability that the null hypothesis is true.', 85, 'A p-value is not the probability that the null hypothesis is true'),
  doc('k15', 'Twenty tests produce about one false alarm at the 0.05 threshold.', 93, 'Running twenty tests will produce about one false alarm at the 0.05 threshold'),
  own('a1', 'A study can be modelled with three variables: whether an effect exists, a sample size on three levels, and how the sample was drawn, with power treated as all or nothing.'),
  own('a2', '"Not significant" does not mean "no effect": a small study of a real effect can fail to reach significance, which is a type II error.'),
  own('a3', 'The threshold lets about 5% of true nulls through whatever the sample size, so enlarging a study reduces misses but not false alarms.'),
];

const design = ['question', 'plan', 'sample', 't1', 't2', 't3', 't4', 't5'];
const describe = ['summary', 'interval', 't6', 't7'];
const test = ['null', 'pvalue', 'significant', 'notsig', 't8', 't9', 't10', 't11'];

const steps = [
  step('s1', 'curiosity', 'A whole study on one page', 'The deck taught its tools one at a time. A study uses them in order, and each tool can fail in its own way. This chart follows one study from its question to its report, with the truth held as a variable.', 'study', { frame: 'overview', reveal: ['question'] }, { claims: ['k1'] }),
  step('s2', 'orientation', 'Design', 'First the truth, which the researcher cannot see: either an effect exists or nothing is going on. Then the plan: how large a sample, decided before any data are collected. Then the draw: at random, or from whoever is handy.', 'study', { frame: 'component', reveal: design, play: { path: ['t2', 't3', 't3', 't4'] } }, { claims: ['k2', 'k3'] }),
  step('s3', 'inspection', 'Describe', 'The sample is summarised by its centre and spread. Dividing the standard deviation by the square root of the sample size gives the standard error, and with it an interval of plausible values for the population mean.', 'study', { frame: 'component', reveal: [...design, ...describe], play: { path: ['t6', 't7'] }, set: { state: 'sample', n: 3 } }, { claims: ['k4', 'k5'] }),
  step('s4', 'inspection', 'Test', 'Now suppose nothing is going on and ask how surprising the data would be. That is the p-value: a probability of data, given the null. Below 0.05 the result is called significant; otherwise not.', 'study', { frame: 'mechanism', reveal: [...design, ...describe, ...test], play: { path: ['t8', 't9'] }, set: { state: 'interval', n: 3 }, focus: ['pvalue'] }, { claims: ['k1', 'k6', 'k7', 'k8'] }),
  step('s5', 'prediction', 'The best-run study', 'Take the best case for the researcher: a large sample, drawn at random. And suppose that in truth nothing is going on.', 'study', { frame: 'mechanism', reveal: [...design, ...describe, ...test], set: { state: 'pvalue', effect: 'none', n: 3, drawn: 'random' }, focus: ['pvalue'] }, {
    ask: ask('predict', 'Can this study still come out significant?', 1, [
      ['No: a large random sample rules out error', 'This holds that size and fair sampling cure every mistake. It would predict that no state "false alarm" can be reached with a large random sample.'],
      ['Yes: the threshold lets some true nulls through at any sample size', 'Right: the 0.05 line is crossed by chance about one time in twenty, however many people are sampled.'],
      ['Only if the sample was badly drawn after all', 'This puts all error down to bias. It would predict that random sampling alone removes false alarms.'],
    ]),
    claims: ['k1', 'k3'],
  }),
  step('s6', 'explanation', 'A false alarm at any size', 'Yes. The checker reaches "false alarm" even with the largest sample, drawn at random: the run played here. So the claim "a significant result is never a false alarm" is violated. The counterexample the checker itself reports is shorter still, a run with the smallest sample. Sample size protects against one kind of error only.', 'study', { frame: 'mechanism', reveal: 'all', set: { state: 'pvalue', effect: 'none', n: 3, drawn: 'random' }, play: { path: ['t10', 't13'] }, mark: [{ id: 'p-alarm', as: 'reachable' }, { id: 'p-proof', as: 'violated' }] }, { reveal: 'rule', claims: ['k9', 'k15', 'a3'] }),
  step('s7', 'intervention', 'Now let the effect be real', 'Change the truth: an effect exists. A small study can end "not significant" and so miss it. Enlarge the sample to the top level, keep the draw random, and in this chart the miss can no longer be reached.', 'study', { frame: 'mechanism', reveal: 'all', set: { state: 'pvalue', effect: 'real', n: 1, drawn: 'random' }, play: { path: ['t11', 't14'] }, mark: [{ id: 'p-large', as: 'holds' }] }, { reveal: 'explain', claims: ['k10', 'k12'] }),
  step('s8', 'consequence', 'Size does not cure a bad draw', 'Keep the sample as large as it goes but draw it from whoever is handy. The miss is back. A biased sample misleads however large it is: the 2.4 million readers of 1936, now inside a hypothesis test.', 'study', { frame: 'mechanism', reveal: 'all', set: { state: 'pvalue', effect: 'real', n: 3, drawn: 'handy' }, play: { path: ['t11', 't14'] }, mark: [{ id: 'p-bias', as: 'reachable' }] }, { reveal: 'surprise', claims: ['k13'] }),
  step('s9', 'reflection', 'Two words that overreach', 'The test’s two verdicts invite two misreadings.', 'study', { frame: 'overview', reveal: 'all', pop: 1 }, {
    claims: ['k14', 'a2', 'k10'],
    contrast: {
      misconception: { say: '"Significant" means the effect is real, and "not significant" means there is no effect. The test sorts ideas into true and false.', view: { frame: 'overview', reveal: 'all', focus: ['significant', 'notsig'], pop: 1 } },
      corrected: { say: 'Each verdict has two exits. "Significant" leads to a real effect or to a false alarm; "not significant" leads to no effect or to a miss. Which exit was taken depends on the truth, and the test never sees the truth.', view: { frame: 'overview', reveal: 'all', focus: ['t12', 't13', 't14', 't15'], pop: 1 } },
    },
  }),
  step('s10', 'reflection', 'What the chart cannot say', 'The chart says what can happen, never how often. It treats power as all or nothing, so "a large random study never misses" is a fact about the model. A real one misses rarely. Every run does end the same way: in the report.', 'study', { frame: 'overview', reveal: 'all', focus: ['report'], mark: [{ id: 'p-report', as: 'holds' }] }, { reveal: 'boundary', claims: ['k11', 'a1'] }),
  step('s11', 'transfer', 'Twelve patients', 'A trial of a new painkiller enrols twelve patients, finds no significant difference from the old drug, and the headline reads: "New painkiller does not work."', 'study', { frame: 'mechanism', reveal: 'all', set: { state: 'notsig', n: 1, drawn: 'random' }, focus: ['notsig', 'miss'] }, {
    reveal: 'transfer', claims: ['k12', 'a2'],
    ask: ask('transfer', 'Trace the trial on the chart. What may the headline have overlooked?', 0, [
      ['From "not significant" a small study can still reach "missed effect"', 'Right: with a small sample both exits are open. The study cannot tell "no effect" from "too small to see it".'],
      ['Nothing: "not significant" has a single exit','This reads the verdict as the truth. It would predict that small studies never miss real effects.'],
      ['That the result is a false alarm', 'A false alarm follows a significant result when nothing is going on. This trial was not significant.'],
      ['That twelve patients cannot be a random sample', 'This confuses size with how the sample is drawn. A small sample can be perfectly random and still lack power.', 12],
    ]),
  }),
];

export default lesson({
  id: 'stats-capstone', unit: 'capstone', title: 'One study, from question to report', grammar: 'inquiry',
  question: 'When a study reports a result, in how many ways can it be wrong, and what protects against each?',
  hook: { kind: 'stakes', text: 'A large, carefully randomised study reports a significant finding. Is there anything left that could be wrong with it?', resolvedIn: 's6' },
  instruments: [chart], steps, claims,
  intents: [{ kind: 'figure', query: 'statistical power sample size type II error' }],
});
