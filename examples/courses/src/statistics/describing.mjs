// Statistics for Beginners, c1.u1 "Describing Data": an inquiry lesson. Five commuting times with
// one value the learner can drag, then the deck's own table of two classes drawn as two curves.

import { ask, doc, own, step, lesson } from '../lib.mjs';

const pull = {
  id: 'pull', kind: 'plot', title: 'Mean and median as one commuter moves away',
  epistemic: {
    represents: 'Five people’s commuting times. Four are fixed at 10, 20, 25 and 30 minutes; the fifth can be anything from 0 to 200.',
    question: 'How do the mean and the median respond when a single value moves far from the rest?',
    assumptions: ['The four fixed times do not change.', 'There are exactly five values, so the median is the third once they are sorted.'],
    simplifications: ['Five values stand in for a class; with real data the median would also shift slightly as values are added.', 'Times are treated as exact.'],
    behaviour: 'deterministic',
    establishes: ['That the mean follows the moving value without limit while the median stays between 20 and 25.', 'That the two agree when the five values are symmetric about 25.'],
    cannot: ['Say which summary is the right one to report; that depends on what the number is for.', 'Show how the median behaves for an even number of values.', 'Describe any real class: the five times are made up for the lesson.'],
    check: ask('check', 'The median line is flat from 25 minutes onward. Does that mean the median ignores the data?', 1, [
      ['Yes: it throws away most of the values','This treats the middle value as picked without looking. It would predict a median that stays put when the fifth commuter drops below 20, and there it moves.'],
      ['No: it depends on the order of all the values, but not on how far the largest lies','Right: sorting uses every value; distance beyond the middle does not count.'],
    ]),
  },
  x: { var: 'fifth', min: 0, max: 200, unit: 'minutes' },
  fns: [
    { id: 'mean', label: 'Mean of the five', expr: '(10 + 20 + 25 + 30 + fifth) / 5' },
    { id: 'median', label: 'Median of the five', expr: 'clamp(fifth, 20, 25)' },
  ],
  marks: [
    { id: 'even', x: 40, fn: 'mean', label: 'fifth at 40: both are 25' },
    { id: 'far', x: 180, fn: 'mean', label: 'fifth at 180: mean 53' },
    { id: 'still', x: 180, fn: 'median', label: 'median still 25' },
  ],
};

const spread = {
  id: 'spread', kind: 'plot', title: 'Two classes with the same mean',
  epistemic: {
    represents: 'The marks of class A and class B from the deck’s table, drawn as normal curves with the table’s means and standard deviations.',
    question: 'What does the standard deviation add to the mean?',
    assumptions: ['Marks in each class follow a normal distribution. The table gives only a mean and a standard deviation; the bell shape is assumed.', 'Both classes are the same size, so the curves enclose the same area.'],
    simplifications: ['Marks are treated as continuous and are not cut off at 0 or 100.', 'One curve stands for a class of any size.'],
    behaviour: 'deterministic',
    establishes: ['That equal means are compatible with very different spreads.', 'Where one standard deviation either side of the mean falls for each class.'],
    cannot: ['Show the actual marks: no individual marks are given in the deck.', 'Justify the 68 percent figure for data that are not normal.', 'Say which class is better taught.'],
    check: ask('check', 'Class B’s marks might in fact be lopsided. Would "about 68% within one standard deviation" still be safe to quote for it?', 1, [
      ['Yes: 68% holds for any data', 'This treats the figure as a property of standard deviations. It would predict 68 percent even for incomes, and skewed data break it.', 68],
      ['No: the figure is stated for a normal distribution, which this plot assumes and does not test', 'Right: the card lists the bell shape as an assumption.'],
    ]),
  },
  x: { var: 'mark', min: 20, max: 120, unit: 'marks' },
  fns: [
    { id: 'classA', label: 'Class A, % of pupils per mark', expr: '100 * exp(-((mark - centre) ^ 2) / (2 * sdA ^ 2)) / (sdA * sqrt(2 * pi))' },
    { id: 'classB', label: 'Class B, % of pupils per mark', expr: '100 * exp(-((mark - centre) ^ 2) / (2 * sdB ^ 2)) / (sdB * sqrt(2 * pi))' },
  ],
  vars: {
    centre: { label: 'Mean mark of both classes', type: 'real', min: 50, max: 90, init: 70, unit: 'marks', source: 'document', claim: 'k15' },
    sdA: { label: 'Standard deviation of class A', type: 'real', min: 2, max: 30, init: 4, unit: 'marks', source: 'document', claim: 'k15' },
    sdB: { label: 'Standard deviation of class B', type: 'real', min: 2, max: 30, init: 15, unit: 'marks', source: 'document', claim: 'k15' },
  },
  marks: [
    { id: 'aLow', x: 66, fn: 'classA', label: 'A: 66' }, { id: 'aHigh', x: 74, fn: 'classA', label: 'A: 74' },
    { id: 'bLow', x: 55, fn: 'classB', label: 'B: 55' }, { id: 'bHigh', x: 85, fn: 'classB', label: 'B: 85' },
  ],
};

