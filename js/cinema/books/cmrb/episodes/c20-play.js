/**
 * Film c20 of Conscious Mind, Resonant Brain (book cmrb), "Adaptively timed learning": the screenplay (pure data), its index,
 * credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c20) and coverage/s6.json; narration in our own
 * words from phase3/ch15.md. Every number is computed in ./c20-values.js from js/core/cmrb (timing, c20-gates).
 *
 *   ripples             stones of graded size dropped in one pond: a spectrum bridges what no cell can (ch15.A.1-A.3)
 *   missing-plank       two footbridges, one with a gap held by a rope: delay and trace conditioning (ch15.B.1-B.3)
 *   graded-hourglasses  hourglasses of graded size: the Weber law in cells and in the trained sum (ch15.C.1-C.3)
 *   watchdog            a watchdog on a timed leash: expected and unexpected non-occurrences (ch15.G.1-G.3)
 *   tide-gate           a rising tide that floods the lock gate at high water: the timing paradox and START (ch15.H.1-H.3)
 *   archer              an archer who aims at once and releases on a count: three competences (ch15.I.1-I.3)
 *   sluice-blocks       a dam whose timed blocks a teaching stream wears: cerebellar timing (ch15.J.1-J.3)
 *   your-wheels         the hold: set the delay and the lip; Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { cam } from './c20-kit.js';
import * as V from './c20-values.js';
import { phonedAt } from './c04-parts.js';

const { f2, f3, list } = V;
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const SH = [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }, { at: 30.0, dur: 1.0, stagger: 0.2 }];
export const shots = (n) => SH.slice(0, n);
const W = V.WEBER;
/** Our parameters (V.MODEL) said in moments a phone's width holds (dive-kit withModels), changing with the captions at 8.8 and
 *  17.2 s; extra words (under 48 characters) follow from `at`. Every number of V.MODEL is said. */
export const modelSaid = (extra, at = 21.4) => [[0, 'our A = B = I = 1, n = 8, K = 0.3, C = 0.01'], [8.8, 'our D = 40, E = 30, 5 trials'], [17.2, 'our 60 rates, 0.08 to 6 per s'], ...(extra ? [[at, extra]] : [])];

