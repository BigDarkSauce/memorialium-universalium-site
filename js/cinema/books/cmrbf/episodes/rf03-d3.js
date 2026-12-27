/**
 * Deep dive rf03d3 of the CMRB foundations (book cmrbf), "Sliding sums" (plan section 4, rf03 dive 3; coverage/s1.json
 * ch03.E.1-E.3), branching from rf03's scene `ledger`. A wooden stamp with three pads, inked from an ink pad, rolls along a
 * paper strip printed with a step and prints the convolution cell by cell (stamp: the blur; edge: a centre that inks and two
 * pads that blot, the linear growth with intensity against c03's shunting kernel); two wooden rules slide through each other
 * and their overlap traces a triangle (boxes); many boxes approach a bell (bell). Every printed value is computed by
 * integral.js convolve (./rf03-values.js); the narration is ours, from phase3/ch03.md part E.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, floor, txt, graph, TOP, strip, stamp, inkPad, boxes, STRIP } from './rf03-kit.js';
import { slate } from './rf02-sets.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import { badgesAfterCard } from './rf02.js';
import { A, G } from '../palettes/kit.js';
import { boxSelf } from '../../../../core/cmrbf/integral.js';
import { irwinHall, normalPdf } from '../../../../core/cmrbf/rf03-film.js';
import * as V from './rf03-values.js';

export { PROOFS } from './rf03-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const OS = fr([-3.5, -1.1, 0], 5.2);
export const OBJ = Object.freeze({ stamp: OS, edge: fr([-3.55, -1.1, 0], 5.4), boxes: fr([-2.9, -0.8, 0], 6.0), bell: fr([-2.4, -0.5, 0], 4.4) });
export const PAT = Object.freeze({ stamp: 'soooo', edge: 'soosso', boxes: 'soos', bell: 'oosos' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const low = (dur) => [at(0, [-0.6, 3.1, 9.6], [-0.3, -0.9, 0]), at(dur, [-0.3, 3.2, 9.3], [-0.2, -0.9, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T4 = [0.4, 4.4, 8.4, 12.6]; const T5 = [...T4, 16.8];
const F = V.fmt;

/** The stamp's cell while it rolls from cell 0 to cell n − 1 over [a, b] (resting at −1.6, over the ink pad, before). */
const rollAt = (l, a, b, n) => (l < a - 0.8 ? -1.75 : l < a ? -1.75 + 1.75 * ease((l - (a - 0.8)) / 0.8) : l < b + 0.4 ? (n - 1) * Math.min(1, (l - a) / (b - a)) : n - 1 + 1.9 * ease((l - b - 0.4) / 0.9));
const ROLLED = (n) => (c) => Math.min(n, shownOf(c));
const shownOf = (c) => (c < 0 ? 0 : Math.floor(c + 0.5) + 1);

