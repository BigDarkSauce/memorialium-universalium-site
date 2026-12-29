/**
 * Deep dive w06d3 of Grossberg's works (book gw), "Waves, boats and a tow" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w06): the pace that suits the lag,
 * a list that grows together from its ends over many trials, a known run inside a new list, and a word that runs as one string.
 * Study: phase3/p1969a.md G, p1969b.md G, H and p1964a.md P. Things: ./w06-d3-sets.js; numbers: ./w06-dives-values.js; law: js/core/gw/rehearse.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w06-d3-sets.js';
import * as V from './w06-dives-values.js';
import { D3 as PROOFS } from './w06-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ meet: 'ttttf', ends: 'tttt', known: 'ttttf', tow: 'tttt' });
export const PLAY = Object.freeze({
  id: 'w06d3',
  title: 'Waves, boats and a tow',
  scenes: [
    sc({ id: 'meet', title: 'Crest on crest', model: badge('our likeness: a signal travels like a wave'), beats: [
      'Word one sends a wave. It needs one lag to reach place two.',
      { say: `Word two comes just then: crest on crest. The link gains ${V.r3(V.GAIN(1))}.`, concept: 'the pace that suits the lag' },
      'Both words at once: the wave comes too late, and nothing is gained.',
      `Word two waits two lags: the wave has passed. The gain is ${V.r3(V.GAIN(2))}.`,
      'Of seven paces tried, one lag is best. The paper argues for about that.',
    ] }),
    sc({ id: 'ends', title: 'From both shores', model: badge('our run: ten words, trial after trial'), beats: [
      'Ten words, nine links: nine boats between two shores, and no deck yet.',
      { say: `A link that reaches ${V.LEVEL} gets its deck. The last is first: trial seven.`, concept: 'the last link first' },
      { say: 'Then piece by piece from both shores, at trials nine to twelve.', concept: 'growing from both ends' },
      'At thirteen the middle three close the gap: two chains have met.',
    ] }),
    sc({ id: 'known', title: 'A run you know', model: badge('our run: two links known beforehand'), beats: [
      'Now the middle run, words five to seven, is known before we start.',
      { say: 'That leaves two gaps. Each fills from its shore towards the run.', concept: 'a known run splits the list' },
      'Last come the links beside the run: trial twelve. Without it, trial thirteen.',
      'The paper expects an easy link just after the run, if traces fade fast.',
      'Ours fade slowly. Fading twice as fast, link seven did beat link eight.',
    ] }),
    sc({ id: 'tow', title: 'One word, one tow', model: badge('our likeness of a string of letters'), beats: [
      'Three strange letters with no links: pull the first, and it goes alone.',
      { say: 'In a known word links are strong: pull A, and N and T follow.', concept: 'a word runs to its end' },
      { say: 'As one thing they crowd less than three, so more can be held.', concept: 'chunks lift the limit' },
      'Heard, ANT runs to its end as one. Seen, it can be divided.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg, Embedding fields (1969), On the serial learning of lists (1969) and The theory of embedding fields (1964). Open sources: L. M. Bartsch and P. Shepherdson on chunks in working memory (2023), D. Norris and others, Chunking and redintegration (2020), D. H. Murphy and others on distributed study time (2023), all PubMed Central; Wave tank, Pontoon bridge and Towing (Wikipedia, CC BY-SA 4.0).',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10371913',
  note: 'Ours: the wave tank, the bridge and the tow, all runs and numbers, the level 0.3, and the finding that with slowly fading traces the links beside a known run come last. The author\'s: a pace near the lag, a list that grows from its ends, a known run that acts like a pause, and strings that run as one.',
});
export const ANCHORS = Group('Waves and boats', Anchor('wave tank', 'a signal that needs one lag to arrive'), Anchor('plunger', 'a word that is shown'), Anchor('boat', 'one link of a list, or one letter of a word'), Anchor('floating bridge', 'a list that is learned link by link'), Anchor('tow', 'strong links that make one string'));
export const CAST = Object.freeze([
  part('a signal and its lag', 'wave tank', 'wax', 'meet', 'a link gains most when the next word comes one lag later', 'a wave that meets a second one at a staff', 'w06d3.meet', 'Two crests add their heights; the law multiplies signal and trace.'),
  part('a list under practice', 'floating bridge', 'wood', 'ends', 'links reach a level from both ends inward', 'nine boats that get their deck from the shores', 'w06d3.ends', 'A deck is there or not; a link grows a little at every trial.'),
  part('a known run', 'boat', 'wood', 'known', 'a known run leaves one low place on each side', 'two gold decks in the middle, and a gap on either side', 'w06d3.known', 'A bridge could be laid out from its middle; here nothing starts there early.'),
  part('a word as one string', 'tow', 'iron', 'tow', 'one strong thing is more available than one of three', 'three boats on chains behind the first', 'w06d3.tow', 'A tow also pulls back on the first boat; a link only feeds forward.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