const claims = [
  doc('k1', 'The mean is the sum of the values divided by how many there are.', 5, 'The mean is the sum of the values divided by how many there are'),
  doc('k2', 'The median is the middle value once the data are sorted.', 6, 'The median is the middle value once the data are sorted'),
  doc('k3', 'Half of the values lie below the median.', 7, 'Half of the values lie below the median'),
  doc('k4', 'Both describe the centre of a distribution.', 8, 'Both describe the centre of a distribution'),
  doc('k5', 'One extreme value drags the mean toward it.', 11, 'One extreme value drags the mean toward it'),
  doc('k6', 'The median barely moves when an outlier is added.', 12, 'The median barely moves when an outlier is added'),
  doc('k7', 'Incomes are skewed, so the median income is reported.', 13, 'Incomes are skewed, so the median income is reported'),
  doc('k8', 'For symmetric data the mean and the median agree.', 14, 'For symmetric data the mean and the median agree'),
  doc('k9', 'Two classes can share a mean and still differ.', 16, 'Two classes can share a mean and still differ'),
  doc('k10', 'The range is the largest value minus the smallest.', 17, 'The range is the largest value minus the smallest'),
  doc('k11', 'The interquartile range covers the middle half.', 19, 'The interquartile range covers the middle half'),
  doc('k12', 'A deviation is the distance of a value from the mean.', 21, 'A deviation is the distance of a value from the mean'),
  doc('k13', 'The variance is the average squared deviation, and the standard deviation is its square root.', 23, 'The standard deviation is the square root of the variance'),
  doc('k14', 'About 68% of a normal distribution lies within one standard deviation.', 24, 'About 68% of a normal distribution lies within one standard deviation'),
  doc('k15', 'Class A has mean 70 and standard deviation 4; class B has mean 70 and standard deviation 15.', 25, 'A | 70 | 4 B | 70 | 15'),
  doc('k16', 'The deck suggests working with the class’s commuting times.', 9, 'Ask the class for their commuting times and compute both on the board'),
  own('a1', 'The five commuting times (10, 20, 25, 30 and a fifth) are made up for this lesson. With the fifth at 40 the mean and median are both 25; with the fifth at 180 the mean is 265/5 = 53 and the median is still 25.'),
  own('a2', 'If marks are normal, about 68% of class A lies between 66 and 74, and about 68% of class B between 55 and 85.'),
  own('a3', 'When a mean is far above the median, a few very large values are pulling it: the data are skewed to the right.'),
  own('a4', 'The case to predict is the lesson’s: the fifth of five made-up commutes changes from 40 to 180 minutes while the other four stay as they were.'),
];

