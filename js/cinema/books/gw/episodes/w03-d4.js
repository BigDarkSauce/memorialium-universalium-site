/**
 * Deep dive w03d4 of Grossberg's works (book gw), "Wind from its own fire" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w03): one cell that feeds
 * itself can rest at two heights, though a printed theorem lets all bounded solutions come together; how that was found, and what stays true.
 * Study: phase3/p1969g.md E. Things: ./w03-d4-sets.js; numbers: ./w03-d4-values.js; law: js/core/gw/hearth.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w03-d4-sets.js';
import * as V from './w03-d4-values.js';
import { D4 as PROOFS } from './w03-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ own: 'ttttt', upper: 'ttft', how: 'ttttf' });
export const PLAY = Object.freeze({
  id: 'w03d4',
  title: 'Wind from its own fire',
  scenes: [
    sc({ id: 'own', title: 'A fire that draws its own wind', model: badge('our likeness of one cell'), beats: [
      'A cell that feeds itself is like a fire that draws its own wind.',
      'A hotter fire draws more air, and more air makes a hotter fire.',
      `Lit from nothing, the left fire settles at ${V.N.low}.`,
      { say: `Lit higher, the right one rests too, at ${V.N.high}. The hearths are alike.`, concept: 'two resting states' },
      'A theorem printed in 1969 lets such fires come together. These two do not.',
    ] }),
    sc({ id: 'upper', title: 'How firm is the upper rest?', model: badge('our runs of one cell'), beats: [
      'Start the left fire 3 percent below the upper rest.',
      { say: 'It sinks, slowly at first, down to the lower rest.', concept: 'an unsteady rest' },
      'Start the right one 3 percent above it: it grows without a bound.',
      'So this much holds in our runs: starts below the upper rest come together.',
    ] }),
    sc({ id: 'how', title: 'How it was found', model: badge('our check of a proof of 1969'), beats: [
      'We tried the proof\'s eight equations at 200 random points.',
      'Seven held at every point. The third did not: a factor was lost.',
      { say: 'That settles nothing yet: a proof can slip and its theorem still be true.', concept: 'a slip is not a refutation' },
      'So we looked for two rests in one single cell, and there they were.',
      'The first part stands for quiet starts. A corrected second part is still open.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg\'s paper On learning and energy-entropy dependence in recurrent and nonrecurrent signed networks, J. Statistical Physics 1 (1969), 319 to 350, Theorem 3. Open sources: Bistability, Positive feedback, Stack effect, Forge and Chimney (Wikipedia, CC BY-SA 4.0).',
  href: 'https://en.wikipedia.org/wiki/Bistability',
  note: 'Ours: the hearths, the constants, the two rests, the runs from 24 starts, and the test of the eight equations. The author\'s: the law, the theorem in two parts and its proof. The slip touches the second part only.',
});
export const ANCHORS = Group('Two hearths', Anchor('fire', 'an activity that feeds itself'), Anchor('hearth', 'one cell with its loop and its light'), Anchor('chimney', 'the loop that turns heat into more air'), Anchor('brick', 'one equation of a proof'));
export const CAST = Object.freeze([
  part('an activity with its own loop', 'fire', 'fire', 'own', 'one cell has two resting states', 'a fire whose own draught keeps it at one of two heights', 'w03d4.rest', 'A real fire burns down its wood; the light on this cell never ends.'),
  part('the loop through the trace', 'chimney', 'wax', 'upper', 'starts below the upper rest come to the lower one', 'a draught that is a little too weak lets the fire sink', 'w03d4.below', 'A chimney needs time to warm; here the trace plays that part.'),
  part('one step of a proof', 'brick', 'wax', 'how', 'both printed conditions hold and still there are two rests', 'a row of bricks in which one falls', 'w03d4.rest', 'A wall may stand without one brick; whether a proof does must be looked at.'),
  part('one cell under a steady light', 'hearth', 'stone', 'own', 'the same constants allow two rests', 'two hearths built exactly alike', 'w03d4.rest', 'Two real hearths are never quite alike; here they share every constant.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
