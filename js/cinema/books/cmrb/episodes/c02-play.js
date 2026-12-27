/**
 * Station c02 of Conscious Mind, Resonant Brain, "The birth of brain theory and the equations of memory": the screenplay
 * (pure data), its index, credit and cast. Chapter 2 (A, B, F to I, N) in our own words (docs/rebuild/cmrb-study/phase3/ch02.md);
 * no sentence or figure of the book is copied. The argument, in order:
 *   1. delta: the physicists who were also psychologists; Mach bands from lateral inhibition (computed); physics leaves with
 *      the ready mathematics, psychology is left with data.
 *   2. three-ns: a dye-works under noon and dusk light; ratios to the mean survive the light (nonlocal, nonlinear), and the
 *      eye retunes (nonstationary).
 *   3. arrow-of-time: footprints in wet sand; one list A, B, C: the forward trace beats the backward one (computed).
 *   4. bow: a row of bells; our eight-item toy bows its errors; what does not happen after the last item shapes the past.
 *   5. chunks: domino chains and blocks; the functional stimulus; all 729 six-item lists counted.
 *   6. two-traces: lanterns and directed threads (STM and LTM traces, gated steepest descent); the case of HM.
 *   7. three-clocks: three gears at three rates, gates that multiply, the Additive and Shunting Models.
 *   8. coda: the three laws on three tablets; Figure and Ground; next station.
 */
import { indexOf, part } from '../../../dive-kit.js';
import { at } from './c02-kit.js';
import { phonedAt } from './c04-parts.js';

export const HOME = Object.freeze({ pos: [0, 0.7, 10.2], look: [0, 0.2, 0] });
const home = (t) => at(t, HOME.pos, HOME.look, 7.2);

