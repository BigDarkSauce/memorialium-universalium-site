/**
 * Deep dive w09d1 of Grossberg's works (book gw), "A float and a second tank" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w09): the proof under the
 * brake from the side. Why the cell speaks once and is silent; what a stronger input does to the spell; the two filters that let nothing through but a burst.
 * Study: phase3/p1970c.md B, H. Things: ./w09-d1-sets.js; numbers: ./w09-dives-values.js; laws: js/core/gw/brake.js, twotanks.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w09-d1-sets.js';
import * as V from './w09-dives-values.js';
import { D1 as PROOFS } from './w09-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ rise: 'ttttt', pours: 'ttttf', flap: 'tttttt', race: 'ttttt' });
export const PLAY = Object.freeze({
  id: 'w09d1',
  title: 'A float and a second tank',
  scenes: [
    sc({ id: 'rise', title: 'One rise, one fall', model: badge('his circuit of 1970, as two jars'), beats: [
      'One pour fills two jars: left the cell, right its brake.',
      { say: 'At its red mark the brake\'s float opens a valve that drains the cell.', concept: 'S: the brake sets in' },
      { say: 'The drain outruns the pour: the level falls back through its own red line.', concept: 'T: back at the line' },
      'A pour that grows ever more slowly: still one rise and one fall.',
      { say: 'Once the net inflow falls, it keeps falling; so the level cannot rise again.', concept: 'one turn at most' },
    ] }),
    sc({ id: 'pours', title: 'Three pours', model: badge('closed forms, steady pour, from rest'), beats: [
      'Three steady pours, weak to strong, each into its own pair of jars.',
      { say: 'Blue: until the valve opens. The stronger the pour, the shorter the wait.', concept: 'S falls with the input' },
      { say: 'Amber: until the level is back at its line. Here stronger means longer.', concept: 'which way T moves' },
      'In another circuit stronger means shorter; once it has turned so, it stays.',
      { say: `However strong the pour, the wait never sinks below the lag, ${V.r2(V.LIMIT.S)} here.`, concept: 'the limits' },
    ] }),
    sc({ id: 'flap', title: 'One burst or two', model: badge('his first filter, one channel, as a brook'), beats: [
      'First filter: a brook rises; what tops the board runs to a spout.',
      { say: 'It stays under the red line, so the spout runs in one burst.', concept: 'one burst' },
      { say: 'Past the red line a weight opens a flap, and the spout falters.', concept: 'the common brake' },
      { say: 'The brook sinks, the flap shuts, and the spout swells again: two bursts.', concept: 'two bursts' },
      { say: 'Where all of the brook counts, gain and loss cancel: one flat burst.', concept: 'a flat top' },
      { say: `However high it swells, this spout never gives more than ${V.r2(V.roof(V.FLAP))}.`, concept: 'a bound without the brightness' },
    ] }),
    sc({ id: 'race', title: 'Which mark first?', model: badge('his second filter, in our numbers'), beats: [
      'Second filter: one pour, two jars; the brake\'s starts to fill first.',
      { say: 'A weak pour passes the left mark first, and water gets out.', concept: 'a weak input leaks' },
      { say: 'A strong pour passes the brake\'s mark first: its flap takes every drop.', concept: 'the head start' },
      { say: `Between them lies one pour, ${V.r2(V.EVEN)}, that brings both to their marks together.`, concept: 'the even input' },
      'Above that pour nothing gets out: proved, if the brake is steep enough.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg, Neural pattern discrimination (1970), its first theorem and the proofs of its two filters. Open sources: Leaky integrator, Integrating factor, Ballcock, Liquid level float, Stream gauge and Trapdoor (Wikipedia, CC BY-SA 4.0); Neural inhibition (Scholarpedia).',
  href: 'http://www.scholarpedia.org/article/Neural_inhibition',
  note: 'Ours: the jars, floats, weights and flaps, all numbers on the slates, the last step for a flat moment of the net inflow, and the factor put back into the equation of the limit. The author\'s: the circuit, the theorem on one rise and one fall, on the wait and the spell, the bound on the first filter, and the pour above which the second lets nothing out. Our runs test his statements; they do not prove them.',
});
export const ANCHORS = Group('Jars, floats and a flap', Anchor('jar', 'its level rises with what comes in and sinks by a leak in proportion'), Anchor('float', 'it does nothing until the water reaches a mark, then acts by how far it rises'), Anchor('pipe', 'a longer way makes the same water come later'), Anchor('brook', 'a stream that swells and ebbs, as the light does'), Anchor('plank', 'a height that has to be topped'));
export const CAST = Object.freeze([
  part('the potential of a cell', 'jar', 'glass', 'rise', 'it fills by the input and leaks by its own height', 'a jar with a red line', 'w09d1.rise', 'A jar cannot hold less than nothing; a potential can sink below its rest.'),
  part('a threshold', 'float', 'wood', 'pours', 'its weight meets the valve only at the mark', 'a cork float with a counterweight', 'w09d1.pours', 'A weight has inertia; the law has none.'),
  part('the averaged input', 'brook', 'wax', 'flap', 'it rises and falls and wakes the flap only past a line', 'water behind a board', 'w09d1.flap', 'A real flap opens a little late; the lemma lets both act at once.'),
  part('a lower mark', 'plank', 'wood', 'flap', 'only what tops it counts', 'a board across a basin', 'w09d1.flap', 'Over a real board the stream grows faster than in proportion.'),
  part('the way to the brake', 'pipe', 'brass', 'race', 'its length decides which side is first', 'brass pipes over two jars', 'w09d1.race', 'Water in a full pipe answers at once; a nerve signal has to travel.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
