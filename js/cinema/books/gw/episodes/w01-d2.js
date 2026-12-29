/**
 * Deep dive w01d2 of Grossberg's works (book gw), "Where the stuff is taken from" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w01): a contact spends
 * transmitter to speak. If it is taken from the trace, use destroys the memory; if from a store that the trace refills, use only tires the contact.
 * Study: phase3/p1969k.md E and F (pp. 351 to 356), p1964c.md P (p. 293), p1964b.md B.5 (p. 124), 10-WAVE1-SYNTHESIS.md 1.5. Things: ./w01-d2-sets.js; numbers: ./w01-d2-values.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w01-d2-sets.js';
import { N } from './w01-d2-values.js';
import { D2 as PROOFS } from './w01-dives-rigor.js';

export { SETS, PROOFS };
/** t: the caption is about the thing; f: about a formula or about whose claim it is. */
export const MARK = Object.freeze({ ask: 'ttttt', oven: 'tfttf', shelf: 'tfttf', burst: 'ttftt', whose: 'fffff' });
export const PLAY = Object.freeze({
  id: 'w01d2',
  title: 'Where the stuff is taken from',
  scenes: [
    sc({ id: 'ask', title: 'Ovens and loaves', model: badge('our bakery: ovens remember, loaves are spent'), beats: [
      'Ten clay ovens stand for the trace z: what a link has learned.',
      { say: 'Twenty loaves on the shelf stand for transmitter, made and ready.', concept: 'trace and store' },
      'A signal is an order. To speak, a link must give something away.',
      'Ovens are built slowly, by lessons. Loaves are baked all day.',
      'So who pays for an order: the ovens, or the shelf?',
    ] }),
    sc({ id: 'oven', title: 'If the ovens pay', model: badge('our run of the first law'), beats: [
      'First law: every order is cut out of the ovens themselves.',
      { say: 'dz/dt = -k F z, solved: z = z0 e^(-k F t).', concept: 'loss from the trace' },
      `After a rush of ten units ${N.ovens} of the ten ovens is left.`,
      'Ten units of rest bring nothing back: this law only takes away.',
      'In 1969 the author refused it: use would destroy the memory.',
    ] }),
    sc({ id: 'shelf', title: 'If the shelf pays', model: badge('our run of the second law'), beats: [
      'Second law: the shelf pays, and the ovens bake after it.',
      { say: 'dS/dt = m (z - S) - k F S. z never pays.', concept: 'loss from the store' },
      `The same rush: ${N.left} loaves of 20 are left, and all ten ovens.`,
      `Ten units of rest: ${N.back} loaves again, and nobody taught anything.`,
      'A long rush leaves S at m z/(m + k F), never at nought.',
    ] }),
    sc({ id: 'burst', title: 'The first batch after a rest', model: badge('our run: loaves sent in a unit of time'), beats: [
      { say: `After a long rest the shelf is full. Orders take ${N.first} loaves a unit.`, concept: 'burst after rest' },
      `The rush goes on, the shelf runs low: ${N.last} a unit.`,
      `First against last is (m + k F)/m. Here that is ${N.ratio} times.`,
      `Order twice as hard: ${N.first2} at first, then ${N.last2}.`,
      `In the long run always less than ${N.most}: all that ten ovens can bake.`,
    ] }),
    sc({ id: 'whose', title: 'Whose law is which', model: badge('pages from our study; the bakery is ours'), beats: [
      { say: 'The work of 1964 weighs both. P. 124: suppose use wears the trace itself.', concept: 'who takes it where' },
      'On p. 293 a store is spent and refilled: the law of our shelf.',
      'In 1969, p. 351, release is charged to the store. The trace is spared.',
      'Open: another paper of 1969 offers a trace that fades while signals arrive.',
      'Today a tiring contact is usually explained by spent vesicles: an empty shelf.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The two laws in our own words, from our study of S. Grossberg\'s papers: the paper of 1969 on the production and release of transmitter, pp. 351 to 356; The Theory of Embedding Fields (1964), pp. 124 and 293; Journal of Mathematics and Mechanics 19, p. 90. Open sources: Short-term synaptic depression, Synaptic vesicle, Masonry oven and Peel (Wikipedia, CC BY-SA 4.0); R. Zucker and W. Regehr, Annual Review of Physiology 64 (2002), 355, D. Fioravante and W. Regehr, Current Opinion in Neurobiology 21 (2011), 269 (abstracts); W. Rubel, All about wood fired bread ovens.',
  href: 'https://en.wikipedia.org/wiki/Short-term_synaptic_depression',
  note: 'Ours: the bakery, all constants and runs, both laws written without a threshold and for a receiver that does not answer. The author\'s: the loss from the trace, supposed on p. 124 of 1964 beside a reading that avoids it and refused in 1969; the law of the store, and the reason for charging release to it.',
});
export const ANCHORS = Group('A bakery', Anchor('oven', 'what can make, and is built slowly'), Anchor('loaf', 'what is made, and spent'), Anchor('shelf', 'a store that empties and fills'), Anchor('basket', 'where the sold goods go'));
export const CAST = Object.freeze([
  part('the trace', 'oven', 'earth', 'oven', 'if release is taken from the trace, use shrinks it by the same share in each unit of time', 'clay ovens that are cut up to pay for orders', 'w01d2.oven', 'No baker sells his ovens; that is the point of the paper\'s refusal.'),
  part('the transmitter', 'loaf', 'wax', 'ask', 'transmitter is made in proportion to the trace and given away in proportion to what is there', 'loaves baked by the ovens and taken away by orders', 'w01d2.ask', 'A customer takes one loaf at a time; the law takes a share of all that stand there.'),
  part('the store', 'shelf', 'wood', 'shelf', 'use empties the store, rest fills it, and the trace is untouched', 'a rack for twenty loaves beside ten burning ovens', 'w01d2.shelf', 'In the paper a rush can also add to the trace, when the receiver answers.'),
  part('what is sent', 'basket', 'wood', 'burst', 'after a rest much is sent at first, then only what is newly made', 'a basket that fills fast from a full rack and slowly from an empty one', 'w01d2.burst', 'The basket never overflows here; the picture does not count what it holds.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
