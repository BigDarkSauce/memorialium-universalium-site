/**
 * Deep dive w08d2 of Grossberg's works (book gw), "Beacon fires" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w08): a message through 100 hills, how it
 * dies, swells or stays whole. Study: phase3/p1964c.md K, phase3/p1964b.md C, phase3/p1964d.md H.
 * Things: ./w08-d2-sets.js; numbers: ./w08-dives-values.js; law: js/core/gw/beacons.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w08-d2-sets.js';
import * as V from './w08-dives-values.js';
import { D2 as PROOFS } from './w08-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ fade: 'ttttt', full: 'ttttt', graded: 'ttttt', carry: 'tttt' });
const end = (v) => V.r2(V.share(v).sent[100]);
export const PLAY = Object.freeze({
  id: 'w08d2',
  title: 'Beacon fires',
  scenes: [
    sc({ id: 'fade', title: 'In proportion', model: badge('his premise of 1964, our numbers'), beats: [
      'A message runs over 100 hills from fire to fire; we draw every tenth.',
      { say: 'In 1964 he assumes: each fire is as strong as the light that arrives.', concept: 'a node that answers in proportion' },
      `Let each stretch lose one part in 100: hill 100 burns at ${end(0.99)}.`,
      `Let each stretch add one part in 100: hill 100 burns at ${end(1.01)}.`,
      { say: 'Only exactly 1 would keep it; so he doubts this kind of chain.', concept: 'a balance too fine to last' },
    ] }),
    sc({ id: 'full', title: 'A full pile', model: badge('our counter-case: full above a mark'), beats: [
      { say: 'Suppose instead: light above the red mark sets off a full pile.', concept: 'all or nothing' },
      'Each stretch keeps 0.6: the light arrives weak, and every fire burns whole.',
      `Factors ${V.r2(0.31)}, ${V.r2(0.99)} and ${V.r2(1.2)}: hill 100 burns the same each time.`,
      'Factor 0.25 stays under the mark, 0.3: every later hill is dark.',
      'So his objection hits fires in proportion, not every chain of jumps.',
    ] }),
    sc({ id: 'graded', title: 'A fire with a ceiling', model: badge('our curve: it rises, then levels off'), beats: [
      { say: 'Between the two: a fire that grows with the light, up to a ceiling.', concept: 'a graded answer with a ceiling' },
      `Start it at 0.4 or at 2.5: hill 10 burns at ${V.r2(V.steep(0.8, { start: 2.5 }).sent[10])} both times.`,
      'Now each stretch wavers by up to ten percent: the level holds.',
      'A gentler curve keeps a level too, but there it follows the factor.',
      'Weak light must be built up, strong light held down: then a message lasts.',
    ] }),
    sc({ id: 'carry', title: 'What a chain carries', model: badge('a sheathed nerve, as described today'), beats: [
      { say: 'A sheathed nerve, as now described: passive between gaps, a fresh spike at each.', concept: 'jumping conduction' },
      { say: 'His main point stands: the sheath keeps other voices off the line.', concept: 'the sheath isolates' },
      'A full pile forgets strength: any light above the mark ends the same.',
      { say: 'Yet strength can travel as time: a brighter light is answered sooner.', concept: 'a threshold turns strength into time' },
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg, The theory of embedding fields with applications to psychology and neurophysiology (1964). Open sources: Saltatory conduction, Node of Ranvier, Byzantine beacon system, Fire basket and Cresset (Wikipedia, CC BY-SA 4.0); abstract of P. Funch, M. Wood and D. Faber, Localization of active sites along the myelinated goldfish Mauthner axon (1984), PubMed.',
  href: 'https://en.wikipedia.org/wiki/Saltatory_conduction',
  note: 'Ours: the hills, all runs and numbers, the full pile and the fire with a ceiling as counter-cases. The author\'s: the argument against a chain that answers in proportion, his careful conclusion that this form of the idea must be modified, the sheath as isolation, and the threshold that turns strength into time.',
});
export const ANCHORS = Group('A chain of beacons', Anchor('beacon', 'a station that hands a message on'), Anchor('hill', 'a place that can hear only its neighbour'), Anchor('woodpile', 'a store that burns whole once it is lit'), Anchor('fire basket', 'a node that gives its answer at one spot'), Anchor('torch', 'a voice from the side'));
export const CAST = Object.freeze([
  part('a node that answers in proportion', 'beacon', 'wax', 'fade', 'what each stretch does is done again at every stretch', 'fires as strong as the light that comes', 'w08d2.fade', 'A real watchman would build a good fire however faint the light.'),
  part('a full answer above a threshold', 'woodpile', 'wood', 'full', 'any light above the mark brings the whole answer', 'piles that burn whole or not at all', 'w08d2.full', 'A pile burns once; a node is ready again within thousandths of a second.'),
  part('a graded answer with a ceiling', 'fire basket', 'iron', 'graded', 'weak light is built up, strong light is held down', 'fires that grow up to an iron line', 'w08d2.graded', 'A basket limits a fire by its size; a cell by what it has left to give.'),
  part('isolation of the line', 'torch', 'wax', 'carry', 'a voice from the side changes the message if it reaches the line', 'side torches and pale sleeves', 'w08d2.carry', 'Light needs no line; the sleeve belongs to the nerve, not to beacons.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
