/**
 * Deep dive w05d1 of Grossberg's works (book gw), "One garden, two listeners" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w05): strengths that grow
 * little by little and answers that come all at once, out of one law; rivals, an error and its cure, pairs, and why no chain of chances replaces the field.
 * Study: phase3/p1964a.md F, H, I, N. Things: ./w05-d1-sets.js; numbers: ./w05-d1-values.js; law: js/core/gw/answers.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w05-d1-sets.js';
import * as V from './w05-d1-values.js';
import { D1 as PROOFS } from './w05-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ clack: 'ttttf', rivals: 'tttf', error: 'ttttt', pairs: 'tttt', chain: 'tttf' });
const [fast, slow] = [V.N.way('fast'), V.N.way('slow')];
export const PLAY = Object.freeze({
  id: 'w05d1',
  title: 'One garden, two listeners',
  scenes: [
    sc({ id: 'clack', title: 'Slow water, sudden clack', model: badge('our run: one item asked after each trial'), beats: [
      'Each trial pours water into a bamboo tube. At the brass mark it tips.',
      { say: 'Trial by trial the water stands a little higher, and nothing is heard.', concept: 'strength grows by degrees' },
      { say: 'At trial six it passes the mark, and clack: the whole answer at once.', concept: 'the answer is all or none' },
      'One listener counts clacks: none, then all. One looks at the water: slow growth.',
      'The paper of 1964 finds both in one field, and gives no verdict.',
    ] }),
    sc({ id: 'rivals', title: 'The mark moves', model: badge('our numbers: rivals of strength 0.05'), beats: [
      `Beside one weak rival, an answer of strength ${V.N.need[0]} is enough.`,
      `Beside nine rivals the same answer needs ${V.N.need[1]}.`,
      { say: `Beside nineteen it needs ${V.N.need[2]}. The tube is full at 1, and stays silent.`, concept: 'more choices, harder answer' },
      'Strength counts only as far as it stands out from the rest.',
    ] }),
    sc({ id: 'error', title: 'An error feeds itself', model: badge('our run: the right item shown each trial'), beats: [
      'One cue, two lines. The wrong one starts a little ahead.',
      { say: 'So the wrong answer is said, and what is said feeds its own line.', concept: 'an answer is an input too' },
      `After 80 trials the wrong line has ${V.N.to()}, the right one only ${V.N.right()}.`,
      { say: 'Start again, and hold the wrong answer back: now the right line grows.', concept: 'silence cures' },
      'From trial three the right one leads. Near a tie the page asks silence.',
    ] }),
    sc({ id: 'pairs', title: 'Two by two', model: badge('our runs of the law of 1964'), beats: [
      'Learn words in pairs, A and B, and a line grows each way.',
      { say: `In our run the pair reaches ${V.N.pair()[0]} onward and ${V.N.pair()[1]} back.`, concept: 'a pair runs both ways' },
      `A list reaches ${V.N.list()[0]} onward, but only ${V.N.list()[1]} back.`,
      `Yet equal lines can answer unequally: a third line leaves B only ${V.N.third()[0]}.`,
    ] }),
    sc({ id: 'chain', title: 'Is it a chain?', model: badge('our runs: three of six points, 10 rounds'), beats: [
      'Three words in a row. The upper line runs straight from first to third.',
      { say: 'Could the way through the second explain it? Multiply its two shares.', concept: 'the chain rule on trial' },
      `Shown fast, direct ${fast[0]} against chain ${fast[1]}. Shown slowly, ${slow[0]} against ${slow[1]}.`,
      'This chain fails. What follows hangs on the whole field, not the last word.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg\'s monograph The theory of embedding fields with applications to psychology and neurophysiology (1964). Open sources: H. L. Roediger and K. M. Arnold, The one-trial learning controversy and its aftermath (2012, PubMed Central); K. D\'Angelo and K. Humphreys on tip-of-the-tongue states (abstract); Shishi-odoshi and Errorless learning (Wikipedia, CC BY-SA 4.0).',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4989509',
  note: 'Ours: the garden, all numbers and runs, the rule that the larger line is said, and the count of settings in which an error wins or loses. The author\'s: the law, the measure of an answer that stands out, silence near a tie, lines both ways in pairs, and the case against a chain on the items.',
});
export const ANCHORS = Group('A garden with tipping bamboo', Anchor('bamboo tube', 'a strength that grows and an answer that comes at once'), Anchor('spout', 'a line that feeds a point by its share'), Anchor('channel', 'a line between two items'), Anchor('stepping stone', 'one item of a pair or a row'));
export const CAST = Object.freeze([
  part('an answer and its strength', 'bamboo tube', 'wood', 'clack', 'a strength that grows by degrees gives an answer at one trial', 'a tube that fills for five trials and tips at the sixth', 'w05d1.clack', 'A real tube tips at one filling; here the mark depends on the rivals.'),
  part('a line and what it feeds', 'spout', 'glass', 'error', 'an answer that is said feeds its own line', 'the fuller tube tips, and its gutter runs wider', 'w05d1.error', 'Water that tips out of a real tube does not widen its gutter.'),
  part('lines between items', 'channel', 'wood', 'pairs', 'practice in pairs makes lines both ways', 'two gutters between two stones, one each way', 'w05d1.pairs', 'Water runs down only; a line may run either way.'),
  part('one item among others', 'stepping stone', 'stone', 'chain', 'the direct line is not the product of the steps', 'three stones, and a gutter that passes over the second', 'w05d1.chain', 'Stones stay as they are; the state of an item changes all the time.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
