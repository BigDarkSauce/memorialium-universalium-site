/**
 * Deep dive w06d2 of Grossberg's works (book gw), "Two jars of sand" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w06; the plan drew a balance, which the
 * parent film has already and which would sink on the wrong side): from last-is-best to first-is-best as the threshold rises, and what the proof leaves open.
 * Study: phase3/p1971c.md E, F. Things: ./w06-d2-sets.js; numbers: ./w06-dives-values.js; laws: js/core/gw/list.js, overlap.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w06-d2-sets.js';
import * as V from './w06-dives-values.js';
import { D2 as PROOFS } from './w06-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ layers: 'ttttt', cross: 'ttttt', open: 'tfff' });
const S = V.STATIONS();
export const PLAY = Object.freeze({
  id: 'w06d2',
  title: 'Two jars of sand',
  scenes: [
    sc({ id: 'layers', title: 'Less sand, stronger link', model: badge('our numbers: a list of six, no threshold'), beats: [
      'Into each jar goes what the wrong words took. Less sand, stronger link.',
      { say: 'The first link lost to the four words after it: four layers.', concept: 'the first link\'s rivals' },
      { say: 'The last link lost to the four before: every layer is thinner.', concept: 'the last link\'s rivals' },
      'So with no threshold the last link wins. That much is proved.',
      `Each blue layer is ${V.r3(V.THIN)} times its partner in the other jar.`,
    ] }),
    sc({ id: 'cross', title: 'The threshold rises', model: badge('our numbers: one list, four thresholds'), beats: [
      'Pour again for four thresholds. At 0 the first link has more sand.',
      { say: `At ${V.r3(S[1].G)} the jars stand level: first and last link are equal.`, concept: 'the crossing' },
      { say: `At ${V.r3(S[2].G)} the first link leads most: ${V.r3(S[2].ratio)} times the last.`, concept: 'the largest lead' },
      `At 0.250 there is little sand in either, and the lead shrinks to ${V.r3(S[3].ratio)}.`,
      'Here, then, a threshold turns last-is-best into first-is-best.',
    ] }),
    sc({ id: 'open', title: 'What is proved', model: badge('our run: a threshold sweeping up'), beats: [
      { say: 'Proved for pulses already fading when they are read: they cross only once.', concept: 'proved: one crossing' },
      { say: 'Not proved: one best threshold. The proof leans on a curve that may wiggle.', concept: 'open: one peak' },
      'We tried 36 settings: one peak each time. A test, not a proof.',
      'Two printed thresholds fit their curves only if made ten times larger.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg and J. Pepe, Spiking threshold and overarousal effects in serial learning (1971). Open sources: Serial-position effect, Free recall and Andrew Clemens (Wikipedia, CC BY-SA 4.0); E. Grenfell-Essam and others on modality effects in recall (2017, PubMed Central).',
  href: 'https://en.wikipedia.org/wiki/Serial-position_effect',
  note: 'Ours: the jars, all numbers and runs, the finding that the helper curve of the proof can turn up to seven times, and the factor ten on two printed thresholds. The authors\': the laws, the theorem on the two ends, and the proof of the one crossing.',
});
export const ANCHORS = Group('Two jars', Anchor('jar', 'all that the wrong words took from one link'), Anchor('sand', 'what one wrong word took, as one layer'), Anchor('shelf', 'the thresholds in a row, from none to high'));
export const CAST = Object.freeze([
  part('what one link lost', 'jar', 'glass', 'layers', 'the last link has the smaller rivals, layer by layer', 'two jars of layered sand, the right one lower', 'w06d2.layers', 'Sand in a jar adds up; a link also depends on its own right word.'),
  part('what one wrong word took', 'sand', 'earth', 'layers', 'each layer of the last link is one factor thinner', 'four coloured layers in each jar', 'w06d2.layers', 'Sand is poured once; an overlap builds up while both traces fade.'),
  part('the row of thresholds', 'shelf', 'wood', 'cross', 'the two sums change order once as the threshold rises', 'a shelf with four marked places', 'w06d2.cross', 'A shelf holds four places; a threshold can take any value between.'),
  part('rivals of the two ends', 'jar', 'glass', 'cross', 'the two sums are equal at one threshold', 'four pairs of jars, the second pair level', 'w06d2.cross', 'Nobody pours sand again for a threshold; each pair is another list.'),
  part('the lead of the first link', 'jar', 'glass', 'open', 'the lead has one peak in all settings tried', 'two jars that empty while a curve is drawn', 'w06d2.open', 'The curve is drawn from many runs, not from one jar that drains.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
