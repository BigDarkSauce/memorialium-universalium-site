/**
 * Deep dive w03d1 of Grossberg's works (book gw), "Three bowls: the proof" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w03): why the shares of
 * three bowls must settle, step by step with the premises: one-way gates round a sheepfold; then bowls that also feed themselves, and a steady teacher.
 * Study: phase3/p1968b.md C, p1968f.md B, D, p1969c.md B, C. Things: ./w03-d1-sets.js; numbers: ./w03-d1-values.js; law: js/core/gw/fold.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w03-d1-sets.js';
import * as V from './w03-d1-values.js';
import { D1 as PROOFS } from './w03-dives-rigor.js';

export { SETS, PROOFS };
/** What each caption is about: t the thing (whole in a phone's frame), f a line of pure formula or of whose claim. */
export const MARK = Object.freeze({ field: 'ttttf', gates: 'ttttt', walk: 'tttttt', ring: 'ttttf', picture: 'ttfff' });
export const PLAY = Object.freeze({
  id: 'w03d1',
  title: 'Three bowls: the proof',
  scenes: [
    sc({ id: 'field', title: 'Three sheep in a field', model: badge('our likeness; the lemma is of 1969'), beats: [
      'Three bowls make three pairs. For each pair, one sheep in this field.',
      { say: 'Left or right of the first fence: which of the two holds more water.', concept: 'a pair as a place' },
      'Uphill or downhill of the post: to which of two the third gives more.',
      'On the second fence, the gift is in step with the water.',
      'Supposed: no delay, nothing poured in, each link as strong both ways.',
    ] }),
    sc({ id: 'gates', title: 'One-way gates', model: badge('our likeness; the lemma is of 1969'), beats: [
      'First fence, uphill: the water is level, but the gift is not.',
      { say: 'So the favoured bowl gains: a sheep can cross here one way only.', concept: 'one-way gates' },
      'Second fence, uphill: the gift rests, the water evens out. Again one way.',
      'Downhill all signs turn. Four gates, and all four lead into two pens.',
      { say: 'No gate leads out of a pen. So each sheep passes one at most.', concept: 'a pen that cannot be left' },
    ] }),
    sc({ id: 'walk', title: 'Where the law sends them', model: badge('our two runs from one start'), beats: [
      'Now the three bowls share. Each sheep walks where the law sends it.',
      'Two sheep pass one gate each. The third was penned from the start.',
      { say: 'In the upper pen a sheep can only sink, in the lower only climb.', concept: 'monotone in the end' },
      'What only sinks, and has a floor, must settle: each height has a limit.',
      'With sigma above nought, all come to the post: a third each.',
      'With sigma at -0.6, same gates, same pens; but they stop on the way.',
    ] }),
    sc({ id: 'ring', title: 'Bowls that feed themselves', model: badge('our run; the theorem is of 1968'), beats: [
      'Let each bowl feed itself too. Three pegs: what the bowls give bowl 1.',
      'The sheep is bowl 1\'s share. It walks toward the pegs\' average.',
      { say: 'Once it is between them, the outer pegs can only close in.', concept: 'a closing band' },
      `Here they meet at ${V.N.meet()}: not a third, but this start's own compromise.`,
      'Proved for any number of such bowls, with one delay, and sigma above nought.',
    ] }),
    sc({ id: 'picture', title: 'A steady teacher', model: badge('our run; the theorem is of 1968'), beats: [
      `Now light pours in a steady picture: ${V.N.post} of it falls on bowl 1.`,
      { say: 'The sheep and all three pegs are drawn to that post.', concept: 'learning the picture' },
      'The light may flicker, but must never thin out, and leak must beat gain.',
      'Hardest is a black spot, a share of nought: one printed step fails there.',
      'It fails for long delays. We found a repair; the theorem still stands.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg\'s papers: Bulletin of the AMS 74 (1968), pp. 100 to 105; A prediction theory for some nonlinear functional-differential equations II, J. Math. Anal. Appl. 22 (1968), 490 to 522; On the global limits and oscillations of a system of nonlinear differential equations, J. Differential Equations 5 (1969), 531 to 563. Open sources: Positively invariant set, Phase plane, Pen (enclosure) and Wattle (construction) (Wikipedia, CC BY-SA 4.0); the hurdle pages of the Conservation Handbooks; a maker\'s page on a sprung sheep gate.',
  href: 'https://en.wikipedia.org/wiki/Positively_invariant_set',
  note: 'Ours: the sheepfold, the pegs, all starts and runs, the finding that one step fails for long delays, and its repair. The author\'s: the lemma of the two lines, the theorem for three points, the closing band and the theorem for a steady picture.',
});
export const ANCHORS = Group('A fold on a hillside', Anchor('sheepfold', 'two pens that can be entered and never left'), Anchor('gate', 'a line that the law lets be crossed one way only'), Anchor('sheep', 'a pair of numbers, moving as the law says'), Anchor('hurdle', 'a line on which one of two speeds is nought'));
export const CAST = Object.freeze([
  part('the wedge between the two lines', 'sheepfold', 'wood', 'gates', 'on both its borders the law points inward', 'a pen whose only gates swing in', 'w03d1.gates', 'A real sheep can jump, and a gate can be held open; the law has no exception.'),
  part('a crossing', 'gate', 'brass', 'walk', 'each order changes at most once', 'a sprung leaf that opens one way', 'w03d1.once', 'The law can be crossed anywhere along the half line, not only where a gate hangs.'),
  part('the two differences of a pair', 'sheep', 'wax', 'ring', 'a share goes toward an average, and the average closes round it', 'a sheep that walks toward the middle of three pegs', 'w03d1.band', 'Sheep wander; the law never does. And a sheep has a size, so at the post they queue.'),
  part('a line with one speed nought', 'hurdle', 'wood', 'field', 'between the two lines the law keeps one direction', 'a fence that marks where a walk changes its way', 'w03d1.gates', 'A hurdle can be moved; these two lines stand where the law puts them.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
