/**
 * Film w10 of Grossberg's works (book gw), "The second floor": the screenplay (pure data), its index, credit and cast.
 * Plan: docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2 (w10), the last film of the first board. The narration is our own words;
 * every number in a caption is computed (./w10-values.js) from js/core/gw/sheet.js or is the published finding it names.
 *
 *   order    three lamps, one order: length alone can do it on flat land
 *   cross    let one canal cut across the others: eight calls where three were wanted
 *   chance   2,000 plans with other lengths: 34 in 100 keep even that order
 *   two      two springs, three lamps: the sixth canal is always shut in
 *   lift     M's canal goes up on piers: three calls, once each
 *   floor    three springs share a second floor: a layer
 *   cells    fibres that lie, fibres that stand; what is known now, with its date
 *   fan      the price of a standing fibre: near branches drown the far ones, and how surface evens it out
 *   tested   what is proved, run and assumed
 *   choose   the hold: a second spring, a longer canal, one bridge
 *   coda     Figure and Ground; the board closes
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import * as V from './w10-values.js';

export { T4, T5, T6 };
const DEG = Math.PI / 180; const TAN = Math.tan(21 * DEG); const ASPECT = 16 / 9;
/** A desktop pose: `width` units across at the look point, seen from `elev` above and `yaw` round to the right. */
export function pose({ look, width, elev = 8, yaw = 0 }) {
  const d = width / (2 * TAN * ASPECT); const e = elev * DEG; const y = yaw * DEG;
  return { pos: [look[0] + d * Math.cos(e) * Math.sin(y), look[1] + d * Math.sin(e), look[2] + d * Math.cos(e) * Math.cos(y)], look: [...look], span: width };
}
export const VIEW = Object.freeze({
  land: { look: [0, -1.85, 0.42], width: 13.2, elev: 50 }, lift: { look: [0, -1.85, 0.3], width: 13, elev: 43, yaw: 6 }, floor: { look: [0, -1.85, 0.3], width: 13, elev: 41, yaw: 6 },
  pegs: { look: [0, -0.42, 0], width: 10.3, elev: 5 }, cells: { look: [0, -0.8, 0], width: 9, elev: 24 }, fan: { look: [0, -0.4, 0], width: 10.4, elev: 5 }, tested: { look: [0, -0.8, 0], width: 10, elev: 6 },
});
const ph = (look, span) => Object.freeze({ look: Object.freeze(look), span });
export const PH = Object.freeze({ land: ph([0, -1.75, 0.0], 5.3), lift: ph([0, -1.6, 0.0], 5.6), floor: ph([0, -1.5, -0.1], 5.6), pegs: ph([0, -0.1, 0], 4.2), cells: ph([0, -0.6, 0], 4.9), fan: ph([0.3, -0.1, 0], 4.85), tested: ph([0, -0.6, 0], 4.75) });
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

