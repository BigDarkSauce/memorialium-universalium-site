/**
 * Deep dive w03d3 of Grossberg's works (book gw), "A plough and its banks" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w03): what of a learned
 * order survives silence, a burst of all points, and a single pulse that goes round; near excitation and far inhibition; the field of opposites.
 * Study: phase3/p1964a.md G, p1964b.md O, P, R. Things: ./w03-d3-sets.js; numbers: ./w03-d3-values.js; law: js/core/gw/furrows.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w03-d3-sets.js';
import * as V from './w03-d3-values.js';
import { D3 as PROOFS } from './w03-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ silence: 'ttttf', together: 'ttttf', round: 'ttttf', banks: 'tttf', mirror: 'ttttf' });
export const PLAY = Object.freeze({
  id: 'w03d3',
  title: 'A plough and its banks',
  scenes: [
    sc({ id: 'silence', title: 'What silence takes', model: badge('our likeness of the law of 1964'), beats: [
      'Three furrows, cut open: three lines from one point. A deep one is strong.',
      `Their shares of the whole: ${V.THREE.map(V.two).join(', ')}.`,
      'Nobody ploughs. Weather wears all three down to a third of their depth.',
      { say: 'All by the same factor. So the three shares still read as before.', concept: 'shares outlive sizes' },
      'To keep the depth too, something must work in the silence, the author concluded.',
    ] }),
    sc({ id: 'together', title: 'All at once', model: badge('our run of the law of 1964'), beats: [
      'Six points in a ring. Five furrows leave the first; only one is deep.',
      `That one was learned: after the first, the second. Its share is ${V.N.first()}.`,
      'Now let all six points fire at every step. All five ploughs cut.',
      { say: `After 18 steps the learned furrow holds only ${V.N.all()} of the whole.`, concept: 'a burst blurs an order' },
      'The law strengthens every line whose signal meets an active point: here, all five.',
    ] }),
    sc({ id: 'round', title: 'A pulse that goes round', model: badge('our run of the law of 1964'), beats: [
      'The same field, the same 18 steps; but one pulse goes round the ring.',
      'When the first point\'s signal lands, only the second is active: one plough cuts.',
      { say: `Its share after 18 steps: ${V.N.wave()}. The order is kept.`, concept: 'a travelling pulse keeps an order' },
      `But not its depth: that wore from ${V.N.depth} to ${V.N.left()}.`,
      'He calls such a wave natural. That it is the best is not proved.',
    ] }),
    sc({ id: 'banks', title: 'Near and far', model: badge('a drawing of his argument, not a run'), beats: [
      'A plough throws its earth aside. The deeper the furrow, the higher its bank.',
      { say: 'His proposal: excite the next point, inhibit those further off.', concept: 'near excites, far inhibits' },
      'So the lines that skip ahead fill up, and the next step stays deep.',
      'Argued in words, for one learned order; no equation, no proof.',
    ] }),
    sc({ id: 'mirror', title: 'The field of opposites', model: badge('our run; the idea is of 1964'), beats: [
      'Two fields. The second is as deep as the first has earth left.',
      { say: 'Every strength turned into its opposite: c left, 1 - c right.', concept: 'the mirror field' },
      'Exchange push and pull as well, and both obey one law: they stay opposites.',
      `But if wearing is twice as fast as building, they part, by ${V.N.miss()}.`,
      'He likened this to the mirrors of physics. Time itself is not turned back.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg\'s monograph The theory of embedding fields (1964), on silence and the second field, on travelling waves, near excitation and far inhibition, and mirror fields. Open sources: Plough, Ridge and furrow, Hippocampal replay and CPT symmetry (Wikipedia, CC BY-SA 4.0).',
  href: 'https://en.wikipedia.org/wiki/Plough',
  note: 'Ours: the ploughland, all runs and their numbers, the drawn banks, and the size of the miss when the two rates differ. The author\'s: the law, the need for a keeper that works in silence, the travelling pulse, near and far, and the exchange of signs.',
});
export const ANCHORS = Group('A ploughed field', Anchor('plough', 'a line being strengthened'), Anchor('furrow', 'a line whose depth is its strength'), Anchor('bank', 'what is thrown aside and keeps others out'), Anchor('soil', 'what is not cut stays standing: the opposite of a depth'));
export const CAST = Object.freeze([
  part('the strengthening of a line', 'plough', 'iron', 'round', 'only signal and active target together strengthen', 'a plough that cuts only when both meet', 'w03d3.round', 'A plough needs one pull; the law needs two things at once.'),
  part('the strength of a line', 'furrow', 'chalk', 'silence', 'what is unused falls by one factor for all', 'furrows worn to a third of their depth', 'w03d3.silence', 'Real weather fills a shallow furrow sooner; the law wears all in proportion.'),
  part('the opposite of a line', 'soil', 'earth', 'mirror', 'opposites obey the same law if both rates are equal', 'a field as deep as the other has earth left', 'w03d3.mirror', 'No real field answers another like this; the second one is a way of counting.'),
  part('inhibition of the far points', 'bank', 'chalk', 'banks', 'lines to points held silent do not grow', 'earth thrown aside that fills the furrows next to it', 'w03d3.bank', 'A bank falls where it is thrown; inhibition reaches points at a chosen distance.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
