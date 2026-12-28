/**
 * Film w03 of Grossberg's works (book gw), "Three bowls, no visitor": the screenplay (pure data), its index, credit and cast.
 * Plan: docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2 (w03); study: 10-WAVE1-SYNTHESIS.md, T6. The narration is our own
 * words; every number in a caption is computed (./w03-values.js) from js/core/gw/group.js.
 *
 *   bowls    three bowls, six channels: a closed group, and a lesson dug into its sand
 *   round    the first rounds: running water widens, wind fills; the wide ones narrow, the narrow ones widen
 *   blend    a third in every bowl, a half in every channel
 *   nothing  two groups with two lessons end alike: an onlooker can read nothing
 *   sigma    leak, gain and wind on a balance: above nought the group forgets
 *   frozen   a strong leak: the bowls run dry, the banks bake as they are; frozen is not the same as right
 *   bound    how far a frozen channel can have moved: the printed bound
 *   self     two bowls that also feed themselves agree, but on what depends on the start
 *   choose   the hold: find the edge
 *   visitor  a steady picture poured from outside: every bowl takes it, every bowl can give it back
 *   limits   what is proved, and for whom
 *   coda     Figure and Ground; next film
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, T6, pose } from './w01-play.js';
import * as V from './w03-values.js';

export { T4, T5, T6, pose };
const DEG = Math.PI / 180; const fr = (look, span) => Object.freeze({ look, span });
export const CX = -1.5; export const SLATE = Object.freeze([3.0, -0.75, -0.2]);
export const VIEW = Object.freeze({
  big: { o: fr([CX, -1.6, -0.1], 5.5), ow: 9.0, oLook: [CX, -1.85, 0.25], elev: 46 * DEG, sLook: [0.75, -1.35, 0.2], sw: 11.4, sElev: 24 * DEG, sFr: fr([SLATE[0], SLATE[1], SLATE[2]], 3.9) },
  scale: { o: fr([CX, -1.2, -0.2], 5.2), ow: 9.4, oLook: [CX, -1.45, 0.1], elev: 30 * DEG },
  two: { o: fr([CX, -1.7, 0], 7.0), ow: 9.0, oLook: [CX, -1.9, 0.45], elev: 44 * DEG },
  self: { o: fr([CX, -1.6, 0], 5.9), ow: 8.6, oLook: [CX, -1.85, 0.3], elev: 44 * DEG },
  visit: { o: fr([CX, -1.5, -0.1], 6.0), ow: 10.6, oLook: [CX, -1.75, 0.3], elev: 42 * DEG },
});
/** Camera keys as in w01, with a lower stand for the slate and a desktop look of its own, because the caption lies over the picture's foot. */
function camOf(n, pat, v) {
  const T = timesOf(n); const dur = durOf(n); const keys = [];
  for (let i = 0; i < n; i += 1) {
    const s = pat[i] === 's'; const p = s ? pose(v.sLook, v.sw, v.sElev) : pose(v.oLook, v.ow, v.elev); const phone = s ? v.sFr : v.o;
    const a = i === 0 ? 0 : T[i] + 1.2; const b = i === n - 1 ? dur - (s ? 0.8 : 1.6) : T[i + 1] + 0.4;
    keys.push({ at: a, ...p, pos: [p.pos[0] - 0.05, p.pos[1], p.pos[2]], phone }, { at: b, ...p, pos: [p.pos[0] + 0.05, p.pos[1], p.pos[2]], phone });
  }
  return keys;
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = (o) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, o.pat ?? 'o'.repeat(n), o.view) };
};
const badge = (text) => ({ text, up: 0.84 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });

