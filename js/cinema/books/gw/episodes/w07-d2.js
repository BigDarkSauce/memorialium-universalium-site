/**
 * Deep dive w07d2 of Grossberg's works (book gw), "One stage, many troupes" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w07): starts that scatter, a
 * second start before the first is done, two acts on the same cells, acts that are built in, and a line whose end calls its own start.
 * Study: phase3/p1969h.md E and F. Things: ./w07-d2-sets.js; numbers: ./w07-dives-values.js; law: js/core/gw/troupes.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w07-d2-sets.js';
import * as V from './w07-dives-values.js';
import { D2 as PROOFS } from './w07-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ scatter: 'tttff', again: 'tttt', two: 'ttttt', reflex: 'tttt', loop: 'ttttt' });
export const PLAY = Object.freeze({
  id: 'w07d2',
  title: 'One stage, many troupes',
  scenes: [
    sc({ id: 'scatter', title: 'Late again', model: badge('our run: twelve lessons'), beats: [
      'Above, the pose of the day. Below, slats keep what has been learned.',
      'On the right the dance starts late, by another time each day.',
      { say: 'So it meets the slats with another pose each day, and they flatten.', concept: 'starts that scatter' },
      `Errors over the whole dance: ${V.r2(V.ERR('same'))} on time, ${V.r2(V.ERR('spread'))} with late starts.`,
      { say: 'The cure: a cue and a general stir must meet to open the start.', concept: 'cue and arousal' },
    ] }),
    sc({ id: 'again', title: 'Two balls', model: badge('our run: a second start in each lesson'), beats: [
      'One ball rolls past eight racks. Each keeps the pose of its moment.',
      { say: 'A second ball, three racks behind, presses later poses into them.', concept: 'a second start' },
      `Gold racks hold two poses at once. The error grows from ${V.r2(V.ERR('same'))} to ${V.r2(V.ERR('twice'))}.`,
      { say: 'So the gate stays shut until the first ball is home.', concept: 'the running act bars its own start' },
    ] }),
    sc({ id: 'two', title: 'Two troupes', model: badge('our run: two opposite pictures'), beats: [
      'Two troupes, one stage: red lifts the left dancer, blue the right.',
      'By turns, each keeps its own picture, even after ten shows.',
      'Both at once: the stage shows a mixture, and both begin to learn it.',
      { say: `After ten shows at once they are nearly alike: ${V.r2(V.DUET(true)[10][0])} and ${V.r2(V.DUET(true)[10][1])}.`, concept: 'acts on the same cells mix' },
      { say: 'So one bolt serves two doors: while red plays, blue is shut out.', concept: 'one act shuts out the other' },
    ] }),
    sc({ id: 'reflex', title: 'Built in', model: badge('our run: links that cannot change'), beats: [
      'Iron slats, bolted fast: four poses built in, as in a reflex.',
      { say: 'One call, and the four poses run off in order, untaught.', concept: 'a reflex is a line that cannot learn' },
      'Twelve lessons of another dance: the iron stays, the wood changes.',
      'Called again, the iron gives the old dance: it cannot adapt.',
    ] }),
    sc({ id: 'loop', title: 'The end calls the start', model: badge('our run: one line closed to a ring'), beats: [
      'The end of the chain calls its own start. Flag up: the cell fires.',
      'A weak call: fewer flags stand up in every round, and then none.',
      { say: 'A strong call: more flags every round, and the pause shrinks.', concept: 'a loop needs help' },
      `After round ${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][V.FULLAT()]} all ${V.SLOTS} are up: the steps are lost.`,
      'Cut each call short, and the steps hold until another signal stops them.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg, Some networks that can learn, remember, and reproduce any number of complicated space-time patterns, I (1969). Open sources: S. Grillner and A. Kozlov on the networks for walking (2021), E. Gabitov and others on one finger sequence learned after another (2017) and S. Hampel and others on a circuit for grooming (2015), all PubMed Central; Central pattern generator, Profile gauge, Interlocking, Rolling ball sculpture and Chain pump (Wikipedia, CC BY-SA 4.0).',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8198624',
  note: 'Ours: the racks, the stage, the chain, all runs, starts and numbers, and the finding that our bare loops lose their pause. The author\'s, argued and not computed: a cue that must meet a general arousal, a running act that bars its own start, acts that shut each other out, a reflex as a line that cannot learn, and a loop that needs help when it is weak.',
});
export const ANCHORS = Group('A small stage', Anchor('stage', 'the grid of cells that all acts share'), Anchor('dancer', 'one cell, as high as its activity'), Anchor('profile gauge', 'links that take on the picture pressed against them'), Anchor('ball', 'a signal that runs along the line'), Anchor('bolt', 'one act that shuts out another'), Anchor('chain', 'a line whose end is joined to its start'));
export const CAST = Object.freeze([
  part('a learned still', 'profile gauge', 'wood', 'scatter', 'it takes on what is pressed against it, a part at a time', 'a rack of sliding slats', 'w07d2.scatter', 'Real pins take a shape at the first press; ours move only part of the way.'),
  part('a second start', 'ball', 'gold', 'again', 'it passes the same places again, only later', 'a second ball behind the first, over eight racks', 'w07d2.again', 'A ball presses nothing; it only marks which rack is learning now.'),
  part('cells shared by two acts', 'stage', 'wood', 'two', 'what stands on it is the mixture of all who play', 'a stage with two dancers and two doors', 'w07d2.two', 'Two real troupes would see each other; two sources do not.'),
  part('a reflex', 'profile gauge', 'iron', 'reflex', 'its picture was set beforehand and stays', 'iron slats held by bolts', 'w07d2.reflex', 'Iron could be filed; these links are taken as fixed for good.'),
  part('a line that calls itself', 'chain', 'iron', 'loop', 'what leaves the end comes in again at the start', 'an endless chain with flags', 'w07d2.loop', 'A chain brings back each flag as it was; the calling cell makes it wider or narrower.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
