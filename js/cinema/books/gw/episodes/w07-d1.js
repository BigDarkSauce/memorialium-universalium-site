/**
 * Deep dive w07d1 of Grossberg's works (book gw), "Six fountains from one pipe" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w07): the six plans of an
 * avalanche. They differ by their wiring and by what is left over from earlier pictures; who starts it, and that nothing stops it, is the same for all.
 * Study: phase3/p1970b.md E. Things: ./w07-d1-sets.js; numbers: ./w07-dives-values.js; law: js/core/gw/plumbing.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS, OLD } from './w07-d1-sets.js';
import * as V from './w07-dives-values.js';
import { D1 as PROOFS } from './w07-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ one: 'tttt', walls: 'tttt', jar: 'tttt', rows: 'ttttf', upright: 'tttf' });
export const PLAY = Object.freeze({
  id: 'w07d1',
  title: 'Six fountains from one pipe',
  scenes: [
    sc({ id: 'one', title: 'One gate', model: badge('our likeness: water for signals'), beats: [
      'One gate opens. The water passes three sets of spouts: three pictures, in turn.',
      { say: 'The gate is shut, but the water let in runs on to the end.', concept: 'a dance by rote' },
      'Wider spout, more water: each set holds one picture in its widths.',
      'Open the gate again too soon, and two pictures pour at once.',
    ] }),
    sc({ id: 'walls', title: 'What is left over', model: badge('our run: troughs that leak'), beats: [
      'Plan A: all three pictures fall into the same three troughs.',
      { say: `While picture three pours, ${V.pct(OLD().old)} percent of the water is still old.`, concept: 'noise from earlier pictures' },
      { say: 'Plan B: walls go in, and every picture has places of its own.', concept: 'a copy of the grid for each' },
      'No old water mixes in now. The price: nine places instead of three.',
    ] }),
    sc({ id: 'jar', title: 'A jar at each step', model: badge('our likeness: a jar with a bent pipe'), beats: [
      'Plan C: before each set stands a jar, filled by a thin trickle.',
      { say: 'Full to the bend, it empties at once: a weak call becomes strong.', concept: 'one more cell at each step' },
      'Every jar must fill first, so every picture comes later than in plan A.',
      'Jars and walls together: that is plan D.',
    ] }),
    sc({ id: 'rows', title: 'A channel for each row', model: badge('our run: three rows, three channels'), beats: [
      'Plan E: every row has its own channel, and one rod lifts all gates.',
      { say: 'One channel alone fills one row: it knows amounts, but no picture.', concept: 'no share without the others' },
      'All together: at every set the three rows make the picture again.',
      { say: 'Gate three late: rows one and two still agree, row three does not.', concept: 'a band of rows' },
      'So the picture is safe only inside a band that starts together.',
    ] }),
    sc({ id: 'upright', title: 'Upright', model: badge('our drawing of a plan in the paper'), beats: [
      'Plan F stands upright: the call goes in at the top of a pipe.',
      { say: 'It falls, and arms on both sides fill the cups, tier by tier.', concept: 'pairs of side arms' },
      'Two pipes: a cup between them hears both, each in its own time.',
      'This plan the paper describes; it proves nothing further about it.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg, Some networks that can learn, remember, and reproduce any number of complicated space-time patterns, II (1970). Open sources: S. Hampel and others, A neural command circuit for grooming movement control (2015) and S. Grillner and A. Kozlov on the networks for walking (2021), both PubMed Central; Command neuron, Fixed action pattern, Flume and Siphon (Wikipedia, CC BY-SA 4.0).',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4599031',
  note: 'Ours: the fountain, the jar, the dyes, all runs and numbers. The author\'s: the six plans, the old pictures that disturb a common grid, the copies joined behind a small threshold, the extra cell that sharpens a signal, the bands of rows, and the upright plan, which is described and not proved further.',
});
export const ANCHORS = Group('A wall fountain', Anchor('water channel', 'an axon along which one signal runs'), Anchor('sluice gate', 'the one cell that starts the whole act'), Anchor('spout', 'a link, as wide as what it has learned'), Anchor('trough', 'a place of the grid that slowly forgets'), Anchor('siphon', 'a cell that keeps still until its threshold, then gives all'));
export const CAST = Object.freeze([
  part('one start for a whole act', 'water channel', 'wax', 'one', 'one signal passes all places in turn, and nothing calls it back', 'water let into a channel by one gate', 'w07d1.one', 'Water thins out as it is drawn off; a nerve signal does not, so ours is drawn full.'),
  part('a grid that remembers earlier pictures', 'trough', 'stone', 'walls', 'what was poured before is still there when the next comes', 'three long troughs that leak', 'w07d1.walls', 'Real dyes mix; ours stay in layers so that they can be counted.'),
  part('an extra cell at each step', 'siphon', 'glass', 'jar', 'it is silent below a threshold and strong above it', 'a jar with a pipe bent over inside', 'w07d1.jar', 'A jar gives back only what it was given; a cell adds strength of its own.'),
  part('a band of rows', 'sluice gate', 'iron', 'rows', 'rows that start together keep their proportions', 'three gates on one rod', 'w07d1.rows', 'A rod is stiff; cells are kept together only by a common source.'),
  part('an upright avalanche', 'spout', 'brass', 'upright', 'one signal gives to both sides on its way down', 'standing pipes with pairs of arms', 'w07d1.upright', 'Water falls by weight; a signal travels down at the pace of its axon.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