export const PLAY = Object.freeze({
  id: 'w03',
  title: 'Three bowls, no visitor',
  scenes: [
    sc({ id: 'bowls', title: 'Three bowls, six channels', view: VIEW.big, model: badge('our bowls: the channels stand for traces'), beats: [
      B('Three clay bowls on a bed of sand.'),
      B('Six channels join them: each bowl pours into the other two.'),
      B('No bowl feeds itself, and nobody pours from outside.', 'closed group'),
      B('A channel has the colour of the bowl it leaves.'),
      B('Red sends most of its water to yellow, and less to green.'),
      B('Six channels, six widths. Call this pattern the lesson.'),
    ] }),
    sc({ id: 'round', title: 'Water and wind', view: VIEW.big, model: badge('our run: leak 1, gain 1, wind 0.5'), beats: [
      B('Now let the water run. The lesson is left alone.'),
      B('A channel deepens where both of its bowls are full.'),
      B('And wind blows sand back into every channel.'),
      B('So old digging fades, and only new water counts.'),
      B('The wide ones shrink. The narrow ones grow.', 'drift'),
    ] }),
    sc({ id: 'blend', title: 'One blend', view: VIEW.big, model: badge('our run, to its end'), beats: [
      B('Let it run on and on.'),
      B('The water levels meet, and the channels grow alike.'),
      B('In the end every bowl holds one third of the water.', 'blend'),
      B('And every channel carries one half of what its bowl sends.'),
      B('Six different channels have become equal.'),
    ] }),
    sc({ id: 'nothing', title: 'What can an onlooker read?', view: VIEW.two, model: badge('our runs: two lessons, the same three rates'), beats: [
      B('Two groups. Somebody dug a different lesson into each.'),
      B('On the left red favours yellow. On the right it favours green.'),
      B('Let the water run in both.'),
      B('Now say which lesson was where.'),
      B('Nothing is left to read. Both groups forgot everything.'),
    ] }),
    sc({ id: 'sigma', title: 'One number decides', view: VIEW.scale, model: badge('our balance: leak against gain and wind'), beats: [
      B('What decides this? Three rates, laid on a balance.'),
      B('Blue: the leak, how fast a bowl loses water. It counts twice.'),
      B('Yellow: the gain, how much arrives. It counts twice too.'),
      B('Sand: the wind that fills the channels. It counts once.'),
      B('The right side is heavier: sigma is above nought, and the group forgets.', 'the number sigma'),
    ] }),
    sc({ id: 'frozen', title: 'Dry before it is level', view: VIEW.scale, model: badge('our run: leak 3, gain 1, wind 1'), beats: [
      B('Now a strong leak. The balance falls to the other side.'),
      B('The water starts to level the channels, as before.'),
      B('But the bowls run dry before the work is done.'),
      B('The banks bake hard, almost as they were dug.', 'frozen pattern'),
      B('Sigma is below nought: the pattern stays.'),
      B('Frozen is not the same as right. It only stopped.'),
    ] }),
    sc({ id: 'bound', title: 'How far can it have moved?', view: VIEW.big, pat: 'osss', model: badge('our figures: the green bowl\'s two channels'), beats: [
      B('How far has a frozen channel moved from its lesson?'),
      B('The paper of 1969 prints a bound for each bowl.'),
      B(`Here no share can move by more than ${V.BOUND.most}.`),
      B(`In our run it moved by ${V.BOUND.moved}. The bound is safe, not sharp.`),
    ] }),
    sc({ id: 'self', title: 'If a bowl feeds itself', view: VIEW.self, model: badge('our runs: two pairs, rates as before'), beats: [
      B('One change: here each bowl also has a channel back to itself.'),
      B('Two pairs, with two different lessons. Let the water run.'),
      B('In each pair both bowls come to send the same mixture.'),
      B(`But not one half: red gets ${V.PAIR_END[0]} behind, and ${V.PAIR_END[1]} in front.`),
      B('With a loop, a trace of the beginning survives.'),
    ] }),
    sc({ id: 'choose', title: 'Find the edge', view: VIEW.scale, pat: 'oooo', model: { text: 'our hold: the end of the same lesson', up: 0.9 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Your turn: set the leak, the gain and the wind.'),
      B('The picture shows how the group ends, for every setting.'),
      B('Find the edge, where it just stops forgetting.'),
      B('One number decides. It does not ask what the lesson was.'),
    ] }),
    sc({ id: 'visitor', title: 'A visitor', view: VIEW.visit, model: badge('our run: three loops, jugs that never empty'), beats: [
      B('At last a visitor comes, with three jugs.', 'steady visitor'),
      B('A steady picture is poured: much, less, little.'),
      B('The water levels take the picture.'),
      B('Then the channels do: every bowl learns to send much, less, little.'),
      B('Now any single bowl could give the whole picture back.'),
    ] }),
    sc({ id: 'limits', title: 'What was proved', view: VIEW.two, model: badge('our two runs side by side: ended and frozen'), beats: [
      B('The proof is for three bowls. For more, only near the even blend.'),
      B('All channels are equally long here. Nothing holds a bowl back.'),
      B('No bowl waits for a threshold either: every drop is sent on.'),
      B('Long channels help forgetting, when the leak beats the gain.'),
      B('And a perfectly even group with no visitor can learn nothing.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.big, pat: 'oooo', beats: [
      B('Figure: they talked all night. Ground: and now they all say the same.'),
      B('Left to itself, a group blends its memories, or bakes them.'),
      B('To learn something, it needs a visitor.'),
      B('Next: The question that rewrites the answer.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The closed group in our own words, from our study of S. Grossberg\'s papers of 1968 and 1969. Open sources: Wikipedia, DeGroot learning (CC BY-SA 4.0), for groups that average each other\'s opinions and keep a blend weighted by their beginnings, which made us show that here even that is lost, because the channels change too; D. MacNeil and C. Eliasmith, Fine-tuning and the stability of recurrent neural networks (2011, CC BY, PubMed Central), for a leak that feedback must exactly balance, which put leak and gain on a balance; X.-J. Wang, 50 years of persistent activity (2021, PubMed Central), for circuits that do hold an item, by several resting states and by inhibition, which gave the scene of limits; FAO, Water transport structures, for small earthen canals with a flat bed, sloping sides and banks of the dug earth; LibreTexts Ceramics, Creating basic forms, for a bowl with a thick floor, one continuous inner curve, a rounded rim and a trimmed foot.',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3181247/',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/group.js. Ours: the bowls, the sand, the wind, the balance, the lesson, the rates and the visitor\'s picture. The width of a channel is its share of what its bowl sends out, not its size. The limits are proved for three cells with one lag, no inhibition and no thresholds; with sigma at nought exactly the theorem is silent. We claim no first. Where the likeness ends: water does not climb out of one bowl into the next without a pump, and real sand banks do not keep a fixed total width.',
});

export const CAST = Object.freeze([
  part('the activity of a cell', 'bowl', 'earth', 'bowls', 'the height of the water in a bowl is the cell\'s part of all the activity',
    'three thrown clay bowls with water at three levels', 'w03.bowl', 'Water cannot climb out of one bowl into the next without a pump; activity is made anew at every step.'),
  part('the shares of the traces', 'canal', 'stone', 'blend', 'the width of a channel is its share of what its bowl sends out',
    'six channels of packed sand, two from every bowl, ending at one width', 'w03.canal', 'A real channel can widen without another growing narrower; shares always add up to one.'),
  part('the number sigma', 'balance', 'brass', 'sigma', 'the side that sinks says whether the group forgets or freezes',
    'a brass balance: twice the leak against twice the gain and the wind', 'w03.balance', 'A balance leans more for more weight; for the end of the group only the side matters.'),
  part('a frozen pattern', 'mud', 'earth', 'frozen', 'a bed that dries before it is level keeps the marks it has at that moment',
    'a bed that dries, darkens and cracks round channels that keep their widths', 'w03.mud', 'Dry mud can be wetted again; here the water is gone for good unless somebody pours.'),
  part('a steady input', 'pitcher', 'earth', 'visitor', 'the thicker the stream over a bowl, the larger its part of the picture',
    'three jugs on posts pouring streams of three widths', 'w03.pitcher', 'A jug runs empty; the theorem needs a picture that never stops for good.'),
]);
