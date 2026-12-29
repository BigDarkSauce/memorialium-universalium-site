/**
 * Film w20 of Grossberg's works (book gw), "Two brushes, one beat": the screenplay (pure data), its index, credit and cast.
 * Study: docs/rebuild/grossberg-study/phase3/p2001a.md (Okatan and Grossberg 2000) and p1998b.md (Grossberg 1998). Our own words; every number in a
 * caption is computed (./w20-values.js) from js/core/gw/depression.js.
 *
 *   first    two brushes, one store each, one dab: 166.5 per cent
 *   rule     the derivation: given, left, brought back, the next store
 *   slow     two a second: the sixth dab
 *   quick    ten a second, then 23: the lead is lost
 *   forty    forty a second: which dabs are the smaller ones
 *   settle   why it dips, and where both settle
 *   equal    the beat at which the sixth dabs are equal
 *   hundred  the deepest point at a hundred a second
 *   sums     the total given so far is never less: a proof
 *   longer   other parts: not behind for longer
 *   choose   the hold
 *   cells    what it stands for, who measured it
 *   tested   whose each claim is
 *   coda     Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import { pose } from './w12-play.js';
import * as V from './w20-values.js';

export { T4, T5, T6, pose };
export const VIEW = Object.freeze({ rig: { look: [0, -0.62, 0], width: 8, elev: 11 }, choose: { look: [1.4, -0.62, 0], width: 10.2, elev: 11 } });
export const PH = Object.freeze({ look: Object.freeze([0, -0.45, 0]), span: 6.2 });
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
const { num, whole, pct, U, ratio, pair, BEATS, REST, EQUAL, PARTS, BOOKS } = V;
const R6 = (F) => [pair(F).broad.before[5], pair(F).fine.before[5]]; const per = (n, F) => whole(ratio(n, F)); const span = (F) => [V.behind(F)[0], V.behind(F).at(-1)];

/** What each caption is about: t the thing (it must be whole in a phone's frame), f a line of pure formula. */
export const MARK = Object.freeze({ first: 'ttttt', rule: 'tttttf', slow: 'ttttt', quick: 'tttttt', forty: 'ttttt', settle: 'tfftff', equal: 'tttt', hundred: 'tttt', sums: 'tttttt', longer: 'ttttt', choose: 'tttt', cells: 'tttttt', tested: 'fffff', coda: 'tttt' });

