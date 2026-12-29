/**
 * Film w15 of Grossberg's works (book gw), "Four boats and a walker on the quay": the screenplay (pure data), its index, credit and cast.
 * Study: docs/rebuild/grossberg-study/phase3/p1976b.md (Adaptive pattern classification and universal recoding, I), p1975c.md, 20-WAVE2-SYNTHESIS.md 5.1.
 * Our own words; every number in a caption is computed (./w15-values.js) from js/core/gw/dragged.js.
 *
 *   quay     the basin, the bollards, the boats, the walker
 *   stands   what they stand for: pattern, weights, signal, winner, pull
 *   average  the pull written out and unrolled: a fading average
 *   round    a first round: 10 of 24 change
 *   again    the same round again: 11, 7, 2, none (rounds 2 to 5)
 *   rest     why it rests
 *   turn     now the walker turns at each end: 13 of 24
 *   border   why: the last visitor is another one
 *   always   rounds 21 to 60; the boat at the visit; shuffled orders
 *   gentle   short pulls: no change
 *   folds    theorem 2: tight groups far apart
 *   choose   the hold
 *   whose    whose each claim is
 *   coda     Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import { pose } from './w12-play.js';
import * as V from './w15-values.js';

export { T4, T5, T6, pose };
export const VIEW = Object.freeze({ bay: { look: [0, -1.36, 0.02], width: 9.9, elev: 38 }, choose: { look: [1.12, -1.26, -0.14], width: 11.4, elev: 38 } });
export const PH = Object.freeze({ look: Object.freeze([-0.05, -1.0, -0.6]), span: 6.72 });
function camOf(n, view) {
  const T = timesOf(n); const dur = durOf(n); const p = pose(view); const slide = (s) => [p.pos[0] + s * 0.06, p.pos[1], p.pos[2]];
  return Array.from({ length: n }, (_, i) => [{ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: slide(-1), phone: PH }, { at: i === n - 1 ? dur - 0.7 : T[i + 1] + 0.3, ...p, pos: slide(1), phone: PH }]).flat();
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = ({ view = 'bay', ...o }) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, look: PH, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, VIEW[view]) };
};
const badge = (text) => ({ text, up: 0.88 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const { num, FADE, story, late, share } = V;
const S = story('same').rounds; const T = story('turned').rounds; const place = (r, j) => num(r.places[j]); const half = (r, j) => num((r.places[j] + r.places[j + 1]) / 2);
const moved = [0, 1, 2].map((b) => { const edge = (r) => r.classes.filter((c) => c <= b).length; return edge(T[4]) - edge(T[5]); });
const always = V.counts('turned', 21, 60)[0];

/** What each caption is about: t the thing (it must be whole in a phone's frame), f a line of pure formula. */
export const MARK = Object.freeze({ quay: 'ttttt', stands: 'tttttf', average: 'tffftt', round: 'ttttt', again: 'tttttt', rest: 'tfttt', turn: 'tttttt', border: 'ttttt', always: 'tttttf', gentle: 'ttttt', folds: 'tttttt', choose: 'tttt', whose: 'fffff', coda: 'ttttt' });

