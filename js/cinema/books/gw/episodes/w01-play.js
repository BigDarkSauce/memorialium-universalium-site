/**
 * Film w01 of Grossberg's works (book gw), "Four ways to wear a rope": the screenplay (pure data), its index, credit and cast.
 * Plan: docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2 (w01); study: 10-WAVE1-SYNTHESIS.md sections 1.3 to 1.5. The
 * narration is our own words; every number in a caption is computed (./w01-values.js) from the laws in js/core/gw/laws.js.
 *
 *   bridge   one link as a rope bridge; the floor of cords is the trace; eight lessons lay it; Queshuachaca, 2021
 *   moments  both, left alone, right alone, nobody: four moments that add up to one
 *   pails    three pails, one for each erasing moment; the loss of 1964, p. 122, with its three weights
 *   family   the four bridges: 1964 (0,0,1), 1967 (1,1,1), 1970 (0,1,0), never (0,0,0); our reading; equal rates
 *   silence  forty units with nobody pulling: 0.135 against 1
 *   left     the left hand alone at half strength: 0.449 gated, 0.135 free
 *   half     the first law and the gated one at half strength: 0.221 and 0.221; at full strength 0.600 and 0.081
 *   share    what silence leaves alone: the comparison between two links of one sender
 *   choose   the hold: set the three pails, find 1970's law
 *   clocks   two sand clocks for the 1998 review; what is open
 *   coda     Figure and Ground; next film
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './w01-values.js';

/** The caption grid: four, five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
export const timesOf = (n) => (n === 6 ? T6 : n === 5 ? T5 : T4);
export const durOf = (n) => (n === 6 ? 21 : n === 5 ? 17.6 : 14.8);
const fr = (look, span) => Object.freeze({ look, span });
const TAN = Math.tan((21 * Math.PI) / 180); const ASPECT = 16 / 9; const DEG = Math.PI / 180;
/** A desktop pose whose frame is `width` units across at its look point, seen from `elev` above. */
export function pose(look, width, elev = 20 * DEG) {
  const d = width / (2 * TAN * ASPECT);
  return { pos: [look[0], look[1] + d * Math.sin(elev), look[2] + d * Math.cos(elev)], look: [...look], span: width };
}
/** Camera keys: each beat frames the objects (o) or the objects with the slate (s); a turn ends 1.2 s into its caption; a slate at a scene's end is held until the cut. */
export function camOf(n, pat, view) {
  const T = timesOf(n); const dur = durOf(n);
  const desk = (k) => (k === 's' ? pose(view.sLook, view.sw, view.elev) : pose(view.o.look, view.ow, view.elev));
  const phone = (k) => (k === 's' ? view.sFr : view.o); const keys = [];
  for (let i = 0; i < n; i += 1) {
    const p = desk(pat[i]); const a = i === 0 ? 0 : T[i] + 1.2; const b = i === n - 1 ? dur - (pat[i] === 's' ? 0.8 : 1.6) : T[i + 1] + 0.4;
    keys.push({ at: a, ...p, pos: [p.pos[0] - 0.05, p.pos[1], p.pos[2]], phone: phone(pat[i]) }, { at: b, ...p, pos: [p.pos[0] + 0.05, p.pos[1], p.pos[2]], phone: phone(pat[i]) });
  }
  return keys;
}
const first = { dur: 1.6, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = (o) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: b.at, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, o.pat, o.view) };
};
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });

export const SLATE_X = 3.2; const SLATE_FR = fr([SLATE_X, -0.75, -0.3], 3.5);
export const VIEW = Object.freeze({
  bridge: { o: fr([-1.6, -1.0, 0], 6.0), ow: 6.8, elev: 24 * DEG, sLook: [0.72, -0.9, 0], sw: 11.4, sFr: SLATE_FR },
  pails: { o: fr([-1.6, -0.75, 0], 6.0), ow: 7.5, elev: 18 * DEG, sLook: [0.72, -0.6, 0], sw: 11.4, sFr: SLATE_FR },
  four: { o: fr([-1.6, -0.98, -0.4], 6.5), ow: 9.3, elev: 24 * DEG },
  clocks: { o: fr([-1.55, -1.1, 0], 4.9), ow: 7.2, elev: 14 * DEG },
});
const S = V.SHOWN;

