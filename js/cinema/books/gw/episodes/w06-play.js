/**
 * Film w06 of Grossberg's works (book gw), "The weakest span": the screenplay (pure data), its index, credit and cast.
 * Plan: docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 1 (w06); study: 10-WAVE1-SYNTHESIS.md, T8 and T9. The narration is
 * our own words; every number in a caption is computed (./w06-values.js) from js/core/gw/list.js.
 *
 *   list     ten words, nine spans: the middle hangs lowest
 *   rivals   every span carries its rivals as floats: words gone by, words still to come
 *   short    three words have no dip; five words have one
 *   rest     without a pause between rounds every span hangs alike
 *   lake     a threshold rises: the far future floats up, and the weak place walks to the end
 *   ends     first span against last span on a balance: recency, equality, primacy, nothing
 *   alert    the authors' reading of the water as alertness: a proposal
 *   proved   what is proved, what is only tested, what nobody fitted
 *   choose   the hold: length, pause and water
 *   coda     Figure and Ground; next film
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6, pose } from './w01-play.js';
import * as V from './w06-values.js';

export { T4, T5, T6, pose };
const DEG = Math.PI / 180; const W = 0.95; // the width of one span (w06-kit BR.w)
const DESK = Object.freeze({ look: [0, -0.42, 0], width: 11.9, elev: 9 * DEG });
export const PHONE = 4.45; const LOOKY = -0.3;
export const SLATE = Object.freeze([2.7, -0.55, 0.2]); export const FIVE_X = -2.55;
const ph = (x, span = PHONE, y = LOOKY) => Object.freeze({ look: Object.freeze([x, y, 0]), span });
/** Camera keys: the desktop stands still but for a slow drift; the phone looks at `at[i]` during beat i. */
function camOf(n, at, d = DESK) {
  const T = timesOf(n); const dur = durOf(n); const p = pose(d.look, d.width, d.elev); const keys = [];
  for (let i = 0; i < n; i += 1) { const phone = typeof at[i] === 'number' ? ph(at[i]) : at[i];
    keys.push({ at: i === 0 ? 0 : T[i] + 1.2, ...p, pos: [p.pos[0] - 0.1, p.pos[1], p.pos[2]], phone }, { at: i === n - 1 ? dur - 1.2 : T[i + 1] + 0.3, ...p, pos: [p.pos[0] + 0.1, p.pos[1], p.pos[2]], phone }); }
  return keys;
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = (o) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const at = o.at.length === n ? o.at : Array(n).fill(o.at[0]);
  return { ...o, at, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, at, o.desk) };
};
const badge = (text) => ({ text, up: 0.86 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const S = V.SHORT; const n2 = (v) => V.num(v); const n4 = (v) => V.num(v, 4);
/** The middles of the short bridges of the third scene. */
export const THREE_CX = -3.4; export const FIVE_CX = 1.75;

export const PLAY = Object.freeze({
  id: 'w06',
  title: 'The weakest span',
  scenes: [
    sc({ id: 'list', title: 'Ten words, nine spans', at: [-W, -W, 0, 0, 0], model: badge('our bridge: ten words, one computed list'), beats: [
      B('Ten words to learn, in order. Every post is a word.', 'serial list'),
      B('A span hangs between each word and the next. That is their link.'),
      B('A weak link hangs low, a strong one hangs high.'),
      B('The middle hangs lowest: the middle of a list is hardest.', 'bowed curve'),
      B('Another film showed this bow. Here we ask what makes it.'),
    ] }),
    sc({ id: 'rivals', title: 'What a span carries', at: [0, 0, 0, 0, -3 * W, 3 * W], model: badge('our picture: one glass float for each rival'), beats: [
      B('Every word also hooks itself to the wrong words.'),
      B('Each wrong hook is a rival. It hangs on the span as a float.', 'rivals of a link'),
      B('Blue floats: words that have already gone by.'),
      B('Orange floats: words still to come. The farther ones hang lower.'),
      B('The first span has nothing behind it, so no blue.'),
      B('The last has nothing ahead of it, so no orange.'),
    ] }),
    sc({ id: 'short', title: 'How long must a list be?', at: [THREE_CX, THREE_CX, FIVE_CX, FIVE_CX, FIVE_CX], model: badge('our two lists: three words and five'), beats: [
      B('Three words make only two spans.'),
      B(`Their strengths are ${n2(S.three[0])} and ${n2(S.three[1])}. No middle, no dip.`),
      B('Five words make four spans, and one hangs lowest.'),
      B(`Second span ${n4(S.five[1])}, its neighbours ${n4(S.five[0])}.`),
      B('A tiny difference. The picture enlarges it a hundred times.'),
    ] }),
    sc({ id: 'rest', title: 'A pause between rounds', at: [0], model: badge('our run: eight words, forty rounds'), beats: [
      B('Eight words, forty rounds, and a long pause after each round.'),
      B('In the pause nothing follows the last word. Its span gains most.'),
      B('Now let the pause shrink.', 'rest between trials'),
      B('The next round begins at once: the last word has a future too.'),
      B('Every span hangs alike, at one third. The bow is gone.'),
    ] }),
    sc({ id: 'lake', title: 'The lake rises', at: [0, 0, 0.5 * W, 1.5 * W, 2.5 * W, 2.5 * W], model: badge('our lake: its level is the threshold'), beats: [
      B('Now the lake rises. Its level is a threshold.'),
      B('A float that the water carries no longer pulls.'),
      B('The lowest go first: words of the far future.', 'threshold and the end of the list'),
      B('Early spans lose most of their load. They rise.'),
      B('Late spans keep their blue floats, high above the water.'),
      B('So the weak place walks, from the fifth span to the eighth.'),
    ] }),
    sc({ id: 'ends', title: 'First against last', at: [ph(-0.25, 5.0, -0.5)], desk: { look: [0.35, -0.55, 0], width: 10.8, elev: 9 * DEG }, model: badge('our balance: the stronger span sinks'), beats: [
      B('Weigh the first span against the last. The stronger one sinks.'),
      B('Low water: the last is stronger. That is recency.', 'primacy and recency'),
      B(`At ${V.num(V.EQUAL, 3)} the two are equal.`),
      B(`Higher, the first wins: primacy. Most of all near ${n2(V.BEST)}.`),
      B('Past 0.35 no trace reaches the surface. Nothing is learned.'),
    ] }),
    sc({ id: 'alert', title: 'A reading of the water', at: [0, 0, W, W], model: badge('proposal: the water level as alertness'), beats: [
      B('The authors read the water as alertness.'),
      B('Overexcited, they say: low water, and even far rivals pull.'),
      B('Calmer: higher water, and only near ones do.'),
      B('That is a proposal. Here no one measured such a level.'),
    ] }),
    sc({ id: 'proved', title: 'Proved, tested, proposed', at: [FIVE_X, ph(SLATE[0], 4.6, -0.45), ph(SLATE[0], 4.6, -0.45), ph(SLATE[0], 4.6, -0.45), FIVE_X], desk: { look: [0, -0.42, 0], width: 12.2, elev: 9 * DEG }, model: badge('five words again, with no lake'), beats: [
      B('What is proved, and what was only tried out?'),
      B('Proved, for lists long enough: rising water moves the weak place endward.'),
      B('But only for slow learning, equal starts, and an even beat.'),
      B('Only tested: that one water level favours the first span most.'),
      B('Nothing is fitted to people. Their hardest place lies just past the middle.'),
    ] }),
    sc({ id: 'choose', title: 'Your bridge', at: [ph(0, 9.8, -0.45)], model: { text: 'our hold: every setting is computed', up: 0.9 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Your turn: choose the length, the pause and the water.'),
      B('Can the dip stand exactly in the middle? Can it vanish?'),
      B('Can the first and the last span be equal?'),
      B('Only the rivals changed. No word was harder than another.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', at: [0, 0, 1.5 * W, 1.5 * W], beats: [
      B('Figure: the middle is weak. Ground: no, it is crowded.'),
      B('A link is only as strong as its rivals let it be.'),
      B('Quiet the far future, and the weak place moves on.'),
      B('Next: A movement cut into stills.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The list in our own words, from our study of S. Grossberg\'s papers of 1964 to 1971, two of them with J. Pepe. Open sources: Wikipedia, Serial-position effect (CC BY-SA 4.0), for primacy, recency and what a filled delay does to the last items; A. R. Jensen, Is the serial-position curve invariant? (1962, scan at gwern.net), for a hardest place just past the middle and for the dispute about pauses; Baylor University, Cognition Lab, Serial Position Effects, for the usual account by rehearsal and a short-term store, which this film does not use; I.T. Transport Ltd., Footbridges: a manual for construction at community and district level (GOV.UK), for decks hung on cables between towers and anchored in the ground; EngineerFix, How are rope bridges built, for planks lashed to the main ropes with gaps between them.',
  href: 'https://en.wikipedia.org/wiki/Serial-position_effect',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/list.js. Ours: the bridge, the floats, the lake and the balance. A span hangs low when its link is weak against its rivals; differences are enlarged 8 to 200 times, against a scale on which a strength of one is as long as a span, and the enlargement differs from scene to scene. The size of a float goes with the pull its rival would have with no water, its height with what is left of the first word\'s trace when the second word comes. Exact only for slow learning, equal starts and words spaced by one signal lag. No height or width is fitted to people, and we claim no first. Where the likeness ends: a real span is pulled down by weight, a link is only divided among its rivals.',
});

export const CAST = Object.freeze([
  part('a link of the list', 'rope bridge', 'wood', 'list', 'the lower a span hangs, the weaker the link between its two words',
    'nine plank spans between ten pairs of posts', 'w06.bridge', 'A real span hangs low because it is long or loaded; a link is only a share of a whole.'),
  part('the rivals of a link', 'float', 'glass', 'rivals', 'one float for every wrong word, as low as the trace has faded when that word comes',
    'blown glass floats on lines under every span, blue for earlier words, orange for later ones', 'w06.float', 'Floats on one line share its pull; rivals add up whatever they hang on.'),
  part('the threshold', 'reservoir', 'water', 'lake', 'what the water reaches no longer counts',
    'one lake rising over the bed, lifting the lowest floats first', 'w06.lake', 'Water lifts a float by degrees; a threshold also trims the signals that stay above it.'),
  part('first link against last', 'balance', 'brass', 'ends', 'the stronger of the two spans sinks',
    'a brass balance with a coil of rope for each of the two spans', 'w06.balance', 'A balance compares weights; here it compares two shares that have no weight.'),
]);
