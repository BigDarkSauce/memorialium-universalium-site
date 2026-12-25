// The scenes (mu-scene/1) of "Statistics for Beginners": one per lesson. Statistics has few
// objects of its own, so each scene is the thing the lesson's own example is about: commuters on
// a beam, screening slips on a scale, a pot of soup, trial reports, a queue of tests. Every number
// a scene shows is worked out by its kernel or by an expression over the kernel's outputs.

import { actor, qty, rvar, beat, add, point, run, set, emit, move, scene, card, linksOf } from '../scene-lib.mjs';
import capstoneLesson from './capstone.mjs';

// ------------------------------------------------------------------ c1.u1 Describing Data
const describing = scene('commuters-on-a-beam', 'Five commuters on a beam: the mean is where it balances',
  card(
    'Five people standing on a beam, each at the distance of their commute in minutes. The beam balances only when the pivot is under the mean.',
    'One person moves far away. Which centre follows them, and which stays?',
    'deterministic',
    {
      assumptions: ['Everyone weighs the same, so each commute pulls on the beam in proportion to its distance from the pivot.', 'The beam hangs from its pivot, so its own weight favours neither side. A metre of beam stands for fifty minutes.'],
      simplifications: ['The people are drawn side by side, not at their true distances; the torques are computed from the true distances.', 'The median is read off the sorted values, not from the beam.'],
      establishes: ['The balance point of the five is their mean.', 'Moving the furthest person drags the balance point and leaves the middle person where they were.'],
      cannot: ['Say which centre is the right one to report: that depends on the question.'],
    },
  ), 'desk', {
    actors: [
      actor('beam', 'Beam, marked in minutes', 'lever', 'centre', 'subject', { variant: 'beam', size: 2 }),
      actor('c1', 'Commute of 10 minutes', 'person', 'on:beam', 'subject', { variant: 'standing', size: 0.7, tone: 'b' }),
      actor('c2', 'Commute of 20 minutes', 'person', 'on:beam', 'subject', { variant: 'standing', size: 0.7, tone: 'b' }),
      actor('c3', 'Commute of 25 minutes', 'person', 'on:beam', 'subject', { variant: 'standing', size: 0.7, tone: 'c' }),
      actor('c4', 'Commute of 30 minutes', 'person', 'on:beam', 'subject', { variant: 'standing', size: 0.7, tone: 'b' }),
      actor('c5', 'The fifth commuter', 'person', 'on:beam', 'subject', { variant: 'standing', size: 0.7, tone: 'a' }),
      actor('dial', 'Mean', 'meter', 'right', 'gauge', { variant: 'ammeter', label: 'min', size: 1.6 }),
    ],
    quantities: [
      qty('tilt', 'Tilt of the beam', 'rad', 'beam', 'angle', { span: [-0.35, 0.35] }),
      qty('people', 'Commuters', '', 'beam', 'tag', { expr: '5' }),
      qty('mean', 'Mean', 'min', 'dial', 'dial', { expr: '(10 + 20 + 25 + 30 + far) / people', span: [0, 60] }),
      qty('total', 'Sum of the commutes', 'min', 'dial', 'tag', { expr: '10 + 20 + 25 + 30 + far' }),
      qty('median', 'Median', 'min', 'c3', 'tag', { expr: 'clamp(far, 20, 25)' }),
      qty('fifth', 'Fifth commute', 'min', 'c5', 'tag', { expr: 'far' }),
      qty('fulcrum', 'Pivot under', 'min', 'beam', 'tag', { expr: 'pivot' }),
    ],
    rule: {
      kernel: 'statics',
      wire: { beam: 'beam', loads: ['c1', 'c2', 'c3', 'c4', 'c5'] },
      net: { mode: 'lever' },
      params: {
        'beam.m': 1, 'beam.len': 8, sag: 0.3, damp: 3,
        'c1.m': 1, 'c2.m': 1, 'c3.m': 1, 'c4.m': 1, 'c5.m': 1,
        'c1.x': '(10 - pivot) / 50', 'c2.x': '(20 - pivot) / 50', 'c3.x': '(25 - pivot) / 50', 'c4.x': '(30 - pivot) / 50', 'c5.x': '(far - pivot) / 50',
      },
      vars: {
        far: rvar('real', 30, 180, 40, 'Fifth commute', { unit: 'min' }),
        pivot: rvar('real', 10, 60, 25, 'Pivot position', { unit: 'min' }),
      },
    },
    steps: [
      beat('s1', 'establish', null, ['beam', 'Five commutes on a beam'], [add(['beam', 'c1', 'c2', 'c3', 'c4', 'c5'], 'left-right')]),
      beat('s2', 'medium', ['beam', 'dial'], ['dial', 'The mean: where it balances'], [add('dial'), point(['dial', 'c3']), run('beam')], { run: { for: 2 } }),
      beat('s3', 'medium', ['beam', 'c5'], ['c5', 'One person moves away'], [set('c5', { far: 180 }), run('beam')], { run: { until: 'tips', for: 20 } }),
      beat('s4', 'push', ['beam', 'dial'], ['dial', 'The mean is dragged along'], [set('beam', { pivot: 53 }), run('beam')], { run: { for: 8 } }),
      // the learner is handed the pivot: the handover frames the beam it stands under and the dial that reads where it balances
      beat('s5', 'handover', ['beam', 'dial'], ['beam', 'Balanced at 53, where nobody stands'], [point('beam')]),
    ],
  });