const stampSet = set('st', (l) => {
  const c = rollAt(l, 5.2, 11.2, V.STEP.length); const k = ROLLED(V.STEP.length)(c);
  return [
    floor('st-floor'),
    ...inkPad('st-pad', STRIP.X0 - 0.4, (STRIP.Z_IN + STRIP.Z_OUT) / 2),
    ...strip('st', V.STEP, V.BLURRED, k, { values: V.BLURRED_SHOW, lit: [2, 3] }),
    ...stamp('st-s', c, V.BLUR, '¼  ½  ¼', { lift: c < 0 ? 0.25 : 0.55 }),
    ...slate('st-pf', l, T5, [[0, '(s ∗ k)ᵢ = Σⱼ kⱼ sᵢ₋ⱼ'], [1, 's = 0 0 0 1 1 1,  k = ¼ ½ ¼'], [2, `s ∗ k = ${V.BLURRED_SHOW.slice(0, 3).join(' ')}`], [2, `        ${V.BLURRED_SHOW.slice(3).join(' ')}`], [3, `Σ k = 1:  3 3 3 3 → ${V.FLAT.join(' ')}`], [4, 'linear, shift-invariant']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('ramp', 'the sharp edge prints as a ramp', [-3.85, -0.45, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 11.4, 12.0, 16.4, 16.8) }),
]);

const edgeSet = set('ed', (l) => {
  const c = rollAt(l, 4.8, 10.6, V.TWO.length); const k = ROLLED(V.TWO.length)(c);
  return [
    floor('ed-floor'),
    ...inkPad('ed-pad', STRIP.X0 - 0.4, (STRIP.Z_IN + STRIP.Z_OUT) / 2),
    ...strip('ed', V.TWO, V.EDGED, k, { values: V.EDGED_SHOW.map((v) => v.replace('0.00', '0')), lit: [3, 4], hs: 0.22, ho: 0.5, h: 0.145 }),
    ...stamp('ed-s', c, V.EDGE, '−½  1  −½', { lift: c < 0 ? 0.25 : 0.55 }),
    ...slate('ed-pf', l, T5, [[0, 'k = −½  1  −½,   Σ k = 0'], [1, 's = 1 1 1 1 2 2 2 2'], [1, `s ∗ k: … 0  ${V.EDGED_SHOW[3]}  ${V.EDGED_SHOW[4]}  0 …`], [1, 'red: below bare paper'], [2, 'flat c:  c · Σ k = 0'], [3, `×10:  ${V.EDGED10[3]}  ${V.EDGED10[4]}`], [4, `shunting:  ${V.SHUNT[0][3]}  ${V.SHUNT[0][4]}`], [4, `×10:       ${V.SHUNT[1][3]}  ${V.SHUNT[1][4]}`]], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('neg', 'ink cannot go below bare paper; the model can', [-3.5, -0.45, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 11.0, 11.6, 16.4, 16.8) }),
]);

// ---- boxes: two wooden rules slide through each other ---------------------------------------------------------------------
const U = 1.25; const X0 = -4.4; const GP = [-1.15, -0.55, -0.4]; const GS = [1.6, 1.0];
const boxesSet = set('bx', (l) => {
  const x = Math.max(0, Math.min(2, (l - 4.6) / 3.6)); const d = x - 1; // the moving rule's offset: x − 1 in box units
  const gr = graph('bx-gr', GP, GS, [0, 2], [0, 1.15], [{ fn: boxSelf, upto: Math.max(0.001, x) }], { dots: [{ x, y: boxSelf(x) }] });
  return [
    floor('bx-floor'),
    ...boxes('bx', X0, d * U, U),
    ...gr.pieces,
    txt('bx-x', `x = ${F(x, 2)},  overlap ${F(boxSelf(x), 2)}`, [X0 + U / 2, TOP + 0.95, 0.5], { h: 0.17, ink: 'gold', from: 1 }),
    ...slate('bx-pf', l, T4, [[0, '(f ∗ g)(x) = ∫ f(y) g(x − y) dy'], [1, 'b ∗ b: overlap of [0, 1], [x−1, x]'], [1, '  x on [0, 1],  2 − x on [1, 2]'], [2, `x = 0.5, 1, 1.5:  ${V.BOX.join(', ')}`], [3, `area ${V.BOX_AREA} = 1 × 1`]], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('gold', 'gold: where the two rules overlap', [-3.2, -1.25, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
]);

// ---- bell: many boxes, standardised, against the Gaussian ---------------------------------------------------------------
const zcurve = (n) => (z) => { const s = Math.sqrt(n / 12); return irwinHall(n, n / 2 + z * s) * s; };
const bellSet = set('be', (l) => {
  const shown = l < 4.4 ? [2, 3] : [2, 3, 4, 8];
  const gr = graph('be-gr', [-2.4, -0.5, -0.2], [2.8, 1.7], [-3, 3], [0, 0.5], [...shown.map((n) => ({ fn: zcurve(n) })), { fn: (z) => normalPdf(z, 0, 1) }], {});
  return [
    floor('be-floor'), ...gr.pieces,
    txt('be-n', `${shown.length < 4 ? '2 and 3' : '2, 3, 4 and 8'} boxes; the bell`, [-2.4, 0.62, -0.12], { h: 0.17, ink: 'gold' }),
    txt('be-z', 'standardised: mean 0, spread 1', [-2.4, -1.62, -0.12], { h: 0.16 }),
    ...slate('be-pf', l, T4, [[0, 'b ∗ b ∗ b: a hump on [0, 3]'], [1, 'gap to the bell (n/2, n/12):'], [1, `  n = 2: ${V.BELL[0]}   n = 3: ${V.BELL[1]}`], [1, `  n = 4: ${V.BELL[2]}   n = 8: ${V.BELL[3]}`], [2, 'sums of random numbers → bell'], [3, 'timing: a sum across sites;'], [3, 'a leaky convolution within each']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('close', 'the humps close in on the bell', [-2.4, 0.2, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf03d3',
  title: 'Sliding sums',
  scenes: [
    sc({ id: 'stamp', dur: 21, camera: low(21), title: 'A stamp with three pads', beats: [
      B(0.4, 'Convolution: (s ∗ k)ᵢ = Σⱼ kⱼ sᵢ₋ⱼ, the same weights at every place.'),
      B(4.4, 'A stamp with pads ¼, ½, ¼ rolls along a printed step.'),
      B(8.4, `It prints ${V.BLURRED_SHOW.join(' ')}: the edge becomes a ramp.`),
      B(12.6, 'Weights summing to 1 leave flat stretches flat: 3 3 3 3 stays.'),
      B(16.8, 'Linear and shift-invariant: one sheet of identical cells.'),
    ] }),
    sc({ id: 'edge', dur: 21, camera: low(21), title: 'A stamp that blots', model: 'our shunting kernel: centre 1, surround ½, A = B = D = 1', beats: [
      B(0.4, 'The centre pad inks with weight 1; two pads blot with −½ each.'),
      B(4.4, `A step from 1 to 2: only the edge prints, ${V.EDGED_SHOW[3]} then ${V.EDGED_SHOW[4]}.`),
      B(8.4, 'Weights summing to zero print nothing on any flat stretch.'),
      B(12.6, `Ten times brighter, ten times bigger: ${V.EDGED10[3]} and ${V.EDGED10[4]}. Linear.`),
      B(16.8, `c03's shunting kernel: ${V.SHUNT[0][3]}, ${V.SHUNT[0][4]}, then only ${V.SHUNT[1][3]}, ${V.SHUNT[1][4]}.`),
    ] }),
    sc({ id: 'boxes', dur: 17, title: 'Two rules slide through each other', beats: [
      B(0.4, 'Continuous: (f ∗ g)(x) = ∫ f(y) g(x − y) dy. Flip, slide, overlap.'),
      B(4.4, 'Box with box: the overlap grows as x, then shrinks as 2 − x.'),
      B(8.4, `A triangle on [0, 2]: ${V.BOX.join(', ')} at 0.5, 1 and 1.5.`),
      B(12.6, `Its area is ${V.BOX_AREA}, one times one: areas multiply.`),
    ] }),
    sc({ id: 'bell', dur: 17, title: 'Many boxes make a bell', beats: [
      B(0.4, 'Convolve the triangle with a box again: a hump on [0, 3].'),
      B(4.4, `Gaps to the bell: ${V.BELL.join(', ')} for 2, 3, 4, 8 boxes.`),
      B(8.4, 'Sums of random numbers grow bell-shaped: the central limit, at rf14.'),
      B(12.6, 'c20 sums across timing sites; each site is a leaky convolution.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: discrete and continuous convolution, centre-surround kernels and their response to uniform light, the box convolved with itself and the Irwin–Hall densities; on Wikipedia, Convolution, Irwin–Hall distribution, Mach bands and Rubber stamp (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Convolution',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every printed value is computed by the foundations cores integral.js (convolve, boxSelf) and rf03-film.js (Irwin–Hall, the gap to the bell, a numerical box convolution) and the cmrb core shunting.js (kernelNetwork); the shunting kernel\'s weights are ours, labelled on screen.',
});
export const CAST = Object.freeze([
  part('convolution', 'inkwell', 'ink', 'stamp',
    'the ink pad holds the signal\'s ink; the stamp takes it up and prints, at every cell, the weighted sum Σ kⱼ sᵢ₋ⱼ: 0.00 0.00 0.25 0.75 1.00 1.00', 'an ink pad in a wooden tray beside the paper strip',
    'rf03d3.stamp', 'Ink cannot be negative, so a blotting pad only removes; the model\'s output can fall below zero, drawn here in red.'),
  part('the kernel', 'rubber stamp', 'wood', 'edge',
    'the three pads are the kernel: one inks with weight 1, two blot with −½; their weights sum to zero, so flat stretches print nothing', 'a wooden stamp with three pads and a turned handle, rolled along a printed step',
    'rf03d3.stamp', 'A real stamp prints its picture once, while the kernel is applied at every cell with the same weights.'),
  part('the signal', 'paper', 'wax', 'stamp',
    'dark blocks on the paper are the input s; the front row is the output, dark for positive, red for negative values', 'a pale paper strip with a row of printed blocks and a row of output blocks',
    'rf03d3.stamp', 'Paper takes only darker marks, while a signal can rise or fall in either direction.'),
  part('box with box', 'ruler', 'wood', 'boxes',
    'one rule stands still, the other slides through it; the gold strip of overlap has the length (b ∗ b)(x), and its trace is the triangle', 'two rules, one wooden and one glass, sliding past each other, a gold strip where they overlap',
    'rf03d3.boxes', 'Rules have thickness and depth, while the box function is a height of one on an interval and nothing else.'),
]);
export const ANCHORS = G('Desk and press', A('paper', 'a strip that carries the printed signal'), A('ruler', 'a straight piece slid along another'));

export const SETS = Object.freeze(gateLabels({ stamp: stampSet, edge: edgeSet, boxes: boxesSet, bell: bellSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => badgesAfterCard(makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) }));
