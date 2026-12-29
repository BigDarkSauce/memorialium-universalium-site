/**
 * Deep dive w04d1 of Grossberg's works (book gw), "Bees and clover" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w04): an activity and a trace that
 * raise each other. How strong the signal between them may be, why the parts are learned all the same, where a printed theorem needs one more premise,
 * and what a ceiling does. Study: phase3/p1969g.md D, p1969h.md D, p1970b.md B and C. Things: ./w04-d1-sets.js; numbers: ./w04-d1-values.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w04-d1-sets.js';
import * as V from './w04-d1-values.js';
import { D1 as PROOFS } from './w04-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ loop: 'tttt', edge: 'ftttt', parts: 'ttttf', zero: 'tttf', room: 'ttttf' });
export const PLAY = Object.freeze({
  id: 'w04d1',
  title: 'Bees and clover',
  scenes: [
    sc({ id: 'loop', title: 'Each raises the other', model: badge('our likeness of a cell and its trace'), beats: [
      'Clover feeds bees, and visiting bees help it set the seed of more clover.',
      { say: 'Each raises the other: six heads become ten, three bees become twelve.', concept: 'a loop of gain' },
      'The signal is warmth. Below the lowest brass line no bee flies.',
      'Then neither helps the other. Both only fade: ten heads become five.',
    ] }),
    sc({ id: 'edge', title: 'How strong may the signal be?', model: badge('our runs: 5 % under and over the edge'), beats: [
      'The loop gains by a product, bees times clover. It loses by two squares.',
      { say: `Below the middle brass line, ${V.N.safe}, the squares always win: the author's bound.`, concept: 'a bound that is enough' },
      `At ${V.N.under} the left bed still dies out. The bound is careful.`,
      `At ${V.N.over} the right bed grows without end. Our exact edge is ${V.N.edge}.`,
      'So in this law the signal needs a ceiling as well as a floor.',
    ] }),
    sc({ id: 'parts', title: 'The parts do not mind', model: badge('our run: warm days, then cold ones'), beats: [
      'A keeper sets out hives, five, three and two. That is the pattern.',
      'The clover began otherwise: four heads, six and ten.',
      { say: 'In warm days the visits bring it to ten, six and four.', concept: 'the parts are learned' },
      'Then cold. Each plot loses half its heads, and the parts stay the same.',
      'One rate of loss for all cancels out of every part.',
    ] }),
    sc({ id: 'zero', title: 'If nothing were forgotten', model: badge('our example against a printed theorem'), beats: [
      'Now clover that never dies. The pattern is six hives, three and one.',
      'One warm day: seven heads in each plot become twelve, eleven and ten.',
      { say: `Then cold for ever. One part stays ${V.N.gap()} short of its goal.`, concept: 'a premise left out' },
      'The printed conditions let this case in. The theorem needs some forgetting.',
    ] }),
    sc({ id: 'room', title: 'A hive with only so many bees', model: badge('our run of the author\'s bounded law'), beats: [
      'Now a hive of twenty bees. Those at home sit on the comb.',
      { say: 'Only bees at home can be called out: fewer left, fewer to call.', concept: 'a ceiling' },
      `At three times the old edge, ${V.OUT} are out and two at home.`,
      'At ten times the edge all twenty are out, to the nearest bee.',
      'With that ceiling forgetting may be as slow as you like.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of three papers by S. Grossberg: J. Statistical Physics 1 (1969), 319 to 350; J. Mathematics and Mechanics 19 (1969), 53 to 91; Studies in Applied Mathematics 49 (1970), 135 to 166. Open sources: Mutualism, Positive feedback, Trifolium repens, Forage (honey bee) and Beehive (Wikipedia, CC BY-SA 4.0); a beekeepers\' handbook on white clover.',
  href: 'https://en.wikipedia.org/wiki/Mutualism_(biology)',
  note: 'Ours: the bees and the clover, all constants, the exact edge for a steady signal, and the case without forgetting that the printed conditions let in. The author\'s: the laws, the bound that is enough, the theorem on the parts and its proof, the law with a ceiling.',
});
export const ANCHORS = Group('A bee garden', Anchor('bee', 'an activity that a signal calls out and that dies away'), Anchor('clover', 'a trace that visits build and time wears down'), Anchor('thermometer', 'a signal with a floor'), Anchor('beehive', 'one part of the pattern shown'), Anchor('honeycomb', 'room for only so much'));
export const CAST = Object.freeze([
  part('the activity of a cell', 'bee', 'gold', 'loop', 'activity raises the trace, and the trace raises activity', 'bees that come for clover and help to seed it', 'w04d1.edge', 'Bees also live on other flowers; here clover is all they have.'),
  part('the trace of a link', 'clover', 'leaf', 'parts', 'one rate of loss leaves the parts alone', 'three plots that each lose half their heads', 'w04d1.parts', 'Real plots do not all wither at one rate.'),
  part('the signal above its threshold', 'thermometer', 'glass', 'edge', 'a signal under the bound lets both die out', 'a glass with a line for flight and a line for the bound', 'w04d1.bound', 'Real bees stop in great heat too; this signal has no such end.'),
  part('the pattern that is shown', 'beehive', 'wood', 'zero', 'without forgetting, one short day fixes the wrong parts', 'hives set out six, three and one', 'w04d1.zero', 'Bees from a real hive do not keep to one plot.'),
  part('a bounded number of sites', 'honeycomb', 'wax', 'room', 'activity can never pass the number of its sites', 'a comb of twenty cells that empties and no more', 'w04d1.room', 'A real colony raises new bees; this one has twenty for good.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