// ------------------------------------------------------------------ c2.u1 Probability & Chance
const probability = scene('positives-on-a-scale', 'A thousand people screened: whose positives weigh more?',
  card(
    'A thousand people are screened. The positive slips of those who are ill go on one pan of a scale, the positive slips of the healthy on the other.',
    'Your slip is positive. How likely is it to have come from the pan of the ill?',
    'deterministic',
    {
      assumptions: ['The counts are the expected ones: the share of each group that tests positive, times the size of the group.', 'Everyone is screened at random, with no symptoms.'],
      simplifications: ['Fractions of a person are allowed.', 'A slip weighs the same whoever it belongs to.'],
      establishes: ['With a rare disease the pan of healthy positives is the heavier.', 'Make the disease commoner and the same test tips the scale the other way.'],
      cannot: ['Say anything about one particular person beyond the share of slips like theirs.'],
    },
  ), 'forum', {
    actors: [
      actor('scale', 'Scale of positive results', 'balance', 'centre', 'gauge', { variant: 'scales', size: 2 }),
      actor('ill', 'People who are ill', 'person', 'left', 'store', { variant: 'seated', tone: 'a', size: 1.1 }),
      actor('illpos', 'Ill and positive', 'document', 'left', 'subject', { variant: 'paper', tone: 'a', label: 'positive', size: 1.5 }),
      actor('well', 'People who are healthy', 'person', 'right', 'store', { variant: 'standing', tone: 'b', size: 1.1 }),
      actor('wellpos', 'Healthy and positive', 'document', 'right', 'subject', { variant: 'paper', tone: 'b', label: 'positive', size: 1.5 }),
      actor('tester', 'The screening test', 'test-tube', 'back', 'setting', { variant: 'rack', size: 1.3 }),
    ],
    quantities: [
      qty('sick', 'Ill', 'people', 'ill', 'tag', { expr: 'ill' }),
      qty('healthy', 'Healthy', 'people', 'well', 'tag', { expr: '1000 - ill' }),
      qty('truePos', 'Ill and positive', 'slips', 'illpos', 'count', { expr: 'counted * ill * catches / 100', span: [0, 100] }),
      qty('falsePos', 'Healthy and positive', 'slips', 'wellpos', 'count', { expr: 'counted * (1000 - ill) * alarms / 100', span: [0, 100] }),
      qty('tilt', 'Tilt of the scale', 'rad', 'scale', 'angle', { span: [-0.3, 0.3] }),
      qty('positives', 'Positive slips in all', 'slips', 'scale', 'tag', { expr: 'ill * catches / 100 + (1000 - ill) * alarms / 100' }),
      qty('share', 'Positives who are ill', '%', 'scale', 'tag', { expr: '100 * (ill * catches / 100) / positives' }),
    ],
    rule: {
      kernel: 'weigh',
      wire: { scale: 'scale', pro: ['illpos'], con: ['wellpos'] },
      params: { 'illpos.w': 'ill * catches / 100', 'wellpos.w': '(1000 - ill) * alarms / 100', 'illpos.on': 'counted', 'wellpos.on': 'counted', margin: 0.5 },
      vars: {
        ill: rvar('int', 1, 500, 20, 'Ill, per thousand screened', { unit: 'people' }),
        catches: rvar('real', 50, 100, 90, 'Positive when ill', { unit: '%' }),
        alarms: rvar('real', 1, 20, 5, 'Positive when healthy', { unit: '%', source: 'document', claim: 'k16' }),
        counted: rvar('int', 0, 1, 0, 'Slips on the pans'),
      },
    },
    steps: [
      beat('s1', 'establish', null, ['tester', 'A positive result'], [add(['ill', 'scale', 'well', 'tester'], 'left-right')]),
      beat('s4', 'medium', ['ill', 'tester', 'well'], ['ill', 'Few are ill, most are not'], [emit('ill', 'flow', 'tester'), emit('well', 'flow', 'tester')]),
      beat('s5', 'medium', ['illpos', 'wellpos', 'scale'], ['wellpos', 'Healthy positives outweigh the ill'], [add(['illpos', 'wellpos'], 'left-right'), set('scale', { counted: 1 }), run('scale')], { run: { for: 4 } }),
      beat('s7', 'medium', ['ill', 'illpos', 'scale'], ['illpos', 'Commoner disease, other answer'], [set('ill', { ill: 300 }), run('scale')], { run: { for: 4 } }),
      beat('s8', 'medium', ['ill', 'tester', 'well'], ['ill', 'Only the five percent is given'], [set('ill', { ill: 20 }), run('scale')], { run: { for: 4 } }),
      beat('s9', 'handover', null, ['tester', 'Test again, weigh again'], [point('tester')]),
    ],
    // every actor rises from a node of its own: the healthy crowd from "Positive when healthy", the test from "Positive when ill"
    links: linksOf('screen', { ill: 'ill', catches: 'tester', alarms: 'well', truePos: 'illpos', falsePos: 'wellpos', share: 'scale' }),
  });

