/**
 * Film w09 of Grossberg's works (book gw), "The brake from the side": the screenplay (pure data), its index, credit and cast.
 * Plan: docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2 (w09). The narration is our own words; every number in a caption is
 * computed (./w09-values.js) from js/core/gw/brake.js or is the published measurement it names.
 *
 *   light    a stream comes on and stays; a wheel turns and its bell rings on; wanted: one short ring
 *   own      the wheel works its own brake: it stops, lets go, rings again, without end
 *   never    why it can never be otherwise
 *   sixty    sixty random wheels: 49 go on and off, 11 ring on, none falls silent
 *   side     the stream fills the tank by a side channel: one ring, then quiet
 *   pair     the two side by side
 *   lines    two cords: the brake that is needed, the brake that is given
 *   weak     will it ring at all? 161, 32 and 0 of 400 never did
 *   two      two wheels brake each other: in time is not enough
 *   change   what it is good for: a change of level
 *   cells    the same in cells; what was measured later, with its date
 *   tested   what is proved, run and assumed
 *   choose   the hold: exactly one turn
 *   coda     Figure and Ground; next film
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5 } from './w01-play.js';
import * as V from './w09-values.js';

export { T4, T5 };
const DEG = Math.PI / 180; const TAN = Math.tan(21 * DEG); const ASPECT = 16 / 9;
/** A desktop pose: `width` units across at the look point, seen from `elev` above and `yaw` round to the right. */
export function pose({ look, width, elev = 8, yaw = 0 }) {
  const d = width / (2 * TAN * ASPECT); const e = elev * DEG; const y = yaw * DEG;
  return { pos: [look[0] + d * Math.cos(e) * Math.sin(y), look[1] + d * Math.sin(e), look[2] + d * Math.cos(e) * Math.cos(y)], look: [...look], span: width };
}
export const VIEW = Object.freeze({
  rig: { look: [-0.1, -0.75, 0], width: 9.8, elev: 9, yaw: 9 }, slate: { look: [-0.1, -0.45, 0], width: 12.2, elev: 7, yaw: 7 }, rack: { look: [0, -0.75, 0], width: 11, elev: 5 },
  pair: { look: [0.1, 0.35, 0], width: 15.8, elev: 7, yaw: 3 }, cords: { look: [0, -0.75, 0], width: 11, elev: 6 }, weak: { look: [0.35, -0.5, 0], width: 11.8, elev: 8, yaw: 4 },
  two: { look: [0, -0.45, 0], width: 12, elev: 7, yaw: 3 }, cells: { look: [-0.2, -0.95, 0], width: 8.4, elev: 6 }, tested: { look: [0, -0.8, 0], width: 10, elev: 6 },
});
const ph = (look, span) => Object.freeze({ look: Object.freeze(look), span });
export const PH = Object.freeze({ rig: ph([-0.2, -0.75, 0], 4.7), slate: ph([-0.15, -0.45, 0], 4.7), rack: ph([0, -0.55, 0], 4.7), pair: ph([0, -0.6, 0], 9.6), left: ph([-2.65, -0.45, 0], 4.75), cords: ph([0, -0.7, 0], 4.6), weak: ph([-2.45, -0.45, 0], 4.7), jars: ph([2.75, -0.75, 0], 4.5), two: ph([-2.5, -0.5, 0], 4.7), rack2: ph([2.65, -0.55, 0], 4.5), cells: ph([-0.3, -0.95, 0], 4.5), tested: ph([0, -0.6, 0], 4.75) });
function camOf(n, view, at) {
  const T = timesOf(n); const dur = durOf(n); const p = pose(view); const keys = [];
  for (let i = 0; i < n; i += 1) { const phone = at[i]; const slide = (s) => [p.pos[0] + s * 0.06, p.pos[1], p.pos[2]]; keys.push({ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: slide(-1), phone }, { at: i === n - 1 ? dur - 0.7 : T[i + 1] + 0.3, ...p, pos: slide(1), phone }); }
  return keys;
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = ({ view, at, ...o }) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const looks = Array.isArray(at) ? at : Array(n).fill(at);
  return { ...o, at: looks, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, view, looks) };
};
const badge = (text) => ({ text, up: 0.86 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const [[, M1], [, M2]] = V.MUTE;

export const PLAY = Object.freeze({
  id: 'w09',
  title: 'The brake from the side',
  scenes: [
    sc({ id: 'light', title: 'A steady light', view: VIEW.rig, at: PH.rig, model: badge('our waterworks: one wheel, one bell'), beats: [
      B('A stream comes on and stays on. A wheel starts to turn.'),
      B('The wheel is a cell. The stream is the light on it.'),
      B('Fast enough, it rings its bell. And it rings on and on.'),
      B('Wanted: one short ring that says now. Then quiet.'),
    ] }),
    sc({ id: 'own', title: 'Its own brake', view: VIEW.slate, at: PH.slate, model: badge('our waterworks: the wheel fills the tank'), beats: [
      B('First try: let the wheel work its own brake.', 'self-inhibition'),
      B('Running fast, it flings water into a side tank.'),
      B('The float lifts the lever. The shoe presses, and the wheel slows down.'),
      B('With no new water the tank leaked, and the shoe let go.'),
      B('So the bell rings again. And again, while the stream runs.'),
    ] }),
    sc({ id: 'never', title: 'It can never hold', view: VIEW.rig, at: PH.rig, model: badge('the same wheel, stopped by us'), beats: [
      B('Could it ever stay quiet? Suppose it did.'),
      B('Then no water is flung, and the tank runs dry.'),
      B('The shoe lifts. The stream still pushes, so the wheel must turn.'),
      B('Proved in 1970: a brake of its own never silences for good.'),
    ] }),
    sc({ id: 'sixty', title: 'Sixty wheels', view: VIEW.rack, at: PH.rack, model: badge('our run: sixty wheels, random numbers'), beats: [
      B('We ran sixty such wheels, each with its own random numbers.'),
      B('A bell glows while its wheel runs over the line.'),
      B('Forty-nine go on and off. Eleven ring without a pause.'),
      B('Not one of the sixty fell silent.'),
    ] }),
    sc({ id: 'side', title: 'The side tank', view: VIEW.slate, at: PH.slate, model: badge('our waterworks: the stream fills the tank'), beats: [
      B('Second try: the stream itself fills the tank, by a side channel.', 'inhibition from the side'),
      B('The gate opens. The side water comes a moment later.'),
      B('The float lifts the lever. The shoe presses, and stays pressed.'),
      B('One ring, and one turn of the wheel. Then quiet.', 'a single burst'),
      B('The stream still runs. That is why the brake holds.'),
    ] }),
    sc({ id: 'pair', title: 'Side by side', view: VIEW.pair, at: PH.pair, model: badge('the same stream, wheel, tank and shoe'), beats: [
      B('Two waterworks, alike but for one thing: who fills the tank.'),
      B('Left, the wheel does. Right, the stream does.'),
      B('The left brake lets go when the wheel stops. The right one cannot.'),
      B('To say now, and then be quiet: brake from the side.'),
    ] }),
    sc({ id: 'lines', title: 'Two cords', view: VIEW.cords, at: PH.cords, model: badge('our numbers; to the right: more stream'), beats: [
      B('Is that luck? Stretch two cords over every possible stream.'),
      B('White: the brake it takes to hold the wheel at the line.'),
      B('Orange: the brake that the full side tank gives.'),
      B('Orange starts higher and climbs faster. Those are two conditions.'),
      B('So however strong the stream, quiet follows. Grossberg proved it in 1970.'),
    ] }),
    sc({ id: 'weak', title: 'Too weak to ring', view: VIEW.weak, at: [PH.weak, PH.weak, PH.jars, PH.jars, PH.jars], model: badge('our wheel, then 400 random ones'), beats: [
      B('But will it ring at all? Quiet is sure, the ring is not.'),
      B('A weak stream: the brake comes before the wheel is fast. No ring.'),
      B('So we tried 400 random wheels, each with a brake from the side.'),
      B(`At 1.5 times the least stream, ${M1} never rang. At 3 times, ${M2}.`),
      B('At 30 times, every one rang, and then fell quiet.'),
    ] }),
    sc({ id: 'two', title: 'Two wheels, two brakes', view: VIEW.two, at: [PH.two, PH.two, PH.two, PH.two, PH.rack2], model: badge('our run: equal streams on both wheels'), beats: [
      B('Now two wheels, and each works the brake of the other.'),
      B('Both start at once. The news runs along the crossing cords.'),
      B('The brakes come in time, and they press hard. Neither rings.'),
      B('Here they come in time too, but press softly. Both ring.'),
      B(`Of 1,500 random pairs, ${V.RACE.inTime} braked in time. ${V.RACE.loud} rang all the same.`),
    ] }),
    sc({ id: 'change', title: 'Good for change', view: VIEW.slate, at: PH.slate, model: badge('our run: the stream swells, then sinks'), beats: [
      B('What is such a cell good for? Let the stream change.'),
      B('It comes on: one ring. It stays on: quiet.', 'onset'),
      B('It swells: one more ring.'),
      B('It sinks: no ring at all.'),
      B('The cell does not say how much. It says: more than before.', 'change out of level'),
    ] }),
    sc({ id: 'cells', title: 'In cells', view: VIEW.cells, at: PH.cells, model: badge('a drawing of the circuit, not of a brain'), beats: [
      B('The same with cells: a light, and two ways to one cell.'),
      B('The straight way arrives and says: now.'),
      B('The way over the side cell is longer. It says: quiet.'),
      B('Rats, 2003: a tone pushed hearing cells, and milliseconds later held them.'),
      B('Others measured that, long after. In 1970 it was mathematics.'),
    ] }),
    sc({ id: 'tested', title: 'Proved, run, assumed', view: VIEW.tested, at: PH.tested, model: badge('what each word rests on'), beats: [
      B('What is proved here, and what have we only run?'),
      B('Proved: the own brake never silences. The side brake ends in quiet.'),
      B('Run by us: sixty wheels, 400 wheels, 1,500 pairs.'),
      B('Assumed: a start from rest, and one delay for all the water.'),
    ] }),
    sc({ id: 'choose', title: 'Your waterworks', view: VIEW.rig, at: PH.rig, model: { text: 'our hold: every setting is computed', up: 0.9 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Your turn: set the stream, the delay and the brake.'),
      B('Make the wheel go round exactly once, ring, and stop.'),
      B('A soft brake never stops it. A quick one never lets it ring.'),
      B('One turn, then quiet. That is how to say now.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.rig, at: PH.rig, beats: [
      B('Figure: I held myself, and had to let go.'),
      B('Ground: then let the stream hold you. It is still there.'),
      B('One ring for what is new. Quiet for what stays.'),
      B('Next: The second floor.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The argument in our own words, from our study of S. Grossberg\'s papers of 1969 (Math. Biosci. 4) and 1970 (J. Theor. Biol. 27). Open sources: J. S. Isaacson and M. Scanziani, Neuron 72 (2011), for brakes fed by the input and brakes fed by the cells themselves; M. Wehr and A. M. Zador, Nature 426 (2003), for the delay of inhibition behind excitation in rat hearing cortex, 1 to 4 milliseconds as a rule; G. Buzsáki and X.-J. Wang, Annu. Rev. Neurosci. 35 (2012), for rhythms made when cells feed their own brake; Wikipedia, Water wheel (CC BY-SA 4.0), for the undershot wheel, struck in its lowest quarter; US patent 169,996 (1875), for a water wheel whose rims stand out past the boards, one of them widened to take a brake shoe on an arm.',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3236361/',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/brake.js, but for the measured delay named above. Ours: the waterworks, the two cords, the random wheels, and every number that sets them. The wheel stops at nought, while the cell of the equations may sink a little lower. Quiet means under the line, not nought. The proof covers one steady stream, one delay and a start from rest; the swelling stream is our own run. The page\'s condition for the ring is not enough: our own sufficient bound for the least stream is a G / (1 - exp(-a s)). The rats\' cells show a push and a hold a moment later; the authors did not trace which circuit made it.',
});

export const CAST = Object.freeze([
  part('the cell that should say now', 'wheel', 'wood', 'side', 'the cell\'s activity is the speed of the wheel, and it speaks while the speed is over the line',
    'an undershot wheel turned by the way the cell has gone, a bell that rings over the line only', 'w09.wheel', 'A wheel stops at nought; the cell of the equations can sink below it.'),
  part('inhibition', 'brake', 'wood', 'own', 'it holds back in proportion to what stands over a threshold',
    'a wooden shoe on a lever, lifted off the rim until the water in the tank reaches the ring', 'w09.brake', 'A real shoe grips less at a slow rim; here only the push counts.'),
  part('the store of inhibition', 'tank', 'glass', 'pair', 'it fills from its feed, leaks in proportion to its level, and presses by its level',
    'a glass tank with a leaking tap: fed by the wheel in one waterworks, by the stream in the other', 'w09.tank', 'A cell keeps no water; its inhibition is a state that fades.'),
  part('the moment of now', 'bell', 'brass', 'sixty', 'it sounds while the activity is over the threshold and at no other time',
    'sixty small bells, each bright exactly while its own circuit runs over its line', 'w09.bell', 'A bell hums on after the stroke; the signal ends at the line.'),
]);