const SCRIPT = {
  id: 'c02',
  title: 'The birth of brain theory and the equations of memory',
  scenes: [
    {
      id: 'delta', dur: 30, title: 'When physicists were also psychologists',
      beats: [
        { at: 0.4, say: 'Helmholtz, Maxwell and Mach studied light, and the eye that sees it.' },
        { at: 4.6, say: 'Physics took the mathematics that was ready: algebra, Riemann\'s geometry, matrices.' },
        { at: 9.4, say: 'Psychology: a busy marsh, a century of data, and no banks to hold it.' },
        { at: 14.2, say: 'Mach\'s bands: stripes we see at a ramp\'s corners, absent from the light.' },
        { at: 19.0, say: 'Lateral inhibition: each cell is dimmed by its brighter neighbours.' },
        { at: 23.4, say: 'Our network, fed a smooth ramp: a dark band below, a bright one above.' },
      ],
      camera: phonedAt([home(0), at(6, [0, 3.6, 8.6], [0, -1.2, 0], 7.2), at(13, [0, 3.2, 8.8], [0, -1.0, 0.2], 7.2), at(17, [0.3, 0.9, 9.0], [0.3, 0.6, 0], 7.2), at(26, [0, 0.8, 9.4], [0, 0.4, 0], 7.2), home(30)], [[0, [0.1, -1.6, -2.2], 4.6], [5.3, [-2.5, -1.2, 0.9], 5.2], [10.1, [2.2, -1.4, 0.6], 4.4], [14.9, [0, -0.7, 0], 7.4], [19.7, [0, 0.6, 0], 7.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 14.4, dur: 2.2, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'three-ns', dur: 30, title: 'The Three N\'s',
      beats: [
        { at: 0.4, say: 'Newton defined white light point by point, with a prism.' },
        { at: 4.4, say: 'Helmholtz saw scene colours corrected for the light: relations, not points.' },
        { at: 9.0, say: 'At noon, light 100: the cloths send 20, 50 and 80.' },
        { at: 13.4, say: 'At dusk, light 10: they send 2, 5 and 8.' },
        { at: 17.4, say: 'Divided by their mean: 0.4, 1.0, 1.6 under both lights.' },
        { at: 21.8, say: 'Nonlocal, nonlinear, and nonstationary as the eye retunes each season.', concept: 'nonlinear, nonlocal, nonstationary' },
        { at: 26.2, say: 'No meter divides inside us: shunting networks do it, as c03 shows.' },
      ],
      camera: phonedAt([home(0), at(9, [0.4, 0.8, 9.6], [0.4, -0.1, 0], 7.2), at(22, [0, 0.9, 9.8], [0, 0.2, 0], 7.2), home(30)], [[0, [-1.8, 0.4, 0], 4.6], [9.7, [1.9, -0.7, 0], 3.4], [14.1, [1.9, 0.3, 0], 3.6], [18.1, [3.1, -0.4, 0], 3.6], [22.5, [2.4, 2.3, -0.6], 5.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 21.9, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our three cloths: reflectances 0.2, 0.5, 0.8', up: 0.86 },
    },
    {
      id: 'arrow-of-time', dur: 32, title: 'Serial learning and the arrow of time',
      beats: [
        { at: 0.4, say: 'Serial learning: see one item, guess the next, until the list is perfect.', concept: 'serial learning' },
        { at: 5.0, say: 'w is the gap between items; W the rest between passes.' },
        { at: 9.4, say: 'Learning AB also teaches BA: a backward link.' },
        { at: 13.4, say: 'So after B, before C, the link from B back to A grows.' },
        { at: 17.8, say: 'C lands while B is still deep, and A has nearly filled in.' },
        { at: 22.2, say: 'Forty seconds on, forward B→C beats backward B→A: 0.102 against 0.080.' },
        { at: 27.0, say: 'No arrow was built in: the law weighs recent samples more.' },
      ],
      camera: phonedAt([home(0), at(6, [0.4, 1.5, 7.6], [0.4, -0.9, 0.3], 7.8), at(24, [0.6, 1.3, 7.8], [0.6, -0.6, 0.2], 7.8), home(32)], [[0, [-0.6, -1.0, 0.4], 5.0], [22.9, [3.45, 0.3, 0], 3.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'our model: one pass, w = 1 s, decay 0.5/s, M = 1; film slowed 3×', up: 0.86 },
    },
    {
      id: 'bow', dur: 34, title: 'The bowed serial position curve',
      beats: [
        { at: 0.4, say: 'Learn a long list, sum each position\'s errors: the curve is bowed.', concept: 'bowed serial position curve' },
        { at: 5.0, say: 'Start and end come easily; the middle is a muddle of rivals.' },
        { at: 9.4, say: 'Hovland, 1938: fast items with a short rest made the most errors.' },
        { at: 14.0, say: 'Our eight-item toy: 58.8 errors at w = 2 s, 40.7 at 4 s.' },
        { at: 18.6, say: 'A long rest helps: 58.8 falls to 56.5 here, far more in the data.' },
        { at: 23.2, say: 'A mask right after the last item would make errors climb to the end.' },
        { at: 27.8, say: 'So the silence after the list, what does not happen, shapes the past.' },
      ],
      camera: phonedAt([home(0), at(8, [-0.4, 1.0, 9.6], [-0.6, 0.8, 0], 7.2), at(14, [1.4, 0.7, 8.2], [2.4, -0.1, 0], 6.8), at(26, [0.6, 0.8, 9.6], [0.6, 0.1, 0], 7.2), home(34)], [[0, [-2.02, 1.7, 0], 6.0], [10.1, [3.4, -0.3, 0], 4.8], [23.9, [-2.02, 1.5, 0], 6.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }, { at: 9.6, dur: 1.8, stagger: 0.3 }],
      hold: { at: 32.0, id: 'bells' },
      model: { text: 'our toy: 8 items, 12 trials, decay 0.35/s, M = 2', up: 0.86 },
    },
    {
      id: 'chunks', dur: 28, title: 'What is the functional stimulus?',
      beats: [
        { at: 0.4, say: 'Pairs learned in shuffled order help a later list; the reverse helps little.' },
        { at: 5.0, say: 'So the cue for the next item is not the item before it.', concept: 'functional stimulus' },
        { at: 9.6, say: 'Repeat one order, and runs of items fuse into chunks that predict.' },
        { at: 14.2, say: 'In A B A C, A is followed by B, then C: ambiguous.' },
        { at: 18.8, say: 'Of all 729 six-item lists over A, B, C, chaining fails on 696.' },
        { at: 23.4, say: 'The list so far never fails: it never repeats within a list.' },
      ],
      camera: phonedAt([home(0), at(7, [0, 3.0, 8.6], [0, -0.8, 0], 7.2), at(18, [0.4, 1.4, 10.2], [0.4, -0.2, 0], 7.2), home(28)], [[0, [2.3, -1.4, 0.6], 3.6], [5.7, [-1.8, -1.4, 0.9], 4.8], [14.9, [0, 1.4, -0.6], 3.8], [19.5, [0, 1.1, -0.5], 4.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }, { at: 9.8, dur: 2.0, stagger: 0.4, lift: 0.4 }],
    },
    {
      id: 'two-traces', dur: 30, title: 'A network with STM and LTM traces',
      beats: [
        { at: 0.4, say: 'Each item lights its own cell, addressed by its content.' },
        { at: 4.6, say: 'Its glow lingers, then fades: a short-term memory trace.' },
        { at: 8.8, say: 'Between cells, directed threads z(A→B) and z(B→A): long-term traces.' },
        { at: 13.2, say: 'A thread tracks its target only while its sender glows.', concept: 'gated steepest descent' },
        { at: 17.6, say: 'HM, 1957: his short-term memory held until a distraction.' },
        { at: 22.0, say: 'New lasting memories never formed; new skills did, unremembered.' },
        { at: 26.4, say: 'Threads can also thin: a trace above its target unlearns.' },
      ],
      camera: phonedAt([home(0), at(8, [0, 1.4, 9.2], [0, 0, 0], 7.2), at(18, [0.6, 0.9, 9.6], [0.6, 0.4, 0], 7.2), home(30)], [[0, [0, 0.6, 0], 5.9], [18.3, [0, 0.5, -0.2], 5.9], [27.1, [0, 0.4, 0], 5.9]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }, { at: 17.8, dur: 1.8, stagger: 0.3 }],
      model: { text: 'our model: items A, B, C at w = 1 s', up: 0.86 },
    },
    {
      id: 'three-clocks', dur: 30, title: 'Nonlinear, multiple-scale feedback',
      beats: [
        { at: 0.4, say: 'Linear: the whole is the sum of its parts. Brains multiply and divide.' },
        { at: 5.0, say: 'Double both inputs of a shunting cell: 0.25 becomes 0.33, not 0.50.' },
        { at: 9.6, say: 'Three clocks: STM in milliseconds, MTM in tenths, LTM for life.', concept: 'STM, MTM and LTM' },
        { at: 14.2, say: 'The Additive and Shunting Models: each product f·y·z is a gate.', concept: 'Additive and Shunting Models' },
        { at: 18.8, say: 'Feedback runs top-down, within a region, and out through the world.' },
        { at: 23.2, say: 'This town is a diagram, not a brain: the equation is the claim.' },
      ],
      camera: phonedAt([home(0), at(9, [0.2, 0.9, 9.4], [0.2, 0.5, 0], 7.2), at(20, [0, 1.1, 9.8], [0, 0.8, 0], 7.2), home(30)], [[0, [2.6, -0.3, 0.2], 3.6], [10.3, [-1.8, -0.3, 0], 4.8], [14.9, [0.4, 2.2, -0.5], 5.0], [19.5, [-1.8, -0.3, 0], 4.8], [23.9, [0.4, 2.2, -0.5], 5.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
    },
    {
      id: 'coda', dur: 24, title: 'Three laws',
      beats: [
        { at: 0.4, say: 'Three laws: activity that flickers, transmitter that tires, weights that learn.' },
        { at: 5.0, say: 'Figure: Surely memory is one thing?' },
        { at: 8.4, say: 'Ground: Three things, on three clocks, written as three equations.' },
        { at: 12.8, say: 'Figure: And the brain was looked at first?' },
        { at: 16.2, say: 'Ground: Behaviour was. The brain agreed later.' },
        { at: 20.0, say: 'Next: cooperation and competition, the shunting network.' },
      ],
      camera: phonedAt([home(0), at(10, [0, 0.9, 9.6], [0, 0.5, 0], 7.2), at(24, [0, 1.0, 10.4], [0, 0.4, 0], 7.2)], [[0, [0, 0.3, 0.3], 6.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.6 }],
    },
  ],
};
/** The screenplay, every shot keyed as the kit keys it (`scene#k`), so the contract can read its formations. */
export const PLAY = Object.freeze({ ...SCRIPT, scenes: SCRIPT.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), chapter 2, told in our own words',
  href: 'https://en.wikipedia.org/wiki/Stephen_Grossberg',
  note: 'Every number on screen is computed by js/core/cmrb (learn, gate, shunting and c02-memory); our own toy models are labelled as ours.',
});

/** Anchors this film adds to the station's palette (concrete nouns of the shared lexicon). */
export const ANCHORS = Object.freeze({
  domain: 'Workshop and wall',
  anchors: [
    Object.freeze({ noun: 'staircase', shares: 'flat grey steps that the eye sees banded at each corner' }),
    Object.freeze({ noun: 'gate', shares: 'a gate on a road multiplies the traffic by how open it is' }),
  ],
});

export const CAST = Object.freeze([
  part('lateral inhibition and Mach bands', 'staircase', 'stone', 'delta', 'a cell dimmed by brighter neighbours shows a dark band at a ramp\'s foot and a bright band at its top', 'a painted ramp of greys whose corners look banded', 'c02.delta',
    'The real stripes are seen, not painted: the wall\'s greys are smooth, the bands live only in the response curve.'),
  part('the Three N\'s', 'loom', 'thread', 'three-ns', 'colour is computed from relations across a scene, by division, by a retuning eye', 'three cloths on a loom whose ratios to their mean survive any light', 'c02.three-ns',
    'No meter divides inside the brain; the ratio bars label what a shunting network reaches by itself.'),
  part('serial order and its global arrow of time', 'footprints', 'sand', 'arrow-of-time', 'STM traces that fade after each item, so a later item meets a fresher trace', 'footprints that are deepest when made and slowly fill with water', 'c02.arrow-of-time',
    'Real STM traces also compete; prints in sand do not push each other shallower.'),
  part('the bowed serial position curve', 'bell', 'brass', 'bow', 'middle items suffer rivals from both sides and are learned last', 'a row of bells whose middle bells are drowned by ringing neighbours', 'c02.bow',
    'The clash is learned confusion of links, not acoustic beating of tones.'),
  part('the functional stimulus', 'domino', 'chalk', 'chunks', 'a learned chunk of the list so far predicts the next item; a single item cannot when items repeat', 'dominoes fused into blocks that topple as one run', 'c02.chunks',
    'Prediction is not toppling: a chunk names the next item, it does not push it.'),
  part('directed STM and LTM traces', 'knot', 'thread', 'two-traces', 'two directed traces z(A→B) and z(B→A), learned while both cells are active, held when the sender is quiet', 'two threads tied each in one direction between two lanterns', 'c02.two-traces',
    'A thread only tightens; a trace also loosens when its target falls below it.'),
  part('gates multiply: the Shunting Model\'s products', 'gate', 'iron', 'three-clocks', 'a signal times its MTM and LTM gates, so doubling inputs never doubles activity', 'an iron gate on a road that lets through traffic in proportion to how open it is', 'c02.three-clocks',
    'A road gate passes cars one by one; a synaptic gate scales a continuous signal, and its opening learns.'),
]);