// ------------------------------------------------------------------ c3.u1 Sampling
const sampling = scene('soup-and-sample', 'A pot of soup, a spoon, and how far a sample can be trusted',
  card(
    'A pot in which the salt still lies to one side, a spoon that dips at the other side, and beside them a sample of people with the dial of its standard error.',
    'When can a spoonful speak for the pot, and how steady is its verdict?',
    'deterministic',
    {
      assumptions: ['The salt spreads through the pot by diffusion once it is stirred; nothing is added or lost.', 'The standard error is the standard deviation over the square root of the sample size.'],
      simplifications: ['The pot is a row of cells and the spoon tastes its far half.', 'Stirring is one switch, not a motion.', 'The sample and the soup are two pictures of one idea; nothing joins them in the model.'],
      establishes: ['A spoon that skims an unstirred pot misleads whatever its size.', 'Four times the sample halves the standard error.'],
      cannot: ['Stir a population: for people, fairness has to come from choosing at random.'],
    },
  ), 'desk', {
    actors: [
      actor('pot', 'The whole pot', 'tank', 'centre', 'store', { variant: 'open', size: 1.6 }),
      actor('salt', 'Salt, still in a heap', 'droplet', 'on:pot', 'subject', { variant: 'bead', count: 16, size: 0.6, tone: 'a' }),
      actor('cook', 'The cook, stirring', 'person', 'left', 'agent', { variant: 'worker', size: 1.1 }),
      actor('spoon', 'One spoonful', 'beaker', 'right', 'gauge', { variant: 'plain', size: 1 }),
      actor('people', 'The population', 'person', 'front', 'store', { variant: 'standing', tone: 'b', size: 0.8 }),
      actor('sample', 'Answers in the sample', 'document', 'front', 'store', { variant: 'paper', label: 'answer', size: 1.3 }),
      actor('wobble', 'Standard error', 'meter', 'front', 'gauge', { variant: 'voltmeter', label: 'SE', size: 1.2 }),
    ],
    quantities: [
      qty('taste', 'Salt in the spoon, of its fair share', '%', 'spoon', 'level', { expr: 'salt.right * 2', span: [0, 100] }),
      qty('mix', 'How well stirred', '', 'pot', 'tag'),
      qty('heap', 'Salt not yet spread', '%', 'salt', 'count', { expr: 'salt.left - salt.right', span: [0, 100] }),
      qty('size', 'Sample size', 'people', 'sample', 'count', { expr: 'n', span: [0, 400] }),
      qty('se', 'Standard error', 'marks', 'wobble', 'dial', { expr: 'sd / sqrt(n)', span: [0, 3] }),
      qty('halfwidth', 'Half-width of a 95% interval', 'marks', 'wobble', 'tag', { expr: '2 * sd / sqrt(n)' }),
    ],
    rule: {
      kernel: 'diffusion',
      wire: { medium: 'pot', species: ['salt'] },
      params: { cells: 24, D: '40 * stir', 'salt.n': 100, 'salt.side': 1 },
      vars: {
        stir: rvar('int', 0, 1, 0, 'Stirring'),
        n: rvar('int', 25, 1600, 100, 'Sample size', { unit: 'people' }),
        sd: rvar('real', 1, 30, 15, 'Standard deviation of the marks', { unit: 'marks' }),
      },
    },
    steps: [
      beat('s1', 'establish', null, ['pot', 'A big pot, never stirred'], [add(['cook', 'pot', 'salt', 'spoon'], 'left-right')]),
      beat('s2', 'two', ['pot', 'spoon'], ['spoon', 'This spoon found no salt'], [emit('pot', 'stream', 'spoon'), run('salt')], { run: { for: 2 } }),
      beat('s3', 'medium', ['cook', 'pot', 'spoon'], ['pot', 'Stirred, a spoonful speaks'], [set('cook', { stir: 1 }), emit('pot', 'ripple'), run('salt')], { run: { until: 'mixed', for: 60 } }),
      beat('s5', 'medium', ['people', 'sample', 'wobble'], ['wobble', 'A fair sample still wobbles'], [add(['people', 'sample', 'wobble'], 'left-right'), emit('people', 'flow', 'sample')]),
      beat('s6', 'two', ['sample', 'wobble'], ['wobble', 'Bigger sample, half the wobble'], [set('sample', { n: 400 })]),
      beat('s9', 'handover', null, ['pot', 'Huge, and never stirred'], [point('pot')]),
    ],
    links: linksOf('soup', { aPot: 'pot', aSpoon: 'spoon', aStir: 'cook', aSkim: 'salt', aBig: 'spoon', bPop: 'people', bSample: 'sample', bRandom: 'people', bList: 'sample', bBig: 'sample', bError: 'wobble' }),
  });