export const PLAY = Object.freeze({
  id: 'w01',
  title: 'Four ways to wear a rope',
  scenes: [
    sc({ id: 'bridge', title: 'A bridge laid by two hands', view: VIEW.bridge, pat: 'oooooo', model: 'our picture: twenty cords are what eight lessons leave', beats: [
      B('A rope bridge joins two banks, as a link joins two cells.', 'link between two cells'),
      B('Left stands the sender, right the receiver.', 'sender and receiver'),
      B('Both pull at once: cords are laid. The floor is the trace.', 'trace'),
      B('Eight such lessons, and the floor is whole: twenty cords.'),
      B('In Peru, Queshuachaca is rewoven from grass every June.'),
      B('Left without care in the pandemic, it fell in March 2021.'),
    ] }),
    sc({ id: 'moments', title: 'Four moments at one link', view: VIEW.bridge, pat: 'ooooos', model: 'our figures: an arm down is a busy cell', beats: [
      B('When should a memory fade? First count the moments at a link.'),
      B('Both hands pull. This moment writes.'),
      B('The left hand pulls alone: the sender speaks, nobody answers.'),
      B('The right hand pulls alone: the receiver is busy with something else.'),
      B('Nobody pulls: silence.'),
      B('Four moments that always add to one. One writes; three may erase.'),
    ] }),
    sc({ id: 'pails', title: 'Three pails of rain', view: VIEW.pails, pat: 'ooooos', model: 'our pails; the three weights are those of 1964, p. 122', beats: [
      B('Hang three pails over the bridge, one for each moment that may erase.', 'three weights of forgetting'),
      B('Left hand alone: the first pail rains, and cords wash away.'),
      B('Right hand alone: the second pail rains.'),
      B('Nobody there: the third.'),
      B('A pail hung upside down is empty: its moment wears nothing.'),
      B('In 1964 the loss was written so: three moments, three free weights.'),
    ] }),
    sc({ id: 'family', title: 'Four bridges, four weathers', view: VIEW.four, pat: 'oooooo', model: 'our run: the three erasing moments in turn, each at full strength', beats: [
      B('Rain only when nobody pulls: the first law of 1964.'),
      B('Rain in all three moments: free fading, as in 1967.', 'free fading'),
      B('Rain only on the left hand alone: gated fading, as in 1970.', 'gated fading'),
      B('No rain at all: a trace of 1969 that never fades.'),
      B('That 1964 holds them all is our reading; its page never says so.'),
      B('And it holds only when learning and fading run at equal rates.', 'equal rates'),
    ] }),
    sc({ id: 'silence', title: 'Forty units of silence', view: VIEW.four, pat: 'ooooo', model: 'our run: each law in its own paper\'s form, fading rate 0.05', beats: [
      B('Now let nobody pull, for forty units of time.', 'silence'),
      B(`Free fading keeps ${S.silence.free} of its floor.`),
      B('Gated fading keeps all of it: nobody asked, nothing was lost.'),
      B(`The first law of 1964 loses as much as free fading: ${S.silence.first}.`),
      B('Silence ruins two of these memories and does not touch the others.'),
    ] }),
    sc({ id: 'left', title: 'A question without an answer', view: VIEW.four, pat: 'ooooo', model: 'our run: left at one half; the 1970 law has a threshold of 0.1', beats: [
      B('The left hand pulls alone at half strength: a cue without its reward.', 'cue without reward'),
      B(`Gated fading now wears too: it keeps ${S.left.gated}.`),
      B(`Free fading keeps ${S.left.free}, exactly as it did in silence.`),
      B('Free fading forgets by the clock; gated fading forgets by being asked.'),
      B('One must be used to last. The other must be left alone, or answered.'),
    ] }),
    sc({ id: 'half', title: 'The same law?', view: VIEW.four, pat: 'ooooo', model: 'our run: both from 0.6, forty units, no threshold', beats: [
      B('Two laws side by side, the left hand at half strength.', 'half-strength signal'),
      B(`From 0.6 both fall to ${V.HALF.first}: two laws, one number.`),
      B('One half busy is also one half idle: this test cannot tell them apart.'),
      B(`Pull with full strength, and they part: ${V.FULL.first} against ${V.FULL.gated}.`),
      B('To tell two laws apart, first find the moment where they differ.'),
    ] }),
    sc({ id: 'share', title: 'What silence cannot change', view: VIEW.four, pat: 'ooooo', model: 'our run: free fading; the two left figures are one sender', beats: [
      B('One sender, two links: one well taught, one weak.'),
      B(`Compare them: the taught link holds a share of ${V.SHARE.before}.`, 'share of a pattern'),
      B(`Forty units of silence leave ${V.SHARE.z[0]} and ${V.SHARE.z[1]}.`),
      B(`Yet the share is still ${V.SHARE.after}: both lost the same fraction.`),
      B('The size may go while the comparison stays.'),
    ] }),
    sc({ id: 'choose', title: 'Choose the weather', view: VIEW.four, pat: 'oooo', model: { text: 'our hold: forty units each, full strength', up: 0.9 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Your turn: three bridges, each held in one moment for forty units.'),
      B('Three weights say how hard it rains in each moment.'),
      B('Find the law of 1970: only the left hand alone wears its bridge.'),
      B('A law of forgetting is a choice of weather.'),
    ] }),
    sc({ id: 'clocks', title: 'Two sand clocks', view: VIEW.clocks, pat: 'oooooo', model: 'our clocks: the sand is the time that wears a trace', beats: [
      B('One clock always runs: free fading.'),
      B('The other runs only while the sender holds its gate open.'),
      B('Gate shut: nothing is learned, and nothing is lost.'),
      B('In 1998 the author looked back and printed the gated law.'),
      B('Which work has it first is still open in our study.', 'open questions of the law'),
      B('And in 1964 no proof was given that one choice is right.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.bridge, pat: 'oooo', beats: [
      B('Figure: so a memory fades with time? Ground: whose time?'),
      B('Two hands lay the floor. Three kinds of silence can take it.'),
      B('Every law here is a choice among the three.'),
      B('Next: Bells of a stopped tower.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The laws of forgetting of 1964 to 1970 in our own words, from our study of S. Grossberg\'s papers: The Theory of Embedding Fields (1964), pp. 10 and 122, the free fading of 1967, the network types of 1970, and the look back Birth of a learning law (1998). Open sources: W. Gerstner, W. Kistler, R. Naud and L. Paninski, Neuronal Dynamics, section 19.2 (online book), for its table of four cases, sender on or off by receiver on or off, which made this film count moments before it names laws; Wikipedia, Hebbian theory (CC BY-SA 4.0), for a rule that says only when to grow and so needs a second rule for loss; Wikipedia, Decay theory (CC BY-SA 4.0), for how hard it is to separate the passing of time from what happens in it, which made silence a scene of its own; Wikipedia, Queshuachaca and Inca rope bridge (CC BY-SA 4.0), for ichu grass, hand ropes lashed to the side cables, the mats of the floor, the reweaving in June and the fall of March 2021; Wikipedia, Simple suspension bridge (CC BY-SA 4.0), for a floor that lies on its cables, anchors at both banks and the parabola of a cable that carries a level floor.',
  href: 'https://neuronaldynamics.epfl.ch/online/Ch19.S2.html',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/laws.js and drawn as cords lying on a floor. Ours: the bridge, the pails, the figures and the clocks, the settings (fading 0.05, forty units, start 0.6, threshold 0.1) and the reading that the family of 1964 contains the later laws, which needs equal rates and which its page does not say. We claim no first: the years say where we read a law. Where the likeness ends: a grass rope rots whether it is used or not, but under a gated law a silent link does not; a bridge is walked both ways, a link has a direction.',
});

export const CAST = Object.freeze([
  part('the trace of a link', 'rope bridge', 'thread', 'bridge', 'the trace is how much of the floor is laid: full, twenty cords, is what eight lessons left',
    'stone banks, turned posts, four floor cables, two hand ropes and a floor of grass cords', 'w01.bridge', 'A bridge carries whoever walks; a trace only makes the signal that crosses it stronger or weaker.'),
  part('the two cells', 'post', 'wood', 'moments', 'an arm that pulls down is an active cell: left the sender, right the receiver',
    'two figures turned in wood, each with an arm on the hand rope beside its post', 'w01.moments', 'An arm is up or down by choice; an activity rises and decays by its own law, and arrives a lag later.'),
  part('the three weights of forgetting', 'pail', 'brass', 'pails', 'an open pail is a weight of one, an upturned one nought; each rains only in its own moment',
    'three pails hung from a beam between tall posts', 'w01.pails', 'Rain wears the same amount each hour; the law takes the same share of what is left.'),
  part('a gated memory', 'hourglass', 'glass', 'clocks', 'the sand is the time that wears the trace: one clock always runs, the other only while the sender holds its gate open',
    'two sand clocks, one with a brass gate at its neck, drawn by a cord', 'w01.clocks', 'Sand runs evenly to the last grain; a trace fades by shares and never quite ends.'),
]);
