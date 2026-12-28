/**
 * Film w02 of Grossberg's works (book gw), "Bells of a stopped tower": the screenplay (pure data), its index, credit and cast.
 * Plan: docs/rebuild/grossberg-study/11-PALACE-PLAN.md section 2 (w02); study: 10-WAVE1-SYNTHESIS.md 1.5 and 2.1. The narration is
 * our own words; every number in a caption is computed (./w02-values.js) from js/core/gw/shares.js.
 *
 *   tower    one baton, one wire, four bells: an outstar; a sleeve of wax on each clapper is the trace
 *   mosaic   dawn and noon: the light changes, the parts do not
 *   settle   twelve pulls: too long wears down, too short grows; the chord
 *   stop     forty units of silence: sizes to 0.135, the strip of shares unmoved
 *   factor   why: a common factor cancels
 *   pull     one pull: the same chord, tiny, inside the outline of the old one
 *   loud     who makes it loud: dividing by the sum, and what it costs
 *   rest     a tune with a rest: 0.92 where silence was meant, against 0.02 and 0.04
 *   fair     the hypothesis: one rate for every sleeve; rain on one
 *   choose   the hold: how long, and the second sleeve's own weather
 *   coda     Figure and Ground; next film
 */
import { indexOf, part } from '../../../dive-kit.js';
import { T4, T5, T6, timesOf, durOf, pose, camOf } from './w01-play.js';
import * as V from './w02-values.js';

export { T4, T5, T6, pose };
const DEG = Math.PI / 180; const fr = (look, span) => Object.freeze({ look, span });
export const SLATE_X = 3.2;
export const VIEW = Object.freeze({
  tower: { o: fr([-1.55, -0.6, 0], 6.0), ow: 7.0, elev: 10 * DEG, sLook: [0.65, -0.55, 0], sw: 10.6, sFr: fr([SLATE_X, -0.75, -0.3], 3.5) },
  mosaic: { o: fr([-1.75, -0.55, 0], 5.6), ow: 7.0, elev: 10 * DEG },
});
const first = { dur: 1.4, stagger: 0.3, lift: 0.8 }; const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const sc = (o) => {
  const n = o.beats.length; const T = timesOf(n); const beats = o.beats.map((b, i) => ({ ...b, at: T[i] }));
  return { ...o, beats, dur: durOf(n), shots: beats.map((b, i) => ({ ...(i ? step(b.at) : { at: 0, ...first }), key: `${o.id}#${i}` })), camera: camOf(n, o.pat, o.view) };
};
/** The badge stands above the words over the beam. */
const badge = (text) => ({ text, up: 0.84 });
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });

