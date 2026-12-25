// Statistics for Beginners, c4.u2 "Two kinds of error": a proof lesson. The deck's remark that
// twenty tests produce about one false alarm, derived line by line, with the tempting wrong
// corollary ("so a false alarm is certain") shown false on a plot.

import { ask, doc, own, step, node, edge, lesson } from '../lib.mjs';

const twenty = {
  id: 'twenty', kind: 'proof', title: 'Why twenty tests give about one false alarm',
  epistemic: {
    represents: 'The reasoning behind the deck’s claim that twenty tests at the 0.05 threshold produce about one false alarm, and the separate claim about the chance of at least one.',
    question: 'What exactly follows from running many tests when nothing is going on, and which assumption does each conclusion need?',
    assumptions: ['Nothing is going on in any of the tests: every null hypothesis is true.', 'Every test uses the same threshold.', 'For the second conclusion only: the tests are independent.'],
    simplifications: ['A test of a true null is taken to come out significant with probability exactly equal to the threshold.', 'The bounded check uses whole-percent thresholds from 1% to 10% and up to 60 tests.'],
    behaviour: 'deterministic',
    establishes: ['That the expected number of false alarms is the number of tests times the threshold, with or without independence.', 'That the chance of at least one false alarm is smaller than that product, and needs independence to compute.'],
    cannot: ['Say anything about tests where a real effect exists; those can only miss, and the proof does not treat misses.', 'Tell which of the significant results is the false alarm.', 'Replace the proof by the bounded check: 600 small cases agreeing is not a derivation.'],
    check: ask('check', 'The checker confirms the bound in all 600 small cases. Is the bound thereby proved for every number of tests?', 1, [
      ['Yes: 600 cases without an exception settle it', 'This takes a search for a proof. It would predict that no claim true in 600 cases has ever failed in the 601st.', 600],
      ['No: the cases support it; the proof is the chain of lines above', 'Right: the card says a check of small cases is not the derivation.'],
    ]),
  },
  groups: [{ id: 'given', title: 'Definitions and assumptions', tone: 'd' }, { id: 'derived', title: 'Derived lines', tone: 'b' }],
  nodes: [
    node('typeI', 'Type I error: a false alarm', { kind: 'definition', group: 'given', note: 'Rejecting a null hypothesis that is true.', claims: ['k1'] }),
    node('pval', 'p-value: data, given the null', { kind: 'definition', group: 'given', note: 'The probability of data at least this extreme under the null hypothesis.', claims: ['k10'] }),
    node('signif', 'Significant: p below 0.05', { kind: 'definition', group: 'given', note: 'A result is called significant when its p-value falls below the threshold, by convention 0.05.', claims: ['k9'] }),
    node('allNull', 'All twenty nulls are true', { kind: 'assumption', group: 'given', note: 'Nothing is going on in any of the twenty tests.' }),
    node('indep', 'The tests are independent', { kind: 'assumption', group: 'given', note: 'The outcome of one test tells nothing about another.' }),
    node('each', 'Each test errs with chance 0.05', { kind: 'lemma', group: 'derived', note: 'Under a true null, p falls below 0.05 in 5% of cases; rejecting then is a type I error.' }),
    node('sum', 'Expected count: add the chances', { kind: 'step', group: 'derived', note: 'The expected number of false alarms is the twenty chances added up. Averages add, whether or not the tests are independent.' }),
    node('one', '20 x 0.05 = 1 on average', { kind: 'theorem', group: 'derived', note: 'Twenty tests of true nulls give one false alarm on average.', expr: '20 * 0.05', value: 1, claims: ['k6'] }),
    node('none', 'No false alarm: 0.95, 20 times', { kind: 'step', group: 'derived', note: 'The chance of no false alarm at all: complement for one test, then multiply for twenty independent tests.', claims: ['k11', 'k12'] }),
    node('some', 'At least one: about 0.64', { kind: 'theorem', group: 'derived', note: 'The chance of at least one false alarm among the twenty.', claims: ['a2'] }),
  ],
  edges: [
    edge('u1', 'signif', 'pval', { kind: 'uses' }),
    edge('u2', 'each', 'typeI', { kind: 'uses' }),
    edge('u3', 'each', 'signif', { kind: 'uses' }),
    edge('u4', 'each', 'allNull', { kind: 'uses' }),
    edge('u5', 'sum', 'each', { kind: 'uses' }),
    edge('u6', 'one', 'sum', { kind: 'uses' }),
    edge('u7', 'none', 'each', { kind: 'uses' }),
    edge('u8', 'none', 'indep', { kind: 'uses' }),
    edge('u9', 'some', 'none', { kind: 'uses' }),
  ],
  bounded: {
    forall: { n: [1, 60], a: [1, 10] },
    expr: '1 - (1 - a / 100) ^ n <= n * a / 100 + 0.000001',
    expect: 'holds',
  },
};