// ------------------------------------------------------------------ c4.u1 Testing Ideas
const testing = scene('significant-results-weighed', 'One trial with p = 0.03, and a thousand trials weighed',
  card(
    'One drug trial and its result, then a thousand such trials: the significant results of drugs that work on one pan, the significant results of drugs that do nothing on the other.',
    'A trial gives p = 0.03. What share of results like it are false alarms?',
    'deterministic',
    {
      assumptions: ['The counts are expected ones: working drugs times the chance a trial detects one, useless drugs times the threshold.', 'Every trial uses the same threshold.'],
      simplifications: ['A result weighs the same whichever drug it came from.', 'The share of drugs that work is a number you choose; nobody knows it.'],
      establishes: ['A significant result is not 97% sure: with these numbers more than a third are false alarms.', 'The answer moves with how many of the drugs tried really work.'],
      cannot: ['Say whether the drug of the first trial works.'],
    },
  ), 'forum', {
    actors: [
      actor('trial', 'Trial result: p = 0.03', 'document', 'back', 'subject', { variant: 'paper', label: 'p = 0.03', size: 1.3 }),
      // the two arms of the trial: groups of patients, countable figures (the crowd prop draws nine of its fourteen)
      actor('newarm', 'Patients on the new drug', 'crowd', 'back', 'agent', { variant: 'loose', count: 9, tone: 'a', size: 1 }),
      actor('oldarm', 'Patients on the old drug', 'crowd', 'back', 'agent', { variant: 'loose', count: 9, tone: 'b', size: 1 }),
      actor('scale', 'Scale of significant results', 'balance', 'centre', 'gauge', { variant: 'scales', size: 2 }),
      actor('works', 'Drugs that truly work', 'beaker', 'left', 'store', { variant: 'graduated', tone: 'a', size: 1.5 }),
      // each significant result is one report, counted out in rows of ten: eighty here, forty-five beside them
      actor('hits', 'Significant, and the drug works', 'packet', 'left', 'subject', { variant: 'envelope', count: 200, tone: 'a', size: 1.2 }),
      actor('useless', 'Drugs that do nothing', 'beaker', 'right', 'store', { variant: 'graduated', tone: 'b', size: 1.5 }),
      actor('flukes', 'Significant, no real effect', 'packet', 'right', 'subject', { variant: 'envelope', count: 200, tone: 'b', size: 1.2 }),
    ],
    quantities: [
      qty('trials', 'Trials in all', '', 'scale', 'tag', { expr: '1000' }),
      qty('real', 'Drugs that work', '', 'works', 'level', { expr: 'working', span: [0, 1000] }),
      qty('duds', 'Drugs that do nothing', '', 'useless', 'level', { expr: 'trials - working', span: [0, 1000] }),
      qty('found', 'Significant, drug works', 'results', 'hits', 'count', { expr: 'working * power / 100', span: [0, 200] }),
      qty('chance', 'Significant, no real effect', 'results', 'flukes', 'count', { expr: 'duds * alpha / 100', span: [0, 200] }),
      qty('tilt', 'Tilt of the scale', 'rad', 'scale', 'angle', { span: [-0.3, 0.3] }),
      qty('wrong', 'False alarms among the significant', '%', 'scale', 'tag', { expr: '100 * chance / (found + chance)' }),
    ],
    rule: {
      kernel: 'weigh',
      wire: { scale: 'scale', pro: ['hits'], con: ['flukes'] },
      params: { 'hits.w': 'working * power / 100', 'flukes.w': '(1000 - working) * alpha / 100', 'hits.on': 'counted', 'flukes.on': 'counted', margin: 0.5 },
      vars: {
        working: rvar('int', 10, 200, 100, 'Drugs that truly work, per thousand'),
        power: rvar('real', 10, 100, 80, 'Real effects detected', { unit: '%' }),
        alpha: rvar('real', 1, 10, 5, 'Significance threshold', { unit: '%' }),
        counted: rvar('int', 0, 1, 0, 'Results on the pans'),
      },
    },
    steps: [
      beat('s1', 'medium', ['newarm', 'trial', 'oldarm'], ['trial', 'Better by chance alone?'], [add(['newarm', 'trial', 'oldarm'], 'left-right')]),
      beat('s4', 'top', ['newarm', 'trial', 'oldarm'], ['trial', 'Data, given the null'], [emit('newarm', 'flow', 'trial'), emit('oldarm', 'flow', 'trial')]),
      beat('s5', 'two', ['trial', 'scale'], ['scale', 'Turned round, it misleads'], [add('scale'), emit('trial', 'stream', 'scale')]),
      beat('s6', 'medium', ['works', 'scale', 'useless'], ['works', 'A thousand trials, few real'], [add(['works', 'useless'], 'left-right')]),
      beat('s7', 'medium', ['flukes', 'hits', 'scale'], ['flukes', 'A third are false alarms'], [add(['hits', 'flukes'], 'left-right'), set('scale', { counted: 1 }), run('scale')], { run: { for: 4 } }),
      beat('s8', 'close', 'flukes', ['flukes', 'Significant, yet no real effect'], [emit('flukes', 'glow'), point('flukes')]),
      beat('s10', 'handover', null, ['trial', 'The drug itself stays unjudged'], [point('trial')]),
    ],
    links: [
      // every actor rises from a node of its own: the new arm from the claim that the drug is better, the old arm from
      // the chance that the null (no better than the old drug) is false, the useless drugs from the threshold they slip under
      ...linksOf('dispute', { q: 'trial', sure: 'newarm', wary: 'scale', flip: 'oldarm', custom: 'trial', defn: 'scale', reversed: 'scale', screening: 'flukes', label: 'scale', useless: 'trial', counts: 'scale' }),
      ...linksOf('field', { working: 'works', power: 'hits', alpha: 'useless', hits: 'hits', flukes: 'flukes', wrong: 'scale' }),
    ],
  });

