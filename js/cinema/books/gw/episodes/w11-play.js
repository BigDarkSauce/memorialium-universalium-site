/**
 * Film w11 of Grossberg's works (book gw), "Two bubbles on one pipe": the screenplay (pure data), its index, credit and cast.
 * Study: docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md sections 1 and 2. The narration is our own words; every number in a caption is
 * computed (./w11-values.js) from js/core/gw/bubbles.js and competition.js. The law, Grossberg 1973: x1' = -A x1 + (B - x1) f(x1) - x1 f(x2).
 *
 *   pipe    two soap bubbles, the tap shut; the tighter curve presses harder
 *   open    the small one feeds the large one, and is left as a cap of the same curvature
 *   wall    pressure and signal per unit as columns: the one reads as the other upside down
 *   trade   per unit all cells lose alike; only the signal per unit differs, and that moves the shares
 *   skins   one start, three signals: one winner, kept shares, equal ends
 *   whole   a cell alone finds its own size, and has a threshold
 *   seed    from .27 it fades, from .28 it grows
 *   crowd   two of .15 are .30 together, and both die
 *   rubber  a balloon presses harder, less hard, harder again
 *   choose  the hold: signal, two sizes, a guess, the tap
 *   tested  what is proved, run, pictured
 *   coda    Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import { pose } from './w12-play.js';
import * as V from './w11-values.js';

export { T4, T5, T6, pose };
/** Scenes whose changes take longer keep their own times. */
export const SLOW = Object.freeze({
  open: Object.freeze([0.4, 6.4, 10.0, 13.6]), skins: Object.freeze([0.4, 3.8, 8.2, 12.6, 17.0]), seed: Object.freeze([0.4, 4.2, 8.8, 13.4]), crowd: Object.freeze([0.4, 4.2, 9.0, 12.6, 16.2]), rubber: Object.freeze([0.4, 4.6, 9.2, 13.8, 18.2]),
});
const TAIL = 4.0;
export const VIEW = Object.freeze({
  pipe: { look: [0, -1.08, 0], width: 8.8, elev: 8 }, wall: { look: [0, -1.05, 0], width: 8.8, elev: 6 }, three: { look: [0, -1.05, 0], width: 9.8, elev: 9 },
  // The hold's panel covers all to the right of 1038 of 1440 px: here that is x = 2.56. Pipe, tap and both bubbles stand left of it.
  choose: { look: [0.75, -1.08, 0], width: 8.2, elev: 8 },
});
const ph = (look, span) => Object.freeze({ look: Object.freeze(look), span });
export const PH = Object.freeze({ pipe: ph([0, -0.4, 0], 5.3), wall: ph([0, -0.5, 0], 5.2), rubber: ph([0.15, -0.5, 0], 5.7), three: ph([0, -0.8, 0], 8.9), choose: ph([0, -0.3, 0], 5.6) });
function camOf(T, dur, view, look) {
  const n = T.length; const p = pose(view); const keys = [];
  for (let i = 0; i < n; i += 1) { const slide = (s) => [p.pos[0] + s * 0.06, p.pos[1], p.pos[2]]; keys.push({ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: slide(-1), phone: look }, { at: i === n - 1 ? dur - 0.7 : T[i + 1] + 0.3, ...p, pos: slide(1), phone: look }); }
  return keys;
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = ({ view, at, ...o }) => {
  const n = o.beats.length; const own = SLOW[o.id]; const T = own ?? timesOf(n); const dur = own ? own.at(-1) + TAIL : durOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, look: at, beats, dur, shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(T, dur, view, at) };
};
const badge = (text) => ({ text, up: 0.86 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const n = V.num; const [g1, g2] = V.LEDGER.gain; const end = (k, i) => V.RUNS[k].end[i];

export const PLAY = Object.freeze({
  id: 'w11',
  title: 'Two bubbles on one pipe',
  scenes: [
    sc({ id: 'pipe', title: 'The tap is shut', view: VIEW.pipe, at: PH.pipe, model: badge('soap: computed from surface tension'), beats: [
      B('Two soap bubbles sit on one brass pipe. The tap between them is shut.'),
      B(`The left one holds ${n(V.SHARES[0], 1)} of the air, the right one ${n(V.SHARES[1], 1)}.`),
      B('A soap film pulls alike at every size. A tighter curve presses harder.'),
      B(`The small one curves more tightly. It presses ${n(V.HARDER)} times as hard.`),
      B('Now open the tap. Which way will the air go?'),
    ] }),
    sc({ id: 'open', title: 'The tap is open', view: VIEW.pipe, at: PH.pipe, model: badge('soap: computed from surface tension'), beats: [
      B('The tap turns. The small bubble shrinks, and the large one swells.'),
      B('They did not even out. The small one fed the large one.'),
      B('A shallow cap is left, curved exactly like the large bubble.'),
      B('Now both press alike, and the air stands still.'),
    ] }),
    sc({ id: 'wall', title: 'High and low', view: VIEW.wall, at: PH.wall, model: badge('left: soap · right: cells, Grossberg\'s law'), beats: [
      B('Stand up a column for each: how hard it pressed at the start.'),
      B('The small one stood higher. Air ran from the higher to the lower.'),
      B(`Now two cells in a field: ${n(V.START[0])} and ${n(V.START[1])}. Each sends a signal.`),
      B('Here it is the square of the size. Divide it by the size.', 'signal per unit'),
      B('It reads upside down: high pressure loses, low signal per unit loses.'),
    ] }),
    sc({ id: 'trade', title: 'What each unit gains and loses', view: VIEW.wall, at: PH.wall, model: badge('Grossberg\'s law, 1973; the settings are ours'), beats: [
      B('A cell\'s own signal feeds it, but only into the room still free.'),
      B('Every other signal drains it, the more so the larger the cell.', 'shunting'),
      B(`Count per unit of the cell. Then both lose the same: ${n(V.LEDGER.loss)}.`),
      B(`Only the gain differs: the signal per unit, ${n(g1)} and ${n(g2)}.`),
      B('Both shrink at first. The larger shrinks less, so its share grows.', 'competition'),
      B('Among many, a share grows while its unit earns more than the average unit.'),
    ] }),
    sc({ id: 'skins', title: 'One start, three ends', view: VIEW.three, at: PH.three, model: badge('sizes: runs of the law · skins: a picture'), beats: [
      B(`The same start three times: ${n(V.START[0])} and ${n(V.START[1])}. Only the signal differs.`),
      B(`Signal the square: per unit it rises. One is left, at ${n(end('rising', 1), 4)}.`, 'one winner'),
      B(`Signal equal to size: per unit it is level. Shares stay ${n(V.SHARES[0], 1)} and ${n(V.SHARES[1], 1)}.`, 'kept pattern'),
      B(`A signal that tires: per unit it falls. Both end at ${n(end('falling', 0), 4)}.`, 'levelling'),
      B('The same rivalry each time. Only the signal per unit was changed.'),
    ] }),
    sc({ id: 'whole', title: 'A whole that finds its size', view: VIEW.wall, at: PH.wall, model: badge('one cell alone, signal: its size squared'), beats: [
      B('The pipe only passes air on. A field makes and loses its total.'),
      B('One cell alone gains, per unit, its size times the room left.'),
      B(`It loses ${n(V.A, 1)} per unit, at every size. That is the rod.`),
      B(`Gain and loss are equal at two sizes: ${n(V.LOW, 4)} and ${n(V.HIGH, 4)}.`),
      B(`Between them the gain is larger. So the cell grows, up to ${n(V.HIGH, 4)}.`),
      B(`Above ${n(V.HIGH, 4)} the loss is larger. So it shrinks back.`),
    ] }),
    sc({ id: 'seed', title: 'A lower threshold', view: VIEW.pipe, at: PH.pipe, model: badge('two separate runs, each of one cell alone'), beats: [
      B(`Two cells, each alone: ${n(0.27)} and ${n(0.28)}. The threshold ${n(V.LOW, 4)} lies between.`),
      B(`At ${n(0.27)} the loss is larger. It shrinks, gains still less, and fades.`),
      B(`At ${n(0.28)} the gain is larger. It grows to ${n(V.HIGH, 4)}.`),
      B(`So a cell alone reaches that size only from above ${n(V.LOW, 4)}.`),
    ] }),
    sc({ id: 'crowd', title: 'Together, and still too small', view: VIEW.pipe, at: PH.pipe, model: badge('our run: two equal cells in one field'), beats: [
      B(`Now two cells in one field, ${n(0.15)} each. Together ${n(0.3)}: above ${n(V.LOW, 4)}.`),
      B('Yet both die. Their total did not save them.'),
      B(`Each earns by its own size only: at the start ${n(V.CROWD_LEDGER.gain[0])} per unit.`),
      B(`But it pays for both signals: it loses ${n(V.CROWD_LEDGER.loss, 3)} per unit.`),
      B('With this leak and signal, two equal cells die from any size.'),
    ] }),
    sc({ id: 'rubber', title: 'Rubber is not soap', view: VIEW.wall, at: PH.rubber, model: badge('standard curve: Mooney-Rivlin rubber, K 10'), beats: [
      B('A rubber balloon is not a soap bubble. This is its standard curve.'),
      B(`Up to ${n(V.TURNS.peak)} times its slack width, the larger presses harder.`),
      B(`From there to ${n(V.TURNS.trough)} times, the larger presses less, as with soap.`),
      B('Stretched still further, the larger presses harder again.'),
      B('So two joined balloons may end equal or unequal, by their air and past.'),
    ] }),
    sc({ id: 'choose', title: 'Your tap', view: VIEW.choose, at: PH.choose, model: { text: 'our hold: every setting is computed', up: 0.88 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Now you choose: the kind of signal, and two sizes.'),
      B('Say first what will be left: none, one, or two.'),
      B('Your turn: set them, make your guess, then open the tap.'),
      B('The signal per unit moves the shares. The total must still stay alive.'),
    ] }),
    sc({ id: 'tested', title: 'Proved, run, pictured', view: VIEW.wall, at: PH.wall, model: badge('what each word rests on'), beats: [
      B('What is proved, what have we only run, and what is a picture?'),
      B('Proved in 1973, for any number of cells: the three ends.'),
      B('Run by us: how the sizes move. A run tests; it does not prove.'),
      B('A picture: the bubbles. Their pressure stands for minus the signal per unit.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.pipe, at: PH.pipe, beats: [
      B('Figure: I was the smaller bubble. I pressed harder, and emptied myself.'),
      B('Ground: I only pressed a little less, and nearly all your air came.'),
      B('Figure: in the field I earned less per unit, and lost my share.'),
      B('Ground: so look at the company. Next: one sapling in two woods.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The law and its theorems in our own words, from our study of S. Grossberg, Contour enhancement, short term memory, and constancies in reverberating neural networks, Studies in Applied Mathematics 52 (1973). Open sources: S. Grossberg, Recurrent neural networks, Scholarpedia 8 (2013), for the signal per unit and the crossing that gives the sizes at rest; Wikipedia, Replicator equation, for shares and their average, and Allee effect, for a lower threshold (CC BY-SA 4.0); C. V. Boys, Soap-Bubbles (1890, public domain, Project Gutenberg 33370), for the two pipes, the taps and the pressure; Wikipedia, Soap bubble (CC BY-SA 4.0), for the colours; I. Mueller and H. Struchtrup, Inflating a rubber balloon (2002), for the rubber curve; Y. Levin and F. L. da Silveira, Two rubber balloons, Physical Review E 69 (2004), arXiv cond-mat/0403171, and Wikipedia, Two-balloon experiment (CC BY-SA 4.0), for the ways two balloons can end.',
  href: 'https://www.gutenberg.org/ebooks/33370',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/bubbles.js and competition.js. Ours: the bubbles as a picture of the field, the leak .2, the room 1, the starts, the hold. The picture holds for soap bubbles larger than half a ball: below that the pressure falls as the bubble shrinks, which is why a cap is left on the pipe, while in the field the loser goes to nothing. The pipe keeps its air; the field makes and loses its total. The violet skin of the level signal is made up, and red rubber stands for the falling signal only on its first stretch. The balloon curve is a standard formula, not our measurement; real rubber also remembers how it was stretched. The theorem on one winner asks for a single largest cell and a field that stays alive.',
});

export const CAST = Object.freeze([
  part('a cell in the field', 'soap bubble', 'glass', 'skins', 'the size of a cell is the volume of its bubble at every moment of the run',
    'clear caps of film on brass rims whose volumes follow the law', 'w11.size', 'A pipe keeps its air, while a field makes and loses its total.'),
  part('minus the signal per unit', 'soap film', 'glass', 'open', 'the one with the higher pressure loses, as the one with the lower signal per unit loses share',
    'a small tightly curved film that empties itself into a wide one', 'w11.film', 'Below half a ball the pressure turns, and a shallow cap is left over.'),
  part('gain and loss per unit', 'slate', 'stone', 'trade', 'all cells lose alike per unit, so only the signal per unit moves the shares',
    'two columns of different height under one rod before a slate', 'w11.ledger', 'The rod itself moves as the sizes change; the picture holds it at the start.'),
  part('the size a cell finds', 'rod', 'brass', 'whole', 'where the gain per unit crosses the loss a cell alone stands still',
    'a brass rod laid across a hill of thread, crossed at two places', 'w11.rests', 'With several cells there is no such single threshold for the total.'),
]);