export const PLAY = Object.freeze({
  id: 'w20',
  title: 'Two brushes, one beat',
  scenes: [
    sc({ id: 'first', title: 'Two brushes on one arm', model: badge('a dabbing machine, ours'), beats: [
      B('Two ink brushes hang from one arm, over a strip of blotting paper.'),
      B('Both hold the same ink. The dark part of the hair shows it.'),
      B(`The broad tip gives ${pct(U.broad)} percent of what is there, the fine tip ${pct(U.fine)}.`),
      B('Waxed lines keep each dab in its lane. Its length is the ink given.'),
      B(`So the first broad dab is ${num(V.FIRST, 1)} percent of the fine one.`),
    ] }),
    sc({ id: 'rule', title: 'Given, left, brought back', model: badge('the law of Tsodyks and Markram, 1997'), beats: [
      B('Call the full hair 1, and R what it holds just before a dab.'),
      B('The dab takes the part u of that: u R goes to the paper.', 'release and store'),
      B('(1 - u) R is left. From one store, a larger part leaves less.'),
      B('Between dabs the wet pad fills the hair, quicker when more is missing.'),
      B('A pause shrinks what is missing by a factor e, set by its length.'),
      B('So the next R is 1 - (1 - (1 - u) R) e.'),
    ] }),
    sc({ id: 'slow', title: 'A slow beat', model: badge('2 a second, shown 2 times slower'), beats: [
      B('Now six dabs at a steady beat, two a second. We show it slowed.', 'train of pulses'),
      B('Between two dabs the pad has half a second. It cannot fill them up.'),
      B(`Before the sixth dab the broad brush holds ${num(R6(2)[0], 3)}, the fine one ${num(R6(2)[1], 3)}.`),
      B(`${pct(U.broad)} percent of one, ${pct(U.fine)} of the other: the broad dab is ${per(6, 2)} percent.`),
      B(`With very long pauses both would be full again, and it stays ${num(V.FIRST, 1)}.`),
    ] }),
    sc({ id: 'quick', title: 'Two quicker beats', model: badge('6 dabs each: first 10, then 23 a second'), beats: [
      B('Ten dabs a second, shown 8 times slower. The pauses are short.'),
      B('Both brushes run low, the broad one sooner.'),
      B(`The sixth broad dab is now only ${per(6, 10)} percent of the fine one.`),
      B('A fresh strip: 23 dabs a second, shown 14 times slower.'),
      B(`Before its sixth dab the broad brush holds ${num(R6(23)[0], 3)}, the fine one ${num(R6(23)[1], 3)}.`),
      B(`A larger part of much less: the sixth broad dab is ${per(6, 23)} percent.`),
    ] }),
    sc({ id: 'forty', title: 'Forty a second', model: badge('time slowed: see the slate'), beats: [
      B('Forty dabs a second, shown 16 times slower.'),
      B(`The clock stops. The sixth broad dab is ${per(6, 40)} percent of the fine.`),
      B('On we go. A bar down means: the broad dab is the smaller one.'),
      B(`From dab ${span(40)[0]} to dab ${span(40)[1]} the broad brush gives less.`),
      B(`Then it gives more again, but only a little: ${whole(REST.ratio)} percent in the end.`),
    ] }),
    sc({ id: 'settle', title: 'Why it dips and comes back', model: badge('40 a second; the clock is slowed'), beats: [
      B('In time each brush settles: a dab takes just what a pause brings.'),
      B('Taken: u R. Brought back: the part 1 - e of what is missing.'),
      B('At quick beats the hair is nearly dry: it gains almost 1 - e.'),
      B('That is alike for both, so in the end their dabs are nearly equal.'),
      B('But the broad brush gets there sooner, for it spends its first ink faster.'),
      B('It lives on the pad, while the fine one still spends. Hence the dip.'),
    ] }),
    sc({ id: 'equal', title: 'Where the sixth dabs are equal', model: badge('a search by halving, ours'), beats: [
      B('Ahead at ten a second, behind at 23. Somewhere between, they must be equal.'),
      B(`For the sixth dabs it is ${num(EQUAL.six)} a second. Both have one length.`),
      B(`The fifth dabs are equal at another beat, ${num(EQUAL.five)}. The first four never.`),
      B(`And at ${Math.floor(V.LOWEST)} a second or slower, no broad dab is ever the smaller.`),
    ] }),
    sc({ id: 'hundred', title: 'A hundred a second', model: badge('100 a second, shown 20 times slower'), beats: [
      B('A hundred dabs a second, far beyond the measured beats.'),
      B(`At dab ${V.deepest(100).n} the broad brush gives only ${whole(V.deepest(100).per)} percent of the fine.`),
      B(`It is behind from dab ${span(100)[0]} to dab ${span(100)[1]}, ${V.behind(100).length} dabs in all.`),
      B('Unslowed, dab 31 comes only three tenths of a second after the first.'),
    ] }),
    sc({ id: 'sums', title: 'All ink so far', model: badge('40 a second; this proof is ours'), beats: [
      B(`Add all ink given. After six dabs the broad brush has given ${whole(BOOKS(6).per)} percent.`),
      B(`After twenty, ${whole(BOOKS(20).per)}. The sum never falls below 100. Here is why.`),
      B('Ink that was given is still missing from the hair, or was brought back.'),
      B('Missing now: u, plus (1 - u) e times what was missing before.'),
      B('So the broad brush always lacks more. And who lacks more, gets more back.'),
      B('Both parts are larger, so the sum is larger. Uneven pauses change nothing.'),
    ] }),
    sc({ id: 'longer', title: 'Broader still: longer behind?', model: badge('40 a second, both parts changed'), beats: [
      B(`Finer tips: one gives .1, the other ${num(V.D.FIT.rise, 3)} times that.`),
      B(`Now the broader one is behind for ${PARTS[0].count} dabs, from ${PARTS[0].from} to ${PARTS[0].to}.`),
      B('The slate: other parts for the finer tip, and how many dabs behind.'),
      B('The paper says: a larger part, longer behind. We find that only to .2.'),
      B('From there on the dip comes sooner, goes deeper, and is over sooner.'),
    ] }),
    sc({ id: 'choose', title: 'Which sixth dab is longer?', view: 'choose', model: badge('our hold: every beat is computed'), hold: { at: 10.0, id: 'choose' }, beats: [
      B('You set the beat, from 2 to 60 dabs a second.'),
      B('Say first which sixth dab will be longer. Then the machine runs.'),
      B('And hunt for the one whole beat where they are equal, nearly.'),
      B('Ask yourself: how much is left in each brush by then?'),
    ] }),
    sc({ id: 'cells', title: 'What it stands for', model: badge('gold: the law; white: measured, read by us'), beats: [
      B('Hair: what one contact between two nerve cells can give. A dab: one pulse.'),
      B('Stronger means here: a larger part each time, not a larger store.', 'learning the release'),
      B('Markram and Tsodyks, 1996, measured it: pairs of cells in rat cortex.'),
      B('Both cells were fired together. Afterwards slow pulses worked better, quick ones not.', 'frequency-dependent synapse'),
      B('They called it a redistribution of the strength, not a gain.'),
      B('In the hippocampus others found a plain gain: all pulses alike, 1999.'),
    ] }),
    sc({ id: 'tested', title: 'What is whose', model: badge('what each number rests on'), beats: [
      B('The law is Tsodyks and Markram\'s. Okatan and Grossberg fitted it in 2000.'),
      B('Fitted to seven pooled points: .87 seconds, and the parts .18 and .30.'),
      B('A second fit, with .44 seconds, was only 17 percent worse.'),
      B('The machine, the counts, the equal beat and the proof are ours.'),
      B('The counts need: full at first, one recovery time, an even beat.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', beats: [
      B('Figure: I give more each time. So I am the stronger.'),
      B('Ground: At first. To give a larger part is to have less left.'),
      B('Figure: So in the middle of a burst I can be the weaker one.'),
      B('Ground: And never behind in all. Next: a furrow that swings back.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The law in our own words, from our study of M. Okatan and S. Grossberg, Frequency-dependent synaptic potentiation, depression and spike timing induced by Hebbian pairing in cortical pyramidal neurons (Boston University, 2000), and S. Grossberg, Synaptic depression and cortical gain control (1998). Also read: H. Markram and M. Tsodyks, Nature 382 (1996), M. Tsodyks and H. Markram, PNAS 94 (1997), D. Selig and others, Journal of Neuroscience 19 (1999), in abstract; Scholarpedia, Short-term synaptic plasticity; Wikipedia, Ink brush and Blotting paper (CC BY-SA 4.0).',
  href: 'https://doi.org/10.1038/382807a0',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/depression.js. The papers\': the law, the recovery time .87 s, the parts .18 and .30, the measured ratios (read by us from the figure). Ours: the machine, the wet pad, the lanes, the beats of 18.44 and 100 a second, the counts of dabs, the proof of the total. A brush does not refill in the air, and a real one does not give an exact share.',
});

export const CAST = Object.freeze([
  part('the store and the part that is given', 'brush', 'wood', 'slow', 'each dab takes a fixed part of what is there, so the store falls by steps',
    'two brushes with equal hair; the dark part shortens at each dab, more in the broad one', 'w20.give', 'A real brush gives by pressure and time, not an exact share of its ink.'),
  part('the recovery between pulses', 'felt pad', 'earth', 'rule', 'what is missing shrinks by one factor in each pause',
    'the hair darkens on the wet pad, more the drier it came', 'w20.refill', 'A synapse refills all the time; here all of it comes while the brush is on the pad.'),
  part('one response', 'ink', 'wax', 'quick', 'the sixth response of the stronger synapse is the smaller one at quick beats',
    'two dabs side by side in their lanes; the sixth broad one is the shorter at 23 a second', 'w20.cross', 'Real ink runs on in paper by its own law; the lane only makes the length readable.'),
  part('the whole burst', 'paper', 'chalk', 'sums', 'the total given so far is never less for the larger part',
    'the strip keeps every dab; two bars on the slate add them up', 'w20.total', 'What a cell makes of a burst depends also on how fast its own answer fades.'),
]);
