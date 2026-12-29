/**
 * Deep dive w09d2 of Grossberg's works (book gw), "Weirs raised by memory" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w09): a gate that opens for one
 * picture. Why a sum of spills cannot choose; two marks for every share; marks set by a memory; the window, and how light moves it; two memories at once.
 * Study: phase3/p1970c.md F, G and phase3/p1972b.md A, B, C. Things: ./w09-d2-sets.js; numbers: ./w09-dives-values.js; law: js/core/gw/weirs.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w09-d2-sets.js';
import * as V from './w09-dives-values.js';
import { D2 as PROOFS } from './w09-dives-rigor.js';

export { SETS, PROOFS };
const [LOW, UP] = V.band(0).map(V.r2); const [LOW2, UP2] = V.band(0, V.BRIGHT).map(V.r2);
export const MARK = Object.freeze({ rims: 'ttttt', marks: 'tttt', memory: 'ttttt', band: 'tttttt', blend: 'tttt' });
export const PLAY = Object.freeze({
  id: 'w09d2',
  title: 'Weirs raised by memory',
  scenes: [
    sc({ id: 'rims', title: 'A sum cannot choose', model: badge('his argument of 1970, as three basins'), beats: [
      'Three basins, their rims cut to a picture: a half, three tenths, two tenths.',
      { say: `One litre poured in these shares: each spills a little, ${V.r2(V.lost(V.GATE.theta))} in all.`, concept: 'the wanted picture' },
      { say: `The whole litre into the lowest one: it spills ${V.r2(V.lost(V.RIVAL))}, the most of all.`, concept: 'its strongest rival' },
      'No way to pour this litre spills less than the right one.',
      { say: 'So no mark on the sum picks it out: each share gets its own.', concept: 'a brake of its own' },
    ] }),
    sc({ id: 'marks', title: 'Two marks each', model: badge('his two-stage filter, thresholds built in'), beats: [
      { say: 'So each share gets two marks: a board below, a red line above it.', concept: 'a lower and an upper cut' },
      'The right picture stands between them in all three basins: three streams.',
      'Another picture: the first too low, the last too high. One stream is left.',
      { say: 'Last board high: all three are needed. Low: one is enough. And, or.', concept: 'the last threshold' },
    ] }),
    sc({ id: 'memory', title: 'Boards on drums', model: badge('his filter of 1972, set by a learned picture'), beats: [
      'Before learning the boards lie flat: two different pictures both run through.',
      { say: 'Learning: with picture and memory cell on together, each drum winds by its share.', concept: 'a picture learned' },
      { say: 'Later the cell alone turns the shaft: the boards rise to the picture\'s shape.', concept: 'expecting' },
      'The learned picture tops all three boards; the other sticks at the first.',
      { say: 'So this memory holds back: what it expects has to get over it.', concept: 'expectation as a hurdle' },
    ] }),
    sc({ id: 'band', title: 'The window slides', model: badge('his condition (12), upper cut, our numbers'), beats: [
      'We slide the first share, learned as a half, from 0.40 up to 0.60.',
      { say: `Its stream runs only from ${LOW} to ${UP}: over the board, under the line.`, concept: 'the window' },
      'A quarter more light: every level rises by a quarter, the boards do not.',
      { say: 'So the learned half stands over its line: the gate refuses its own picture.', concept: 'too bright to be known' },
      `What this basin passes now is ${LOW2} to ${UP2}: shares it never learned.`,
      { say: 'Turn the shaft a quarter further, red lines too: the window is back.', concept: 'pull in step with the light' },
    ] }),
    sc({ id: 'blend', title: 'Two memories', model: badge('his rule for several memories, our numbers'), beats: [
      'Two memories pull at once, one twice as strong: on each board heights add.',
      { say: 'The blend of their pictures tops all three boards.', concept: 'a weighted mean' },
      'Each learned picture alone sticks at a board: one here, the other there.',
      { say: 'So two memories do not mean either this or that, but one blend.', concept: 'one picture at a time' },
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg, Neural pattern discrimination (1970) and Neural expectation (1972). Open sources: Weir, Stream gauge, Predictive coding, Color constancy and Horizontal cell (Wikipedia, CC BY-SA 4.0); M. Carandini and D. Heeger, Normalization as a canonical neural computation (2011), PubMed Central.',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3273486/',
  note: 'Ours: the basins, boards, drums and red lines, all settings, the finding that a brighter light shuts out the learned picture, and the repair by a pull in step with it. The author\'s: that one stage cannot choose, the two cuts, the last threshold, the memory that sets the lower marks, the condition for passing, and the mean of several memories. He argues and calculates; he measures nothing, and names cerebellum and retina only as likenesses.',
});
export const ANCHORS = Group('Basins, boards and a shaft', Anchor('basin', 'its level stands for one share of the light'), Anchor('weir', 'a height that the water has to top'), Anchor('windlass', 'one turn that lifts all boards in learned proportions'), Anchor('ribbon', 'its thickness on the drum is what has been learned'), Anchor('plank', 'heights from two memories lie one on the other'));
export const CAST = Object.freeze([
  part('one channel of a picture', 'basin', 'stone', 'rims', 'it keeps what its rim holds and spills the rest', 'three basins with rims of different height', 'w09d2.rims', 'A basin keeps its water; a channel forgets within moments.'),
  part('the lower cut of a share', 'weir', 'wood', 'marks', 'below it nothing runs, above it the excess does', 'boards across the basins', 'w09d2.marks', 'Over a real weir the flow grows faster than the excess.'),
  part('the cell that expects', 'windlass', 'iron', 'memory', 'one act of it lifts all the boards together', 'a shaft with a crank', 'w09d2.boards', 'A shaft has to be turned by someone; the cell fires when its own input comes.'),
  part('what was learned', 'ribbon', 'brass', 'band', 'the thicker the roll, the higher its board for one turn', 'rolls of tape on the shaft', 'w09d2.band', 'Tape stays wound; the trace in his law fades all the time.'),
  part('the part of one memory in a mark', 'plank', 'wood', 'blend', 'heights add up on every board', 'brown and green planks, one on the other', 'w09d2.blend', 'Planks are laid by hand; the signals add in the cell.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