// ------------------------------------------------------------------ c4.u2 Two kinds of error
const errors = scene('twenty-tests-in-a-queue', 'Twenty tests of nothing, one after another',
  card(
    'Twenty tests wait in a line and pass one at a time through the same significance test. A tally adds the chance of each false alarm; a lamp shows the chance that at least one has rung.',
    'If nothing is going on in any of them, what should twenty tests be expected to find?',
    'stochastic',
    {
      assumptions: ['Every null hypothesis is true, and each test errs with the chance set by the threshold.', 'The tests are independent.'],
      simplifications: ['The tests arrive at random moments; only how many have been done matters.', 'No test is drawn as actually ringing: the tally and the lamp show chances, not one run.'],
      establishes: ['The expected number of false alarms after twenty tests is about one.', 'The chance of at least one is well short of certain.'],
      cannot: ['Say which test, if any, rings in a particular run.', 'Say anything about missed effects: here there are none to miss.'],
    },
  ), 'desk', {
    actors: [
      actor('lane', 'Tests waiting', 'queue-lane', 'centre', 'path', { variant: 'belt', size: 1.5 }),
      actor('tests', 'Twenty tests', 'packet', 'on:lane', 'subject', { variant: 'envelope', count: 20, tone: 'b', size: 1.3 }),
      actor('researcher', 'The researcher', 'person', 'left', 'agent', { variant: 'seated', size: 1.1 }),
      actor('tester', 'Significance test', 'meter', 'back', 'agent', { variant: 'multimeter', label: 'p', size: 1.6 }),
      actor('tally', 'Expected false alarms', 'coin-stack', 'front', 'gauge', { variant: 'mixed', size: 1.5 }),
      actor('alarm', 'At least one false alarm', 'bulb', 'back', 'gauge', { variant: 'filament', tone: 'a', size: 1.6 }),
    ],
    quantities: [
      qty('done', 'Tests run', '', 'tester', 'tag', { expr: 'min(served, 20)' }),
      qty('waiting', 'Tests still to run', '', 'tests', 'count', { expr: '20 - done', span: [0, 20] }),
      qty('expected', 'Expected false alarms', '', 'tally', 'height', { expr: 'done * alpha / 100', span: [0, 2] }),
      qty('none', 'Chance of no false alarm', '', 'alarm', 'tag', { expr: '(1 - alpha / 100) ^ done' }),
      qty('atLeast', 'Chance of at least one', '', 'alarm', 'glow', { expr: '1 - (1 - alpha / 100) ^ done', span: [0, 1] }),
    ],
    rule: {
      kernel: 'queue',
      wire: { lane: 'lane', servers: ['tester'], items: 'tests' },
      params: { arrive: 10, serve: 20, fixed: 1, cap: 40 },
      vars: { alpha: rvar('real', 1, 10, 5, 'Significance threshold', { unit: '%' }) },
    },
    steps: [
      beat('s3', 'establish', null, ['tests', 'Twenty tests of nothing'], [add(['researcher', 'lane', 'tests', 'tester'], 'left-right')]),
      beat('s4', 'two', ['lane', 'tester'], ['tester', 'Each test: a small chance'], [emit('lane', 'stream', 'tester'), run('tests')], { run: { until: 'serve', for: 10 } }),
      beat('s5', 'two', ['tally', 'tester'], ['tally', 'The chances add up'], [add('tally'), run('tests')], { run: { for: 4 } }),
      beat('s6', 'close', 'tally', ['tally', 'One expected, on average'], [emit('tally', 'glow'), point('tally')]),
      beat('s7', 'two', ['tester', 'alarm'], ['alarm', 'Yet sometimes none at all'], [add('alarm'), emit('tester', 'flow', 'alarm')]),
      beat('s9', 'handover', null, ['alarm', 'At least one: 0.64'], [point('alarm')]),
    ],
    // every actor rises from a node of its own: the researcher is the one who calls a result significant
    links: linksOf('twenty', { typeI: 'alarm', pval: 'tester', signif: 'researcher', allNull: 'tests', indep: 'lane', each: 'tester', sum: 'tally', one: 'tally', none: 'alarm', some: 'alarm' }),
  });

