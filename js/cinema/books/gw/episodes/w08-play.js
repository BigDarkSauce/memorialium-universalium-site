/**
 * Film w08 of Grossberg's works (book gw), "All at once": the screenplay (pure data), its index, credit and cast.
 * Plan: docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2 (w08). The narration is our own words; every number in a caption is
 * computed (./w08-values.js) from js/core/gw/fibres.js or worked out from the published measurement it names.
 *
 *   gate     one gate, five channels, one speed: the basins fill one after another
 *   splash   speed in proportion to length: one splash
 *   real     is it so in nerves? rats 1993, cats 1995
 *   wide     a broad channel that also learns more counts its width twice
 *   divide   learning divided by width
 *   picture  one half, 0.3, 0.2 through three widths
 *   many     turned round: many lengths side by side offer many moments
 *   sheet    a sheet of long parallel fibres, a second one across it; the cerebellum as a likeness
 *   tested   what is proved, run and assumed
 *   choose   the hold: agree in time, then in size
 *   coda     Figure and Ground; next film
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import * as V from './w08-values.js';

export { T4, T5, T6 };
const DEG = Math.PI / 180; const TAN = Math.tan(21 * DEG); const ASPECT = 16 / 9;
/** A desktop pose: `width` units across at the look point, seen from `elev` above and `yaw` round to the right. */
export function pose({ look, width, elev = 12, yaw = 0 }) {
  const d = width / (2 * TAN * ASPECT); const e = elev * DEG; const y = yaw * DEG;
  return { pos: [look[0] + d * Math.cos(e) * Math.sin(y), look[1] + d * Math.sin(e), look[2] + d * Math.cos(e) * Math.cos(y)], look: [...look], span: width };
}
export const VIEW = Object.freeze({
  race: { look: [0.1, -1.4, 0], width: 13.6, elev: 26, yaw: 22 }, flumes: { look: [0, -0.6, 0], width: 10, elev: 13, yaw: 10 }, rat: { look: [0, -0.55, 0], width: 9.4, elev: 9 },
  warp: { look: [0, -1.85, 0], width: 12.4, elev: 42, yaw: 14 }, sheets: { look: [0, -1.25, 0.05], width: 11, elev: 36, yaw: 24 }, slate: { look: [-0.5, -0.5, 0], width: 10.4, elev: 9 },
});
const ph = (look, span) => Object.freeze({ look: Object.freeze(look), span });
export const PH = Object.freeze({ race: ph([0.25, -0.85, 0], 6.0), flumes: ph([0, -0.35, 0], 4.7), rat: ph([0, -0.45, 0], 4.75), warp: ph([0, -1.4, -0.1], 5.0), sheets: ph([-0.1, -1.05, 0.05], 6.2), slate: ph([1.75, -0.45, 0], 4.7), jars: ph([-2.5, -0.85, 0.3], 4.1) });
function camOf(n, view, at) {
  const T = timesOf(n); const dur = durOf(n); const p = pose(view); const keys = [];
  for (let i = 0; i < n; i += 1) { const phone = at[i]; const slide = (s) => [p.pos[0] + s * 0.06, p.pos[1], p.pos[2]]; keys.push({ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: slide(-1), phone }, { at: i === n - 1 ? dur - 1.2 : T[i + 1] + 0.3, ...p, pos: slide(1), phone }); }
  return keys;
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = ({ view, at, ...o }) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const looks = Array.isArray(at) ? at : Array(n).fill(at);
  return { ...o, at: looks, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, view, looks) };
};
const badge = (text) => ({ text, up: 0.86 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const n1 = (v) => V.said(v, 1);

export const PLAY = Object.freeze({
  id: 'w08',
  title: 'All at once',
  scenes: [
    sc({ id: 'gate', title: 'One gate, five basins', view: VIEW.race, at: PH.race, model: badge('our waterworks: lengths 1, 2, 3, 5 and 8'), beats: [
      B('One gate holds the water. Five channels lead to five basins.'),
      B('The gate opens. The water runs equally fast in all five.'),
      B('The near basin fills at once. The far one is still dry.', 'arrival time'),
      B(`The water comes after ${n1(V.RAGGED[0])} for the nearest, ${n1(V.RAGGED[4])} for the farthest.`),
      B('A picture sent like this arrives in pieces.'),
    ] }),
    sc({ id: 'splash', title: 'The longer, the faster', view: VIEW.race, at: PH.race, model: badge('our waterworks: every speed is set by us'), beats: [
      B('Now tilt the channels: the longer, the steeper.'),
      B('We give each a speed in proportion to its length.', 'speed and length'),
      B('Open the gate. Eight times as far, eight times as fast.'),
      B(`One splash. All five arrive at ${V.said(V.TOGETHER)}.`),
      B('No basin can tell any more how far away it is.'),
    ] }),
    sc({ id: 'real', title: 'Is it so in nerves?', view: VIEW.rat, at: PH.rat, model: badge('two fibre paths, drawn to one scale'), beats: [
      B('Is it so in the brain? Grossberg assumed it in 1971.'),
      B('Rats, 1993: two fibre paths, 8 and 16 millimetres long.'),
      B('The longer path is faster. Both bells ring almost together.'),
      B('Cats, 1995: one speed for all fitted. The longer path came later.'),
      B('So it may hold for some fibres. We measured none.'),
    ] }),
    sc({ id: 'wide', title: 'Broad and narrow', view: VIEW.flumes, at: PH.flumes, model: badge('our two channels, widths 2 and 1'), beats: [
      B('Fibres differ in width too. A broad channel lets more through.', 'width of a fibre'),
      B('But both jars should fill alike, up to the brass rings.'),
      B('Each iron gate learns how far to open.'),
      B('If the broad one also learns more, its width counts twice.'),
      B('Twice as wide, four times the water: four fifths against one fifth.'),
    ] }),
    sc({ id: 'divide', title: 'Divide by the width', view: VIEW.flumes, at: PH.flumes, model: badge('the same two channels, learning divided'), beats: [
      B('Now divide the learning by the width.'),
      B('Twice as wide, so half as far open.'),
      B('Both jars stand at their rings.'),
      B('The paper\'s reason: in a thick ending the signal is spread thinner.'),
    ] }),
    sc({ id: 'picture', title: 'A picture through three widths', view: VIEW.flumes, at: PH.flumes, model: badge('our three channels, widths 1, 2 and 3'), beats: [
      B('A picture is a set of shares: one half, 0.3 and 0.2.'),
      B('The rings show it. The channels are one, two and three wide.'),
      B('Learning multiplied by width: the smallest part comes out largest.'),
      B('Learning divided by width: the picture is back.'),
      B('Now neither the length of a path shows, nor its width.'),
    ] }),
    sc({ id: 'many', title: 'Turn it round', view: VIEW.warp, at: PH.warp, model: badge('our loom: ten threads, lengths 1 to 10'), beats: [
      B('Sometimes one moment is not enough. A melody needs many.'),
      B('So lay fibres of many lengths side by side.', 'parallel fibres'),
      B('Each bead runs in proportion to the length of its thread.'),
      B('A wire at distance 2: the beads cross it one by one.'),
      B(`The longest at ${n1(V.lags()[9])}, the shortest at ${n1(V.lags()[1])}. Nine moments to choose from.`),
    ] }),
    sc({ id: 'sheet', title: 'Two sheets, crossed', view: VIEW.sheets, at: PH.sheets, model: badge('our loom: five strips over five strips'), beats: [
      B('Five fingers: each gets a strip of long parallel fibres.'),
      B('News of finger five runs along its own strip.'),
      B('Lay a second sheet across, again one strip for each finger.'),
      B('Where strip five meets strip three, "five, then three" is learned.'),
      B('Grossberg saw a likeness in the cerebellum: long parallel fibres, crossed.', 'cerebellum as a likeness'),
      B('Its fibres do run so. This use of them is a proposal.'),
    ] }),
    sc({ id: 'tested', title: 'Proved, run, assumed', view: VIEW.slate, at: [PH.slate, PH.slate, PH.jars, PH.jars, PH.slate], model: badge('our run: two gates, three jars, six channels'), beats: [
      B('What is proved here, and what is only assumed?'),
      B('Proved in a line: length over speed is the same for all.'),
      B('Run by us: with division, the jars end at their rings.'),
      B(`With multiplication: ${V.CROWD_SAID.join(', ')}. Close, but not the picture.`),
      B('Assumed, not checked by us: that real speeds follow length this way.'),
    ] }),
    sc({ id: 'choose', title: 'Your waterworks', view: VIEW.race, at: PH.race, model: { text: 'our hold: every setting is computed', up: 0.9 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Your turn: three channels, unlike in length and in width.'),
      B('Set the speeds: can all three arrive together?'),
      B('Then set the gates: can all three jars fill alike?'),
      B('Speed hides the length. The gate hides the width.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.race, at: PH.race, beats: [
      B('Figure: the far one hears late. Ground: then let it hear faster.'),
      B('Figure: and the broad one shouts. Ground: teach it less.'),
      B('Length and width are gone. Only the picture arrives.'),
      B('Next: The brake from the side.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The argument in our own words, from our study of S. Grossberg\'s papers of 1964, 1969, 1971 and 1972. Open sources: I. Sugihara, E. J. Lang and R. Llinás, J. Physiol. 470 (1993), for rat paths of 8.3 and 15.8 mm with nearly one conduction time; N. C. Aggelopoulos, C. Duke and S. A. Edgley, J. Physiol. 486 (1995), for cats, where time grew with distance; M. Salami and others, PNAS 100 (2003), for another way to a constant delay, a fast stretch of varying length before a slow one of fixed length; K. D. Wyatt, P. Tanapat and S. S.-H. Wang, Eur. J. Neurosci. 21 (2005), for parallel fibres; Wikipedia, Manning formula (CC BY-SA 4.0), for water and slope; FAO, Irrigation Water Management, the chapter on canals (R4082E), for lined channels and chutes; US patent 544,425 (1895), for a gate of boards sliding between grooved posts.',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1143916/',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/fibres.js, but for the measured lengths and speeds named above. Ours: the waterworks, the jars and the loom. The speed of the water is set by hand: in a real channel it grows only with the square root of the slope, so eight times the speed would need sixty-four times the slope. The two rat times are worked out from the published lengths and speeds; the authors measured 3.98 ms on average, give or take 0.36. For the cats we sent the same two lengths at the one speed, about 6.6 metres a second, that fitted there. We checked no nerve ourselves.',
});

export const CAST = Object.freeze([
  part('a path to one receiver', 'canal', 'stone', 'gate', 'the time a signal needs is the length of its path over its speed',
    'five stone channels, one arch under each unit of length, wet as far as the water has come', 'w08.canal', 'Water needs a slope and slows down; a nerve signal is made anew all along its way.'),
  part('what a path has learned', 'sluice gate', 'iron', 'divide', 'a path passes its width times what it has learned',
    'an iron plate over a channel: water let through is the width times the opening', 'w08.sluice', 'Real water also runs faster under a small opening; here only the area counts.'),
  part('one part of the picture', 'jar', 'glass', 'picture', 'the share that comes through against the share that is wanted',
    'a glass jar filled to its share, with a brass ring where it should stand', 'w08.jar', 'A jar keeps what it gets; a cell forgets.'),
  part('many arrival times', 'loom', 'thread', 'many', 'fibres of many lengths, each as fast as it is long, pass one place at many moments',
    'ten threads of length 1 to 10, a bead on each, a wire across them all', 'w08.loom', 'A bead stays whole; a signal may fail on the way.'),
]);
