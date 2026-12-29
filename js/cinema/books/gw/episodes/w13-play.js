/**
 * Film w13 of Grossberg's works (book gw), "Two crystals in one jar": the screenplay (pure data), its index, credit and cast.
 * Study: docs/rebuild/grossberg-study/phase3/p1975a.md (Grossberg and Levine 1975). Our own words; every number in a caption is computed
 * (./w13-values.js) from js/core/gw/weights.js.
 *
 *   jar      one closed jar, two crystals, a float for the shared water, ice for the better place
 *   law      the rule for each: weight times signal, less one toll
 *   ratio    the toll cancels from the ratio of the two
 *   straight f(x) = x: only the weights are left
 *   rising   f(x) = x x: weight times size decides
 *   flip     .249 and .251: the edge at equal products
 *   keeps    why the leader in weight times size keeps leading: the proof
 *   three    the lead in size passes twice
 *   stand    two side by side at rest, and one breath
 *   lift     what weight and start stand for in the paper
 *   real     real ripening, and where a product rule is known
 *   choose   the hold
 *   tested   whose each claim is
 *   coda     Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import { pose } from './w12-play.js';
import * as V from './w13-values.js';

export { T4, T5, T6, pose };
export const VIEW = Object.freeze({ rig: { look: [0, -0.62, 0], width: 7.7, elev: 5 }, choose: { look: [1.25, -0.62, 0], width: 8.7, elev: 5 } });
const ph = (look, span) => Object.freeze({ look: Object.freeze(look), span });
export const PH = Object.freeze({ rig: ph([0.02, -0.5, 0], 5.9), choose: ph([0.02, -0.5, 0], 5.9) });
function camOf(n, view, at) {
  const T = timesOf(n); const dur = durOf(n); const p = pose(view); const slide = (s) => [p.pos[0] + s * 0.06, p.pos[1], p.pos[2]];
  return Array.from({ length: n }, (_, i) => [{ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: slide(-1), phone: at }, { at: i === n - 1 ? dur - 0.7 : T[i + 1] + 0.3, ...p, pos: slide(1), phone: at }]).flat();
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = ({ view = 'rig', ...o }) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, look: PH[view], beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, VIEW[view], PH[view]) };
};
const badge = (text) => ({ text, up: 0.88 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const n = V.num; const [one, two] = V.B; const P = (s, d) => n(V.products(s)[1], d); const { REST } = V; const [s1, s2] = V.SWAPS;

export const PLAY = Object.freeze({
  id: 'w13',
  title: 'Two crystals in one jar',
  scenes: [
    sc({ id: 'jar', title: 'One jar, two crystals', model: badge('our picture of a rule from 1975'), beats: [
      B('Two crystals of alum hang on threads in one closed jar of alum water.'),
      B('What one takes up, the other cannot have. They share the water.'),
      B('The glass float shows that. In weaker water it sinks deeper.'),
      B('The first crystal has a head start: it is the larger.', 'head start'),
      B('The second has the better place, by the ice: cool water holds less alum.'),
    ] }),
    sc({ id: 'law', title: 'A rule for each', model: badge('the paper\'s rule, in our letters'), beats: [
      B('Now a rule instead of real water. Let x be a crystal\'s size.'),
      B('It gains B times f(x). B is a weight: how good its place is.'),
      B('f(x) is its signal: how hard a crystal of size x draws.'),
      B('It loses A x by itself. We take A equal for both.'),
      B('And it loses x H. H adds up the signals of both.'),
      B('For its size each pays one toll, A + H. The float shows it.'),
    ] }),
    sc({ id: 'ratio', title: 'What is shared cancels', model: badge('the same step proves all that follows'), beats: [
      B('Who gains on whom? Divide each change by the size itself.'),
      B('Each then grows at the rate B f(x) / x, less the toll.'),
      B('Take the ratio of the sizes. Its rate is the first less the second.'),
      B('The toll stands in both, so it cancels.'),
      B('What is left: B1 f(x1) / x1 against B2 f(x2) / x2.'),
      B('Whoever has the larger one gains on the other at that moment.'),
    ] }),
    sc({ id: 'straight', title: 'A straight signal', model: badge('weights 1 and 1.2, decay .1: our numbers'), beats: [
      B('First a straight signal, f(x) = x: twice the size, twice the pull.'),
      B('Then f(x) / x is 1 at every size. Only the weights are left.'),
      B(`${one} against ${two}: the second gains on the first, always at one rate.`),
      B(`It starts at .2 against .3, leads from time ${n(V.PASSED, 1)}, and stays alone.`),
      B('Against a better place no head start helps here, if both have begun.'),
    ] }),
    sc({ id: 'rising', title: 'A rising signal', model: badge('the same weights, the same decay'), beats: [
      B('Now f(x) = x times x: twice the size, four times the pull.'),
      B('Then f(x) / x is x. So B times x decides: weight times size.'),
      B(`${one} x .3 is .30. ${two} x .24 is only ${P(0.24, 3)}. The first gains.`),
      B('As it grows, its product grows too. The gap opens by itself.'),
      B('The same places as before, and now the head start wins.'),
    ] }),
    sc({ id: 'flip', title: 'The edge', model: badge('f(x) = x times x; three starts of our choice'), beats: [
      B(`Let the second start at .249. Its product is ${P(0.249, 4)}, just below .30.`),
      B('The first still wins.'),
      B(`Two new seeds, the second now at .251. Its product: ${P(0.251, 4)}.`),
      B('That is just above .30, and the second wins.'),
      B(`The edge is at equal products: ${one} x .3 = ${two} x ${n(V.EDGE)}.`),
    ] }),
    sc({ id: 'keeps', title: 'Why the leader keeps leading', model: badge('our proof, for f(x) = x times x'), beats: [
      B(`We raced ${V.PAIRS.length} random pairs. The larger product won ${V.PAIRS_RIGHT} times. But why?`),
      B('Let r be B1 x1 over B2 x2. Say it starts above 1.'),
      B('Its rate is B1 x1 less B2 x2: positive while r is above 1.'),
      B('So r can only climb. It never comes back to 1.'),
      B('Two left at rest would need r to be 1. So the second dies.'),
      B('Among many, the toll cancels for each pair. The same proof holds.'),
    ] }),
    sc({ id: 'three', title: 'The lead passes twice', model: badge('straight signal; weights 1, 1.2 and 1.4'), beats: [
      B('Three crystals, the straight signal again. The nearer the ice, the better the place.'),
      B(`The best place has the smallest seed: ${n(V.START3[0])}, ${n(V.START3[1])} and ${n(V.START3[2], 3)}.`),
      B(`The first leads in size. At time ${n(s1.t, 1)} the second takes the lead.`, 'change of leader'),
      B(`At ${n(s2.t, 1)} the third takes it, and keeps it.`),
      B('Here each ratio moves one way only, to the side of the heavier.'),
      B('So the lead passes only to a heavier one: with three, twice at most.'),
    ] }),
    sc({ id: 'stand', title: 'Two side by side', model: badge('f(x) = x times x, weights 1 and 1.2'), beats: [
      B('Back to the rising signal. Can two stand still side by side?'),
      B(`Yes, with equal products: ${one} x ${n(REST.x[0], 4)} = ${two} x ${n(REST.x[1], 4)}. Nothing moves.`),
      B('Now one breath: the first gets a thousandth more. Soon it is alone.'),
      B('The same rest, a thousandth less for the first. Now the second is left.'),
      B('The paper proves it: where f(x) / x rises, no such rest is stable.'),
    ] }),
    sc({ id: 'lift', title: 'What the weight stands for', model: badge('starts .3 and .26: our numbers'), beats: [
      B('In the paper these are groups of cells. The size x is their activity.'),
      B('The start comes from outside. The weight may come from growth, chance or attention.', 'bias of attention'),
      B(`Without the ice both weigh 1. The second falls short: .26 against .3.`),
      B(`With the ice, ${two} x .26 = ${P(0.26, 3)}, above .30. The weaker start wins.`),
    ] }),
    sc({ id: 'real', title: 'What a real jar does', model: badge('real ripening, and only our rule'), beats: [
      B('In real water, too, small crystals can dissolve and feed the large ones.'),
      B('This is ripening. A small crystal is sharply curved, so it dissolves more easily.'),
      B('That gives a head start its force. But it is not our product rule.'),
      B('In crystals you can see, this pull is tiny. The cool side does more.'),
      B('The product rule is known elsewhere: for molecules that help to copy themselves.'),
    ] }),
    sc({ id: 'choose', title: 'Your seed, your signal', view: 'choose', model: badge('our hold: every setting is computed'), hold: { at: 10.0, id: 'choose' }, beats: [
      B('Now you hang the second seed, and you choose the signal.'),
      B('The first is always .3 with weight 1. The second has weight 1.2.'),
      B('Straight: compare the weights. Rising: compare weight times start.'),
      B('Say first who will be left. Then the jar shows it.'),
    ] }),
    sc({ id: 'tested', title: 'The paper\'s, proved, ours', model: badge('what each word rests on'), beats: [
      B('What is the paper\'s, what is proved here, and what is ours?'),
      B('The paper\'s: the rule, the straight case, the unstable rest.'),
      B('However many there are, their total never climbs above the largest weight.', 'total held in bounds'),
      B('Proved here: weight times start. It is our reading of the paper\'s tenth theorem.'),
      B('Ours: the jar, the ice, the float, all numbers. Unequal decay is left out.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', beats: [
      B('Figure: I was here first, and I was larger.'),
      B('Ground: I had the better place.'),
      B('Figure: so which of us counts more?'),
      B('Ground: ask how the signal rises. Next: two pits in wet sand.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The rules in our own words, from our study of S. Grossberg and D. S. Levine, Some developmental and attentional biases in the contrast enhancement and short term memory of recurrent neural networks, Journal of Theoretical Biology 53 (1975). Also read: E. Szathmáry, The origin of replicators and reproducers, Philosophical Transactions of the Royal Society B 361 (2006); Wikipedia on the replicator equation, the R* rule, Ostwald ripening and potassium alum (CC BY-SA 4.0).',
  href: 'https://doi.org/10.1016/s0022-5193(75)80009-9',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/weights.js. The paper\'s: the rule with unequal weights, the straight case, the instability of two at rest where f(x)/x rises. Ours: the argument by the ratio as told here, the product rule as our reading of the paper\'s Theorem 10 for f(x) = x times x, all numbers, and the picture. In a real jar neither the equal loss nor the squared signal holds.',
});

export const CAST = Object.freeze([
  part('two rivals for one store', 'crystal', 'wax', 'straight', 'with a straight signal the heavier weight is left alone, whatever the two starts',
    'crystals whose width is their size, while one outgrows the other in the shared water', 'w13.straight', 'A real crystal feeds through its faces and does not draw in proportion to its width.'),
  part('what both pay alike', 'float', 'glass', 'ratio', 'the loss per unit of size is one number for both, so it cancels from their ratio',
    'one float in the one water, sinking as the toll rises', 'w13.toll', 'A real float shows how dense the water is; no toll is taken from a crystal by its own size.'),
  part('the weight of a place', 'ice', 'ice', 'flip', 'with a squared signal the larger product of weight and start is left',
    'a block of ice at the second crystal\'s side, and the second wins only from .25 on', 'w13.product', 'Cool water makes more alum settle; that it multiplies the pull by 1.2 is our choice.'),
  part('two that stand side by side', 'thread', 'thread', 'stand', 'a rest of two with equal products is undone by the smallest difference',
    'two crystals on their threads at rest, until one gets a thousandth more', 'w13.breath', 'Real crystals of this size would stand side by side for a very long time.'),
]);
