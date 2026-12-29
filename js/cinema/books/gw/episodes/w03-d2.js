/**
 * Deep dive w03d2 of Grossberg's works (book gw), "Long pipe, slow leak" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w03): why a delay can help
 * a group forget what it was taught, what a straight-line approximation loses, and a network in which a delay does harm.
 * Study: phase3/p1968b.md B, D, p1969d.md. Things: ./w03-d2-sets.js; numbers: ./w03-d2-values.js; law: js/core/gw/pipes.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w03-d2-sets.js';
import * as V from './w03-d2-values.js';
import { D2 as PROOFS } from './w03-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ leak: 'ttttf', sign: 'ttttff', straight: 'tttff', swing: 'ttttf' });
export const PLAY = Object.freeze({
  id: 'w03d2',
  title: 'Long pipe, slow leak',
  scenes: [
    sc({ id: 'leak', title: 'Water under way', model: badge('our likeness, exact in its numbers'), beats: [
      'Two tanks run out. Half leaks away, half goes into a glass pipe.',
      'Pumps bring the pipe\'s water back. The right pipe is six times as long.',
      { say: `After 4 units of time: ${V.N.short()} left here, ${V.N.long()} left there.`, concept: 'a delay slows the dying' },
      'Water under way in the long pipe cannot leak meanwhile. That slows the loss.',
      'In the law a cell\'s activity fades like this, and signals return late.',
    ] }),
    sc({ id: 'sign', title: 'Does the old mark go?', model: badge('our run of the law of 1968'), beats: [
      'Beside each tank stands one link. Grey is what it was taught before.',
      'Blue is laid down since, alike for all bowls: it carries no lesson.',
      { say: `With the short pipe, blue stops at ${V.N.stays()}. Some of the old mark stays.`, concept: 'an old mark that stays' },
      `With the long pipe, blue comes to ${V.N.goes()}. The old mark is lost.`,
      `The sign of sigma decides it. Here it turns at a delay of ${V.N.turn}.`,
      { say: 'Stated in 1968: sigma above nought at one delay stays so at longer ones.', concept: 'the sign of sigma' },
    ] }),
    sc({ id: 'straight', title: 'What the straight line loses', model: badge('our check of the approximation of 1969'), beats: [
      'Three bowls, three crates: jars show what each bowl gives to all three.',
      'By the full law, every crate ends alike: 0.50, 0.30, 0.20.',
      { say: 'Red rings: the straight-line approximation. Each crate misses in its own way.', concept: 'what linearising loses' },
      'Why? It takes the change of a product as a sum of two changes.',
      'The paper studies the approximation; it does not prove that the rest is harmless.',
    ] }),
    sc({ id: 'swing', title: 'Where a delay does harm', model: badge('our run: leak 2, gain 1, fading 3'), beats: [
      'Now three tanks that feed only each other. They start uneven.',
      'With a delay of 3 in every pipe, they come to rest, level.',
      { say: 'With a delay of 6 they swing, and the swing grows.', concept: 'a delay that destabilises' },
      'A delay slows a leak; it can also keep a group from resting.',
      `For the approximation, 1969 gives a safe range: here, delays up to ${V.N.edge}.`,
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg\'s papers: Bulletin of the AMS 74 (1968), pp. 100 to 105; On the variational systems of some nonlinear difference-differential equations, J. Differential Equations 6 (1969), 544 to 577. Open sources: Delay differential equation, Linearization, Hopf bifurcation and Aqueduct (water supply) (Wikipedia, CC BY-SA 4.0).',
  href: 'https://en.wikipedia.org/wiki/Delay_differential_equation',
  note: 'Ours: the tanks, all runs, the turn at 0.81, the misses of the straight line and the growing swing. The author\'s: the law, sigma and its sign, the approximation and its condition. The author also guesses that without own loops the full law forgets for three bowls or more; at a delay of 6 our run does not come to rest.',
});
export const ANCHORS = Group('Tanks and long pipes', Anchor('tank', 'activity that runs out'), Anchor('pipe', 'a delay: what is in it is on its way'), Anchor('drain', 'the part that is lost for good'), Anchor('pump', 'the gain that brings a signal back'));
export const CAST = Object.freeze([
  part('activity with a delayed return', 'tank', 'glass', 'leak', 'a longer way back slows the dying down', 'water in a long pipe cannot leak meanwhile', 'w03d2.leak', 'A real pump needs power, and a real pipe has friction; here both cost nothing.'),
  part('the delay', 'pipe', 'brass', 'swing', 'the longest allowed delay is finite', 'a return that comes too late pushes the wrong way', 'w03d2.swing', 'Pipes carry water one way; a link here carries a signal and also keeps a trace.'),
  part('what the old mark becomes', 'drain', 'iron', 'sign', 'the sign of sigma decides whether the old part is lost', 'a grey part that shrinks while blue is laid down', 'w03d2.sign', 'A drain takes water at once; a link loses its old part bit by bit.'),
  part('the return of the signal', 'pump', 'iron', 'leak', 'what comes back later leaks later', 'a pump that lifts back whatever the pipe delivers', 'w03d2.leak', 'The gain has no engine in the law; it is only a number.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