const alarms = {
  id: 'alarms', kind: 'plot', title: 'Expected false alarms and the chance of at least one',
  epistemic: {
    represents: 'Two different quantities for n tests of true null hypotheses at one threshold: how many false alarms to expect, and how likely it is that there is at least one.',
    question: 'Is "about one false alarm in twenty tests" the same as "a false alarm is certain"?',
    assumptions: ['Every null hypothesis is true.', 'The tests are independent (needed for the curve, not for the straight line).'],
    simplifications: ['The number of tests is drawn as a continuous axis.', 'The two quantities share one vertical axis although one is a count and the other a probability.'],
    behaviour: 'deterministic',
    establishes: ['That the two quantities nearly agree for a handful of tests and part company after that.', 'That the chance of at least one false alarm in twenty tests is about 64%, not 100%.'],
    cannot: ['Say what happens when some effects are real.', 'Describe tests that share data, where the curve no longer applies.', 'Say how many tests a given study actually ran; that is why the deck asks for every test to be reported.'],
    check: ask('check', 'At 40 tests the straight line reads 2. Can that be the probability of at least one false alarm?', 1, [
      ['Yes: it means a false alarm is doubly certain', 'This reads a count as a probability. It would predict probabilities above 1.'],
      ['No: the line is an expected count; the probability is the curve, which never passes certainty','Right: two false alarms are expected on average, and the chance of at least one is about 87%.'],
    ]),
  },
  x: { var: 'n', min: 1, max: 60, unit: 'tests' },
  fns: [
    { id: 'expected', label: 'Expected number of false alarms', expr: 'n * alpha / 100' },
    { id: 'atLeast', label: 'Chance of at least one false alarm', expr: '1 - (1 - alpha / 100) ^ n' },
  ],
  vars: { alpha: { label: 'Significance threshold', type: 'real', min: 1, max: 10, init: 5, unit: '% threshold', source: 'document', claim: 'k9' } },
  marks: [
    { id: 'm1', x: 20, fn: 'expected', label: '20 tests: 1 expected' },
    { id: 'm2', x: 20, fn: 'atLeast', label: '20 tests: 0.64' },
  ],
};

const claims = [
  doc('k1', 'A type I error rejects a true null hypothesis: a false alarm.', 87, 'A type I error rejects a true null hypothesis: a false alarm'),
  doc('k2', 'A type II error misses a real effect.', 88, 'A type II error misses a real effect'),
  doc('k3', 'Lowering the significance threshold trades one error for the other.', 89, 'Lowering the significance threshold trades one error for the other'),
  doc('k4', 'The power of a test is its chance of detecting a real effect.', 90, 'The power of a test is its chance of detecting a real effect'),
  doc('k5', 'Small studies have low power and often miss real effects.', 92, 'Small studies have low power and often miss real effects'),
  doc('k6', 'Twenty tests produce about one false alarm at the 0.05 threshold.', 93, 'Running twenty tests will produce about one false alarm at the 0.05 threshold'),
  doc('k7', 'Plan the sample size before collecting data.', 94, 'Plan the sample size before collecting data'),
  doc('k8', 'Report every test that was run, not only the significant ones.', 95, 'Report every test that was run, not only the significant ones'),
  doc('k9', 'By convention a p-value below 0.05 is called significant.', 84, 'By convention a p-value below 0.05 is called significant'),
  doc('k10', 'The p-value is the probability of data at least this extreme under the null hypothesis.', 82, 'The p-value is the probability of data at least this extreme under the null hypothesis'),
  doc('k11', 'For independent events, multiply the probabilities.', 40, 'For independent events, multiply the probabilities'),
  doc('k12', 'The probability that an event does not happen is 1 minus its probability.', 38, 'The probability that an event does not happen is 1 minus its probability'),
  own('a1', 'An expected count is found by adding the separate chances, and this needs no independence: twenty chances of 0.05 add up to 1.'),
  own('a2', 'For twenty independent tests of true nulls, the chance of no false alarm is 0.95 to the power 20, about 0.36, so the chance of at least one is about 0.64.'),
  own('a3', 'The chance of at least one false alarm can never exceed the expected number of false alarms; the checker confirms this for every whole-percent threshold from 1 to 10 and every number of tests from 1 to 60.'),
  own('a4', 'A report of one significant result out of twenty tests is what chance alone would be expected to produce; reported without the other nineteen it cannot be told apart from a real finding.'),
  own('a5', 'The clean case is the lesson’s assumption: twenty tests, in every one of which the null hypothesis is true.'),
];

