/**
 * Film w14 of Grossberg's works (book gw), "Two pits in one wet sand": the screenplay (pure data), its index, credit and cast.
 * Study: docs/rebuild/grossberg-study/phase3/p1975b.md, parts A and B (Ellias and Grossberg 1975). Our own words; every number in a caption is
 * computed (./w14-values.js) from js/core/gw/lagging.js.
 *
 *   bed      a tank of wet sand cut open, two pits, two buckets
 *   late     one pit is bailed: the other sinks late, and stays low when the bailing stops
 *   rule     x the load, y the brake on the other pit, the peg at 1
 *   glance   the same loads, two pasts, two ends
 *   rates    the derivation: the sum has the rate nought
 *   strips   the sum as two strips of one length
 *   rest     why the sum fixes what stays
 *   lags     one start, three rates
 *   look     a short look at the reverse order: the first is kept
 *   enough   how long the reverse must last
 *   cells    what it stands for
 *   choose   the hold
 *   tested   whose each claim is
 *   coda     Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import { pose } from './w12-play.js';
import * as V from './w14-values.js';

export { T4, T5, T6, pose };
export const VIEW = Object.freeze({ rig: { look: [0, -0.72, 0], width: 7.7, elev: 5 }, choose: { look: [1.22, -0.72, 0], width: 9, elev: 5 } });
export const PH = Object.freeze({ look: Object.freeze([0, -0.55, 0]), span: 5.95 });
function camOf(n, view) {
  const T = timesOf(n); const dur = durOf(n); const p = pose(view); const slide = (s) => [p.pos[0] + s * 0.06, p.pos[1], p.pos[2]];
  return Array.from({ length: n }, (_, i) => [{ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: slide(-1), phone: PH }, { at: i === n - 1 ? dur - 0.7 : T[i + 1] + 0.3, ...p, pos: slide(1), phone: PH }]).flat();
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = ({ view = 'rig', ...o }) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, look: PH, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, VIEW[view]) };
};
const badge = (text) => ({ text, up: 0.88 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const n = V.num; const [one, two] = V.PAST; const [slow, mid, quick] = V.EVEN; const { LOOK, NEED } = V;

export const PLAY = Object.freeze({
  id: 'w14',
  title: 'Two pits in one wet sand',
  scenes: [
    sc({ id: 'bed', title: 'A bed of sand, cut open', model: badge('a sand tank, as water classes use'), beats: [
      B('A tank of wet sand, cut open in front, with two pits in it.'),
      B('Below the blue line, the water table, the sand is full of water.'),
      B('Each pit reaches below it, so water stands in both.'),
      B('Over each pit a bucket goes down, comes up full, and is tipped out.'),
      B('The glass shows the load. The first lifts more than the second.'),
    ] }),
    sc({ id: 'late', title: 'The other pit sinks late', model: badge('one pit bailed; how late is our choice'), beats: [
      B('Now only the first pit is bailed. Its own water sinks at once.'),
      B('A cone spreads through the sand. The other pit sinks too, but late.'),
      B('So the work of one side is a late brake on the other.', 'late inhibition'),
      B('The bailing stops. The first pit fills again.'),
      B('The other still stands low. The sand keeps a trace of what was done.', 'persistence'),
    ] }),
    sc({ id: 'rule', title: 'Load and brake', model: badge('the paper\'s law, seen in our tank'), beats: [
      B('Let x be the load of a bucket: how active that side is.'),
      B('Let y be its brake: how far the other pit sinks because of it.'),
      B('So pit 1 sinks by x1 + y2, pit 2 by x2 + y1.'),
      B('The brass peg marks 1. While the water stands above it, the loads grow.'),
      B('With the water below the peg, the loads shrink.'),
      B('Each y follows its x at the rate E. Small E: a slow brake.'),
    ] }),
    sc({ id: 'glance', title: 'The same at a glance', model: badge('E = .3; loads and pasts are our numbers'), beats: [
      B('You look once. One bucket lifts .7, the other .3. What will stay?'),
      B(`First past: both had worked nearly alike. The brakes are ${n(one.y[0])} and ${n(one.y[1])}.`),
      B(`Left alone, the first comes to rest at ${n(one.kept, 3)}, the second at ${n(1 - one.kept, 3)}.`),
      B(`Another past: the first had worked far more. The brakes are ${n(two.y[0])} and ${n(two.y[1])}.`),
      B(`Again .7 and .3 at first. But now the first keeps ${n(two.kept, 3)}.`),
      B('So the loads you see do not settle it. The brakes carry the past.'),
    ] }),
    sc({ id: 'rates', title: 'One line of reckoning', model: badge('equal strengths, straight signal, no orders'), beats: [
      B('Divide each load\'s change by the load: its rate of growth.'),
      B('The first less the second is the rate of log(x1 / x2).'),
      B('Each brake runs after its load at the rate E.'),
      B('So take their difference too, and divide it by E.'),
      B('The two lines are opposite: what the logarithm loses, the brakes\' term gains.'),
      B('Add them, and nothing is left. The sum never changes.'),
    ] }),
    sc({ id: 'strips', title: 'Two strips, one length', model: badge('E = .3, from an even past'), beats: [
      B('Lay the two terms end to end: gold the logarithm, blue the brakes\' term.'),
      B('Here the loads are .7 and .3 and the brakes even. All is gold.'),
      B('Now the brakes follow. Gold gives up length, and blue takes it.'),
      B(`The red mark stays where it is. The whole is ${n(slow.S, 3)} throughout.`),
      B('We tested 20 random runs, and it held. The reckoning before is the proof.'),
      B('It needs equal strengths, a straight signal, and no orders from outside.'),
    ] }),
    sc({ id: 'rest', title: 'What the sum decides', model: badge('at rest, with both loads above 0'), beats: [
      B('At rest each brake has caught up with its load: y = x.'),
      B('And both waters stand at the peg. So the loads add up to 1.'),
      B('Try shares for the first. The larger its share, the longer both strips.'),
      B(`Only one share reaches the red mark: ${n(slow.kept, 3)}. So the sum decides.`),
      B('Sum above 0: the first ends ahead. Below 0: the second.'),
    ] }),
    sc({ id: 'lags', title: 'Slow brake, quick brake', model: badge('loads .7 and .3, brakes even at .5'), beats: [
      B('One start, three times. Only the rate E of the brakes is changed.'),
      B(`E = .3, a slow brake: the first ends at ${n(slow.kept, 3)}.`),
      B(`E = 1: it ends at ${n(mid.kept, 3)}.`),
      B(`E = 3, a quick brake: ${n(quick.kept, 3)}, close to the .7 it began with.`),
      B('After an even past, a slower brake levels the two more.'),
    ] }),
    sc({ id: 'look', title: 'A short look', model: badge('E = .1; the orders are our numbers'), beats: [
      B('Now orders come from outside: .6 for the first, .2 for the second.'),
      B('For 60 units the first lifts more, and its brake grows deep.'),
      B(`Then the orders are swapped, for only ${LOOK.T} units.`),
      B(`Now the second lifts more, ${n(LOOK.stop[1])} against ${n(LOOK.stop[0])}, for all to see.`),
      B(`The orders stop. The first takes the lead again and keeps it: ${n(LOOK.kept)}.`),
      B('The strips when the orders stopped: gold points back, blue reaches far ahead.'),
    ] }),
    sc({ id: 'enough', title: 'How long is long enough?', model: badge('first order 60 units, then swapped'), beats: [
      B('While the swapped orders last, the sum is not fixed. It falls.'),
      B('Stop before it reaches 0, and the first is kept. After: the second.'),
      B(`With E = 1 that takes ${n(NEED[0].tenth, 1)} units, with .3 ${n(NEED[1].tenth, 1)}, with .1 ${n(NEED[2].tenth, 1)}.`),
      B('The paper says the time grows with E. We read: with the lag, 1/E.'),
      B('So a slow brake holds on to what was seen for long.'),
    ] }),
    sc({ id: 'cells', title: 'What it stands for', model: badge('from two groups to many cells'), beats: [
      B('In the paper these are groups of cells: x their activity, y the inhibition.'),
      B('It cites the hippocampus: 10 to 20 milliseconds excited, 200 to 600 inhibited.'),
      B('In its rows of cells, a brake reaches near cells more than far ones.', 'distance-dependent brakes'),
      B('There a pattern can stand still, or travel as a wave.', 'travelling and standing patterns'),
      B('The exact sum is not for those: it needs equal brakes on all.'),
    ] }),
    sc({ id: 'choose', title: 'When do you stop?', view: 'choose', model: badge('our hold: every setting is computed'), hold: { at: 10.0, id: 'choose' }, beats: [
      B('The first has been ahead for 60 units. Now you favour the second.'),
      B('Choose how quick the brakes are, and how long the second is favoured.'),
      B('Then all orders stop. Which one will be kept?'),
      B('Say it first. A right guess lets the tank run.'),
    ] }),
    sc({ id: 'tested', title: 'The paper\'s, assumed, ours', model: badge('what each word rests on'), beats: [
      B('What is the paper\'s, what is assumed, and what is ours?'),
      B('The paper\'s: the law, the kept sum, and the proof by adding.'),
      B('Assumed there: that the loads come to rest. In all its runs they did.'),
      B('Ours: the tank, the buckets, the peg, and all the numbers.'),
      B('In real sand levels add. In the law, a logarithm and a brake.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', beats: [
      B('Figure: I looked, and the second was ahead.'),
      B('Ground: and which one did you keep?'),
      B('Figure: the first. I had watched it for so long.'),
      B('Ground: late brakes remember. Next: four boats and a walker on the quay.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The law in our own words, from our study of S. A. Ellias and S. Grossberg, Pattern formation, contrast control, and oscillations in the short term memory of shunting on-center off-surround networks, Biological Cybernetics 20 (1975). Also read: S. Lim and M. S. Goldman, Balanced cortical microcircuitry for maintaining information in working memory, Nature Neuroscience 16 (2013); U.S. Geological Survey, Circular 1186; Penn State, Earth in the Future; Wikipedia on conserved quantities, aquifer tests, the cone of depression, the angle of repose (CC BY-SA 4.0).',
  href: 'https://doi.org/10.1007/bf00327046',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/lagging.js. The paper\'s: the law, the kept sum and its proof, the short look that does not overturn a long one. Ours: the tank and its buckets, all numbers, the reading of the longer time as the lag 1/E. In real sand the drop spreads by diffusion and does not follow this law.',
});

export const CAST = Object.freeze([
  part('the activity of a side', 'bucket', 'glass', 'glance', 'the same two loads end at different shares when the brakes differ',
    'two buckets with equal loads at first, that end at two different loads', 'w14.glance', 'No bucket lifts more because its water stands higher; that hand is added by us.'),
  part('the brake that comes late', 'sand', 'stone', 'late', 'the brake follows the load at the rate E and outlasts it',
    'the water table under the other pit, that sinks late and stays low', 'w14.late', 'In real sand the first pit too would fill slowly, and the drop spreads by diffusion.'),
  part('the kept sum', 'ribbon', 'chalk', 'strips', 'the logarithm of the loads plus the difference of the brakes over E never changes',
    'two strips end to end: one gives length to the other, and the end stays', 'w14.sum', 'Only for equal strengths, a straight signal, one rate E, and no orders from outside.'),
  part('where growth turns to loss', 'peg', 'brass', 'rule', 'a load grows while the water stands above the mark and shrinks below it',
    'a brass peg at one unit of depth, and the loads that grow or shrink', 'w14.peg', 'Real sand has no such level; the peg stands for the ceiling and the decay of the cells.'),
]);
