// "Energy: A Short Reader" (fixture bookmarked.pdf): a science and mechanism document.
// One lesson per unit of the outline that segment() gives for the fixture, plus the capstone.

import heatEngines from './heat-engines.mjs';
import carnot from './carnot.mjs';
import entropy from './entropy.mjs';
import light from './light.mjs';
import sugar from './sugar.mjs';
import respiration from './respiration.mjs';
import capstone from './capstone.mjs';
import scenes from './scenes.mjs';
import { withScenes } from '../lib.mjs';

export default {
  id: 'energy-reader',
  title: 'Energy: A Short Reader',
  fixture: 'bookmarked',
  kind: 'pdf',
  blurb: 'Heat engines, the Carnot limit and entropy, then the same bookkeeping inside the living cell: light captured, sugar built, sugar burned. Six lessons and a chart that follows one joule from sunlight to the air.',
  lessons: withScenes({
    'c1.u1': heatEngines,
    'c1.u2': carnot,
    'c1.u3': entropy,
    'c2.u1': light,
    'c2.u2': sugar,
    'c2.u3': respiration,
    capstone,
  }, scenes),
};