const base = ['typeI', 'pval', 'signif', 'u1'];
const upToLemma = [...base, 'allNull', 'each', 'u2', 'u3', 'u4'];
const firstProof = [...upToLemma, 'sum', 'one', 'u5', 'u6'];

const steps = [
  step('s1', 'definitions', 'Two ways to be wrong', 'A test can fail in two directions. A type I error rejects a true null hypothesis: a false alarm. A type II error misses a real effect. Lowering the threshold trades one for the other. This lesson follows the first kind.', 'twenty', { frame: 'overview', reveal: ['typeI'], focus: ['typeI'] }, { claims: ['k1', 'k2', 'k3', 'k4', 'k5'], fold: ['The power of a test is its chance of detecting a real effect. Small studies have low power and often miss real effects.'] }),
  step('s2', 'definitions', 'Significant', 'Two more definitions are needed. The p-value is the probability of data at least this extreme under the null hypothesis. A result is called significant when p falls below the threshold, by convention 0.05.', 'twenty', { frame: 'component', reveal: base, focus: ['pval', 'signif'] }, { claims: ['k9', 'k10'] }),
  step('s3', 'assumptions', 'Suppose nothing is going on', 'Now the assumption that makes the case a clean one. A researcher runs twenty tests, and in every one the null hypothesis is true: there is nothing to find. Whatever comes out significant is a false alarm.', 'twenty', { frame: 'component', reveal: [...base, 'allNull'], focus: ['allNull'] }, {
    ask: ask('predict', 'About how many of the twenty tests will come out significant?', 1, [
      ['None: there is nothing to find', 'This holds that a test only fires on a real effect. It would predict that a 0.05 threshold never produces a false alarm.', 0],
      ['About one', 'Right: each has a 5% chance, and twenty chances of 5% add up to one.', 1],
      ['About five', 'This reads 0.05 as "five tests". It would predict the same five whether twenty tests were run or two hundred.', 5],
      ['All twenty', 'This holds that testing manufactures findings every time. It would predict that p is always below 0.05.', 20],
    ], { expr: 'one' }), // the expected count, as the proof's own line works it out: twenty chances of 0.05
    claims: ['k1', 'a5'],
  }),
  step('s4', 'lemmas', 'One test at a time', 'Take a single test. Its null is true, so by the definition of the p-value, p falls below 0.05 in 5% of cases. Rejecting then is a type I error. So each test is a false alarm with probability 0.05.', 'twenty', { frame: 'mechanism', reveal: upToLemma, focus: ['each'], play: { path: ['u3', 'u1'] } }, { claims: ['k1', 'k9', 'k10'] }),
  step('s5', 'derivation', 'Add the chances', 'About one. The expected number of false alarms is the twenty separate chances added together: twenty times 0.05 is one. Adding averages needs no assumption about how the tests relate. This is the deck’s "about one false alarm".', 'twenty', { frame: 'mechanism', reveal: firstProof, focus: ['one'], play: { path: ['u6', 'u5', 'u2'] }, mark: [{ id: 'one', as: 'proved' }] }, { reveal: 'rule', claims: ['k6', 'a1'] }),
  step('s6', 'counterexample', 'A tempting corollary', 'One false alarm expected in twenty tests.', 'alarms', { frame: 'overview', reveal: ['expected', 'm1'], set: { alpha: 5, n: 20 } }, {
    claims: ['a2'],
    contrast: {
      misconception: { say: 'So with twenty tests a false alarm is certain: twenty times 5% is 100%. With forty tests it is doubly certain.', view: { frame: 'overview', reveal: ['expected', 'm1'], set: { alpha: 5, n: 40 }, focus: ['expected'] } },
      corrected: { say: 'Twenty times 5% is an expected count, not a probability. The chance of at least one false alarm is one minus the chance of none: one minus 0.95 multiplied twenty times, about 0.64. Forty tests give 0.87, not 2.', view: { frame: 'overview', reveal: 'all', set: { alpha: 5, n: 20 }, focus: ['atLeast'], mark: [{ id: 'm2', as: '0.64' }] } },
    },
  }),
  step('s7', 'counterexample', 'Certain it is not', 'More than a third of the time, twenty tests of nothing produce no false alarm at all. The count of one is an average over runs with none, with one, and with several. The second conclusion needed a new assumption: independence.', 'twenty', { frame: 'mechanism', reveal: 'all', focus: ['indep', 'none', 'some'], play: { path: ['u9', 'u8'] }, mark: [{ id: 'indep', as: 'needed here only' }] }, { reveal: 'surprise', claims: ['a2', 'k11', 'k12'] }),
  step('s8', 'check', 'Try every small case', 'The two quantities are tied by one inequality: the chance of at least one never exceeds the expected count. The checker tried every number of tests from 1 to 60 at every threshold from 1% to 10%. It held in all 600 cases.', 'alarms', { frame: 'mechanism', reveal: 'all', set: { alpha: 5, n: 60 }, focus: ['expected', 'atLeast'] }, { reveal: 'explain', claims: ['a3'] }),
  step('s9', 'scope', 'What the proof does not cover', 'Every line assumed that nothing was going on. Where real effects exist, a test can also miss them, and the proof is silent on misses. And the 0.64 needs independent tests; tests that share data can clump their false alarms.', 'twenty', { frame: 'overview', reveal: 'all', focus: ['allNull', 'indep'] }, { reveal: 'boundary', claims: ['k2', 'k5', 'k7'], fold: ['Small studies have low power and often miss real effects; the deck’s remedy is to plan the sample size before collecting data.'] }),
  step('s10', 'scope', 'One finding in twenty', 'A paper reports that a food supplement improved one of the outcomes it measured, with p = 0.04. A footnote reveals that twenty outcomes were tested.', 'alarms', { frame: 'mechanism', reveal: 'all', set: { alpha: 5, n: 20 }, mark: [{ id: 'm1', as: '1 expected' }] }, {
    reveal: 'transfer', claims: ['k8', 'a4'],
    ask: ask('transfer', 'How should the single significant result be read?', 2, [
      ['As strong evidence: p = 0.04 is below the threshold', 'This judges the one test as if it had been the only one. It would predict that running more tests never weakens any of them.', 0.04],
      ['As proof that the other outcomes are unaffected', 'This reads "not significant" as "no effect". It would predict that small studies never miss anything.'],
      ['As about what chance alone would produce from that many tests','Right: one false alarm is the expected count. This is why the deck says to report every test that was run.'],
    ]),
  }),
];

export default lesson({
  id: 'stats-c4-u2', unit: 'c4.u2', title: 'Two kinds of error', grammar: 'proof',
  question: 'If you run twenty tests and nothing is going on, what should you expect to find?',
  hook: { kind: 'puzzle', text: 'A researcher tests twenty ideas, all of them false, at the usual 0.05 threshold. How many discoveries will she report?', resolvedIn: 's5' },
  instruments: [twenty, alarms], steps, claims,
  intents: [{ kind: 'figure', query: 'multiple comparisons family-wise error rate' }],
});