// ------------------------------------------------------------------ capstone: one study, from question to report
const chart = capstoneLesson.instruments.find((i) => i.id === 'study');
const SCRIPT = ['t2', 't3', 't3', 't4', 't6', 't7', 't8', 't9', 't10', 't13', 't16'].map((id) => chart.edges.find((e) => e.id === id).label);

const capstone = scene('one-study', 'One study, from its question to its report',
  card(
    'The stations of a study as things on a desk: the claim, the people sampled, the summary, the null hypothesis, the p-value, the verdict and the report. A marker moves through them by the same chart the plate shows.',
    'The study is as well run as it can be. Can it still report something false?',
    'deterministic',
    {
      assumptions: ['The chart of the plate is played as written; the marker adds nothing to it.', 'In the run shown nothing is going on, the sample is the largest and it is drawn at random.', 'The count beside the lamp is not the chart’s: by the definition of the p-value, a study of nothing crosses the threshold with the threshold’s probability, so a hundred such studies give a hundred times the threshold in false alarms.'],
      simplifications: ['One run is played; the plate holds all of them.', 'Several states of the chart share an object here.'],
      establishes: ['Even the best-run study can end in a false alarm.'],
      cannot: ['Say how often: the chart knows what can happen, not how likely it is.'],
    },
  ), 'desk', {
    actors: [
      // the stations stand close on one desk, three by three, read row by row: a group, not a ring of specks
      actor('claim', 'A claim to test', 'document', 'grid:1/8', 'subject', { variant: 'letter', label: 'claim', size: 2 }),
      actor('people', 'Sample drawn', 'person', 'grid:2/8', 'store', { variant: 'standing', tone: 'b', size: 1.6 }),
      actor('summary', 'Centre, spread, standard error', 'axis-frame', 'grid:3/8', 'gauge', { variant: 'xy', size: 1.6 }),
      actor('nullh', 'Null hypothesis', 'document', 'grid:4/8', 'setting', { variant: 'law', label: 'null', size: 2 }),
      actor('pvalue', 'p-value', 'meter', 'grid:5/8', 'gauge', { variant: 'multimeter', label: 'p', size: 1.9 }),
      actor('verdict', 'Significant', 'bulb', 'grid:6/8', 'gauge', { variant: 'filament', tone: 'c', size: 1.9 }),
      actor('alarm', 'False alarm', 'lamp', 'grid:7/8', 'gauge', { variant: 'lantern', tone: 'a', size: 1.9 }),
      actor('report', 'Reported', 'document', 'grid:8/8', 'store', { variant: 'paper', label: 'report', size: 2 }),
      actor('study', 'Where the study has got to', 'droplet', 'on:claim', 'subject', { variant: 'bead', size: 0.8, tone: 'c' }),
    ],
    quantities: [
      qty('n', 'Sample size, level', '', 'people', 'height', { span: [0, 3] }),
      qty('at.sample', 'At the sample', '', 'people', 'tag'),
      qty('described', 'At the summary', '', 'summary', 'height', { expr: 'at.summary + at.interval', span: [0, 1] }),
      qty('at.pvalue', 'At the p-value', '', 'pvalue', 'dial'),
      qty('at.significant', 'At "significant"', '', 'verdict', 'glow'),
      qty('at.falsealarm', 'At "false alarm"', '', 'alarm', 'glow'),
      qty('at.report', 'At the report', '', 'report', 'tag'),
      qty('often', 'False alarms in a hundred studies of nothing', 'studies', 'alarm', 'tag', { expr: '100 * alpha' }),
    ],
    rule: {
      kernel: 'machine',
      wire: { states: ['claim', 'people', 'summary', 'nullh', 'pvalue', 'verdict', 'alarm', 'report'], token: 'study', gauges: ['pvalue'] },
      net: { chart: { nodes: chart.nodes, edges: chart.edges, vars: chart.vars, props: chart.props }, script: SCRIPT },
      params: { every: 1 },
      // the learner's lever at the last step: how strict the line is. However strict, a study of nothing can still cross it
      vars: { alpha: rvar('real', 0.01, 0.1, 0.05, 'Significance threshold', { source: 'document', claim: 'k8' }) },
    },
    steps: [
      beat('s1', 'establish', null, ['claim', 'A whole study, one desk'], [add(['claim', 'study', 'people', 'summary', 'nullh', 'pvalue', 'verdict', 'alarm', 'report'], 'by-row')]),
      beat('s2', 'two', ['claim', 'people'], ['people', 'Plan the size, then draw'], [emit('claim', 'flow', 'people'), run('study'), move('study', 'people')], { run: { for: 4.5 } }),
      beat('s3', 'two', ['people', 'summary'], ['summary', 'Centre, spread, standard error'], [emit('people', 'flow', 'summary'), run('study'), move('study', 'summary')], { run: { for: 2 } }),
      beat('s4', 'medium', ['summary', 'nullh', 'pvalue'], ['pvalue', 'How surprising, if nothing?'], [emit('summary', 'flow', 'pvalue'), run('study'), move('study', 'pvalue')], { run: { for: 2 } }),
      beat('s6', 'medium', ['alarm', 'verdict', 'pvalue'], ['alarm', 'Significant, and still wrong'], [emit('pvalue', 'flow', 'verdict'), emit('verdict', 'glow'), run('study'), move('study', 'alarm')], { run: { for: 2 } }),
      beat('s9', 'two', ['alarm', 'report'], ['report', 'Reported with the rest'], [emit('alarm', 'flow', 'report'), run('study'), move('study', 'report')], { run: { for: 1 } }),
      beat('s10', 'handover', null, ['alarm', 'Size cannot prevent this'], [point('alarm')]),
    ],
    links: linksOf('study', { question: 'claim', plan: 'people', sample: 'people', summary: 'summary', interval: 'summary', null: 'nullh', pvalue: 'pvalue', significant: 'verdict', notsig: 'verdict', falsealarm: 'alarm', miss: 'alarm', report: 'report' }),
  });

/** Scenes by unit id (and the capstone). */
export default { 'c1.u1': describing, 'c2.u1': probability, 'c3.u1': sampling, 'c4.u1': testing, 'c4.u2': errors, capstone };
