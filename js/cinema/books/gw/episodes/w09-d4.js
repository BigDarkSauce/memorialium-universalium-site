/**
 * Deep dive w09d4 of Grossberg's works (book gw), "Two balloons and a slack cord" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w09): a need and its
 * opposite, relief that comes back to rest and not over it, a need that calls its own supply, a background that carries a weak signal through six relays.
 * Study: phase3/p1964b.md G, H, p1964d.md K, L. Things: ./w09-d4-sets.js; numbers: ./w09-dives2-values.js; laws: js/core/gw/opposites.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { scene, badge } from './w09-dives2-kit.js';
import { SETS } from './w09-d4-sets.js';
import { D4 as PROOFS } from './w09-dives2-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ pair: 'tttt', relief: 'ttttt', loop: 'tttt', poles: 'ttttt' });
export const PLAY = Object.freeze({
  id: 'w09d4',
  title: 'Two balloons and a slack cord',
  scenes: [
    scene({ id: 'pair', title: 'A need and its opposite', model: badge('his two cells that hold each other down'), beats: [
      'Two leaking balloons under one plank: each, as it swells, presses the other.',
      { say: 'The stronger pump lifts its side; the tilt shows the difference, the net need.', concept: 'only the difference counts' },
      { say: 'Equal pumps: the plank is level, yet both balloons press. That is not rest.', concept: 'an active stalemate' },
      { say: 'If a strong squeeze stops the other\'s pump, the first to lead stays ahead.', concept: 'the pair remembers' },
    ] }),
    scene({ id: 'relief', title: 'Back, not over', model: badge('the two cells while pain lasts, and after'), beats: [
      'A steady pump holds the left balloon; a hoop marks its size at rest.',
      { say: 'Pain pumps up the right one, and the plank presses the left one small.', concept: 'held down' },
      { say: 'Pain stops, and the left balloon swells again: his "inhibitory rebound".', concept: 'relief' },
      { say: 'It comes back to the hoop, not over it: 80 of 80 runs.', concept: 'back to rest' },
      { say: 'If a resting pump on the right stops with the pain, the left overshoots.', concept: 'what an overshoot needs' },
    ] }),
    scene({ id: 'loop', title: 'A need that feeds itself', model: badge('our small model of his loop'), beats: [
      'Now one balloon is a need: a slow pump fills it all the time.',
      { say: 'High enough, the plank presses a valve: the act, which lets some out.', concept: 'the need calls the act' },
      { say: 'So the need settles, here near a third of what it could be.', concept: 'a loop through the world' },
      { say: 'Take the valve away, forbid the act: the need swells almost to full.', concept: 'without the act' },
    ] }),
    scene({ id: 'poles', title: 'Help from the whole field', model: badge('six relays with a threshold, as poles'), beats: [
      'A pull runs down six poles; at each step slack cord swallows some.',
      { say: 'It dies out on the way: the last two poles do not move.', concept: 'a signal dies out' },
      { say: 'Now one rail leans all six poles a little, all alike.', concept: 'a background' },
      { say: 'Alone it sends nothing on: each lean is smaller than the slack.', concept: 'the background is silent' },
      { say: 'Rail and pull together: now the same pull reaches the last pole.', concept: 'it carries the signal' },
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of the book manuscript S. Grossberg wrote in 1964: feelings beside words, sets of antagonists, a background from the reticular formation, needs and relief. Open sources: Reciprocal inhibition, Opponent-process theory, Drive theory, Reticular formation, Stochastic resonance, Balloon, Seesaw, Backlash (Wikipedia, CC BY-SA 4.0).',
  href: 'https://en.wikipedia.org/wiki/Reciprocal_inhibition',
  note: 'Ours: balloons, valve, poles and rail, both equations of the pair, the small model of the loop, all numbers and all runs, and the finding that two cells that only inhibit each other never lift the freed one over its rest. The author\'s, in words and without equations: that need and plenty hold each other down, that the net imbalance is what counts, the "inhibitory rebound" after pain, the loop through the world, and the background that helps before the answer. He calls this section little more than a sketch. Pain and relief are his reading of a circuit, not facts about people.',
});
export const ANCHORS = Group('Balloons, poles and cords', Anchor('balloon', 'it holds what is pumped in and leaks the more it holds'), Anchor('seesaw', 'one plank: what lifts one side presses the other'), Anchor('pump', 'a steady hand that keeps a cell supplied'), Anchor('cord', 'while it is slack a pull does not get through'), Anchor('rail', 'one bar that moves everything on it alike'));
export const CAST = Object.freeze([
  part('the activity of a need', 'balloon', 'wax', 'pair', 'it holds what comes in and loses more the fuller it is', 'a rubber balloon with a leaking nozzle', 'w09d4.pair', 'A real balloon is hardest to fill at the start; a cell is not.'),
  part('inhibition in both directions', 'seesaw', 'wood', 'relief', 'what lifts one side presses the other', 'a plank on a pivot', 'w09d4.relief', 'A plank presses at once; signals between cells need time.'),
  part('the source of a need', 'pump', 'iron', 'loop', 'it goes on whether or not the need is met', 'a hand pump', 'w09d4.loop', 'Hunger does not grow at a fixed beat.'),
  part('a threshold', 'cord', 'thread', 'poles', 'a pull gets through only once the slack is gone', 'slack cords between poles', 'w09d4.poles', 'A taut cord passes a pull at once; a relay takes time.'),
  part('a background for the whole field', 'rail', 'iron', 'poles', 'it leans all the poles by the same amount', 'one rail with a peg behind each pole', 'w09d4.poles', 'His nucleus gives less to the entrance and more to the far fields.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
