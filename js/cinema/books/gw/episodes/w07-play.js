/**
 * Film w07 of Grossberg's works (book gw), "A movement cut into stills": the screenplay (pure data), its index, credit and cast.
 * Plan: docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2 (w07); study: 10-WAVE1-SYNTHESIS.md. The narration is our own words; every number
 * in a caption is computed (./w07-values.js) from js/core/gw/avalanche.js.
 *
 *   dance    a shadow puppet: every pose is a mix of four key poses
 *   still    one plate keeps one mix: one still, and the dance is gone
 *   row      eight plates round the screen, one lamp that runs past them while the puppet dances
 *   play     nobody dances: the lamp runs alone, and the dance comes back
 *   blur     a lamp whose light lingers: poses run together
 *   spacing  4, 8, 16, 32 stills
 *   perfect  perfect stills step too; plates that learned nothing
 *   choose   the hold: stills, speed and swing
 *   key      blind to the end, unless every plate has a second key
 *   rest     a rest in the dance: one law fills it with noise, one keeps still
 *   song     a songbird's cells; the same poses, more slowly
 *   limits   what is run, what is proved, what is only said
 *   coda     Figure and Ground; next film
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, T4, T5, pose } from './w01-play.js';
import * as V from './w07-values.js';

export { T4, T5, pose };
const DEG = Math.PI / 180; const fr = (look, span) => Object.freeze({ look, span });
export const VIEW = Object.freeze({ o: fr([0, 1.0, 0], 6.0), ow: 15.0, oLook: [0, 0.5, 0], elev: 4 * DEG });
function camOf(n, v) {
  const T = timesOf(n); const dur = durOf(n); const p = pose(v.oLook, v.ow, v.elev);
  return T.flatMap((t, i) => [[i ? t + 1.2 : 0, -0.25], [i === n - 1 ? dur - 1.6 : T[i + 1] + 0.4, 0.25]].map(([at, dx]) => ({ at, ...p, pos: [p.pos[0] + dx, p.pos[1], p.pos[2]], phone: v.o })));
}
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = (o) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { view: VIEW, ...o, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, VIEW) };
};
const badge = (text) => ({ text, up: 0.88 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const E = V.ERRORS.map((e) => V.num(e)); const PF = V.PERFECT.map((e) => V.num(e));

export const PLAY = Object.freeze({
  id: 'w07',
  title: 'A movement cut into stills',
  scenes: [
    sc({ id: 'dance', title: 'A puppet dances', model: badge('our picture: a pose is a mix of four'), beats: [
      B('A shadow puppet dances on a round screen.'),
      B('Every pose it takes is a mix of four key poses.'),
      B('The brighter a key pose, the larger its part.'),
      B('The mix never rests. That is the dance.'),
    ] }),
    sc({ id: 'still', title: 'One still', model: badge('our run: one plate, asked twice'), beats: [
      B('One plate can keep only one mix: one still.'),
      B('Light the plate, and its pose falls on the screen.'),
      B('Light it again: the same pose.'),
      B('The red puppet dances on. One still cannot follow.'),
    ] }),
    sc({ id: 'row', title: 'Eight plates, one lamp', model: badge('our run: the lessons, eight stills'), beats: [
      B('So take eight plates, and one lamp that runs past them.'),
      B('The lamp runs while the puppet dances.'),
      B('Each plate it passes takes the pose of that moment.', 'sampling a movement'),
      B('A plate learns only while the lamp is near.'),
      B('Twelve lessons, and every plate has its pose.'),
    ] }),
    sc({ id: 'play', title: 'The dance comes back', model: badge('our run: only the lamp runs'), beats: [
      B('Now nobody dances. Only the lamp runs.', 'playback'),
      B('Each plate it passes throws its pose on the screen.'),
      B('One after another, the stills give the dance back.', 'avalanche'),
      B('Behind it, in red, the dance as it was.'),
      B(`They nearly agree: a part is off by ${E[1]} on average.`),
    ] }),
    sc({ id: 'blur', title: 'A light that lingers', model: badge('our run: a lamp that fades too slowly'), beats: [
      B('What if the lamp\'s light lingers on a plate?'),
      B('The puppet moves on while the plate still learns.'),
      B('Three red poses fell on one plate. It keeps their blur.'),
      B(`The error grows from ${E[1]} to ${V.num(V.SLACK)}. The light must be short.`),
    ] }),
    sc({ id: 'spacing', title: 'How many stills?', model: badge('our runs: the same dance, more stills'), beats: [
      B('How many stills does a dance need?', 'spacing of samples'),
      B(`With four, black stumbles after red. The error is ${E[0]}.`),
      B(`With eight it is ${E[1]}.`),
      B(`With sixteen stills it is ${E[2]}.`),
      B(`With thirty-two it is ${E[3]}. They almost move as one.`),
    ] }),
    sc({ id: 'perfect', title: 'Perfect stills, empty plates', model: badge('our yardsticks: perfect and empty plates'), beats: [
      B('Even four perfect stills jump from pose to pose.'),
      B(`They miss by ${PF[0]}. Thirty-two perfect ones miss by ${PF[3]}.`),
      B('Plates that learned nothing show one stiff pose.'),
      B(`They miss by ${V.num(V.GREY)}. Every run must beat that.`),
    ] }),
    sc({ id: 'choose', title: 'Catch the dance', model: badge('our hold: a new run for every setting'), hold: { at: 10.0, id: 'choose' }, beats: [
      B('Your turn: set the stills, the speed and the swing.'),
      B('Black is played back. Red is the dance.'),
      B('Bring the error below a tenth.'),
      B('A faster or wider dance needs more stills.'),
    ] }),
    sc({ id: 'key', title: 'It cannot stop', model: badge('our run: the key goes off half way'), beats: [
      B('Once started, the lamp runs to the end, like a ritual.', 'ritual performance'),
      B('It cannot see the screen, so it notices no mistake.'),
      B('Now add a key. A plate works only while it is on.'),
      B('Key off: the lamp runs on, and the screen stays dark.'),
    ] }),
    sc({ id: 'rest', title: 'A rest in the dance', model: badge('our runs: a dance with a rest, two laws'), beats: [
      B('In this dance the puppet leaves for a while.'),
      B('Here the plates must learn to show nothing.'),
      B('One law keeps proportions only. It fills the rest with a stiff pose.'),
      B(`That noise is ${V.num(V.NOISE.ratio)} as strong as the dance.`),
      B(`The other law keeps strength too: only ${V.num(V.NOISE.free)} is left.`),
    ] }),
    sc({ id: 'song', title: 'A songbird', model: badge('our run: the same plates, a slower lamp'), beats: [
      B('In a songbird\'s brain some cells fire once in each song phrase.'),
      B('Each fires at its own moment, like our plates in turn.'),
      B('Cool that part of the brain, and the song slows down.'),
      B('So does our dance when the lamp runs slower: same poses, later.'),
    ] }),
    sc({ id: 'limits', title: 'What we know, and how', model: badge('our run: the dance twice as fast'), beats: [
      B(`Twice as fast, eight stills miss by ${V.num(V.QUICK)}.`),
      B('We scored the pose only, not how dark it is.'),
      B('Proved: one plate learns one steady pose.'),
      B('Said, not proved: closer stills always come closer to the dance.'),
      B('The papers print no limit for the error. Ours are measurements.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', beats: [
      B('Figure: Where is the dance kept? Ground: On no single plate.'),
      B('The plates know the poses. The lamp knows only the order.'),
      B('Together they dance.'),
      B('Next: All at once.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The machine in our own words, from our study of S. Grossberg\'s papers of 1969 to 1972. Open sources: M. Long, D. Jin and M. Fee, Support for a synaptic chain model of neuronal sequence generation (2010, author manuscript, PubMed Central), for cells that fire once in a song phrase, each at its moment; M. Long and M. Fee, Using temperature to analyze temporal dynamics in the songbird motor pathway (2008, author manuscript, PubMed Central), for a cooled brain area that slows the whole song; Wikipedia, The Horse in Motion (CC BY-SA 4.0), for twelve cameras tripped one after another; Stanford CCRMA, The making process of shadow play puppets, for a figure cut in parts, linked at its joints and moved with rods.',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2998755/',
  note: 'No page, figure or run of text of the papers is reproduced, and no photograph. Every number is computed by js/core/gw/avalanche.js. Ours: the puppet, its four key poses, the wheel, the lamp, the dance and all settings. That one source learns one steady pattern is proved in the papers; that closer stills give a better dance is said there without a bound, and here it is measured on a few dances. We claim no first.',
});

export const CAST = Object.freeze([
  part('the moving pattern', 'shadow puppet', 'wax', 'dance', 'the angle of every limb is the mix of four key poses, weighed by the four shares',
    'a jointed shadow puppet: trunk, head, two-part arms and legs', 'w07.puppet', 'A puppet is moved by hands and rods; the pattern in the machine has no joints and no weight.'),
  part('what one source has learned', 'plate', 'wax', 'row', 'the figure on a plate is the pose that stood on the screen while the lamp was near',
    'eight pale plates round the screen, each with a small black figure', 'w07.plate', 'A photographic plate is exposed once; ours learns a little more with each lesson, and it slowly forgets.'),
  part('the one signal that runs', 'lamp', 'brass', 'play', 'the plate that throws its pose on the screen is the one the lamp has just reached',
    'a small oil lamp riding on a brass rail round the wheel', 'w07.lamp', 'A lamp shines all the time; the signal is a short pulse at each source in turn.'),
  part('the row of sources', 'wheel', 'wood', 'spacing', 'the more plates on the wheel, the smaller the error of the dance',
    'a round board that carries 4, 8, 16 or 32 plates', 'w07.wheel', 'A wheel comes round to its start; the row ends with its last source and starts only when it is started.'),
  part('the second key on every source', 'lever', 'brass', 'key', 'with the lever down no plate can throw its pose, though the lamp runs on',
    'one brass lever on a block beside the wheel', 'w07.lever', 'A lever is thrown by a hand outside; in the paper the second key is a signal of arousal.'),
]);