export const PLAY = Object.freeze({
  id: 'w15',
  title: 'Four boats and a walker on the quay',
  scenes: [
    sc({ id: 'quay', title: 'A quay with two ends', model: badge('a harbour for a row of patterns, ours'), beats: [
      B('A round stone basin, open to the sea. On its quay stand 24 bollards.'),
      B('Four rowing boats lie in it, each with a colour and a number.'),
      B('A walker stops at a bollard. The nearest boat is hauled toward it.'),
      B('A bollard\'s cap has the colour of the boat that would come now.', 'self-organising code'),
      B('So the bollards sort themselves by boat. Does that sorting ever stop?'),
    ] }),
    sc({ id: 'stands', title: 'What they stand for', model: badge('the law of 1976; one winner only'), beats: [
      B('A bollard is a pattern: one hump of activity over 200 inputs.'),
      B('The humps of neighbours overlap. So neighbours are alike.'),
      B('A boat is a cell: it lies at the pattern its weights have learned.'),
      B('Its signal is pattern times weights, summed. The largest signal wins.'),
      B('Only the winner learns: it moves a part a of the way.', 'winner learns'),
      B(`Practice is long here: three time constants. a = 1 - 1/e³ = ${num(V.A, 3)}.`),
    ] }),
    sc({ id: 'average', title: 'A fading average', model: badge('the same law, written out'), beats: [
      B('Follow the yellow boat. Each caller hauls it most of the way.'),
      B('New place: a times the visitor, plus (1 - a) times the old place.'),
      B('The old place was made the same way. Put it in, again and again.'),
      B('Last visitor: a. The one before: (1 - a) a. And so on.'),
      B(`Here that is ${num(FADE[0], 3)}, then ${num(FADE[1], 3)}, then ${num(FADE[2], 3)}.`),
      B('So this boat lies close to its last visitor. Keep that in mind.'),
    ] }),
    sc({ id: 'round', title: 'The first round', model: badge('our run: 24 patterns, 4 cells, long pulls'), beats: [
      B('The boats start at bollards 1, 7, 13 and 19.'),
      B('Now a first round, from 1 up to 24. Watch the caps.'),
      B('Each boat follows its callers up the quay, and the borders follow it.'),
      B(`The slate keeps the caps after the round: ${S[0].changed} of 24 have changed.`),
      B('Each boat lies near the last bollard that called it: 5, 11, 17, 24.'),
    ] }),
    sc({ id: 'again', title: 'The same round again', model: badge('our run; each round shown in seconds'), beats: [
      B('Back to bollard 1, and up again in the same order.', 'order of visits'),
      B(`After the second round another ${S[1].changed} caps are different.`),
      B(`After the third round, ${S[2].changed}.`),
      B(`After the fourth, ${S[3].changed}.`),
      B('After the fifth, none. Nor in any later round, up to 400.', 'stability of a code'),
      B(`The yellow boat has ${share(S[4].classes)[0]} bollards now. The others keep two each.`),
    ] }),
    sc({ id: 'rest', title: 'Why it rests', model: badge('our run, round 6'), beats: [
      B('The sixth round. Every boat gets the same callers as the round before.'),
      B('After n callers, the old place counts (1 - a) to the power n.'),
      B('What counts is this round\'s callers. They were the same, so is the end.'),
      B('Rest is not lying still: yellow is hauled from 1 to 18 each round.'),
      B('It means: after every round, the same caps. In our run, for this order.'),
    ] }),
    sc({ id: 'turn', title: 'Now the walker turns back', model: badge('our run from the same start: rounds 5, 6'), beats: [
      B('Another walker goes up in one round, and down in the next.'),
      B('After a round up, each boat lies close to its highest caller.'),
      B('Now down, from 24 to 1. The same 24 bollards, in the other order.'),
      B('After a round down, each boat lies close to its lowest caller.'),
      B(`Compare the caps: ${T[5].changed} of 24 have another boat.`),
      B('One more round up, and those 13 change back.'),
    ] }),
    sc({ id: 'border', title: 'Where the borders lie', model: badge('border: here halfway between two boats'), beats: [
      B(`After a round up yellow lies at ${place(T[4], 0)} and red at ${place(T[4], 1)}.`),
      B(`Halfway is ${half(T[4], 0)}. So yellow has the bollards 1 to 8.`),
      B(`After a round down: ${place(T[5], 0)} and ${place(T[5], 1)}. Halfway is now ${half(T[5], 0)}.`),
      B(`So bollards 5 to 8 change boat. The others move by ${moved[1]} and ${moved[2]}.`),
      B(`That is ${always} in all. Another visitor comes last, so the average lies elsewhere.`),
    ] }),
    sc({ id: 'always', title: 'Does it go on?', model: badge('our runs; none of them is a proof'), beats: [
      B(`We ran it on. In every round from 21 to 60, ${always} caps change.`),
      B('That is a test of 40 rounds. A test cannot say "for ever".'),
      B('A surprise: at its visit, each bollard gets the same boat every round.'),
      B('But ask after the round who would come, and 13 answers are new.'),
      B('With a shuffled order the visits too change boat: five or six a round.'),
      B('In 1976 the author argued that recoding can go on for ever. No proof.'),
    ] }),
    sc({ id: 'gentle', title: 'Short pulls', model: badge('our runs, order turned, rounds 301 to 400'), beats: [
      B('Does it always drift? No. Here each pull is short: practice .05.'),
      B('With practice .01, .05 or .2, no cap changes in the late rounds.'),
      B(`Practice .5: ${late('turned', 0.5)} a round. Practice 1: ${late('turned', 1)}. Practice 3: ${late('turned', 3)}.`),
      B('A short pull keeps most of the old place. It stays amid its callers.'),
      B('Whether the walker comes up or down then matters little. In these runs.'),
    ] }),
    sc({ id: 'folds', title: 'When nothing can change', model: badge('theorem 2 of 1976, on our own groups'), beats: [
      B('Now other patterns: four tight groups, far apart, one boat in each.'),
      B('Say every product inside a group beats every product between two groups.'),
      B('Then, says the theorem, no bollard ever changes boat, in whatever order.'),
      B('Why: a boat called only from its group stays an average of that group.'),
      B('There its signal beats the signal of every boat outside. So it wins again.'),
      B('Boats still move, but no cap changes. The condition is enough, not necessary.'),
    ] }),
    sc({ id: 'choose', title: 'Will bollards still change hands?', view: 'choose', model: badge('our runs: rounds 301 to 400'), hold: { at: 10.0, id: 'choose' }, beats: [
      B('You choose the walker\'s order, and how long each pull is.'),
      B('Say first: after 300 rounds, do bollards still change boat?'),
      B('If you are right, two more rounds are played, and counted.'),
      B('Ask: is the last visitor always the same, and how much does it count?'),
    ] }),
    sc({ id: 'whose', title: 'What is whose', model: badge('what each claim rests on'), beats: [
      B('The law, the theorem and the warning are Grossberg\'s, from 1976.'),
      B('The harbour, the 24 patterns, the orders and all counts are ours.'),
      B('A usual cure: let the pulls shrink to nothing. But then learning ends.'),
      B('His cure: the cell sends down what it expects; a mismatch calls another cell.'),
      B('One winner takes all here. Cells that share a visitor were not run.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', beats: [
      B('Figure: I am sorted. Every bollard has its boat.'),
      B('Ground: Until the walker turns. You lie where you were last called.'),
      B('Figure: And one order, kept for ever? Would I rest then?'),
      B('Ground: Not always. Four patterns in one fixed cycle can change cells for ever.'),
      B('A paper of 1987 cites that. Next: three crusts on one reef stone.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The law and the theorem in our own words, from our study of S. Grossberg, Adaptive pattern classification and universal recoding, I: Parallel development and coding of neural feature detectors, and II: Feedback, expectation, olfaction, illusions, Biological Cybernetics 23 (1976). Also read: S. Grossberg, Competitive learning, Cognitive Science 11 (1987); D. Rumelhart and D. Zipser, Feature discovery by competitive learning (1985), in abstract; Scholarpedia, Adaptive resonance theory; Wikipedia, Competitive learning, Vector quantization, Self-organizing map, Moving average, Mooring bollard, Warping (sailing), Wharf, Coping, Clinker, Painter (rope), Dinghy (CC BY-SA 4.0).',
  href: 'https://doi.org/10.1007/BF00344744',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/dragged.js. The paper\'s: the law, the hard choice as a limiting case, theorem 2, the argument that recoding may go on for ever. Ours: the harbour, the 24 humps, four boats, the orders of visits, practice 3 and the other lengths, every count of changes. The boats stand for weight vectors and lie at the mean of the patterns in them; near a border the product decides, not the eye. A real boat is not moved by an average, and no walker calls only the nearest.',
});

export const CAST = Object.freeze([
  part('the weights of a cell', 'boat', 'wood', 'average', 'the weights are a fading average of the patterns the cell has won',
    'a boat hauled a fixed part of the way toward each caller lies at the fading average of its callers', 'w15.average', 'A real boat drifts, and ropes have a length; here only the part of the way counts.'),
  part('a pattern to be sorted', 'bollard', 'iron', 'round', 'a pattern belongs to the cell with the largest signal, so it can change cells without being shown',
    'its cap has the colour of the boat that would come now, and changes when a boat is hauled', 'w15.caps', 'A real bollard belongs to nobody; the painted caps are ours.'),
  part('the practice of a pattern', 'rope', 'thread', 'turn', 'the winner alone learns, so the last visitors decide where the borders lie',
    'the rope hauls one boat; after a round up and a round down the borders lie elsewhere', 'w15.turned', 'A rope can only pull one boat because we tie it to one; in the paper the choice does that.'),
  part('patterns in tight groups', 'quay', 'stone', 'folds', 'if products inside a group beat all products between groups, no pattern ever changes its cell',
    'bollards in four tight groups keep their caps in every order of visits', 'w15.folds', 'The condition is about products of patterns, not about metres on a quay.'),
]);