export const PLAY = Object.freeze({
  id: 'w10',
  title: 'The second floor',
  scenes: [
    sc({ id: 'order', title: 'One order', view: VIEW.land, at: PH.land, model: badge('the author\'s drawing, dug as canals'), beats: [
      B('Flat land by the sea. One spring, three canals, three lamps.'),
      B('The lamps should light in one order: K, then J, then M.', 'order of arrival'),
      B('A wave leaves the spring. Length alone decides who is called when.'),
      B('M must come last, so its canal goes round behind the spring.'),
      B('K, J, M: the right order. But M comes long after the others.'),
    ] }),
    sc({ id: 'cross', title: 'Two crossings', view: VIEW.land, at: PH.land, model: badge('the author\'s second drawing, as canals'), beats: [
      B('Another plan: let M\'s canal cut across the other two.'),
      B('But flat canals that cross share their water.', 'crossing paths'),
      B('At each crossing the wave runs on down both.'),
      B('Eight calls, where three were wanted.'),
      B('K, M, J, J, K, K, M, M. The order is lost.'),
    ] }),
    sc({ id: 'chance', title: 'Other lengths', view: VIEW.pegs, at: PH.pegs, model: badge('our run: 2,000 plans, random lengths'), beats: [
      B('Could other lengths save the plan? We drew 2,000 at random.'),
      B('Each peg stands for twenty plans, with every canal longer or shorter.'),
      B(`Gold: the same calls in the same order. Only ${V.KEPT} of 100.`),
      B('The order hangs on the lengths. And always there are eight calls.'),
    ] }),
    sc({ id: 'two', title: 'Two springs', view: VIEW.land, at: PH.land, model: badge('our canals for the author\'s question'), beats: [
      B('One order can be fitted on flat land. Now try two.'),
      B('The first spring digs a canal to every lamp.'),
      B('A second spring digs to J, and to K.'),
      B('But its way to M is shut in by the old canal.'),
      B('Proved: with every lamp on one shore, some canal must cross.'),
    ] }),
    sc({ id: 'lift', title: 'Over the crossing', view: VIEW.lift, at: PH.lift, model: badge('our aqueduct over the second drawing'), beats: [
      B('Back to one spring and two crossings. The spring now stands high.'),
      B('M\'s canal goes up on piers, and passes over both others.', 'second level'),
      B('The wave runs above and below, and never mixes.'),
      B('K, J, M. Three calls, each lamp once.'),
      B('The plane forbade no order. It forbade crossing without meeting.'),
    ] }),
    sc({ id: 'floor', title: 'A second floor', view: VIEW.floor, at: PH.floor, model: badge('our floor: three springs, three lamps'), beats: [
      B('Many springs, many orders: then build a whole second floor.', 'layer'),
      B('Below, canals run to the lamps. Above, others lie across them.'),
      B('At every crossing a shaft lets the wave fall.'),
      B('It falls and never climbs, so no order runs into another.'),
      B('Three springs, three orders, over the same three lamps.'),
    ] }),
    sc({ id: 'cells', title: 'In cells', view: VIEW.cells, at: PH.cells, model: badge('a drawing of the argument, not of a brain'), beats: [
      B('Now cells. Fibres that lie carry the wave along a layer.'),
      B('Fibres that stand carry it down, through the layers.'),
      B('So Grossberg argued in 1964: a sheet that orders movements needs layers.'),
      B('Layers in the brain are real, and their wiring is well mapped.'),
      B('What each layer is for was still open in 2018.'),
    ] }),
    sc({ id: 'fan', title: 'Near and far', view: VIEW.fan, at: PH.fan, model: badge('our numbers: six pairs of branches'), beats: [
      B('A standing fibre has a price: its top is far from its body.'),
      B('Give all branches equal leaves. Signals fade on the way down.'),
      B(`The nearest counts ${V.num(V.RATIO)} times as much as the farthest.`),
      B('So let leaves grow with distance, just as signals fade.', 'distance and surface'),
      B('Now all six count the same. That was the idea of 1964.'),
      B('Rats, 2000: far contacts were stronger, which evened out their effect.'),
    ] }),
    sc({ id: 'tested', title: 'Proved, run, assumed', view: VIEW.tested, at: PH.tested, model: badge('what each word rests on'), beats: [
      B('What is proved here, and what have we only run?'),
      B('Proved: two springs, three lamps on a shore, no crossing: impossible.'),
      B('Run by us: 2,000 plans with other lengths.'),
      B('Assumed: one speed, and a whole wave down every branch.'),
    ] }),
    sc({ id: 'choose', title: 'Your canals', view: VIEW.land, at: PH.land, model: { text: 'our hold: every setting is computed', up: 0.9 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Your turn: place the second spring, and let its wave run.'),
      B('It should call K, then J, then M, once each.'),
      B('You may make M\'s canal longer, or build one bridge.'),
      B('Without the bridge, some lamp is always called more than once.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.floor, at: PH.floor, beats: [
      B('Figure: on flat land I met you at every crossing.'),
      B('Ground: so I became a floor, and now you pass over me.'),
      B('This board began with one rope between two posts.'),
      B('It ends here, in a house with two floors.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The argument in our own words, from our study of S. Grossberg\'s typescript of 1964 (pp. 220-440). Open sources: Wikipedia, Three utilities problem (CC BY-SA 4.0), for the proof that two springs and three lamps on a shore do not fit flat land, with the sea as the third house; H. Zhou, Northwestern University, lecture on channel routing, for two levels of wire, one for each direction, joined by holes; H. Adesnik and A. Naka, Neuron 100 (2018), for what is known of cortical layers and what is not; J. C. Magee and E. P. Cook, Nature Neuroscience 3 (2000), for far contacts that are stronger, measured in cells of the rat hippocampus; Wikipedia, Pontcysyllte Aqueduct (CC BY-SA 4.0), for an iron trough on tall piers of masonry.',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6342189/',
  note: 'No page, figure or run of text of the typescript is reproduced. Every number is computed by js/core/gw/sheet.js, but for the measured findings named above. The lengths of the two plans were measured by us off the author\'s drawings; the argument there rests on drawings, not on a theorem. Ours: the canals, the aqueduct, the second spring with its proof, the floor with three springs, the random plans, and the loss of a signal by the factor e^-0.25 from one pair of branches to the next. One order alone does fit on flat land. Water needs a slope; a signal does not. Real layers have other reasons too.',
});

export const CAST = Object.freeze([
  part('a path that decides when', 'canal', 'chalk', 'cross', 'a signal at one speed arrives after a time in proportion to the length of its path, and shares every crossing',
    'canals between banks of pale stone, each as long as the plan says, their banks open where two cross', 'w10.canal', 'Water thins out at a fork; the signal goes whole into each branch.'),
  part('the second level', 'aqueduct', 'stone', 'lift', 'two paths can cross without meeting when one passes over the other',
    'an iron trough on stone piers, clear of both canals under it', 'w10.aqueduct', 'An aqueduct needs a high spring; a fibre can rise again.'),
  part('a layer', 'floor', 'glass', 'floor', 'rows on one level and columns on the other, joined only downward, give each start its own order',
    'three troughs lying over three canals, with a glass shaft at each of nine crossings', 'w10.floor', 'In a real sheet fibres run both up and down between layers.'),
  part('the weight of a far branch', 'leaf', 'leaf', 'fan', 'surface that grows as the signal fades makes every distance count the same',
    'leaves whose surface grows from the lowest pair of branches to the highest', 'w10.leaf', 'The rats\' cells made far contacts stronger; larger surface was the idea of 1964.'),
]);