export const PLAY = Object.freeze({
  id: 'w02',
  title: 'Bells of a stopped tower',
  scenes: [
    sc({ id: 'tower', title: 'One lever, many bells', view: VIEW.tower, pat: 'oooooo', model: badge('our tower: the wax stands for the trace'), beats: [
      B('A tower of four bells, and one wooden lever.'),
      B('The bells never swing: as in a carillon, they are bolted to a beam.'),
      B('Pull the lever: one wire draws every clapper to its bell.'),
      B('One sender, many receivers. In 1968 this shape is called an outstar.', 'outstar'),
      B('Each clapper wears a sleeve of wax: the trace of its link.'),
      B('More wax, a heavier blow, a wider ring of sound.'),
    ] }),
    sc({ id: 'mosaic', title: 'The same picture, dawn and noon', view: VIEW.mosaic, pat: 'ooooo', model: badge('our mosaic: twenty tiles, four colours'), beats: [
      B('At dawn a little light falls on a mosaic of twenty tiles.'),
      B('At noon there is four times as much. The picture is the same.'),
      B('Eight tiles of twenty are sky: 40 percent, in any light.', 'pattern variables'),
      B('Clouds pass. The light jumps; the parts stand still.'),
      B('The tower is to learn the parts, not the light.'),
    ] }),
    sc({ id: 'settle', title: 'Twelve pulls', view: VIEW.tower, pat: 'oooooo', model: badge('our run: twelve pulls under a flickering light'), beats: [
      B('Before the lesson the wax is wrong: too long here, too short there.'),
      B('Light the mosaic and pull the lever, again and again.'),
      B('A sleeve that is too long wears down. One too short grows.'),
      B('The lower strip shares out the wax. It walks toward the mosaic\'s strip.'),
      B(`After twelve pulls no share is off by more than ${V.OFF}.`),
      B('The tower now holds one chord: four bells in fixed parts.'),
    ] }),
    sc({ id: 'stop', title: 'The tower stops', view: VIEW.tower, pat: 'ooooo', model: badge('our run: free fading, rate 0.05 for every sleeve'), beats: [
      B('Then the tower stops. Nobody pulls for forty units of time.'),
      B('The wax wears away, and every sleeve loses the same part.', 'fair fading'),
      B(`Of each sleeve ${V.LEFT} is left. The bare iron shows the rest.`),
      B('Now look at the strip below: it has not moved.'),
      B('The sizes fell together, so the shares stood still.'),
    ] }),
    sc({ id: 'factor', title: 'What cancels', view: VIEW.tower, pat: 'osss', model: badge('our figures, from the same run'), beats: [
      B('Why did nothing happen to the shares?'),
      B('A share is one sleeve divided by all the wax there is.'),
      B(`Silence multiplies both by ${V.LEFT}: above the line, and below it.`, 'common factor'),
      B(`A common factor cancels: ${V.SHARE2.before} before, ${V.SHARE2.after} after.`),
    ] }),
    sc({ id: 'pull', title: 'One pull, long after', view: VIEW.tower, pat: 'ooooo', model: badge('our run: one pull, answers against the old ones'), beats: [
      B('Long after, somebody pulls the lever once.'),
      B(`A whisper: every bell sounds at ${V.WHISPER} of its old loudness.`),
      B('The thin outlines are the old sound; the small rings are the new.'),
      B('Yet the second bell is still four times the third.'),
      B('It is the same chord, only small.'),
    ] }),
    sc({ id: 'loud', title: 'Who makes it loud?', view: VIEW.tower, pat: 'ooooo', model: badge('our run: two laws on the same wax'), beats: [
      B('A whisper keeps the chord. Who can make it loud again?'),
      B('Divide each sleeve by all the wax. Then time drops out.', 'ratio of traces'),
      B('But now every clapper must know the wax on all the others.'),
      B('The law of 1967 sends this ratio: the chord is back at full strength.'),
      B('Later laws send only the trace. Something else must compare.'),
    ] }),
    sc({ id: 'rest', title: 'A tune with a rest in it', view: VIEW.tower, pat: 'oooooo', model: badge('our run: twelve lessons of one tune, three laws'), beats: [
      B('A harder lesson: a tune with a rest in the middle.'),
      B('Three laws play it back. First, all three sound.'),
      B('Now comes the rest. Here nothing should be heard.'),
      B(`If shares are sent, ${V.NOISE[0]} of the loudness goes on: noise.`),
      B('Shares always add up to one, so a ratio cannot say nothing.', 'silence inside a pattern'),
      B(`If the trace itself is sent, ${V.NOISE[1]} and ${V.NOISE[2]} remain: almost silence.`),
    ] }),
    sc({ id: 'fair', title: 'If the fading is fair', view: VIEW.tower, pat: 'ooooo', model: badge('our run: the second sleeve fades twice as fast'), beats: [
      B('All this hangs on one if: every sleeve fades at the same rate.'),
      B('That is a hypothesis of the theory, not a thing shown here.'),
      B('Let rain fall on the second sleeve alone: it fades twice as fast.'),
      B(`After forty units its share is ${V.SHARE2.rained} percent, no longer 40.`),
      B('Unfair fading bends the chord itself. No division can mend that.'),
    ] }),
    sc({ id: 'choose', title: 'Stop the tower yourself', view: VIEW.tower, pat: 'oooo', model: { text: 'our hold: the lever is pulled for you', up: 0.9 }, hold: { at: 10.0, id: 'choose' }, beats: [
      B('Your turn: let the tower stand as long as you like.'),
      B('Give the second sleeve its own weather, and see the chord bend.'),
      B('Then find a whisper that is still the right chord.'),
      B('Time takes the size. Only unfairness takes the pattern.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', view: VIEW.tower, pat: 'oooo', beats: [
      B('Figure: the bells are almost dumb. Ground: then listen to the parts.'),
      B('The size fades. The proportions stay, if the fading is fair.'),
      B('And a whisper needs somebody who compares.'),
      B('Next: Three bowls, no visitor.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The outstar and its lasting shares in our own words, from our study of S. Grossberg\'s papers of 1967, 1968 and 1970. Open sources: M. Carandini and D. Heeger, Normalization as a canonical neural computation (2011, PubMed Central), for a division by a pool of other cells, which made the maker of ratios a separate scene with a cost; G. Turrigiano, The self-tuning neuron (2008, PubMed Central), for scaling that keeps the relative strength of synapses and for the local exceptions to it, which made fairness a scene that can fail; Wikipedia, Compositional data (CC BY-SA 4.0), for parts of a whole that keep their ratios and lose their total, which gave the strip that is always full; Guild of Carillonneurs in North America, questions about carillons, for bells bolted to beams, a clapper resting close to the wall, the wire and the crank; Essential Vermeer, The carillon, for wooden batons and the crank that turns a downward pull into a sideways one.',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3273486/',
  note: 'No page, figure or run of text of the papers is reproduced. Every number is computed by js/core/gw/shares.js. Ours: the tower, the wax, the strips, the mosaic, the settings (fading 0.05, forty units, twelve pulls) and the word fair. Fairness, one fading for every link, is a hypothesis of the theory. A clock of units is not a clock of years. We claim no first. Where the likeness ends: a real clapper is iron and is not taught by its blows, and in a real carillon each bell has its own baton, while here one lever draws them all.',
});

export const CAST = Object.freeze([
  part('one sender of many links', 'lever', 'wood', 'tower', 'one pull reaches every bell at once: one cell that sends to many',
    'a wooden baton, a crank and one wire hitched to four clappers', 'w02.lever', 'In a carillon every bell has a lever of its own; here one lever plays the whole chord.'),
  part('a still pattern', 'mosaic', 'stone', 'mosaic', 'a colour\'s part of the tiles is its part of the pattern; the light on all of them is the size',
    'twenty stone tiles in four colours on a wooden stand', 'w02.mosaic', 'Tiles lie next to each other; the law knows no neighbours and would learn them shuffled as well.'),
  part('the traces', 'wax', 'wax', 'stop', 'the length of a sleeve is the size of its trace, its part of all the wax is the share',
    'sleeves of wax on iron clappers, over a strip of four tiles', 'w02.wax', 'Wax is lost to the air or the floor; a trace only gets smaller, and nothing is found below it.'),
  part('the answer to a cue', 'bell', 'brass', 'pull', 'the wider the ring round a bell, the stronger that receiver answers',
    'four bells bolted to a beam, with rings of sound', 'w02.bell', 'Bells differ in pitch, and that is how we hear a chord; receivers differ only in how strongly they answer.'),
]);