export const PLAY = Object.freeze(keyed({
  id: 'c20',
  title: 'Adaptively timed learning',
  scenes: [
    {
      id: 'ripples', dur: 26, title: 'Stones of every size in one pond',
      beats: [
        { at: 0.4, say: 'CogEM learns what is worth having. It must also learn where and when.' },
        { at: 4.6, say: 'One cell integrates for milliseconds; rewards come seconds later.' },
        { at: 8.8, say: 'For time and for space the answer is one word: a spectrum.', concept: 'spectral timing' },
        { at: 13.0, say: `Ten stones, ten rates: their ripples reach the float from ${f3(V.TEN[9].peak)} to ${f3(V.TEN[0].peak)} s.` },
        { at: 17.2, say: 'Time cells in lateral entorhinal cortex, grid cells in medial: one design.' },
        { at: 21.4, say: 'It recurs in cerebellum, in basal ganglia gating, even in calcium.', concept: 'basal ganglia gating' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.6, 9.4], [0, -0.4, 0], 9.5), cam(13, [0.0, 2.4, 8.8], [0, -0.4, 0], 10), cam(26, [0.2, 2.8, 8.6], [0.2, -0.3, 0], 10.5)], [[0, [-2.15, 0.2, 0], 5.9], [13.6, [3.0, 0.2, 0], 4.6], [21.6, [-2.15, 0.2, 0], 5.9]]),
      shots: shots(6),
      model: { text: modelSaid('our float reads the gated signals f(x)·y'), up: 0.86 },
    },
    {
      id: 'missing-plank', dur: 26, title: 'A bridge with a missing plank',
      beats: [
        { at: 0.4, say: 'Delay conditioning: the cue is still on when the reward arrives.' },
        { at: 4.6, say: 'Trace conditioning: the cue ends first, and an empty gap follows.', concept: 'trace conditioning' },
        { at: 8.8, say: 'Amnesics with hippocampal damage, like HM, learn delay but never trace.' },
        { at: 13.0, say: 'Awareness helps trace learning only. Clark and Squire: declarative memory.' },
        { at: 17.2, say: 'nSTART: a timed hippocampal loop need only bridge the gap.' },
        { at: 21.4, say: 'After training, hippocampal bursts consolidate the bridge into cortex.', concept: 'consolidation' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.4, 9.8], [0, -0.4, 0], 10), cam(13, [0.6, 1.8, 9.2], [0.4, -0.4, 0], 10), cam(26, [0.0, 1.6, 9.8], [0, -0.4, 0], 10.5)], [[0, [-0.93, 0.2, 0], 8.2]]),
      shots: shots(6),
    },
    {
      id: 'graded-hourglasses', dur: 34, title: 'Hourglasses of graded size',
      beats: [
        { at: 0.4, say: 'Smith 1968: the later the puff, the later and broader the blink.' },
        { at: 4.6, say: 'The Weber law of timing: spread grows in proportion to peak time.', concept: 'Weber law of timing' },
        { at: 8.8, say: `Each site alone: slower means later, wider, lower; ratios ${f2(V.FIVE[0].ratio)} to ${f2(V.FIVE[4].ratio)}.` },
        { at: 13.0, say: 'Nowak and Berger 1992: dentate cells, the faster ones earlier and higher.' },
        { at: 17.2, say: `The trained sum peaks at ${list(W.map((r) => r.peak))} s.` },
        { at: 21.4, say: `Widths ${list(W.map((r) => r.fwhm))} s: in proportion, roughly.` },
        { at: 25.6, say: `Train at 0.4 and 1.2 s: two peaks, ${f3(V.TWO_PEAKS[0][0])} and ${f3(V.TWO_PEAKS[1][0])} s.` },
        { at: 29.8, say: 'MacDonald 2011: time cells tile the delay, wider as they come later.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.9, 10.2], [0, 0.0, 0], 10.5), cam(17, [0.4, 1.0, 9.8], [0.2, 0.1, 0], 10.5), cam(34, [0.0, 1.0, 10.4], [0, 0.1, 0], 11)], [[0, [-2.42, -1.2, 0], 5.8], [13.7, [2.7, 0.7, 0], 4.2], [17.9, [-2.2, 0.1, 0], 5.4], [22.1, [2.75, 0.6, 0], 4.2], [26.3, [-2.2, 0.1, 0], 5.4]]),
      shots: shots(8),
      model: { text: modelSaid(), up: 0.86 },
    },
    {
      id: 'watchdog', dur: 30, title: 'A watchdog on a timed leash',
      beats: [
        { at: 0.4, say: 'Rewards come late. An animal that cannot wait starves exploring.' },
        { at: 4.6, say: 'One that waits for food that never comes starves in place.' },
        { at: 8.8, say: 'An early parcel must still be seen and eaten: matching is never blocked.' },
        { at: 13.0, say: 'A mismatch frees the orienting system; a timed leash holds it back.', concept: 'timed inhibition of the orienting system' },
        { at: 17.2, say: `Our toy, trained at ${V.START_ISI} s: quiet from ${f3(V.WIN.start)} to ${f3(V.WIN.end)} s.` },
        { at: 21.4, say: `Nothing at ${V.PROBES[2].t} s: unexpected. Reset, frustration, exploration.` },
        { at: 25.6, say: 'The caption of Fig 15.14 says expected twice; the second is unexpected.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 9.6], [0, 0.0, 0], 10), cam(15, [0.4, 1.2, 9.2], [0.3, 0.0, 0], 10), cam(30, [0.0, 1.1, 9.8], [0, 0.0, 0], 10.5)], [[0, [-2.9, 0.2, 0], 4.6], [17.6, [2.6, 0.2, 0], 5.6], [21.6, [-2.9, 0.2, 0], 4.6], [25.4, [2.6, 0.2, 0], 5.6]]),
      shots: shots(7),
      model: { text: [[0, 'our toy of START\'s balance: reset iff'], [8.8, 'our mismatch 1 − 10·R(t)/Rₚₑₐₖ > vigilance 0.5']], up: 0.86 },
    },
    {
      id: 'tide-gate', dur: 30, title: 'A tide that floods the gate at high water',
      beats: [
        { at: 0.4, say: 'The paradox: release the response on time, yet guard the whole wait.' },
        { at: 4.6, say: 'A sharp signal leaves the start unguarded; a flat one fires early.' },
        { at: 8.8, say: 'One signal must be there all along and largest at the end.' },
        { at: 13.0, say: `Trained at 0.4 s: R is ${f3(V.R02)} at 0.2 s, ${f3(V.RUN04.amp)} at ${f3(V.RUN04.peak)} s.` },
        { at: 17.2, say: 'So the Weber law is no flaw of the clock: it is the solution.' },
        { at: 21.4, say: 'START: inhibit orienting, sustain motivated attention, peak when the reward is due.', concept: 'START' },
        { at: 25.6, say: 'Its predicted marker is the CNV; delayed non-match needs hippocampus too.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.2, 9.8], [0, -0.2, 0], 10), cam(15, [0.5, 1.6, 9.2], [0.3, -0.2, 0], 10), cam(30, [0.0, 1.4, 10.0], [0, -0.2, 0], 10.5)], [[0, [-2.25, -0.5, 0], 5.0], [13.7, [2.6, 0.05, 0], 4.6]]),
      shots: shots(7),
      model: { text: modelSaid(), up: 0.86 },
    },
    {
      id: 'archer', dur: 26, title: 'Aim at once, release on the count',
      beats: [
        { at: 0.4, say: 'Thompson 1987: conditioned fear in hippocampus, the timed blink in cerebellum.' },
        { at: 4.6, say: 'Attention must be fast: amygdala to orbitofrontal cortex in a flash.' },
        { at: 8.8, say: 'But once value is complete, the action could fire at once.' },
        { at: 13.0, say: 'So the read-out is timed downstream, in the cerebellum.' },
        { at: 17.2, say: 'Three competences: fast attention, timed responding, timed persistence and orienting inhibition.' },
        { at: 21.4, say: 'Each needs the others: untimed, the first distraction resets the plan.' },
      ],
      camera: phonedAt([cam(1.6, [-1.0, 1.0, 9.0], [-0.4, 0.0, 0], 10), cam(13, [0.6, 1.4, 9.4], [0.2, 0.0, 0], 10), cam(26, [0.0, 1.2, 9.8], [0, 0.0, 0], 10.5)], [[0, [-3.25, 0.2, 0], 3.9], [13.4, [0.3, 0.2, 0], 4.8], [17.4, [1.4, 0.2, 0], 5.4]]),
      shots: shots(6),
    },
    {
      id: 'sluice-blocks', dur: 30, title: 'A dam with blocks worn by a teaching stream',
      beats: [
        { at: 0.4, say: 'Purkinje cells hold the deep nuclei shut, all the time.' },
        { at: 4.6, say: 'Each parallel fibre synapse swells at its own delay after the cue.' },
        { at: 8.8, say: 'Climbing fibres bring the US: blocks swollen then are worn down.', concept: 'cerebellar adaptive timing' },
        { at: 13.0, say: `Our toy, trained at ${V.CB_ISI} s: the gap opens; response peaks at ${f3(V.CB.peak)} s.` },
        { at: 17.2, say: `Cut the cerebellar cortex: the response starts at ${f3(V.CB_ABL.onset)} s. Premature.` },
        { at: 21.4, say: 'The rates: mGluR calcium release, predicted in 1996, found from 1998.' },
        { at: 25.6, say: 'The same spectrum cancels expected dopamine bursts, and leaves dips.', concept: 'dopamine bursts and dips' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.6, 9.8], [0, 0.0, 0], 10), cam(15, [0.4, 0.4, 9.2], [0.2, 0.0, 0], 10), cam(30, [0.0, 0.7, 10.0], [0, 0.0, 0], 10.5)], [[0, [-2.5, 0.2, 0], 5.4], [13.4, [2.75, 0.2, 0], 5.0], [17.4, [-2.5, 0.2, 0], 5.4], [21.6, [2.75, 0.2, 0], 5.0]]),
      shots: shots(7),
      model: { text: [[0, 'our toy: Purkinje P = 1 − R(t)/Rₚₑₐₖ'], [13.0, 'our toy: nuclei 0.05·dn/dt = −n + (1 − P)']], up: 0.86 },
    },
    {
      id: 'your-wheels', dur: 22, title: 'Set the delay yourself',
      beats: [
        { at: 0.4, say: 'Your wheels: set the delay and the steepness of every lip.' },
        { at: 4.4, say: 'Make the spectrum time a long delay: peak within a tenth of it.' },
        { at: 8.4, say: 'Five showers of gold, then the cue alone: watch the sum.' },
        { at: 13.4, say: 'Figure: so the brain keeps time without any clock at all?' },
        { at: 16.8, say: 'Ground: a choir of rates, and learning picks the voices. Next: c21.' },
      ],
      camera: phonedAt([cam(1.6, [-0.6, 0.8, 9.8], [-0.6, 0.1, 0], 10), cam(22, [-0.6, 0.8, 9.9], [-0.6, 0.1, 0], 10)], [[0, [-1.6, 0.2, 0], 7.2], [4.6, [3.15, 0.2, 0], 5.0], [10.4, [-2.3, 0.2, 0], 6.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.6, dur: 1.0, stagger: 0.2 }, { at: 13.6, dur: 1.0, stagger: 0.2 }],
      model: { text: modelSaid(), up: 0.86 },
      hold: { at: 11.2, id: 'wheels' },
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 15; on Wikipedia, classical conditioning, eyeblink conditioning, cerebellum and time cells (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Eyeblink_conditioning',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The laws are the book\'s Figs 15.7-15.13; the book prints no parameter values, so every number is computed by js/core/cmrb (timing, c20-gates) with our parameters, labelled on screen; START\'s balance and the cerebellar gate are our toys.',
});

export const CAST = Object.freeze([
  part('the spectrum bridging long intervals', 'ripple', 'water', 'ripples',
    'a population of cells at graded rates, each responding briefly, together covering seconds', 'ripples of stones of graded size reaching one float at staggered times',
    'c20.ripples', 'Ripples spread by physics and add by themselves; in the brain the weight of each cell in the sum is learned.'),
  part('the timed bridge of trace conditioning', 'rope', 'thread', 'missing-plank',
    'a timed hippocampal signal carrying the resonance across the trace interval', 'a rope held taut across the gap in a footbridge',
    'c20.missing-plank', 'The rope stands for a timed signal, not for a memory of the episode; it is not an object that stays.'),
  part('the spectrum of rates', 'hourglass', 'sand', 'graded-hourglasses',
    'sites at graded rates whose signals end later and spread wider as the rate falls', 'hourglasses of graded size flipped together, the large ones ending late with a soft end',
    'c20.graded-hourglasses', 'Real cells rise and fall; an hourglass shows only the timing and the spread of its end.'),
  part('timed inhibition of reset', 'leash', 'iron', 'watchdog',
    'the adaptively timed inhibition of the orienting system from the value representation', 'a leash drawn tight on schedule over a pulley, holding a watchdog quiet',
    'c20.watchdog', 'No dog in the brain: the orienting system is a population whose net input is the sum on the dial.'),
  part('the timed response', 'tide', 'water', 'tide-gate',
    'the summed spectral response, present from the cue and largest at the expected time', 'a tide rising from the horn that floods the lock gate only at high water',
    'c20.tide-gate', 'Tides are periodic and global; the timed response is triggered anew by each cue and belongs to it alone.'),
  part('three competences', 'bow', 'wood', 'archer',
    'fast motivated attention, timed responding and timed persistence of attention together', 'an archer whose eye snaps to the target, who holds the draw and releases on a count',
    'c20.archer', 'There is no archer: the three parts are different brain circuits working together.'),
  part('cerebellar timing', 'sluice gate', 'wood', 'sluice-blocks',
    'parallel fibre synapses depressed where their delayed calcium meets the climbing fibre teaching signal', 'a dam whose wooden blocks swell in turn and are worn by a teaching stream',
    'c20.sluice-blocks', 'LTD looks like wear here, but LTP restores unused blocks; and blocks do not swell by calcium.'),
]);
