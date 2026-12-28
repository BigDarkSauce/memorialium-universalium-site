/**
 * Film w05 of Grossberg's works (book gw), "Five walkers in the snow": the screenplay (pure data), its index, credit and cast.
 * Plan: docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2 (w05); study: 10-WAVE1-SYNTHESIS.md section 4.3 (last part). The
 * narration is our own words; every number in a caption is computed (./w05-values.js) from js/core/gw/averages.js.
 *
 *   slope    the sheet of glass alone: the mean of a class rises by one fifth, evenly
 *   five     the field under it: five walkers, five leaps at trials 2, 4, 6, 8, 10
 *   fifth    the mean set on the field as a walker of glass: it goes through the ditch, where nobody ever stood
 *   crowds   how many crowds draw this slope: 120, 3,840, and 22 million when they may climb by fifths over a plank
 *   scale    the reverse: four closed jars on a balance, the mean the same after 1, 3 and 30 lessons
 *   jars     the same jars of glass: the right one holds 0.27, then 0.38, then 1.00
 *   window   one lamp watched alone: its dips look like its own doing, and are the work of a row
 *   measure  what to measure instead: line the tracks up at the jump; the care this needs; the open debate
 *   choose   the hold: keep the slope, change every walker
 *   coda     Figure and Ground; next film
 */
import { indexOf, part } from '../../../dive-kit.js';
import { timesOf, durOf, camOf, T4, T5, T6 } from './w01-play.js';
import * as V from './w05-values.js';

export { T4, T5, T6 };
const DEG = Math.PI / 180; const fr = (look, span) => Object.freeze({ look, span });
const first = { dur: 1.4, stagger: 0.6, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = (o) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: b.at, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, o.pat ?? 's'.repeat(n), o.view) };
};
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });

/** Views in w01's terms: o the glass, s everything. The desktop look stands lower than the phone's, because the caption lies over the picture's foot. */
export const VIEW = Object.freeze({
  field: { sFr: fr([0, -0.7, -0.2], 7.0), sLook: [0, -1.3, 0.2], sw: 12.8, elev: 32 * DEG },
  pane: { o: fr([0, -0.6, -1.2], 6.8), ow: 9.0, sFr: fr([0, -0.7, -0.2], 7.0), sLook: [0, -1.22, 0.2], sw: 12.8, elev: 32 * DEG },
  scale: { sFr: fr([0, -0.8, 0], 5.2), sLook: [0, -0.86, 0], sw: 7.6, elev: 12 * DEG },
  window: { sFr: fr([0, -0.7, 0], 6.8), sLook: [0, -0.95, 0], sw: 9.2, elev: 20 * DEG },
});
const [R1, R3, R30] = V.RUNS;

