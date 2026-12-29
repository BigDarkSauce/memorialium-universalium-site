/**
 * Deep dive w02d3 of Grossberg's works (book gw), "One proof for hundreds of laws" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w02): the general
 * law without a receiver's index, the highest and the lowest share, what else must hold, and the place where the proof is still open for us.
 * Study: phase3/p1971a.md G, p1969f.md A and C, p1969g.md A and B, p1972a.md B and C. Things: ./w02-d3-sets.js; numbers: ./w02-d3-values.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w02-d3-sets.js';
import { D3 as PROOFS } from './w02-dives-rigor.js';

export { SETS, PROOFS };
/** What each caption is about: t the thing (whole in a phone's frame), f a line of pure formula or of whose claim. */
export const MARK = Object.freeze({ laws: 'ttfft', high: 'ttttff', cond: 'fttttf', gap: 'ttfff' });
export const PLAY = Object.freeze({
  id: 'w02d3',
  title: 'One proof for hundreds of laws',
  scenes: [
    sc({ id: 'laws', title: 'No cell is singled out', model: badge('our tent: a ring\'s height is a share'), beats: [
      'Four senders, one receiving cell. A blue ring\'s height: one sender\'s share for it.',
      'The gold ring: the cell\'s share of activity. Red: its share in the picture.',
      'Senders may differ: each fades, signals and learns in its own way.',
      { say: 'One condition stands: no rate may depend on which cell receives.', concept: 'no index of the receiver' },
      'Let this one cell fade faster, and gold settles beside the red cord.',
    ] }),
    sc({ id: 'high', title: 'The highest can only sink', model: badge('our run: four senders, steady light'), beats: [
      'Blue rings are drawn to gold; gold to all blue rings and to red.',
      'Take the highest of them all. Nothing stands above it to draw it up.',
      { say: 'So the highest can only sink or rest; the lowest only rise or rest.', concept: 'the shrinking interval' },
      'All others are caught in between, be they four or four hundred.',
      'Two lines to watch, whatever the law: that makes it one proof.',
      'It asks no formula of any rate, only that none pushes away.',
    ] }),
    sc({ id: 'cond', title: 'Sinking is not arriving', model: badge('our runs: one thing taken away at a time'), beats: [
      'The highest sinks, but how far? More is needed than that.',
      'Light without end: put out too soon, all meet beside the red cord.',
      'Learning without end: a sender that stops learning keeps its place.',
      { say: 'And who speaks for ever must learn for ever, or may hold gold off.', concept: 'the flow condition' },
      'Keep all this, let nothing grow without bound: every ring comes to red.',
      'The chapter of 1972 allows ever rarer lessons, if their sum is endless.',
    ] }),
    sc({ id: 'gap', title: 'Where the proof is open', model: badge('our run: the lead passes from 1 to 2'), beats: [
      'Ring one is highest. It sinks fast, and ring two takes the lead.',
      'The highest place still only sinks, whoever holds it.',
      'The last step of 1972 adds up what the leader learns, stretch by stretch.',
      { say: 'If the lead changes inside a stretch, we cannot follow: page 145 is damaged.', concept: 'the open step' },
      'That theorem stays open for us. For steady light the proof is complete.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg\'s papers: Bulletin of the AMS 75 (1969) and Journal of Statistical Physics 1 (1969), the class of laws and its proof; the review of 1971, pp. 47 to 49; the chapter Pattern learning by functional-differential neural networks with arbitrary path weights (1972), pp. 128 to 151. Open sources: Maximum principle, Tent, Pole marquee, Tent peg and Guy-wire (Wikipedia, CC BY-SA 4.0); L. Moreau, IEEE Transactions on Automatic Control 50 (2005), 169 (abstract).',
  href: 'https://en.wikipedia.org/wiki/Maximum_principle',
  note: 'Ours: the tent, its rings and cords, all constants and runs, the reading of the damaged page and the judgment that a step stays open for us. The author\'s: the class of laws, the shrinking interval, the conditions and the theorems.',
});
export const ANCHORS = Group('A tent on its poles', Anchor('tent', 'all the shares of one cell, held up together'), Anchor('pole', 'one sender, with its share as a height'), Anchor('iron ring', 'a share that can slide'), Anchor('cord', 'the taught share, and the bounds on both sides'));
export const CAST = Object.freeze([
  part('the shares of one cell', 'tent', 'thread', 'high', 'all lie between a highest and a lowest, which close in', 'a canvas laced to five rings on five poles', 'w02d3.high', 'A real roof sinks because it is heavy; here the highest sinks only as far as the others draw it.'),
  part('a sender', 'pole', 'wood', 'laws', 'each has rates of its own, none has a rate for one receiver', 'a pole on which a ring can slide', 'w02d3.high', 'Poles stand side by side and touch nothing; the senders all meet in the one cell.'),
  part('a share', 'iron ring', 'iron', 'cond', 'with light and learning kept up it comes to the taught share', 'an iron ring sliding on its pole', 'w02d3.all', 'A ring is hauled by a rope; a share is drawn only by the gold one.'),
  part('the highest and the lowest', 'cord', 'thread', 'high', 'the space between the two can close in and never open', 'two pale cords stretched level across all the poles', 'w02d3.high', 'Somebody must move a real cord; these two only follow the outermost of the rings and of the red cord.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
