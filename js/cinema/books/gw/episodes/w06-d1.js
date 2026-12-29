/**
 * Deep dive w06d1 of Grossberg's works (book gw), "Two ramps of blocks" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w06): how many traces are awake at
 * once, what every other word takes from a link, why the two ramps leave the middle weakest, which links are equal, and a printed sum that stops one word short.
 * Study: phase3/p1969b.md B, C, E, F and p1971c.md B. Things: ./w06-d1-sets.js; numbers: ./w06-dives-values.js; laws: js/core/gw/list.js, overlap.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w06-d1-sets.js';
import * as V from './w06-dives-values.js';
import { D1 as PROOFS } from './w06-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ matches: 'ttttf', meeting: 'ttttf', ramps: 'ttttt', mirror: 'tttt', slip: 'tttt' });
const y = V.STRENGTH();
export const PLAY = Object.freeze({
  id: 'w06d1',
  title: 'Two ramps of blocks',
  scenes: [
    sc({ id: 'matches', title: 'How many burn at once?', model: badge('our likeness: one match for each word'), beats: [
      'Each word strikes a match. While it burns, the word is still heard.',
      { say: 'Struck quickly, three or four burn at once, always neighbours in one row.', concept: 'words awake at once' },
      'Struck slowly, only one or two burn.',
      { say: 'The count is burning time over pace, rounded down, or one more.', concept: 'burning time over pace' },
      'Too quick, and rivals crowd in. Too slow, and neighbours hardly meet.',
    ] }),
    sc({ id: 'meeting', title: 'What each word takes', model: badge('our numbers: eight words, no threshold'), beats: [
      'Word four meets every other word. Each block shows how much they met.',
      { say: 'The gold block is the right link, four to five. The others are rivals.', concept: 'one right link, many rivals' },
      'From word six on, each step further leaves about 0.61 times as much.',
      { say: 'One step back is worth three steps on: blocks three and seven agree.', concept: 'forward beats backward' },
      'The link\'s strength: the gold share of all blocks, plus an equal start.',
    ] }),
    sc({ id: 'ramps', title: 'Two ramps', model: badge('our numbers: the rivals of six links'), beats: [
      'Blue: rivals from the words before. The first link has none, the sixth five.',
      { say: 'Right after each word\'s turn only blue counts: links fall along the list.', concept: 'the past ramp' },
      { say: 'Orange: rivals from the words after. The first link has five, the sixth none.', concept: 'the future ramp' },
      { say: 'Stacked, the third pile stands highest. So the third link is the weakest.', concept: 'the weakest is in the middle' },
      `After a long rest: first link ${V.r3(y[0])}, third ${V.r3(y[2])}, last ${V.r3(y[5])}.`,
    ] }),
    sc({ id: 'mirror', title: 'Equal piles', model: badge('our numbers: the same six piles, sorted'), beats: [
      'The same piles, sorted by size: one and five match, block for block.',
      { say: 'Two and four match as well. Equal rivals leave equal links, exactly.', concept: 'links that mirror each other' },
      'The sixth pile is the lowest, so the last link is the strongest.',
      'The paper argued for a faster beginning. Its own late values favour the end.',
    ] }),
    sc({ id: 'slip', title: 'One block short', model: badge('the printed sum of 1969 against the integral'), beats: [
      'Now add up the first link\'s rivals while a list of six still runs.',
      { say: `Word three has come: the printed sum gives 0, the integral ${V.r4(V.FIELD(3).whole)}.`, concept: 'a slip in the print' },
      'At every word the printed pile lacks its top block: the word just heard.',
      'After the list both agree. None of the paper\'s corollaries uses the slip.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg, On the serial learning of lists (1969), and of S. Grossberg and J. Pepe, Spiking threshold and overarousal effects in serial learning (1971). Open sources: A. Solway, B. B. Murdock and M. J. Kahana, Positional and temporal clustering in serial order memory (2012, PubMed Central); Serial-position effect, Match and Unit block (Wikipedia, CC BY-SA 4.0).',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3282556',
  note: 'Ours: the matches, the blocks, all numbers, the exact equality of mirrored links as we put it, and the check that found the printed sum one term short. The authors\': the laws, the count of words awake, the closed values of the links, and the two halves of the curve.',
});
export const ANCHORS = Group('A table of matches and blocks', Anchor('match', 'a trace that lasts for a set time and is gone'), Anchor('match rack', 'a list of words at an even beat'), Anchor('flame', 'a trace that is above the threshold now'), Anchor('rod', 'one height that two blocks share'), Anchor('wooden block', 'what one word takes from a link'));
export const CAST = Object.freeze([
  part('a word that is still heard', 'match', 'wood', 'matches', 'a trace counts while it is above the threshold', 'matches struck one after another, some of them burning', 'w06d1.matches', 'A real match lights its neighbour; one trace does not start another here.'),
  part('a trace above the threshold', 'flame', 'wax', 'matches', 'as many are awake as fit into the burning time', 'three or four flames side by side', 'w06d1.matches', 'A flame goes out for good; a real trace fades and can be raised again.'),
  part('equal overlaps', 'rod', 'brass', 'meeting', 'one step back is worth three steps on', 'a rod that touches the tops of blocks three and seven', 'w06d1.meeting', 'The rod shows two equal heights; it does not join the two words.'),
  part('what two words have met', 'wooden block', 'wood', 'meeting', 'one factor for every step of distance', 'a row of blocks, lower and lower on both sides', 'w06d1.meeting', 'Blocks are laid whole; an overlap grows little by little while the traces fade.'),
  part('the rivals of a link', 'wooden block', 'wood', 'ramps', 'past rivals rise and future rivals fall along the list', 'six piles of blue and orange blocks', 'w06d1.ramps', 'Here a higher pile is the weaker link, not the better tower.'),
  part('mirrored links', 'wooden block', 'wood', 'mirror', 'leave out the last link, and the others mirror each other', 'two pairs of piles that match block for block', 'w06d1.mirror', 'The colours differ: the same amount comes from other words.'),
  part('the sum that is printed', 'wooden block', 'wood', 'slip', 'the printed sum leaves out the word just heard', 'two piles, the left one without its top block', 'w06d1.slip', 'A pile shows its missing block; a printed formula does not.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