export const PLAY = Object.freeze({
  id: 'w05',
  title: 'Five walkers in the snow',
  scenes: [
    sc({ id: 'slope', title: 'A straight slope', view: VIEW.pane, pat: 'oooos', model: 'our picture: a class of five, ten trials', beats: [
      B('A class of five is learning one word. This glass shows their mean.', 'average curve'),
      B('After every second trial it has gained one fifth.'),
      B('A straight slope, from nobody to all.'),
      B('So each of them improved a little every time. Or so it seems.'),
      B('Now the fog lifts from the field where they learned.'),
    ] }),
    sc({ id: 'five', title: 'Five tracks', view: VIEW.field, model: 'our picture: jumps at trials 2, 4, 6, 8, 10', beats: [
      B('Five walkers stand before a ditch. On the far side, the word is known.'),
      B('Follow one of them: every trial leaves one pair of prints.', 'single learner'),
      B('At trial 2 the red one jumps, and stays across.', 'jump'),
      B('Amber jumps at 4, green at 6, blue at 8, violet at 10.'),
      B('Five tracks, and in each of them a single leap.'),
      B('And from these leaps the glass has drawn its even slope.'),
    ] }),
    sc({ id: 'fifth', title: 'Nobody at one fifth', view: VIEW.field, model: 'our picture: the mean of the five places', beats: [
      B('Now put the mean itself on the field: a walker of glass.'),
      B('At trial 2 one of five has crossed. The mean stands at one fifth.'),
      B('One fifth of the way over is in the ditch.'),
      B('On it goes, through places where nobody ever stood.'),
      B('The slope is true of the class, and of no one in it.'),
    ] }),
    sc({ id: 'crowds', title: 'How many crowds?', view: VIEW.field, model: 'our count: five named walkers, all cases', beats: [
      B('Another class: red and violet have traded trials. The slope stays.'),
      B(`With jumps at 2, 4, 6, 8, 10, there are ${V.COUNT_TEXT.even} such crowds.`),
      B(`Let them jump at odd trials too: ${V.COUNT_TEXT.any} crowds.`),
      B('Lay a plank, and let them also climb by fifths: 22 million.'),
      B('The glass says how much is known. Not by whom, nor how it came.'),
    ] }),
    sc({ id: 'scale', title: 'The scale that does not move', view: VIEW.scale, model: 'our run: the 1968 machine, 1, 3, 30 lessons', beats: [
      B('Now the reverse. Four closed jars share the answer of one sender.'),
      B(`Test it after one lesson: the mean answer of the jars is ${R1.text}.`),
      B(`After three lessons, ${R3.text}. After thirty, ${R30.text}.`),
      B('Judged by its mean, this learner has learned nothing.'),
      B('And no test will help: learning does not occur in the mean\'s own law.'),
    ] }),
    sc({ id: 'jars', title: 'Inside the jars', view: VIEW.scale, model: 'our run: the 1968 machine, 1, 3, 30 lessons', beats: [
      B('Take jars of glass, and ask again.'),
      B(`After one lesson the right jar holds ${R1.shareText} of the answer.`, 'hidden change of shares'),
      B(`After three it holds ${R3.shareText}. After thirty, ${R30.shareText}.`),
      B('The water went from jar to jar. A scale cannot feel that.'),
      B('All the learning was in the dividing. A total does not show that.'),
    ] }),
    sc({ id: 'window', title: 'One window', view: VIEW.window, model: 'our row of lamps; the warning is from 1964', beats: [
      B('A watcher sees one lamp through one window.'),
      B('It flares, then dims three times. Surely it dims itself?'),
      B('Take the wall away: a wave of light runs along a row.'),
      B('Lamps farther back throw snowballs at the last one. The farthest lands last.'),
      B('Send a slower wave, and the dips move. A lamp\'s own dips would not.'),
      B('One place, watched alone, can fit the wrong story.'),
    ] }),
    sc({ id: 'measure', title: 'What to measure instead', view: VIEW.field, model: 'our picture: tracks set by their own jump', beats: [
      B('Do not average the trials. Follow each walker, and note the jump.', 'what to measure instead'),
      B('Slide the tracks until the five leaps stand in one line.'),
      B('Now the mean is a cliff: nothing before the jump, all after it.'),
      B('With care: a rule that looks for jumps can sharpen the cliff.'),
      B('Do real learners jump? The experiments are still argued over.'),
      B('This field proves nothing about them. It shows what a mean can hide.'),
    ] }),
    sc({ id: 'choose', title: 'Same slope, other walkers', view: VIEW.field, model: { text: 'our hold: one jump each, trials 2 to 10', up: 0.9 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Your turn: choose the trial at which each walker jumps.'),
      B('The glass draws the mean at once.'),
      B('Keep the slope, and give every walker another trial.'),
      B(`One slope, five new tracks: there are ${V.WINS} ways to do it.`),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.field, beats: [
      B('Figure: so the class learned smoothly? Ground: the class did. Who else?'),
      B('A mean can move where nobody moves so.'),
      B('And it can stand still while everything inside it changes.'),
      B('Next: The weakest span.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The ideas in our own words, from our study of S. Grossberg\'s papers: the learner followed through time (Embedding fields: a theory of learning with physiological implications, 1969), the average that obeys a linear law (1968) and the warning about one recorded point (The Theory of Embedding Fields, 1964). Open sources: C. R. Gallistel, S. Fairhurst and P. Balsam, The learning curve (PNAS 2004, PMC516535), for smooth group curves over abrupt single ones and for the measure they put in its place, each subject\'s own moment of onset; J. D. Smith and S. W. Ell, One giant leap for categorizers (PLoS ONE 2015, CC BY, PMC4558046), for curves lined up at the jump, and for the warning that the lining up can itself sharpen a step; H. L. Roediger and K. M. Arnold, The one-trial learning controversy and its aftermath (2012, PMC4989509), for a debate that faded and was never settled; Y. Donner and J. L. Hardy, Piecewise power laws in individual learning curves (2015, PMC4577530), for single curves with both slow gains and breaks; Amusing Planet, Raised footprints in snow, for prints that press the snow hard and so outlast it; Wikipedia, Weighing scale (CC BY-SA 4.0), for a beam with equal arms, hung pans and a sharp pivot.',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC516535',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/averages.js. Ours: the field, the five trials, the counts of crowds, the jars and the row of lamps. That real learners jump is a debated finding of experiments and is not proved here; the film shows only what a mean can hide. Where the likeness ends: a walker leaves one print a trial, a learner leaves only answers, right or wrong; and the scale says the mean of one test, not of a life.',
});

export const CAST = Object.freeze([
  part('the average curve', 'pane', 'glass', 'slope', 'each print on the glass is the mean of the five places under it, after every second trial',
    'a sheet of glass in a wooden frame behind the field, with prints of gold', 'w05.pane', 'A real sheet of glass would show the field behind it; a mean shows nothing of what it was made from.'),
  part('a single learner', 'footprints', 'snow', 'five', 'one pair of prints is one trial: on the near bank not yet known, on the far bank known, and nothing between',
    'five tracks pressed in two banks of snow with a ditch between them', 'w05.track', 'A track shows every step; of a real learner one sees only answers, and a lucky guess looks like knowing.'),
  part('the five who learn', 'chess pieces', 'wood', 'five', 'each figure stands, then leaps once at a trial of its own; to trade trials changes the figures and not the slope',
    'five figures turned in wood, each in its own colour', 'w05.crowds', 'A turned figure jumps when we say so; why a learner gets it at one trial and not another is not told here.'),
  part('a mean that cannot see learning', 'balance', 'brass', 'scale', 'the pan holds the whole answer, so the beam stays level however the four jars share it',
    'a beam balance: four jars in one pan, one weight in the other', 'w05.scale', 'The balance weighs one total; the mean here is of a test that dies away, taken at its highest moment.'),
  part('one place watched alone', 'lantern', 'brass', 'window', 'the last lamp dims when a snowball from a lamp farther back lands, which looks like its own doing',
    'a row of oil lamps on posts, seen first through one window in a wall', 'w05.window', 'A snowball lands once and melts; a brake in the model is a graded signal that lasts as long as its sender\'s.'),
]);
