/**
 * Film w18 of Grossberg's works (book gw), "The oil lamp that is early, then late again": the screenplay (pure data), its index, credit and cast.
 * Study: docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md section 8; Carpenter and Grossberg, 1981. Our own words; every number in a caption
 * is computed (./w18-values.js) from js/core/gw/lamp.js, but for the turtle's times, which are read by eye.
 *
 *   lamp     the parts: spring, pump, cup, wick; flame = wick x oil
 *   turtle   the riddle: a cone's answer peaks earlier, then later again
 *   settle   turned up and left: the cup sinks to a lower rest
 *   flash    one strong flash: the flame's top comes before the wick's
 *   rooms    six rooms, even pumps: earlier and earlier, no turn
 *   fit      our rod: the wick lifts the brake of the clockwork
 *   again    six rooms, pumps that follow: late again
 *   why      the brightest flame taken apart: what the cup gives, what the pump brings
 *   held     pumps set by the room and held: no turn
 *   printed  the paper's two models with their printed constants
 *   ten      one factor ten in both
 *   choose   the hold: the room, the rod, earlier or later?
 *   tested   what is measured, modelled, ours
 *   coda     Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import { pose } from './w12-play.js';
import * as V from './w18-values.js';

export { T4, T5, T6, pose };
export const VIEW = Object.freeze({
  lamp: { look: [0.4, -0.5, 0], width: 8.2, elev: 5 }, pair: { look: [0, -0.5, 0], width: 8.2, elev: 5 }, foot: { look: [-0.4, -1.1, 0], width: 5.2, elev: 6 }, board: { look: [0, -0.5, 0], width: 8, elev: 5 }, choose: { look: [0.98, -0.5, 0], width: 8.4, elev: 5 },
});
const ph = (look, span) => Object.freeze({ look: Object.freeze(look), span });
export const PH = Object.freeze({ lamp: ph([0.42, -0.6, 0], 4.2), pair: ph([0.06, -0.75, 0], 6.1), foot: ph([-1.75, -0.7, 0], 3.2), board: ph([0, -0.7, 0], 5.5), choose: ph([0, -0.7, 0], 4.4) });
/** view and at: one for the scene, or one for each beat. */
function camOf(n, view, at) {
  const T = timesOf(n); const dur = durOf(n); const keys = []; const pick = (o, i) => (Array.isArray(o) ? o[i] : o);
  for (let i = 0; i < n; i += 1) { const p = pose(pick(view, i)); const slide = (s) => [p.pos[0] + s * 0.06, p.pos[1], p.pos[2]]; keys.push({ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: slide(-1), phone: pick(at, i) }, { at: i === n - 1 ? dur - 0.7 : T[i + 1] + 0.3, ...p, pos: slide(1), phone: pick(at, i) }); }
  return keys;
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = ({ view, at, ...o }) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, look: Array.isArray(at) ? at[0] : at, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, view, at) };
};
const badge = (text) => ({ text, up: 0.88 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const n = V.num; const w = V.whole; const [low, high] = V.RESTS; const P = V.PEAKS; const [one, two] = V.MODELS; const tt = V.TURTLE.map((q) => q[1]);

export const PLAY = Object.freeze({
  id: 'w18',
  title: 'The oil lamp that is early, then late again',
  scenes: [
    sc({ id: 'lamp', title: 'A lamp cut open', view: VIEW.lamp, at: PH.lamp, model: badge('after Carcel\'s lamp, 1800; the glass is ours'), beats: [
      B('An oil lamp, cut open. A wound spring in its foot drives a pump.'),
      B('The pump lifts oil into a cup round the wick, always at one pace.'),
      B('The fuller the cup, the more of that oil runs back down.'),
      B(`Flame is wick times oil: here ${n(V.WICKS[0], 1)} times ${n(low.y)}, which gives ${n(low.T)}.`),
      B('In a cell, light sets the wick. The oil is a transmitter store.', 'transmitter store'),
    ] }),
    sc({ id: 'turtle', title: 'The riddle of the turtle\'s cone', view: VIEW.pair, at: PH.pair, model: badge('Baylor and Hodgkin, 1974; read by eye'), beats: [
      B('A cone from a turtle\'s eye. It answers light with a voltage.', 'photoreceptor'),
      B('A steady light, plus one short flash. When is the answer highest?'),
      B(`On a dim light, after some ${tt[0]} milliseconds. On a bright one, some ${tt[1]}.`),
      B(`On the strongest light shown it came later again: some ${tt[2]}.`),
      B('So: early, then late again. Can one lamp do both?'),
    ] }),
    sc({ id: 'settle', title: 'Turned up and left', view: VIEW.lamp, at: PH.lamp, model: badge('our lamp; pump at the pace .5'), beats: [
      B(`Turn the wick up from ${n(V.WICKS[0], 1)} to ${n(V.WICKS[1], 0)}. The oil has not sunk yet.`),
      B(`So the flame leaps to ${n(V.LEAP)}. Then the cup sinks to ${n(high.y)}.`),
      B(`Now as much comes in as is burnt. The flame rests at ${n(high.T)}.`),
      B('That is a bright room: a high wick, and little oil left.'),
    ] }),
    sc({ id: 'flash', title: 'One strong flash', view: VIEW.pair, at: PH.pair, model: badge('our run: a strong flash in the dark'), beats: [
      B('Dark room: the wick is down and the cup is full. Now one flash.'),
      B(`The wick rises and falls. It is highest after ${w(V.WICKTOP)} milliseconds.`),
      B('Meanwhile the oil runs down. And the flame is wick times oil.'),
      B(`At ${w(V.FLAMETOP)} the wick gains ${n(V.GAIN, 1)}% a millisecond. The oil loses just as much.`),
      B('After that the oil loses more. The flame sinks while the wick still rises.'),
      B('So the peak comes when the draining overtakes the rise. That is early.', 'time of the peak'),
    ] }),
    sc({ id: 'rooms', title: 'Six rooms, even pumps', view: VIEW.board, at: PH.board, model: badge('our run: every pump keeps one pace'), beats: [
      B('Six lamps in six rooms, from dim to very bright. All pumps run evenly.'),
      B('In a bright room the cup drains fast. It follows the wick more closely.'),
      B('Now one weak flash in each. A peg marks when its flame is highest.'),
      B(`${V.listOf(P.even)}. Only earlier.`),
      B('The turtle\'s cone turned back. These lamps do not.'),
    ] }),
    sc({ id: 'fit', title: 'We add a rod', view: VIEW.pair, at: [PH.pair, PH.pair, PH.foot, PH.pair, PH.pair], model: badge('the rod is ours; no Carcel lamp had it'), beats: [
      B('The paper lets light also speed up the supply. An enzyme would do it.', 'supply driven by the flash'),
      B('Our lamp gets a rod for that, from the wick to a brake.'),
      B('Wick up: the brake lifts, and the clockwork runs faster.'),
      B('The supply follows the flash, but with a delay.'),
      B('The real lamp\'s pump ran evenly. This rod is our addition.'),
    ] }),
    sc({ id: 'again', title: 'Six rooms, pumps that follow', view: VIEW.board, at: PH.board, model: badge('model of 1981, one constant times ten'), beats: [
      B('The same six rooms. Now every lamp has the rod.'),
      B('One weak flash in each. Grey pegs: the even pumps from before.'),
      B(`${V.listOf(P.flash.slice(0, 5))}: earlier and earlier, but less so.`),
      B(`And in the brightest room ${w(P.flash[5])}. Late again.`),
      B('Same wicks, same flash. What did the rod change?'),
    ] }),
    sc({ id: 'why', title: 'The brightest flame, taken apart', view: VIEW.pair, at: PH.pair, model: badge('brightest room; the split is ours'), beats: [
      B('What burns is what the cup gives up, plus what flows in.'),
      B(`The cup gives most where it falls fastest: at ${w(V.TOPS.give)} milliseconds.`),
      B('That is while the wick still rises. Alone, it makes an early peak.'),
      B(`The inflow grows as oil sinks and the pump quickens. Its top: ${w(V.TOPS.come)}.`),
      B(`Add both: the flame is highest at ${w(V.TOPS.sum)}, between the two.`),
      B('The rod makes the late part larger. So the peak moves back.'),
    ] }),
    sc({ id: 'held', title: 'Fast, but held', view: VIEW.board, at: PH.board, model: badge('the same model, its pump held in the flash'), beats: [
      B('Is it enough that pumps run faster in brighter rooms?'),
      B('Let each room set its pump. Then lock it during the flash.'),
      B(`${V.listOf(P.room)}: only earlier.`),
      B('So here the pump must follow the flash, not just the room.'),
    ] }),
    sc({ id: 'printed', title: 'Two models, as printed', view: VIEW.board, at: PH.board, model: badge('Carpenter and Grossberg, 1981; our run'), beats: [
      B('The paper has two models. In one the pump follows at once.'),
      B('In the other it lags. Rings: peaks from the paper\'s drawn curves.'),
      B('Pegs: our run with the printed constants. They should meet the rings.'),
      B(`Model 1: root-mean-square miss ${w(one.miss)} milliseconds, worst ${w(one.worst)}.`),
      B(`Model 2: root-mean-square miss ${w(two.miss)}, worst ${w(two.worst)}.`),
    ] }),
    sc({ id: 'ten', title: 'One factor ten', view: VIEW.board, at: PH.board, model: badge('our finding: a possible slip, not proven'), beats: [
      B('Now make the constants that tie supply to light ten times larger.'),
      B(`The same measure is now ${n(one.missTen, 1)} milliseconds for model 1, ${n(two.missTen, 1)} for model 2.`),
      B('One and the same factor brings both to their drawn curves.'),
      B('A slip in print is possible. We have not proven it.'),
      B('And we read the drawn curves by eye, to about a millisecond.'),
    ] }),
    sc({ id: 'choose', title: 'Your lamp', view: VIEW.choose, at: PH.choose, model: { text: 'our hold: every setting is computed', up: 0.88 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Two lamps. The right one stands in a room one step brighter.'),
      B('You choose that room, and whether the lamps have the rod.'),
      B('Will the right flame peak earlier than the left one, or later?'),
      B('Without the rod: always earlier here. With it, the brightest rooms turn back.'),
    ] }),
    sc({ id: 'tested', title: 'Measured, modelled, ours', view: VIEW.board, at: PH.board, model: badge('what each word rests on'), beats: [
      B('What was measured, what is a model, and what is ours?'),
      B('Measured in turtle cones in 1974. We read the times by eye.'),
      B('Both models turn back. Neither fits the measurements best in everything.'),
      B('Later work gives calcium the main part in how cones adapt.'),
      B('Ours: the rod, the glass, the split, the factor ten.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.lamp, at: PH.lamp, beats: [
      B('Figure: the brighter my room, the sooner my flame was over its top.'),
      B('Ground: because I ran dry under you.'),
      B('Figure: and in the brightest room I was late again.'),
      B('Ground: there the pump came after you. Next: a cord that stretches.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The model in our own words, from our study of G. A. Carpenter and S. Grossberg, Adaptation and transmitter gating in vertebrate photoreceptors, Journal of Theoretical Neurobiology 1 (1981). The measurements: D. A. Baylor and A. L. Hodgkin, Changes in time scale and sensitivity in turtle photoreceptors, Journal of Physiology 242 (1974); D. A. Baylor, A. L. Hodgkin and T. D. Lamb, two papers in the same volume (abstracts). Open sources: Scholarpedia, Short-term synaptic plasticity; Wikipedia, Visual phototransduction, Carcel lamp, Argand lamp (CC BY-SA 4.0); L. Figuier, Les Merveilles de la science (1870), for the pump of Carcel\'s lamp; Encyclopaedia Britannica (1911), Lighting; Musee Grand Curtius, Liege, The Carcel lamp.',
  href: 'https://doi.org/10.1113/jphysiol.1974.sp010732',
  note: 'No page, figure or run of text of the papers is reproduced. Every time is computed by js/core/gw/lamp.js, but for three: 95, 54 and 58 are read by eye from the paper\'s drawing of the turtle data. The six rooms run on the second model with its constant D ten times larger than printed; with the printed one it turns back too, to 57 after 56. Ours: the lamp, the glass cup, the rod, the even pump, the strong flash, the split into two parts, the factor ten. In a real Carcel lamp the pump ran evenly and the excess ran over the wick\'s edge; it did not grow with the level in a cup. The model puts the store inside the cone; later work explains most of a cone\'s adaptation by calcium.',
});

export const CAST = Object.freeze([
  part('the answer of the cell', 'flame', 'fire', 'flash', 'the height of the flame is wick times oil at every moment of the flash',
    'a flame over a ring-shaped wick that sinks while the wick still rises', 'w18.flame', 'A real flame does not grow in proportion to the oil in a cup.'),
  part('the store', 'oil', 'wax', 'settle', 'the store sinks to the level at which as much comes in as is used',
    'oil in a glass cup at the wick, sinking when the wick is turned up', 'w18.oil', 'In the real lamp the excess ran over the wick and did not depend on a level.'),
  part('the time of the peak', 'peg', 'gold', 'again', 'the peg stands at the moment at which the flame was highest',
    'six pegs on a slate, one over each lamp, set as a brass bar passes', 'w18.peg', 'The times are the model\'s; the turtle\'s were read by eye.'),
  part('a supply that follows the flash', 'brake', 'iron', 'fit', 'the more the supply follows the flash, the later the peak in a bright room',
    'a rod from the wick that lifts the brake of the clockwork', 'w18.rod', 'No Carcel lamp had such a rod; it is our addition.'),
]);
