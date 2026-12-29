/**
 * Deep dive w08d1 of Grossberg's works (book gw), "A vine on an espalier" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w08): the cerebellum beside the net
 * of 1969, part for part, with what is missing, and where the argument for masking stops short. Study: phase3/p1969i.md A, C, E, G, H and phase3/p1964d.md E.
 * Things: ./w08-d1-sets.js; numbers: ./w08-dives-values.js; law: js/core/gw/espalier.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w08-d1-sets.js';
import * as V from './w08-dives-values.js';
import { D1 as PROOFS } from './w08-dives-rigor.js';

export { SETS, PROOFS };
export const MARK = Object.freeze({ tree: 'ttttt', buds: 'tttttt', layers: 'ttttt', mask: 'tttttt', missing: 'tttttt' });
export const PLAY = Object.freeze({
  id: 'w08d1',
  title: 'A vine on an espalier',
  scenes: [
    sc({ id: 'tree', title: 'Three trees', model: badge('anatomy, drawn as a garden'), beats: [
      'Three trees trained flat, one behind another: three Purkinje cells.',
      { say: 'A hose feeds pebbles, granule cells; their pipes rise and fork in a T.', concept: 'granule cells and parallel fibres' },
      'The long arms, parallel fibres, run straight through one tree after another.',
      { say: 'A vine, the climbing fibre, winds up each tree: one vine for one tree.', concept: 'the climbing fibre' },
      'He drew his net from its task, then named the parts on the right.',
    ] }),
    sc({ id: 'buds', title: 'Two must meet', model: badge('his law of 1969, in our garden'), beats: [
      'In his law a contact grows only while both its sides are active.',
      'Ten lessons of water alone: every bud stays shut.',
      'Ten lessons of the vine alone: every bud stays shut.',
      { say: 'Water and vine together: the middle tree\'s six buds open, the others stay shut.', concept: 'two inputs at one contact' },
      'The water says widely what just happened; the vine tells one tree: now.',
      { say: 'At a right angle each pipe meets all trees alike: no pair is favoured.', concept: 'two maps at a right angle' },
    ] }),
    sc({ id: 'layers', title: 'Which lies lowest', model: badge('his proposal, then a later measurement'), beats: [
      'He lays the pipes in layers: all pipes of one length at one height.',
      { say: 'The longest lie lowest: first to be fed, and nearest the trunk.', concept: 'the longest fibres deepest' },
      'That there are layers follows from his rules; their order he chose.',
      { say: 'Buds reach up into the passing pipes, so no pipe needs a side branch.', concept: 'spines on the branches' },
      `Rats, 1994: nearly equal, on average ${V.RAT.top} millimetres near the top, ${V.RAT.low} low.`,
    ] }),
    sc({ id: 'mask', title: 'Who comes first?', model: badge('our race under his rule'), beats: [
      'The long pipe starts twice as far away; its drop runs twice as fast.',
      { say: 'He writes: the long pipe is faster, so its answer comes first.', concept: 'masking' },
      `But at tree 1 both arrive together, at ${V.r2(V.RACE.long[0])}: each has learned that lag.`,
      `Only at tree 2 is the long pipe ahead: ${V.r2(V.RACE.long[1])} against ${V.r2(V.RACE.links[1])}.`,
      'The short pipes lost time at tree 1: it had to answer first.',
      'His second reason, a place nearer the trunk, he assumes and does not compute.',
    ] }),
    sc({ id: 'missing', title: 'What is missing', model: badge('his net beside life, item by item'), beats: [
      { say: 'Left out, he says: basket cells. They clasp the trunk and silence the tree.', concept: 'basket cells' },
      { say: 'Golgi cells too: they quiet the pebbles, and the pipes run dry.', concept: 'Golgi cells' },
      'In his net the tree lights the next cell; a real one dims it.',
      { say: 'His rule makes a used contact stronger. Rabbits, 1982: both inputs made it weaker.', concept: 'long-term depression' },
      'A scale steps finger and key together: a slant that no pipe runs.',
      'So he gives the learning to a second region; this one quiets noise.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg, On learning of spatiotemporal patterns by networks with ordered sensory and motor components (1969), and of his notes of 1964. Open sources: Purkinje cell, Cerebellum, Golgi cell, Basket cell, Espalier and Vine (Wikipedia, CC BY-SA 4.0); abstracts of M. Ito and M. Kano (1982) and of C. Pichitpornchai, J. Rawson and S. Rees (1994), PubMed.',
  href: 'https://pubmed.ncbi.nlm.nih.gov/8201032/',
  note: 'Ours: the garden, the ten lessons, the race with its numbers, and the gap we report in the argument for masking. The author\'s: the net, the matching of its parts, the law with two inputs, the order of the layers, the two reasons for masking, the turn to a second region. He proves nothing about the cerebellum and measures nothing; later work is marked with its year.',
});
export const ANCHORS = Group('An espalier in a kitchen garden', Anchor('espalier', 'a flat tree that every passing fibre crosses'), Anchor('vine', 'one fibre that goes with every branch of one tree'), Anchor('pebble', 'a small cell from which a fibre rises'), Anchor('bud', 'a contact that opens only when two things meet'), Anchor('branch', 'an arm that reaches many fibres'));
export const CAST = Object.freeze([
  part('a flat output cell', 'espalier', 'root', 'tree', 'a flat tree is crossed by every fibre that runs at a right angle to it', 'trees tied flat to frames, one behind another', 'w08d1.right', 'A gardener ties the tree flat; a Purkinje cell grows so by itself.'),
  part('a contact with two conditions', 'bud', 'wax', 'buds', 'it grows only if water and vine come together', 'buds where the pipes meet the branches', 'w08d1.buds', 'A bud opens for good; the trace in the law fades between lessons.'),
  part('a contact without a side branch', 'branch', 'root', 'layers', 'it reaches up to all pipes over it, whatever their layer', 'branches that rise through three layers', 'w08d1.layers', 'Real spines are thousandths of a millimetre long and very many.'),
  part('a source for each fibre', 'pebble', 'stone', 'mask', 'how far it stands off sets the lag its fibre can learn', 'pebbles at different distances from a tree', 'w08d1.mask', 'A pebble gives nothing of its own; a granule cell fires.'),
  part('the second input', 'vine', 'leaf', 'missing', 'it must go with every branch to meet every pipe', 'a vine wound round each tree', 'w08d1.climb', 'A vine climbs for light; why the fibre grows so, nothing in the net explains.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
