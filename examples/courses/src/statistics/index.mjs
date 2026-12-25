// "Statistics for Beginners" (fixture deck-sections.pptx): a deck that carries a procedure and an
// argument. One lesson per unit of the outline that segment() gives for the fixture, plus the capstone.

import describing from './describing.mjs';
import probability from './probability.mjs';
import sampling from './sampling.mjs';
import testing from './testing.mjs';
import errors from './errors.mjs';
import capstone from './capstone.mjs';
import scenes from './scenes.mjs';
import { withScenes } from '../lib.mjs';

export default {
  id: 'statistics-beginners',
  title: 'Statistics for Beginners',
  fixture: 'deck-sections',
  kind: 'pptx',
  blurb: 'A slide deck on reasoning from data, rebuilt as five lessons: describing, conditional probability, sampling, a debate over what a p-value licenses and a proof about twenty tests. The capstone charts one study from question to report.',
  lessons: withScenes({
    'c1.u1': describing,
    'c2.u1': probability,
    'c3.u1': sampling,
    'c4.u1': testing,
    'c4.u2': errors,
    capstone,
  }, scenes),
};
