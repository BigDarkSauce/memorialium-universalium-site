/**
 * Deep dive w02d2 of Grossberg's works (book gw), "Three wells and no road" (docs/rebuild/grossberg-study/11-PALACE-PLAN.md 3, w02): why the end of a
 * link cannot know the other ends, what goes wrong if the ratio is simply dropped, what took its place, and what that cost.
 * Study: phase3/p1968d.md C, p1969a.md E, p1969j.md B, D, E. Things: ./w02-d2-sets.js; numbers: ./w02-d2-values.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { sc, badge } from './w01-dkit.js';
import { SETS } from './w02-d2-sets.js';
import * as V from './w02-d2-values.js';
import { D2 as PROOFS } from './w02-dives-rigor.js';

export { SETS, PROOFS };
/** What each caption is about: t the thing (whole in a phone's frame), f a line of pure formula or of whose claim. */
export const MARK = Object.freeze({ wells: 'ttttf', road: 'tttff', drop: 'tttf', sill: 'tttttt', price: 'tttff' });
const [A0, , ] = V.share(V.FIRST); const A1 = V.share(V.DEEP)[0];
export const PLAY = Object.freeze({
  id: 'w02d2',
  title: 'Three wells and no road',
  scenes: [
    sc({ id: 'wells', title: 'Three wells', model: badge('our wells: one course, one step of strength'), beats: [
      'One sender has three links. Where each link ends, there is a well.',
      'The water is what that link has kept: five courses, three, two.',
      { say: 'The ratio law: each place gives its part of all the water.', concept: 'the ratio' },
      `Five of ten: ${V.two(A0)}. Then ${V.two(V.share(V.FIRST)[1])}, and ${V.two(V.share(V.FIRST)[2])}. Giving uses no water up.`,
      'The parts always add up to one: no link can shout.',
    ] }),
    sc({ id: 'road', title: 'No road', model: badge('our numbers: 5, 3 and 2, then 5, 3 and 12'), beats: [
      'Now fill the third well, and only the third: from two courses to twelve.',
      `At the same instant the first place must give ${V.two(A1)} instead of ${V.two(A0)}.`,
      { say: 'Yet nothing came to the first well. Between them is only solid ground.', concept: 'why the ratio is not local' },
      'To work out its share, that place would need all three levels, now.',
      'The author calls this step virtual, and seeks another law.',
    ] }),
    sc({ id: 'drop', title: 'Just drop the sum?', model: badge('our runs of the law without the ratio'), beats: [
      'Let each place give signal times its own water, and ask nobody.',
      { say: `Twelve courses: a signal of ${V.one(V.WHISPER)} comes out as ${V.one(V.free(V.DEEP)[2])}. A whisper shouts.`, concept: 'what the ratio had tamed' },
      'And the second, never asked for, gives a little, which feeds its own link.',
      'The ratio had tamed both faults, by a sum that no place can know.',
    ] }),
    sc({ id: 'sill', title: 'A sill and a channel', model: badge('our run of the circuit of 1969'), beats: [
      { say: 'What came instead: a sill. Water below it counts for nothing.', concept: 'the threshold is local' },
      'At A it stands higher: it runs over, and fills the cell\'s trough.',
      { say: 'From the trough a channel leads to the rival\'s float.', concept: 'inhibition is a signal' },
      'The float has shut the gate at B: B may rise, and stays silent.',
      'Both alike: each shuts the other in time, and neither answers.',
      'Too strong a signal is faster than the channels: both answer.',
    ] }),
    sc({ id: 'price', title: 'Gained and lost', model: badge('our run; levels and sums are ours'), beats: [
      'Gained: news now travels only as a signal, on a way that exists.',
      `Lost: exact shares. What runs over is ${V.one(V.spill([9])[0])} and ${V.one(V.spill([7])[0])}, not parts of one.`,
      'Lost: the faint. Under the sill, four courses and two give the same: nothing.',
      'Lost: the theorem. With the new laws of 1968 none was given.',
      'We read the trade of 1968 so: buildable laws, first theorems still to come.',
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'In our own words, from our study of S. Grossberg\'s papers: PNAS 60 (1968), pp. 758 to 765; Embedding fields: a theory of learning with physiological implications (1969), section 8; On learning, information, lateral inhibition, and transmitters (1969), pp. 260 to 291. Open sources: Well, Windlass, Weir, Ballcock and Lateral inhibition (Wikipedia, CC BY-SA 4.0); H. K. Hartline and F. Ratliff, Journal of General Physiology 40 (1957), 357 (abstract).',
  href: 'https://en.wikipedia.org/wiki/Lateral_inhibition',
  note: 'Ours: the wells, sills, floats and gates, all levels, constants and runs, and the reading of the trade in the last line. The author\'s: the complaint against the ratio, the thresholds, the inhibitory signal, the circuit of five cells and the proof that a signal can be too large for it.',
});
export const ANCHORS = Group('Wells and their water', Anchor('well', 'the place where one link ends, with what it has kept'), Anchor('kerb', 'a sill at the place itself, below which nothing counts'), Anchor('channel', 'a signal that needs a way and a time'), Anchor('float', 'the rival held down when the signal has arrived'));
export const CAST = Object.freeze([
  part('the strength at the end of a link', 'well', 'stone', 'road', 'a share needs the levels at every end at the same instant', 'three dug wells with solid ground between them', 'w02d2.place', 'Ground water does join real wells, slowly; the ends of the links in the law are joined by nothing.'),
  part('the threshold', 'kerb', 'stone', 'sill', 'what lies under the sill counts for nothing, what lies over it counts in full', 'a notch in the well\'s wall at five courses', 'w02d2.drop', 'A real notch lets more than in proportion through as the water rises; the law is a straight line.'),
  part('the inhibitory signal', 'channel', 'wood', 'sill', 'it arrives a lag later and holds the rival down', 'a wooden channel from one trough to the other\'s gate', 'w02d2.duel', 'The law subtracts, and can press a cell below its rest; a gate can only shut.'),
  part('the braking on arrival', 'float', 'brass', 'sill', 'the more arrives, the less the rival is filled', 'a float that lifts a plate before the notch', 'w02d2.duel', 'A float stops at the top; the braking of the law goes on growing.'),
]);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
