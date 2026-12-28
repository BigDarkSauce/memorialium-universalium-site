/**
 * Film w17 of Grossberg's works (book gw), "The net that must come to rest": the screenplay (pure data), its index, credit and cast.
 * Study: docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 7; the theorem of Cohen and Grossberg, 1983. Our own words; every
 * number in a caption is computed (./w17-values.js) from js/core/gw/net.js and rivals.js.
 *
 *   release  four stones in a net: height is activity; the net is let go
 *   rests    24 nets by lot, all come to rest
 *   number   a cork shows one number for the whole net; it only falls
 *   count    what the number is: every cord counted once for its two ends
 *   squares  why it falls: what a stone feels is what the number counts
 *   spoils   one unequal cord: one count, two strengths; something is left over
 *   rose     24 nets with unequal ends: the number rises in 12, and 23 rest all the same
 *   ring     three stones, one-way streams: the cork goes up and down, no rest
 *   asks     six knots: what the theorem asks
 *   set      what it does not say: a set, not a point
 *   memory   one net, two starts, two rests
 *   choose   the hold: two strengths; how many stay up?
 *   tested   what is proved, what is run, what is a picture
 *   coda     Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import { pose } from './w12-play.js';
import * as V from './w17-values.js';

export { T4, T5, T6, pose };
export const VIEW = Object.freeze({
  net: { look: [0, -1.35, 0], width: 8.6, elev: 33 }, gauge: { look: [0.45, -1.3, 0], width: 9, elev: 30 }, ledger: { look: [-0.1, -1.05, 0], width: 9.7, elev: 24 }, board: { look: [0, -0.8, 0], width: 7.4, elev: 8 },
  two: { look: [0, -1.45, 0], width: 8.6, elev: 33 }, choose: { look: [0.92, -1.3, 0], width: 9.4, elev: 33 },
});
const ph = (look, span) => Object.freeze({ look: Object.freeze(look), span });
export const PH = Object.freeze({ net: ph([0, -0.8, 0], 5.4), gauge: ph([0.45, -0.7, 0], 7.5), board: ph([0, -0.5, 0], 5.1), left: ph([-1.9, -0.8, 0], 4), right: ph([1.9, -0.55, 0], 4), two: ph([0, -1, 0], 7.4), choose: ph([0, -0.8, 0], 5.6) });
/** at: one phone frame, or one for each beat. */
function camOf(n, view, at) {
  const T = timesOf(n); const dur = durOf(n); const p = pose(view); const keys = []; const phone = (i) => (Array.isArray(at) ? at[i] : at);
  for (let i = 0; i < n; i += 1) { const slide = (s) => [p.pos[0] + s * 0.06, p.pos[1], p.pos[2]]; keys.push({ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: slide(-1), phone: phone(i) }, { at: i === n - 1 ? dur - 0.7 : T[i + 1] + 0.3, ...p, pos: slide(1), phone: phone(i) }); }
  return keys;
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = ({ view, at, ...o }) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, look: Array.isArray(at) ? at[0] : at, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, view, at) };
};
const badge = (text) => ({ text, up: 0.86 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const n = V.num; const S = V.START; const [c12] = V.CORDS; const end = V.RUN.end;

export const PLAY = Object.freeze({
  id: 'w17',
  title: 'The net that must come to rest',
  scenes: [
    sc({ id: 'release', title: 'A net is let go', view: VIEW.net, at: PH.net, model: badge('our net; the law: Cohen and Grossberg, 1983'), beats: [
      B('Four stones in a net, in still water. Each stands for a cell.'),
      B(`A stone's height is its activity: ${n(S[0])}, ${n(S[1])}, ${n(S[2])}, ${n(S[3])}. Let go.`),
      B('A yellow cord joins two rivals. It is equally strong at both ends.', 'symmetric links'),
      B(`Stones 2 and 4 sink. Stones 1 and 3 stop at ${n(end[0])}.`),
      B('A real net falls by weight, and swings. This law only creeps.'),
    ] }),
    sc({ id: 'rests', title: '24 nets', view: VIEW.board, at: PH.board, model: badge('our run: 24 nets drawn by lot, equal cords'), beats: [
      B('Was that luck? Here are 24 nets, their cords drawn by lot.'),
      B('In every one, each cord is equally strong at both ends.'),
      B('A bead is one number of a net. More of that soon. Let go.'),
      B('Every bead sinks, and every net comes to rest: 24 of 24.'),
      B('That is a run, not a proof. What forces it?'),
    ] }),
    sc({ id: 'number', title: 'One number for the whole net', view: VIEW.gauge, at: PH.gauge, model: badge('the paper\'s number, worked out for our net'), beats: [
      B('The proof gives the whole net one number. The cork shows it.'),
      B(`It starts at ${n(V.LEDGER.number)}. Let the net go, and watch the cork.`),
      B(`It falls to ${n(V.RUN.numbers.at(-1))}. Some stones rose, others sank; the cork never rose.`, 'function that only falls'),
      B('There is a depth it cannot pass. So its fall must run out.'),
      B('But why can it only fall? See how it is made.'),
    ] }),
    sc({ id: 'count', title: 'Each cord is counted once', view: VIEW.ledger, at: [PH.left, PH.right, PH.right, PH.right, PH.right, PH.right], model: badge('the number at the start of our run'), beats: [
      B(`Take one cord, between stones 1 and 2. Its strength is ${n(c12[2], 1)}.`),
      B(`Its count: the strength times both activities. That gives ${n(V.COUNTS[0])}.`),
      B('One count serves both ends. Read it from 1 or from 2.'),
      B(`Do so for all six cords, each once. Together: ${n(V.LEDGER.cords)}.`),
      B('Add half of every square: a stone also holds itself back.'),
      B(`Take off the activities. What stands is the number: ${n(V.LEDGER.number)}.`),
    ] }),
    sc({ id: 'squares', title: 'Why it falls', view: VIEW.board, at: PH.board, model: badge('stone 1 at the start of our run'), beats: [
      B('Nudge stone 1 up a little. How fast does the number grow?'),
      B('Each cord at it adds its strength times the other stone\'s activity.'),
      B('And what does stone 1 feel? The same pressures. The rows match.'),
      B(`Its own rate, 1, pushes up. So ${n(-V.DRIVE)} is left, pressing it down.`),
      B(`It sinks at ${n(S[0])} times ${n(-V.DRIVE)}, and takes ${n(-V.DRIVE)} times that from the number.`),
      B('With equal cords, every stone gives such a square. No square is negative.'),
    ] }),
    sc({ id: 'spoils', title: 'One cord, two strengths', view: VIEW.board, at: PH.board, model: badge('stones 1 and 2; this unequal cord is ours'), beats: [
      B(`Now an unequal cord: ${n(V.ENDS[0], 1)} at stone 1, but ${n(V.ENDS[1], 1)} at stone 2.`),
      B(`It still has only one count. That holds the mean of both: ${n(V.MEAN)}.`),
      B(`But stone 1 feels ${n(V.ENDS[0], 1)}, and stone 2 feels ${n(V.ENDS[1], 1)}.`),
      B('So what a stone feels is no longer what the number counts.'),
      B('The red part is left over. No square: it can raise the number.'),
      B('With equal ends nothing is left over. That is what equality buys.'),
    ] }),
    sc({ id: 'rose', title: '24 nets with unequal cords', view: VIEW.board, at: PH.board, model: badge('our run: 24 nets, both ends drawn apart'), beats: [
      B('24 nets again. Now the two ends of a cord are drawn apart.'),
      B('Let go. A bead turns red once its number has risen.'),
      B(`It rose in ${V.countBy(V.lotRuns().oneway, 'rise')} of 24.`),
      B(`And yet ${V.countBy(V.lotRuns().oneway, 'rest')} of these 24 nets came to rest.`),
      B('So equal ends are enough for rest. They are not needed.'),
    ] }),
    sc({ id: 'ring', title: 'Cut the cords, open the streams', view: VIEW.gauge, at: PH.gauge, model: badge('our run: a ring with strengths 2 and .5'), beats: [
      B('Three stones, and no cords. Streams run between them instead.'),
      B('Downstream a stone presses with 2; upstream only with .5. Let go.'),
      B('One stone rises, then another. None stays up.'),
      B('Now the cork climbs again and again. The brass ring marks its lowest.'),
      B('From an uneven start this ring never rests. That was proved in 1978.', 'one-way links that never rest'),
    ] }),
    sc({ id: 'asks', title: 'Six knots', view: VIEW.board, at: PH.board, model: badge('the six conditions of 1983, in our words'), beats: [
      B('What does the proof ask? Six knots must be tied.'),
      B('One: equal strengths, none below zero. Two: rates without jumps.'),
      B('Three: a pace above zero for active cells, and signals not below zero.'),
      B('Four: a signal has a slope, and never falls as activity rises.'),
      B('Five: high activity holds itself back. Six: none dies in finite time.'),
      B('Equality, pace, slope: the number cannot rise. The rest keep runs smooth and bounded.'),
    ] }),
    sc({ id: 'set', title: 'What it does not say', view: VIEW.board, at: PH.board, model: badge('our case: two stones, every strength 1'), beats: [
      B('Must every start end at one and the same point? No.'),
      B('Two stones, all strengths 1. Every point of the brass rod is at rest.'),
      B('Six starts. Each stops at its own point of the rod.'),
      B('Proved is this: the net nears a set where the number stands still.'),
      B('If the rest states lie apart, Theorem 3 makes it a single point.'),
    ] }),
    sc({ id: 'memory', title: 'One net, two rests', view: VIEW.two, at: PH.two, model: badge('our run: the same net, two starts'), beats: [
      B('The same net twice. Only the starts differ: 1 and 2 changed places.'),
      B('Let both go.'),
      B('Left, stones 1 and 3 stay up. Right, stones 2 and 3.'),
      B('The same cords hold both patterns. The start picks one of them.', 'storing in a network'),
    ] }),
    sc({ id: 'choose', title: 'Your three stones', view: VIEW.choose, at: PH.choose, model: { text: 'our hold: every setting is computed', up: 0.88 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Three stones in a ring. You choose the strength each way round.'),
      B('Say first how many will stay up for good. 0 means: no rest.'),
      B('Your turn: set the two strengths, and make your guess.'),
      B('Equal strengths always rest. Unequal ones may rest, or go round for ever.'),
    ] }),
    sc({ id: 'tested', title: 'Proved, run, pictured', view: VIEW.board, at: PH.board, model: badge('what each word rests on'), beats: [
      B('What is proved, what have we only run, what is a picture?'),
      B('Proved in 1983: with six knots tied, the net nears that set.'),
      B('Run by us: twice 24 nets. A run tests; it does not prove.'),
      B('A picture: cords pull and nets swing. Rivals press down, and creep.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.net, at: PH.net, beats: [
      B('Figure: my cord to you was as strong as yours to me.'),
      B('Ground: so one count served us both, and it could only fall.'),
      B('Figure: and if your end had been the stronger one?'),
      B('Ground: then that count forces nothing. Next: a lamp that is early.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The theorem in our own words, from our study of M. A. Cohen and S. Grossberg, Absolute stability of global pattern formation and parallel memory storage by competitive neural networks, IEEE Transactions on Systems, Man, and Cybernetics 13 (1983), and of Grossberg\'s papers of 1987, 1988 and 2013 on it. The ring is that of R. M. May and W. J. Leonard (1975). Open sources: Wikipedia, LaSalle\'s invariance principle and Hopfield network (CC BY-SA 4.0); J. J. Hopfield, Hopfield network, Scholarpedia; J. J. Hopfield, PNAS 81 (1984), abstract; Encyclopaedia Britannica (1911), Net, for hand-knotted netting; Wikipedia, Sheet bend, Fishing sinker, Lift net (CC BY-SA 4.0), for knots, stone sinkers and a square net on stakes.',
  href: 'https://doi.org/10.1109/TSMC.1983.6313075',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/net.js and rivals.js. Ours: the net and its stones, the six strengths, the starts, the nets drawn by lot, the hold. In our net a signal is the activity itself and every own rate is 1; the theorem covers a much wider class. In the paper the number may stand still while activities under a threshold still move; in our net it stands still only at rest. A real net hangs by weight and swings; the law has no weight and no swing. Cords pull, rivals press. Equal strengths are enough for rest, not needed.',
});

export const CAST = Object.freeze([
  part('an activity', 'stone', 'stone', 'release', 'the height of a stone is the activity of its cell at every moment of the run',
    'four worn stones lashed into a hand-knotted net that rise and sink with the law', 'w17.height', 'A real stone sinks by its weight; an activity has none.'),
  part('the falling number', 'cork', 'wood', 'number', 'one number of the whole net falls as long as the net moves, and never rises',
    'a cork in a glass tube that sinks while single stones rise and sink', 'w17.cork', 'With unequal strengths the same number may rise.'),
  part('a pair of rivals', 'cord', 'thread', 'count', 'one count of a cord serves both its ends',
    'a cord of two twisted strands between two stones, and its count on a slate', 'w17.squares', 'A cord pulls its two ends together; rivals press each other down.'),
  part('a one-way link', 'stream', 'water', 'ring', 'one-way strengths let the number rise, and the ring never rests',
    'drops running from stone to stone round a ring while the cork climbs again', 'w17.ring', 'Many nets with unequal strengths rest all the same.'),
]);
