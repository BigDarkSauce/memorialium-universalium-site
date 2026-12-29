/**
 * Deep dive w09d3 of Grossberg's works (book gw), "Kettles, a balance and a crank" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w09): how long an answer
 * takes, who answers first, why the weaker one never shows, the rule of more than half, one movement at many speeds. Study: phase3/p1969j.md F, p1970c.md D, E,
 * p1964b.md E, I. Things: ./w09-d3-sets.js; numbers: ./w09-dives2-values.js; laws: js/core/gw/races.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { scene, badge } from './w09-dives2-kit.js';
import { SETS } from './w09-d3-sets.js';
import { D3 as PROOFS } from './w09-dives2-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ kettle: 'ttttt', line: 'tttt', mask: 'tttt', most: 'tttt', gesture: 'tttt' });
export const PLAY = Object.freeze({
  id: 'w09d3',
  title: 'Kettles, a balance and a crank',
  scenes: [
    scene({ id: 'kettle', title: 'Three waits', model: badge('his chain of two cells, as kettle and pot'), beats: [
      'A flame warms a kettle, steam warms a second pot, the flag goes up.',
      { say: 'Three waits: the kettle to its line, the pipe, the pot to its line.', concept: 'a reaction time has parts' },
      { say: 'A larger flame shortens the first and the last, but not the pipe.', concept: 'a stronger input' },
      { say: 'Practice opens the valve wider: only the last wait gets shorter.', concept: 'a stronger trace' },
      { say: 'Too small a flame: the kettle stays under its line, the flag stays down.', concept: 'an infinite wait' },
    ] }),
    scene({ id: 'line', title: 'Who is first?', model: badge('two sources, two flames, one line'), beats: [
      'Two kettles, small and large flame, line at rest: both flags rise at once.',
      { say: 'Raise both lines alike, and the larger flame is first.', concept: 'the line makes a race' },
      { say: 'Lit 0.8 later, the larger flame is still first.', concept: 'late and still first' },
      { say: 'Lit 1.6 later, it comes second, however large the flame.', concept: 'too late' },
    ] }),
    scene({ id: 'mask', title: 'There, and never seen', model: badge('one source, two replies that cool each other'), beats: [
      'One kettle feeds two pots, through a wide valve and a narrow one.',
      { say: 'The wide side warms first and turns cold water on the other.', concept: 'first over the line' },
      { say: 'So the second flag stays down, though its valve is still open.', concept: 'a masked memory' },
      { say: 'The old surroundings warm the second pot too: strongly enough, and it wins.', concept: 'the old place helps' },
    ] }),
    scene({ id: 'most', title: 'More than half', model: badge('each input spurs its own cell, brakes others'), beats: [
      'Three claims, ten pebbles: each weighs its own against all the others.',
      { say: 'Seven of ten: that pan sinks. No second claim can have over half.', concept: 'at most one answer' },
      { say: 'Four, three, three: none has over half, so nobody answers.', concept: 'no majority' },
      { say: 'A clearer majority is quicker; so is the same majority with twice the pebbles.', concept: 'how fast it is decided' },
    ] }),
    scene({ id: 'gesture', title: 'One gesture, many speeds', model: badge('one command cell, as a crank and drums'), beats: [
      'One crank turns three drums; each drum winds the string of one arm.',
      { say: 'The strings come in as the drums are wide: two to five to three.', concept: 'the form lies in the weights' },
      { say: 'A stronger command lifts faster, and the strings keep their proportions.', concept: 'the speed lies in the input' },
      { say: 'Halfway up, at any speed, each arm stands at the same mark.', concept: 'one form, many speeds' },
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg, On learning of spatiotemporal patterns by networks with ordered sensory and motor components (1969), Neural pattern discrimination (1970), and his book manuscript of 1964. Open sources: Mental chronometry, Newton\'s law of cooling, Lateral inhibition, Winner-take-all, Motor program, Kettle, Alcohol burner, Thermometer, Ball valve, Weighing scale, Tendon (Wikipedia, CC BY-SA 4.0).',
  href: 'https://en.wikipedia.org/wiki/Mental_chronometry',
  note: 'Ours: kettles, cold water, pebbles and crank, all numbers on the slates, and the limit that a later input can win only if it starts before the first has passed its line. The author\'s: the three parts of a reaction time, the rule for the later input, the masked reply and the old surroundings (told in words), the rule of more than half, and the gesture with fixed proportions, which supposes that a muscle shortens as fast as its cell is active. Our runs test his statements; they do not prove them.',
});
export const ANCHORS = Group('Kettles, a balance, a crank', Anchor('kettle', 'it warms by its flame and cools the more the warmer it is'), Anchor('flame', 'a small one never brings the kettle to a high line'), Anchor('valve', 'how far it is open decides how much passes'), Anchor('balance', 'one side against all the rest'), Anchor('crank', 'one hand turns all the drums, fast or slowly'));
export const CAST = Object.freeze([
  part('the potential of a cell', 'kettle', 'brass', 'kettle', 'it warms by the input and cools in proportion to its warmth', 'a round pot over a spirit lamp', 'w09d3.kettle', 'Water stops at its boiling point; the law has no such stop.'),
  part('the input', 'flame', 'wax', 'line', 'larger means sooner at the line, too small means never', 'the flame of a spirit lamp', 'w09d3.line', 'A real flame takes a moment to grow; the input is there at once.'),
  part('the trace', 'valve', 'brass', 'mask', 'it sets how much of the same signal gets through', 'a ball valve in a pipe', 'w09d3.mask', 'A valve is turned by a hand; a trace grows by use.'),
  part('the rule of the majority', 'balance', 'brass', 'most', 'its own weight against all others together', 'three pairs of pans', 'w09d3.most', 'A balance tips in both directions; the losing cell only stays silent.'),
  part('the command cell', 'crank', 'iron', 'gesture', 'one turn moves all three by fixed amounts', 'a crank on a shaft with drums', 'w09d3.gesture', 'A shaft cannot slip; that all cells decay alike is an assumption.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