const steps = [
  step('s1', 'curiosity', 'Five commutes', 'The deck says to ask the class for their commuting times. Take five: 10, 20, 25, 30 and 40 minutes. Two summaries of the centre are on offer, and for these five they give the same answer.', 'pull', { frame: 'overview', reveal: 'all', set: { fifth: 40 }, mark: [{ id: 'even', as: 'both 25' }] }, { claims: ['k16', 'k4', 'a1'] }),
  step('s2', 'orientation', 'Two ways to find the centre', 'The mean is the sum of the values divided by how many there are: 125 over 5. The median is the middle value once the data are sorted: the third of five. For symmetric data the two agree.', 'pull', { frame: 'mechanism', reveal: 'all', set: { fifth: 40 }, focus: ['mean', 'median'] }, { claims: ['k1', 'k2', 'k3', 'k8'] }),
  step('s3', 'prediction', 'One person moves away', 'The fifth person moves out of town. Their commute is no longer 40 minutes but 180. Nobody else’s journey has changed.', 'pull', { frame: 'mechanism', reveal: ['even'], set: { fifth: 40 } }, {
    ask: ask('predict', 'What happens to the mean and to the median?', 2, [
      ['Both rise by about the same amount', 'This treats mean and median as two names for one idea. It would predict that they agree for every data set.'],
      ['The median jumps to 180; the mean barely moves', 'This swaps the two. It would predict a "middle" commute longer than four of the five actual commutes.', 180],
      ['The mean rises to 53; the median stays at 25', 'Right: the sum grew by 140, so the mean grew by 28. The third value in order is still 25.', 53],
      ['Neither changes: a single commute is too few to matter', 'This treats one value as negligible. It would predict a mean of 25 for five commutes that now add up to 265 minutes.'],
    ], { expr: 'mean', set: { fifth: 180 } }), // the mean curve at the commute the next step moves the fifth person to
    claims: ['a4'],
  }),
  step('s4', 'explanation', 'The mean is dragged, the median is not', 'The mean goes to 53 minutes, longer than four of the five commutes. The median is still 25. One extreme value drags the mean toward it; the median barely moves when an outlier is added.', 'pull', { frame: 'mechanism', reveal: 'all', set: { fifth: 180 }, mark: [{ id: 'far', as: '53' }, { id: 'still', as: '25' }] }, { reveal: 'rule', claims: ['k5', 'k6', 'a1'] }),
  step('s5', 'consequence', 'Why incomes are quoted as medians', 'Incomes behave like the long commute: a few are enormous. That is why the median income is the one reported. A mean income would describe almost nobody, just as 53 minutes describes none of the five commuters.', 'pull', { frame: 'overview', reveal: 'all', set: { fifth: 180 }, focus: ['median'] }, { reveal: 'explain', claims: ['k7', 'a3'] }),
  step('s6', 'inspection', 'Same centre, different classes', 'Now two classes from the deck’s table. Both have a mean mark of 70.', 'spread', { frame: 'overview', reveal: ['classA', 'classB'], set: { centre: 70, sdA: 4, sdB: 15 } }, {
    claims: ['k9', 'k15'],
    contrast: {
      misconception: { say: 'The classes have the same mean, so they performed the same. A teacher who knows the average knows the class.', view: { frame: 'overview', reveal: ['classA'], set: { centre: 70, sdA: 4, sdB: 4 } } },
      corrected: { say: 'Two classes can share a mean and still differ. In A nearly everyone is close to 70. In B the marks run from the fifties to the eighties and beyond. The mean is silent about this.', view: { frame: 'overview', reveal: ['classA', 'classB'], set: { centre: 70, sdA: 4, sdB: 15 }, focus: ['classB'] } },
    },
  }),
  step('s7', 'explanation', 'A number for spread', 'A deviation is the distance of a value from the mean. Average the squared deviations to get the variance; its square root is the standard deviation. Class A’s is 4 marks, class B’s is 15: nearly four times as wide for the same centre.', 'spread', { frame: 'mechanism', reveal: 'all', set: { centre: 70, sdA: 4, sdB: 15 }, mark: [{ id: 'aLow', as: '-4' }, { id: 'aHigh', as: '+4' }, { id: 'bLow', as: '-15' }, { id: 'bHigh', as: '+15' }] }, { reveal: 'surprise', claims: ['k12', 'k13', 'k15', 'k10', 'k11'], fold: ['Cruder measures from the same slide: the range is the largest value minus the smallest; the interquartile range covers the middle half.'] }),
  step('s8', 'reflection', 'What 68 percent assumes', 'About 68% of a normal distribution lies within one standard deviation: 66 to 74 in class A, 55 to 85 in class B. But the table gives two numbers per class and no marks. The bell shape here is assumed, not observed.', 'spread', { frame: 'mechanism', reveal: 'all', set: { centre: 70, sdA: 4, sdB: 15 }, focus: ['aLow', 'aHigh', 'bLow', 'bHigh'] }, { reveal: 'boundary', claims: ['k14', 'a2'] }),
  step('s9', 'transfer', 'Read a pay report', 'A company reports that its mean salary is 90 thousand and its median salary is 45 thousand.', 'pull', { frame: 'overview', reveal: 'all', set: { fifth: 180 } }, {
    reveal: 'transfer', claims: ['a3', 'k5'],
    ask: ask('transfer', 'What can you say about how pay is spread in that company?', 1, [
      ['Most people earn close to the mean', 'This reads the mean as the typical value. It would predict a median near 90 as well.'],
      ['The median is what a typical employee earns, and a few very high salaries pull the mean up', 'Right: a mean far above the median is the mark of a few large values, like the long commute.'],
      ['The figures contradict each other; one must be wrong', 'This assumes the two summaries must agree. That is true only for symmetric data.'],
      ['Salaries are spread evenly between the median and the mean', 'This treats the two summaries as the ends of a range. It would predict nobody below 45, and half the staff are.'],
    ]),
  }),
];

export default lesson({
  id: 'stats-c1-u1', unit: 'c1.u1', title: 'Describing Data', grammar: 'inquiry',
  question: 'What do a centre and a spread each tell you about a set of numbers, and when do they mislead?',
  hook: { kind: 'puzzle', text: 'Five people commute for 10, 20, 25, 30 and 40 minutes. One of them moves far out of town. Does "the typical commute" change?', resolvedIn: 's4' },
  instruments: [pull, spread], steps, claims,
  intents: [{ kind: 'figure', query: 'median versus mean household income skew' }],
});
