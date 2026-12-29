/**
 * Film w19 of Grossberg's works (book gw), "The cord that stretches as a whole": the screenplay (pure data), its index, credit and cast.
 * Study: docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md; Grossberg 1978 on short-term memory for lists. Our own words; every number in a
 * caption is computed (./w19-values.js) from js/core/gw/listorder.js.
 *
 *   cord     the parts: post, cord, crimped rings, block with its screw; a gap is a strength
 *   read     largest first (assumed): a falling row comes out right, a rising one backwards
 *   factor   a newcomer in a whole of 1: .70 .30 become .49 .21, one factor
 *   proof    a positive common factor cannot change which of two is larger
 *   where    the factor from the whole: (now - u) / before
 *   grow     for the first of two equals to lead, the old must grow
 *   rule     a ceiling, and a fifth of the open way each time
 *   bow      eight equal newcomers: one bow, lowest at ring 3, and why
 *   people   free recall; monkeys that copy shapes
 *   odd      the paper's example rule for weakening newcomers: two turns
 *   enough   our condition that is enough for one bow at most
 *   choose   the hold: two screws; which ring stands lowest?
 *   tested   the paper's, measured, open, ours
 *   coda     Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6 } from './w01-play.js';
import { pose } from './w12-play.js';
import * as V from './w19-values.js';

export { T4, T5, T6, pose };
export const VIEW = Object.freeze({ rig: { look: [0, -0.67, 0], width: 7.9, elev: 5 }, board: { look: [0, -0.7, 0], width: 7.9, elev: 5 }, choose: { look: [1.2, -0.62, 0], width: 8.8, elev: 5 } });
const ph = (look, span) => Object.freeze({ look: Object.freeze(look), span });
export const PH = Object.freeze({ rig: ph([0.03, -0.7, 0], 5.9), board: ph([0, -0.7, 0], 5.5), choose: ph([0.03, -0.7, 0], 5.9) });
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
const n = V.num; const [two, three] = [V.SHARE.steps[1], V.SHARE.steps[2]]; const E = V.EIGHT; const G = V.GAINS; const [a, b] = V.APART; const O = V.ODD; const old = E.S[2] - E.u[2];

export const PLAY = Object.freeze({
  id: 'w19',
  title: 'The cord that stretches as a whole',
  scenes: [
    sc({ id: 'cord', title: 'A cord with rings', model: badge('our picture of a rule from 1978'), beats: [
      B('A rubber cord, hooked to a post. A screw moves its other end.'),
      B('Brass rings are crimped on. None of them can slide along the cord.'),
      B('Each ring stands for one thing on a list, say a word.'),
      B('The gap before a ring is how strongly that word is held.', 'working memory'),
      B(`Here ${n(two[0])} and ${n(two[1])}: the first word is held more strongly.`),
    ] }),
    sc({ id: 'read', title: 'The strongest first', model: badge('largest first: an assumption of the paper'), beats: [
      B('How is the list said back? The paper assumes a rule.'),
      B('The strongest goes first, and is then silenced.'),
      B('Then the strongest of those left, and so on.'),
      B('So a falling row comes out in the right order.', 'primacy gradient'),
      B('Now a rising row: the last ring has the widest gap.'),
      B('It comes out backwards, the last word first.', 'recency gradient'),
    ] }),
    sc({ id: 'factor', title: 'One factor for all the past', model: badge('the whole is kept at 1'), beats: [
      B('A third word comes. The whole stays as long as it is: 1.'),
      B(`The newcomer takes ${n(three[2])} of it. So the old gaps must give way.`),
      B(`Both by one factor, ${n(V.SHARE.w[2])}. They become ${n(three[0])} and ${n(three[1])}.`),
      B(`${n(two[0])} to ${n(two[1])} before, ${n(three[0])} to ${n(three[1])} now: the same ratio.`, 'invariance of ratios'),
      B('One even cord pulls equally hard everywhere. So it shrinks evenly.'),
    ] }),
    sc({ id: 'proof', title: 'Why no order can change', model: badge('a proof in one line'), beats: [
      B('Take two old gaps, x and y. Say x is wider.'),
      B('A newcomer multiplies both by one factor w, and w is above nought.'),
      B('Then w x is above w y. That is the whole proof.'),
      B('So it holds for any newcomer, and for any number of them.'),
      B(`With separate factors it could turn over: ${n(a.w, 1)} and ${n(b.w, 1)} make ${n(a.to)} and ${n(b.to)}.`),
    ] }),
    sc({ id: 'where', title: 'Where the factor comes from', model: badge('the paper\'s step, with our numbers'), beats: [
      B(`Where does the factor come from? Measure the whole cord: before, ${n(E.S[1])}.`),
      B(`A newcomer comes with the gap 1. A rule sets the new whole: ${n(E.S[2])}.`),
      B(`What is left for the old ones? The new whole less the newcomer: ${n(old)}.`),
      B(`They filled ${n(E.S[1])}, now they fill ${n(old)}. One factor: ${n(old)} / ${n(E.S[1])} = ${n(E.w[2])}.`),
      B('In general: w is the new whole less u, over the old whole.'),
      B('So the wholes fix every factor, once the newcomers\' gaps are given.'),
    ] }),
    sc({ id: 'grow', title: 'For the first to lead', model: badge('our reading, for equal newcomers'), beats: [
      B('Now give every newcomer the same gap: 1. That is equal attention.'),
      B('The first word should be said first. So its gap must be the wider.'),
      B('It came in with 1 as well. So the old gap has to grow.'),
      B(`The whole must gain more than the newcomer brings. Here it goes to ${n(E.S[1])}.`),
      B(`Then the old gap grows to ${n(E.w[1])}, and the first word leads.`),
    ] }),
    sc({ id: 'rule', title: 'How long the whole may get', model: badge('the paper\'s rule; 8 and a fifth are ours'), beats: [
      B(`The paper gives the whole a ceiling. Here it is ${V.RULE.M}: the brass stop.`),
      B('Each newcomer brings it a fifth of the way that is still open.'),
      B(`So the gains shrink: ${G.slice(0, 4).map((v) => n(v)).join(', ')}.`),
      B(`The first two are above 1: the old gaps grow, by ${n(E.w[1])} and ${n(E.w[2])}.`),
      B('The next are below 1: from here on the old gaps shrink.'),
    ] }),
    sc({ id: 'bow', title: 'Eight words, one bow', model: badge('ceiling 8, a fifth each time: our numbers'), beats: [
      B('Eight rings are on. Their gaps once more, stood upright on the slate.'),
      B(`One bow: ${n(E.x[0])} first, ${n(E.x[7])} last, ${n(E.x[2])} lowest at ring ${V.LOW}.`),
      B(`Ring 3 came below ring 2, because the whole gained ${n(G[1])}, more than 1.`),
      B(`Ring 4 came above ring 3, because the whole gained only ${n(G[2])}.`),
      B('Under a ceiling gains end below 1. So in long lists late words win.'),
      B(`Said: ${V.ORDER.join(', ')}. Ends before the middle.`),
    ] }),
    sc({ id: 'people', title: 'What people and monkeys did', model: badge('Murdock, 1962; Averbeck and others, 2002'), beats: [
      B('People hear a list and at once say its words in any order.'),
      B('They recall the last words best, then the first, the middle worst.'),
      B('The bow has that shape. That is a likeness, not yet a proof.'),
      B('In monkeys that copied shapes, signals for all strokes were there before the start.'),
      B('Their strength foretold the order of drawing. That speaks for strength as order.'),
    ] }),
    sc({ id: 'odd', title: 'A row that turns twice', model: badge('the paper\'s example rule; our settings'), beats: [
      B('The paper promises at most one bow. We tried its own example rule.'),
      B(`There the newcomers weaken as well: from 1 down towards ${n(V.ODD_RULE.last)}.`),
      B(`Fourteen are on: up from ${n(O.x[0], 3)} to ${n(O.x[1], 3)}, then a long way down.`),
      B(`The lowest is the tenth, ${n(O.x[9], 4)}. And then it climbs again, to ${n(O.x[13], 3)}.`),
      B('Up, down, up: two turns. Yet no old order was ever changed.'),
      B('The promise rests on a line that our copy leaves blank.'),
    ] }),
    sc({ id: 'enough', title: 'When one bow is safe', view: 'board', model: badge('our condition; enough, not needed'), beats: [
      B('When is one bow safe? Divide the whole by the newcomer\'s gap, each time.'),
      B('Where that number steps up by more than 1, the earlier ring stays wider.'),
      B('If steps never grow, they cross 1 once at most: one bow at most.'),
      B('Equal newcomers under this rule are safe. In the other list the steps grew.'),
    ] }),
    sc({ id: 'choose', title: 'Your two screws', view: 'choose', model: badge('our hold: every setting is computed'), hold: { at: 10.0, id: 'choose' }, beats: [
      B('Two screws: the ceiling, and how much of the way stays open each time.'),
      B('Seven equal newcomers will come. The pins show where the cord will end.'),
      B('Which ring will end with the narrowest gap? Compare the pins with 1.'),
      B('While a step is longer than 1, each newcomer enters below the one before.'),
    ] }),
    sc({ id: 'tested', title: 'The paper\'s, measured, ours', view: 'board', model: badge('what each word rests on'), beats: [
      B('What is the paper\'s, what was measured, and what is ours?'),
      B('The paper\'s: one factor, the ceiling, largest first, old order kept.'),
      B('Measured by others: free recall in 1962, monkeys\' strokes in 2002.'),
      B('Open here: how cells find the factor. Later STORE networks are one answer.'),
      B('Ours: the cord, all settings, the row that turns twice, the safe condition.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', beats: [
      B('Figure: you let a newcomer in, and I shrank.'),
      B('Ground: so did all who came before it, by the same share.'),
      B('Figure: then I am still ahead of my neighbour.'),
      B('Ground: no one who comes later can change that. Next: two brushes.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The rules in our own words, from our study of S. Grossberg, Behavioral contrast in short-term memory: serial binary memory models or parallel continuous memory models?, Journal of Mathematical Psychology 17 (1978), and of his later encyclopedia article on recurrent networks (2013). Measured by others: B. B. Murdock, The serial position effect of free recall, Journal of Experimental Psychology 64 (1962); B. B. Averbeck, M. V. Chafee, D. A. Crowe and A. P. Georgopoulos, Parallel processing of serial movements in prefrontal cortex, PNAS 99 (2002).',
  href: 'https://doi.org/10.1016/0022-2496(78)90016-0',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/listorder.js. The rules are the paper\'s: one factor for all older strengths, a total that nears a ceiling, the largest read out first (assumed there). Ours: the cord, the settings, the remark that with equal newcomers the old must grow, the row that turns twice, and the condition that is enough for one bow at most. The paper\'s condition for a single bow, its equation (13), is an empty space on our copy, so we do not judge the promise under it.',
});

export const CAST = Object.freeze([
  part('the list held in memory', 'rubber cord', 'thread', 'factor', 'every older strength is multiplied by one common factor when something new comes in',
    'a rubber cord whose old gaps all change by one factor as the block moves', 'w19.factor', 'A real cord stretches evenly only if it is alike everywhere and hangs free of the rings\' weight.'),
  part('one thing on the list', 'brass ring', 'brass', 'proof', 'the order of two old things is never changed by what comes later',
    'rings crimped to the cord, so that none can pass or near another on its own', 'w19.order', 'A ring cannot fade or be silenced; a thing said back is.'),
  part('how much the whole may hold', 'screw', 'iron', 'rule', 'the length of the whole alone fixes the factor for the old',
    'a long screw that moves the block a fifth of the open way to the stop', 'w19.whole', 'No screw is known in a brain; how cells find the factor is not said by these rules.'),
  part('the strengths of the list', 'slate', 'stone', 'bow', 'with equal newcomers the lowest place is where the whole stops gaining more than one newcomer',
    'the eight gaps stood upright on a slate, lowest at the third', 'w19.bow', 'The strips are drawn larger than the gaps; only their heights against each other count.'),
]);
