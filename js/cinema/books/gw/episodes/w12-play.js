/**
 * Film w12 of Grossberg's works (book gw), "The same sapling in two woods": the screenplay (pure data), its index, credit and cast.
 * Study: docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 3. The narration is our own words; every number in a caption is computed
 * (./w12-values.js) from js/core/gw/quench.js.
 *
 *   low      a sapling of .15 among .16 and .17: it lives
 *   tall     the very same sapling among .35 and .44: it dies
 *   side     a taller one, .21, dies there too: height alone is not the mark
 *   law      what a tree earns per unit of itself; below the average, its share shrinks; past the bend all earn the same
 *   total    the whole wood can rest at .9 at most
 *   mark     .2 of .9 is .2222: the quenching threshold, a share
 *   frozen   past the bend a ratio is kept
 *   noise    without the bend, weak seedlings grow along with the trees
 *   totals   one pattern of shares, two totals
 *   zone     88 woods in a bed: two sure sides and a zone between
 *   choose   the hold: one more neighbour
 *   tested   what is proved, what is run, what is loosely said
 *   coda     Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import * as V from './w12-values.js';

export { T4, T5, T6 };
const DEG = Math.PI / 180; const TAN = Math.tan(21 * DEG); const ASPECT = 16 / 9;
/** A desktop pose: `width` units across at the look point, seen from `elev` above and `yaw` round to the right. */
export function pose({ look, width, elev = 6, yaw = 0 }) {
  const d = width / (2 * TAN * ASPECT); const e = elev * DEG; const y = yaw * DEG;
  return { pos: [look[0] + d * Math.cos(e) * Math.sin(y), look[1] + d * Math.sin(e), look[2] + d * Math.cos(e) * Math.cos(y)], look: [...look], span: width };
}
export const VIEW = Object.freeze({
  wood: { look: [0, -0.62, 0], width: 9.6, elev: 7 }, law: { look: [0, -0.6, 0], width: 9.8, elev: 8 }, rows: { look: [0, -0.68, 0], width: 9.8, elev: 9 },
  cord: { look: [0, -0.7, 0], width: 9.4, elev: 6 }, bed: { look: [0, -1.55, 0.5], width: 8.6, elev: 44 }, tested: { look: [0, -0.8, 0], width: 10, elev: 6 },
});
const ph = (look, span) => Object.freeze({ look: Object.freeze(look), span });
export const PH = Object.freeze({ wood: ph([0, -0.3, 0], 5), law: ph([0, -0.3, 0], 5.6), rows: ph([0, -0.4, 0], 5.4), cord: ph([-0.1, -0.4, 0], 5.6), bed: ph([0, -1.4, 0], 5.2), tested: ph([0, -0.6, 0], 4.75) });
function camOf(n, view, look) {
  const T = timesOf(n); const dur = durOf(n); const p = pose(view); const keys = [];
  for (let i = 0; i < n; i += 1) { const slide = (s) => [p.pos[0] + s * 0.06, p.pos[1], p.pos[2]]; keys.push({ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: slide(-1), phone: look }, { at: i === n - 1 ? dur - 0.7 : T[i + 1] + 0.3, ...p, pos: slide(1), phone: look }); }
  return keys;
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = ({ view, at, ...o }) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, look: at, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, view, at) };
};
const badge = (text) => ({ text, up: 0.86 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const n = V.num;

export const PLAY = Object.freeze({
  id: 'w12',
  title: 'The same sapling in two woods',
  scenes: [
    sc({ id: 'low', title: 'The low wood', view: VIEW.wood, at: PH.wood, model: badge('our woods; the law is Grossberg\'s, 1973'), beats: [
      B('A young wood. The sapling by the red-tipped stake is .15 tall.'),
      B('Its two neighbours are hardly taller: .16 and .17.'),
      B('Each tree feeds its own growth, and holds back the others.'),
      B(`All three grow, and settle. The sapling comes to ${n(V.LOW.end[0])}.`),
      B('It was the smallest here, and it lives.'),
    ] }),
    sc({ id: 'tall', title: 'The tall wood', view: VIEW.wood, at: PH.wood, model: badge('our woods; the law is Grossberg\'s, 1973'), beats: [
      B('Now the very same sapling, .15 again, in a tall wood.'),
      B('Here its neighbours are .35 and .44.'),
      B('The same law runs, with the same settings.'),
      B('The tall ones close over it. The sapling dries up, down to nothing.'),
      B('The sapling was the same. Only its company had changed.'),
    ] }),
    sc({ id: 'side', title: 'A taller sapling', view: VIEW.wood, at: PH.wood, model: badge('our run: only the sapling is taller'), beats: [
      B('Was it simply too small? Plant a taller one there: .21.'),
      B('The brass rod beside it keeps the old height, .15.'),
      B('It dies as well, though .15 lived in the low wood.'),
      B('So height alone is not the mark. What is?'),
    ] }),
    sc({ id: 'law', title: 'What a unit earns', view: VIEW.law, at: PH.law, model: badge('a graph in stone: trees do not walk'), beats: [
      B('Take a tree\'s signal and divide it by the tree\'s height.'),
      B('That is what each unit earns. Up to .2, taller trees earn more.'),
      B('From the bend at .2 on, every unit earns the same.'),
      B('The cord is the average of this wood, each tree counted by share.'),
      B('Who earns less than the average loses share. The sapling does.'),
      B('Smaller means it earns still less. It slides all the way down.'),
    ] }),
    sc({ id: 'total', title: 'How much in all', view: VIEW.rows, at: PH.rows, model: badge('our settings: room 1, loss .1, signal 1'), beats: [
      B('How much wood can there be in all? Lay the trunks end to end.'),
      B('Above, the low wood starts at .48 in all. It grows to .9.'),
      B('Below, the tall wood with .21 starts at 1. It shrinks to .9.'),
      B('The room is 1, and steady loss takes .1 of it.'),
      B('So .9 is the most a whole wood can hold.'),
    ] }),
    sc({ id: 'mark', title: 'The mark', view: VIEW.rows, at: PH.rows, model: badge('each plank is one whole wood'), beats: [
      B('Saw each wood into its shares. The sapling\'s share lies at the left.', 'share of the whole'),
      B(`In the low wood it has ${n(V.Q.shares(V.LOW.start)[0], 4)}. In the tall one, only ${n(V.Q.shares(V.TALL.start)[0], 4)}.`),
      B('To hold its place among unequal trees, it must reach the bend: .2.'),
      B('But the whole wood rests at .9, at most.'),
      B(`So it needs .2 out of .9. That share is ${n(V.MARK, 4)}.`, 'quenching threshold'),
      B('Let both run. One share stays past the mark; the other drains away.'),
    ] }),
    sc({ id: 'frozen', title: 'What is kept', view: VIEW.cord, at: PH.cord, model: badge('our tall wood, set out along a cord'), beats: [
      B('And the two tall trees? A cord from a peg touches both tops.'),
      B('Both stand past the bend, so both earn the same per unit.'),
      B(`They grow, and the cord stays straight. Their ratio is ${n(0.35 / 0.44, 4)} throughout.`),
      B('The pattern of the survivors is kept. That is a short-term memory.'),
    ] }),
    sc({ id: 'noise', title: 'Why the bend', view: VIEW.rows, at: PH.rows, model: badge('our runs: one start, two signals'), beats: [
      B('A pattern comes with noise: here two trees and five weak seedlings.', 'noise and pattern'),
      B('Above, the signal is straight from the start. Every ratio is kept.'),
      B('So the seedlings grow too. The noise has been stored.'),
      B('Below, the signal first bends upward, as a sigmoid does.', 'sigmoid signal'),
      B('Now the weak earn less, and go. The two trees stay.'),
    ] }),
    sc({ id: 'totals', title: 'One pattern, two totals', view: VIEW.rows, at: PH.rows, model: badge('our runs of one pattern of shares'), beats: [
      B('Two woods with the same shares, tree by tree.'),
      B('The left one starts at .95 in all, the right one at .285.'),
      B('In both, the least tree is under the mark, and goes.'),
      B('Left, the two others stand past the bend. They stay.'),
      B('Right, all three began below it. Only the largest is left.'),
    ] }),
    sc({ id: 'zone', title: 'Two sure sides', view: VIEW.bed, at: PH.bed, model: badge('our runs: 88 woods of three trees'), beats: [
      B('Plant a bed. Each sprout is the least tree of its own wood.'),
      B('To the right its share grows. To the back, the total.'),
      B('Left of the red cord, its share is under the mark: all die.'),
      B('Behind the gold cord it is past the bend for good: all live.'),
      B('Between the cords some live, some die. There only the run decides.'),
    ] }),
    sc({ id: 'choose', title: 'One more neighbour', view: VIEW.wood, at: PH.wood, model: { text: 'our hold: every setting is computed', up: 0.88 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Back to the low wood. Plant one more neighbour, .18 tall.'),
      B(`The sapling's share falls to ${n(V.holdRun({ height: 0.18, count: 1 }).share, 4)}: a hair over the mark.`),
      B('Is that enough? Your turn: choose the neighbours, and let it run.'),
      B('With .18 it dies, though no rule said so. Only the run decides.'),
    ] }),
    sc({ id: 'tested', title: 'Proved, run, loosely said', view: VIEW.tested, at: PH.tested, model: badge('what each word rests on'), beats: [
      B('What is proved here, and what have we only run?'),
      B('Proved in 1973, for signals that bend, then run straight: both sure sides.'),
      B('Run by us: 88 woods in the bed, each one until it settled.'),
      B(`Loosely said: "a level of activity". ${V.UNDER.lived} of our ${V.UNDER.all} trees under .2 lived.`),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.wood, at: PH.wood, beats: [
      B('Figure: I was .15 tall in both woods.'),
      B('Ground: and I was low in one, and tall in the other.'),
      B('Figure: so what I needed was never a height.'),
      B('Ground: it was a part of me. Next: two crystals in one jar.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The theorem in our own words, from our study of S. Grossberg, Contour enhancement, short term memory, and constancies in reverberating neural networks, Studies in Applied Mathematics 52 (1973), and of his later accounts of 1980, 1982, 1988 and 1994. Open sources: S. Grossberg, Recurrent neural networks, Scholarpedia 8 (2013), for the law and for what a sigmoid signal does; Wikipedia, Replicator equation (CC BY-SA 4.0), for shares that grow when they earn more than the average; Wikipedia, Winner-take-all (CC BY-SA 4.0), for the choice of one; J. DeYoung, Forest Measurements (2016, CC BY 4.0), for how a canopy closes and the weakest trees die; Wikipedia, Crown shyness and Crown (CC BY-SA 4.0), for the gaps between crowns; Ecology and Evolution (2021), PMC8328449, for beech saplings that wait in deep shade.',
  href: 'http://www.scholarpedia.org/article/Recurrent_neural_networks',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/quench.js. Ours: the woods and their heights, the settings (room 1, loss .1, signal rising to a bend at .2 and straight after it), the bed of 88 woods and the hold. The exact mark holds for signals that bend and then run straight; a sigmoid that never runs straight has a zone, not a line. Trees that are exactly equal keep equal shares whatever these are. A real sapling also dies of drought, frost, browsing or fungus; in deep shade some wait for decades. Light comes from above; the law knows no place, only heights.',
});

export const CAST = Object.freeze([
  part('a small activity', 'sapling', 'leaf', 'tall', 'the height of a tree is the activity of its cell at every moment of the run',
    'a sapling between two trees whose trunks grow and shrink exactly as the law says', 'w12.sapling', 'A real tree that loses the light dries up standing; it does not shrink back.'),
  part('the share of the whole', 'plank', 'wood', 'mark', 'the least of unequal trees is lost if its share is under one mark, however tall it stands',
    'a plank of one length, cut where the shares meet, with an iron rod at the mark', 'w12.plank', 'The mark judges the least tree of a wood; a middle one may gain when the least is gone.'),
  part('what a unit earns', 'terrace', 'stone', 'law', 'a tree gains share when it earns more per unit than the average of its wood, and loses share when it earns less',
    'a stone slope that rises to the bend and is level after it, with three potted trees standing where their heights put them', 'w12.terrace', 'The slope is a graph: trees do not walk.'),
  part('a pattern that is kept', 'cord', 'thread', 'frozen', 'trees that all stand past the bend keep their ratio for good',
    'a cord from a peg in the ground that touches both tall tops from the first moment to the last', 'w12.cord', 'The ratio is kept only while both stand on the level part.'),
]);
