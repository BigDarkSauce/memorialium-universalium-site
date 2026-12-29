/**
 * Deep dive w01d1 of Grossberg's works (book gw), "From A then B to the two laws" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w01): each term of
 * the law of a cell and of the law of a link is asked for by one fact of saying A and then B, and the picture shows what goes wrong without it.
 * Study: phase3/p1969a.md C and D, p1967a.md B, p1971a.md E, p1968d.md A and B, p1964a.md D. Things: ./w01-d1-sets.js; numbers: ./w01-d1-values.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w01-d1-sets.js';
import * as V from './w01-d1-values.js';
import { D1 as PROOFS } from './w01-dives-rigor.js';

export { SETS, PROOFS };
/** What each caption is about: t the thing (whole in a phone's frame), f a line of pure formula or of whose claim. */
export const MARK = Object.freeze({ hum: 'tttftf', way: 'tttttf', meet: 'ttttff', keep: 'tttf', laws: 'tffttf' });
const ours = (text) => badge(text);
export const PLAY = Object.freeze({
  id: 'w01d1',
  title: 'From A then B to the two laws',
  scenes: [
    sc({ id: 'hum', title: 'A letter that fades', model: ours('our bells: a hum stands for an activity'), beats: [
      'Someone says A: bell A is struck. Its hum is the activity x.',
      'A ball leans on the lip and jumps for as long as it hums.',
      'The fact: A steers the next answer now, and no longer after a day.',
      { say: 'So x must fade by itself: dx/dt = -a x + I.', concept: 'why activity decays' },
      'Take -a x away, and yesterday\'s strike hums as loud as today\'s.',
      'That it fades is asked for. That it fades by equal shares is chosen.',
    ] }),
    sc({ id: 'way', title: 'Something travels', model: ours('our run of the law of 1969, strength held'), beats: [
      'AB has been learned: ten strands run from A to a hammer at B.',
      'Strike A alone. B answers later, and nobody pulled B\'s rope.',
      { say: 'So something went from A to B, and took a time: the lag T.', concept: 'why a signal takes time' },
      'Cut all the strands: A hums as before, and B stays silent.',
      { say: 'Five strands of ten: half the answer. Signal times strength, b x_A(t-T) z.', concept: 'why the link multiplies' },
      'Asked for: a lag, and an "and". Chosen: a plain product, simply added.',
    ] }),
    sc({ id: 'meet', title: 'Where two times meet', model: ours('our run: every case from a bare link'), beats: [
      'Only at B\'s hammer do A\'s past and B\'s present meet.',
      { say: 'A, then B one lag later: pull and hum meet. Two strands are laid.', concept: 'why learning multiplies' },
      'A without B: the pull finds a silent bell. No strand.',
      'B without A: a hum, but no pull comes. No strand.',
      'Only "both" lays strands: growth is c x_A(t-T) x_B.',
      'The simplest rule with this table: chosen by the author, not proved.',
    ] }),
    sc({ id: 'keep', title: 'Must the strands wear?', model: ours('our run: fifty units of silence'), beats: [
      'Now leave both bells alone. Must the strands wear away?',
      { say: `With a loss -u z: ${V.KEPT} of ten are left after fifty units.`, concept: 'why memory decay is a choice' },
      'Without that loss all ten stay.',
      'No fact so far asks for it. The paper of 1969 adds it lightly.',
    ] }),
    sc({ id: 'laws', title: 'Two laws', model: ours('our run of both laws; our constants'), beats: [
      'A bare link: strike A, and B stays silent.',
      { say: 'What a cell does: it fades, it is struck, it is reached by others.', concept: 'the law of a cell' },
      { say: 'What a link remembers: A\'s past times B\'s present, less a slow loss.', concept: 'the law of a link' },
      `Three times A, then B: from no strand to ${V.EIGHT}.`,
      'Strike A alone once more, and now B answers.',
      'Fade, lag and two "ands" are asked for. Their exact forms are chosen.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The derivation in our own words, from our study of S. Grossberg\'s papers: the note in PNAS 57 (1967), p. 1330; Embedding fields: a theory of learning with physiological implications (1969), pp. 217 to 223; the review of 1971; The Theory of Embedding Fields (1964), pp. 13 and 14. Open sources: Hebbian theory, Leaky integrator, Bell, Church bell, Strike tone and Bellfounding (Wikipedia, CC BY-SA 4.0); G. Bi and M. Poo, Journal of Neuroscience 18 (1998), 10464 (abstract); B. Hibberts, on the partials of bells.',
  href: 'https://en.wikipedia.org/wiki/Hebbian_theory',
  note: 'Ours: the bells, balls and strands, all constants and runs, the removal of single terms, and the remark that another rule would have the same zeros. The author\'s: the facts, the terms, and the statement that several of them are the simplest choice.',
});
export const ANCHORS = Group('Bells of a tower', Anchor('bell', 'a cell that is struck and hums on'), Anchor('hammer', 'the place where a signal arrives'), Anchor('rod', 'what feels the hum of the sender'));
export const CAST = Object.freeze([
  part('the activity of a cell', 'bell', 'brass', 'hum', 'x rises with a strike and then loses the same share in every unit of time', 'a bell that hums, and a light ball thrown off by its lip as far as x', 'w01d1.hum', 'A bell has many partials that fade at different rates; x is one number with one rate.'),
  part('the signal under way', 'rod', 'wood', 'way', 'what arrives now left the sender one lag ago and is multiplied by the strength', 'a rod at bell A shakes the strands, and the wave needs a lag to reach the hammer', 'w01d1.way', 'A wave in a real cord also comes back; the signal of the law runs one way.'),
  part('the strength of the link', 'strand', 'thread', 'meet', 'strength grows only while an arriving signal meets a present activity', 'strands laid between the two bells, ten for a strength of one', 'w01d1.meet', 'Nobody lays cords by striking bells; the growth is the law\'s, not the tower\'s.'),
  part('the arrowhead', 'hammer', 'brass', 'laws', 'the place where the signal is multiplied by the strength and enters the receiver', 'the hammer at bell B, moved by the strands', 'w01d1.laws', 'A hammer hits or misses; the law adds a smooth amount.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
