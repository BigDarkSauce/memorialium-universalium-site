/**
 * Film c20, deep dive 1: "The spectral timing derivation, step by step" (plan: coverage/s6.json c20d1, clusters ch15.D, ch15.E).
 * It branches from the scene "graded-hourglasses".
 *   derivation-step-1   channels fill toward one level at their own speeds: the held-step solution (ch15.D.1)
 *   derivation-step-2   a lip and a leaking bucket: the sigmoid and the habituative gate (ch15.D.2)
 *   derivation-step-3   where a gated signal peaks: f′ = D f², and an approximate Weber law (ch15.D.3)
 *   derivation-gated-1  pans under the wheels catch a gold shower: gated steepest descent (ch15.E.1)
 *   derivation-gated-2  every wheel tips its gold onto one tray: R = Σ f y z, on time (ch15.E.2)
 *   derivation-gated-3  how much is learned: the inverted U, and what fails without each term (ch15.E.3)
 * Every number is computed by js/core/cmrb/timing.js with our parameters (the book prints none), labelled on screen.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, clamp01, floor, FLOOR_Y, board, word, cam, chart, plot, marker, ticks, hourglass, glassRow, waterWheel, bucket, goldPan, FT, cloud } from './c20-kit.js';
import * as V from './c20-values.js';
import { phonedAt } from './c04-parts.js';
import { modelSaid } from './c20-play.js';
import { heldStep, sigmoid, gateSteady, zAfterPulse, peakCondition, train } from '../../../../core/cmrb/timing.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { PROOFS as ALL } from './c20-rigor.js';
import { shots } from './c20-play.js';

const { f2, f3, f4, list } = V;
const f5 = (x) => fmt(x, 5);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ---- the numbers this dive shows ---------------------------------------------------------------------------------------------
const X25 = heldStep(0.25, 1).x; const X50 = heldStep(0.5, 1).x;
const S1 = V.site(1);
const F25 = V.valueAt(S1, 'f', 0.25); const Y25 = V.valueAt(S1, 'y', 0.25); const F50 = V.valueAt(S1, 'f', 0.5); const Y50 = V.valueAt(S1, 'y', 0.5);
const PLATEAU = gateSteady(sigmoid(0.5)).y;
const PC = peakCondition(1, S1.peak);
const Z1 = zAfterPulse(0.2, 0.05);
const D0 = train({ isis: [0.8], D: 0 }).amp;
const UX = [0.05, 0.1, 0.15, 0.25, 0.4, 0.8, 1.6, 3];
const AMPS = UX.map((isi) => train({ isis: [isi] }).amp);
const N1 = train({ isis: [0.8], n: 1 }); const N2A = train({ isis: [0.8], n: 2 }); const N2B = train({ isis: [1.6], n: 2 });
const WEAK_P = { C: 0.05, D: 4, rmin: 0.2, rmax: 20 };
const WEAK = train({ isis: [0.8], ...WEAK_P }); const WEAK2 = train({ isis: [0.4, 1.2], ...WEAK_P });
const FAST = V.SPEC[59]; const SLOW = V.SPEC[0];

export const PLAY = Object.freeze({
  id: 'c20d1',
  title: 'The spectral timing derivation',
  scenes: [
    {
      id: 'derivation-step-1', dur: 26, title: 'Channels filling toward one level',
      beats: [
        { at: 0.4, say: 'The cue is a step: switched on, held, stored at once as I.' },
        { at: 4.6, say: 'Every site obeys one law; only its rate rᵢ differs.' },
        { at: 8.8, say: 'Decay pulls down; shunting excitation pushes up, never past its ceiling.' },
        { at: 13.0, say: 'The bracket vanishes at one height: every site ends at I/(A + BI).' },
        { at: 17.2, say: `Rate 1: x reaches ${f3(X25)} at 0.25 s and ${f3(X50)} at 0.5 s.` },
        { at: 21.4, say: 'Same height, different speeds: that alone orders the spectrum.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.8, 9.6], [0, 0.0, 0], 10), cam(13, [0.3, 1.0, 9.2], [0.2, 0.0, 0], 10), cam(26, [0.0, 0.9, 9.8], [0, 0.0, 0], 10.5)], [[0, [-2.42, 0.2, 0], 5.4], [4.8, [2.75, 0.2, 0], 5.0], [9.0, [-2.42, 0.2, 0], 5.4], [17.4, [2.75, 0.2, 0], 5.0]]),
      shots: shots(6),
      model: { text: 'the book\'s law (Fig 15.7); our A = B = I = 1, rates 0.08 to 6 per s', up: 0.86 },
    },
    {
      id: 'derivation-step-2', dur: 26, title: 'A lip and a leaking bucket',
      beats: [
        { at: 0.4, say: 'Each activity sends a sigmoid signal: silent below K, then a switch.' },
        { at: 4.6, say: 'The signal passes a gate of transmitter that refills slowly.' },
        { at: 8.8, say: 'Refill at rate C toward full; use in proportion to signal and supply.' },
        { at: 13.0, say: 'A steady signal settles the gate at C over C plus D f.' },
        { at: 17.2, say: `Rate 1: the gated signal peaks at ${f3(S1.amp)} at ${f3(S1.peak)} s, then sinks.` },
        { at: 21.4, say: 'Overshoot, then habituation: a big signal through a still-full gate.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 9.6], [0, 0.0, 0], 10), cam(13, [0.4, 1.0, 9.0], [0.3, 0.0, 0], 10), cam(26, [0.0, 0.9, 9.8], [0, 0.0, 0], 10.5)], [[0, [-3.4, 0.2, 0], 3.8], [5.2, [1.4, 0.2, 0], 5.6], [21.6, [-3.4, 0.2, 0], 3.8]]),
      shots: shots(6),
      model: { text: 'the book\'s laws (Figs 15.9, 15.11); our n = 8, K = 0.3, C = 0.01, D = 40', up: 0.86 },
    },
    {
      id: 'derivation-step-3', dur: 26, title: 'Where a gated signal peaks',
      beats: [
        { at: 0.4, say: 'Where does a gated signal peak? Set its derivative to zero.' },
        { at: 4.6, say: 'Refill is slow beside use, so the peak comes where f′ = D f².' },
        { at: 8.8, say: `At rate 1 the run agrees: f′ = ${f3(PC.fPrime)}, D f² = ${f3(PC.Df2)}.` },
        { at: 13.0, say: 'A profile depends on time only through r·t: one curve, stretched.' },
        { at: 17.2, say: 'Exact Weber needs D/r fixed; it grows for slow sites, so only roughly.' },
        { at: 21.4, say: `Peaks ${f3(FAST.peak)} to ${f3(SLOW.peak)} s; ratios ${f2(FAST.ratio)} down to ${f2(SLOW.ratio)}.` },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.9, 10.0], [0, 0.1, 0], 10.5), cam(13, [0.4, 1.0, 9.6], [0.3, 0.1, 0], 10.5), cam(26, [0.0, 1.0, 10.2], [0, 0.1, 0], 10.5)], [[0, [2.8, 0.2, 0], 4.7], [13.2, [-2.47, 0.2, 0], 5.9], [17.4, [2.8, 0.2, 0], 4.7]]),
      shots: shots(6),
      model: { text: modelSaid(), up: 0.86 },
    },
    {
      id: 'derivation-gated-1', dur: 26, title: 'Pans under a gold shower',
      beats: [
        { at: 0.4, say: 'No special timing law: learning is gated steepest descent.' },
        { at: 4.6, say: 'A pan fills only while its wheel spins: the sampling gate.' },
        { at: 8.8, say: 'In the shower z climbs toward I(US); after it, sampling pulls it down.' },
        { at: 13.0, say: `One pulse, signal 0.2 for 0.05 s, E = 30: z reaches ${f3(Z1)}.` },
        { at: 17.2, say: 'Wheels spinning hardest at the shower collect the most gold.' },
        { at: 21.4, say: `Remove habituation and sampling never stops: the trace is erased, R = ${f4(D0)}.` },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 9.6], [0, 0.0, 0], 10), cam(13, [0.3, 1.4, 9.0], [0.2, -0.1, 0], 10), cam(26, [0.0, 1.1, 9.8], [0, 0.0, 0], 10.5)], [[0, [-2.45, 0.2, 0], 5.9], [13.2, [3.15, 0.2, 0], 5.8], [17.4, [-2.45, 0.2, 0], 5.9], [21.6, [3.15, 0.2, 0], 5.8]]),
      shots: shots(6),
      model: { text: modelSaid('our ISI 0.4 s'), up: 0.86 },
    },
    {
      id: 'derivation-gated-2', dur: 26, title: 'Every wheel tips its gold onto one tray',
      beats: [
        { at: 0.4, say: 'Recall: the cue alone, and every wheel tips its gold onto one tray.' },
        { at: 4.6, say: 'R is the sum of doubly gated signals: f times y times z.' },
        { at: 8.8, say: 'No single profile peaks at the ISI; their weighted sum does.' },
        { at: 13.0, say: `Peaks ${list(V.WEBER.map((r) => r.peak))} s for ISIs 0.25 to 3.` },
        { at: 17.2, say: 'A later ISI selects slower, broader sites: the sum widens in proportion.' },
        { at: 21.4, say: `Two ISIs train two peaks: ${f3(V.TWO_PEAKS[0][0])} s and ${f3(V.TWO_PEAKS[1][0])} s.` },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 9.8], [0, 0.0, 0], 10.5), cam(13, [0.3, 1.2, 9.4], [0.2, 0.0, 0], 10.5), cam(26, [0.0, 1.1, 10.0], [0, 0.0, 0], 10.5)], [[0, [-2.2, 0.2, 0], 5.2], [4.8, [2.75, 0.2, 0], 4.2], [9.0, [-2.2, 0.2, 0], 5.2], [21.6, [2.75, 0.2, 0], 4.2]]),
      shots: shots(6),
      model: { text: modelSaid(), up: 0.86 },
    },
    {
      id: 'derivation-gated-3', dur: 26, title: 'An arch of gold, and what fails',
      beats: [
        { at: 0.4, say: 'How much is learned depends on the delay: an inverted U.' },
        { at: 4.6, say: 'Too short: no site past its lip. Too long: only low, broad sites.' },
        { at: 8.8, say: `Heights ${f3(AMPS[0])} at 0.05 s, ${f3(AMPS[1])} at 0.1 s, ${f4(AMPS[7])} at 3 s.` },
        { at: 13.0, say: `Shallow lip, n = 1, trained at 0.8 s: peak at ${f3(N1.peak)} s.` },
        { at: 17.2, say: `n = 2 follows 0.8 s partway (peak ${f3(N2A.peak)}) but not 1.6 s (${f3(N2B.peak)}).` },
        { at: 21.4, say: `Weak habituation: peak ${f3(WEAK.peak)} s, width ${f2(WEAK.fwhm / WEAK.peak)} times it; two ISIs merge.` },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.0, 9.8], [0, 0.0, 0], 10.5), cam(13, [0.3, 1.2, 9.4], [0.2, 0.0, 0], 10.5), cam(26, [0.0, 1.1, 10.0], [0, 0.0, 0], 10.5)], [[0, [-2.2, 0.2, 0], 5.2], [21.6, [2.75, 0.2, 0], 4.6]]),
      shots: shots(6),
      model: { text: 'our runs; the book\'s Fig 15.3d falls far more gently at long ISIs', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 15 (Figs 15.7, 15.9, 15.11, 15.13: the laws only); on Wikipedia, sigmoid function and neurotransmitter (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Sigmoid_function',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The book prints the forms of the laws and no parameter values: every number is computed by js/core/cmrb/timing.js (RK4) with our parameters, labelled on screen.',
});

export const CAST = Object.freeze([
  part('the held step and its solution', 'water wheel', 'water', 'derivation-step-1', 'activities rising at their own rates toward one shared level I/(A + BI)', 'channels of different slopes filling toward the same level, each turning a wheel',
    'c20d1.derivation-step-1', 'Wheels have inertia and the equations have none: the chart is the computed truth.'),
  part('the habituative gate', 'bucket', 'iron', 'derivation-step-2', 'transmitter refilled at rate C and used in proportion to the signal and the supply', 'a bucket that refills slowly and leaks faster the harder it pours',
    'c20d1.derivation-step-2', 'A bucket holds water; the gate holds a fraction between 0 and 1 and never overflows.'),
  part('the peak condition and the Weber law', 'hourglass', 'sand', 'derivation-step-3', 'each profile one curve of r·t, stretched in time, peaking where f′ = D f²', 'hourglasses of graded size whose ends spread in proportion to their time',
    'c20d1.derivation-step-3', 'Hourglasses scale exactly; the spectrum scales only roughly, because D/r differs from site to site.'),
  part('timed learning of the weights', 'gold', 'gold', 'derivation-gated-1', 'weights z_i moving toward I_US only while their sampling signal is on', 'pans under the wheels collecting gold dust from a timed shower',
    'c20d1.derivation-gated-1', 'Gold is not conserved in the model: z_i approaches I_US and decays when sampling outlasts the shower.'),
  part('the timed sum', 'canal', 'water', 'derivation-gated-2', 'the response R as the sum of every site\'s doubly gated signal', 'every wheel\'s gold tipped into one channel whose level crests at the shower time',
    'c20d1.derivation-gated-2', 'A channel pools what it is given; R is recomputed at each moment from the sites active then.'),
]);
export const PROOFS = ALL;

// ---- derivation-step-1: channels ------------------------------------------------------------------------------------------------
const CX = (k) => -4.6 + k * 0.5; const CH_Y = FLOOR_Y + 0.1; const CH_H = 2.0;
const step1 = set('d1', (l) => {
  const tm = Math.max(0, (l - 1.0) * 0.6); const out = [floor('d1-floor')];
  V.PICK.forEach((i, k) => {
    const r = V.RATES[i]; const x = heldStep(tm, r).x; const lev = x / 0.5;
    out.push({ id: `d1-g${k}`, kind: 'slab', material: 'glass', channel: 1, pos: [CX(k), CH_Y + CH_H / 2, 0], size: [0.34, CH_H, 0.34], g: 40, k: 0.45 });
    out.push({ id: `d1-w${k}`, kind: 'water', material: 'water', channel: 2, pos: [CX(k), CH_Y + 0.05 + (CH_H - 0.12) * 0.5 * clamp01(lev), 0], radius: 0.14, ripples: 1, g: 40, k: 0.9 });
    out.push(...waterWheel(`d1-wh${k}`, [CX(k), FLOOR_Y + 0.25, 0.45], 6 * x * l, { r: 0.18 }));
  });
  out.push({ id: 'd1-lv', kind: 'bar', material: 'gold', channel: 3, a: [CX(0) - 0.25, CH_Y + 0.05 + (CH_H - 0.12) * 0.5, 0.2], b: [CX(9) + 0.25, CH_Y + 0.05 + (CH_H - 0.12) * 0.5, 0.2], thick: 0.015, g: 30, from: 3 });
  out.push(word('d1-lw', 'x∞ = I/(A + BI) = 1/2', [CX(4.5), CH_Y + CH_H + 0.3, 0.25], { h: 0.15, ink: 'gold', from: 3 }));
  out.push(word('d1-rl', `rates ${f2(V.RATES[0])} (left) … ${f2(V.RATES[54])} per s (right)`, [CX(4.5), FLOOR_Y + 0.02, 0.8], { h: 0.13, ink: 'chalk', from: 1 }));
  out.push(...board('d1-dv', [2.75, 0.6, -0.4], [
    'dxᵢ/dt = rᵢ [ −A xᵢ + (1 − B xᵢ) I ]',
    '       = rᵢ [ I − (A + B I) xᵢ ]',
    'bracket = 0  at  x∞ = I / (A + B I)',
    'xᵢ(t) = x∞ (1 − exp(−rᵢ (A + B I) t))',
    `r = 1: x(0.25) = ${f3(X25)},  x(0.5) = ${f3(X50)}`,
    'B: the ceiling. The sigmoid\'s "B" is another: K',
  ], { h: 0.15, froms: [0, 1, 3, 3, 4, 5], inks: ['gold', 'gold', 'gold', 'gold', 'gold', 'rust'], from: 0 }));
  return out;
}, (l, end) => [
  lab('dec', '−A x: decay; (1 − B x) I: excitation that stalls at the ceiling', [-2.3, 2.45, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.2) }),
  lab('brk', 'wheels have inertia, the equations none: the chart is the truth', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- derivation-step-2: one site's f, y and f·y -------------------------------------------------------------------------------
const T2 = 1.2;
const CF = V.curveOf(S1, 'f', T2, 72); const CY = V.curveOf(S1, 'y', T2, 72); const CG = V.curveOf(S1, 'g', T2, 72).map(([t, v]) => [t, v / S1.amp]);
const step2 = set('d2', (l) => {
  const tm = clamp((l - 1.0) / 8, 0, T2); const out = [floor('d2-floor')];
  const f = V.valueAt(S1, 'f', tm); const y = V.valueAt(S1, 'y', tm);
  out.push({ id: 'd2-ch', kind: 'slab', material: 'glass', channel: 1, pos: [-4.2, FLOOR_Y + 1.2, 0], size: [0.4, 2.2, 0.4], g: 40, k: 0.45 });
  out.push({ id: 'd2-cw', kind: 'water', material: 'water', channel: 2, pos: [-4.2, FLOOR_Y + 0.15 + 2.0 * V.valueAt(S1, 'x', tm), 0], radius: 0.16, ripples: 1, g: 40 });
  out.push({ id: 'd2-lip', kind: 'bar', material: 'brass', channel: 1, a: [-4.45, FLOOR_Y + 0.15 + 2.0 * 0.3, 0.25], b: [-3.6, FLOOR_Y + 0.15 + 2.0 * 0.3, 0.25], thick: 0.03, g: 20, from: 0 });
  out.push(word('d2-K', 'lip at K = 0.3', [-4.2, FLOOR_Y + 0.15 + 2.0 * 0.3 + 0.2, 0.35], { h: 0.13, ink: 'chalk' }));
  out.push(...bucket('d2-bk', [-2.9, 0.3, 0.1], f * y * 6, { y1: -0.6, r: 0.3 }));
  out.push({ id: 'd2-lv', kind: 'water', material: 'water', channel: 2, pos: [-2.9, 0.3 + 0.03 + 0.12 * y, 0.1], radius: 0.06 + 0.22 * y, ripples: 1, g: 40, from: 1 });
  out.push(...waterWheel('d2-wh', [-2.7, -1.05, 0.2], 40 * V.valueAt(S1, 'g', tm) + 2 * tm, { r: 0.5, post: 1.35 })); // the bucket rests on the wheel's post
  const ch = chart('d2-cc', [1.0, 1.3, -0.7], 3.6, 1.9, { T: T2, vmax: 1 });
  out.push(...ch.pieces, plot('d2-f', ch.map, CF.filter(([t]) => t <= Math.max(0.02, tm)), { mat: 'chalk' }), plot('d2-y', ch.map, CY.filter(([t]) => t <= Math.max(0.02, tm)), { mat: 'brass', from: 1 }), plot('d2-g', ch.map, CG.filter(([t]) => t <= Math.max(0.02, tm)), { mat: 'gold', from: 4 }));
  out.push(...ticks('d2-tk', ch.map, [0, 0.25, 0.5, 0.75, 1], { fmt: (t) => `${t}` }));
  out.push(word('d2-cn', 'rate 1: f (chalk), y (brass), f·y scaled to its peak (gold)', [1.0, 2.38, -0.58], { h: 0.12, ink: 'chalk' }));
  out.push(...board('d2-dv', [1.4, -1.0, -0.3], [
    'f(x) = xⁿ / (Kⁿ + xⁿ)     n = 8, K = 0.3',
    'dy/dt = C (1 − y) − D f y     refill · use',
    'steady:  y* = C / (C + D f)',
    `t = 0.25: f ${f3(F25)}, y ${f3(Y25)};  t = 0.5: f ${f3(F50)}, y ${f3(Y50)}`,
    `f·y peaks ${f3(S1.amp)} at ${f3(S1.peak)} s; plateau y* = ${f5(PLATEAU)}`,
  ], { h: 0.14, froms: [0, 1, 3, 4, 4], from: 0 }));
  return out;
}, (l, end) => [
  lab('sw', 'the lip delays and sharpens the onset', [-4.2, 1.7, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 4.2, 4.8) }),
  lab('ov', 'overshoot: a full gate meets a sudden signal', [-2.9, 1.0, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 21.6, 22.2) }),
  lab('brk', 'a bucket holds water; the gate is a fraction from 0 to 1', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.6) }),
]);

// ---- derivation-step-3: the peak condition -----------------------------------------------------------------------------------
const HS3 = (s) => 0.8 * (0.5 + 0.55 * (s.peak / V.TEN[0].peak) ** 0.45); const HXS = glassRow(V.TEN.map(HS3), -5.2); const HX = (i) => HXS[i];
const step3 = set('d3', (l) => {
  const out = [floor('d3-floor')];
  V.TEN.forEach((s, i) => {
    const u = (l - 1.0) / (2.6 * s.peak);
    out.push(...hourglass(`d3-h${i}`, HX(i), HS3(s), u, { blur: Math.min(1, s.fwhm / 1.2), seed: 3 * i }));
  });
  out.push(...board('d3-dv', [2.75, 0.75, -0.4], [
    'd(fy)/dt = f′y + f [C(1 − y) − D f y] = 0',
    'C ≪ D f:   f′ = D f²',
    `r = 1, t = ${f3(S1.peak)}:  f′ = ${f3(PC.fPrime)},  D f² = ${f3(PC.Df2)}`,
    'x depends on t through s = r t:  f′ = r φ′(s)',
    'φ′(s) / φ(s)² = D / r : one curve if D/r fixed',
  ], { h: 0.14, froms: [0, 1, 2, 3, 4], from: 0, to: 5 }));
  out.push(...board('d3-tb', [2.75, 0.75, -0.4], [
    'rate   peak    width   ratio  height',
    ...V.FIVE.map((s) => `${f2(s.r).padEnd(6)} ${f3(s.peak).padEnd(7)} ${f3(s.fwhm).padEnd(7)} ${f2(s.ratio).padEnd(6)} ${f3(s.amp)}`),
    'later, wider, lower: an approximate Weber law',
  ], { h: 0.14, from: 5 }));
  return out;
}, (l, end) => [
  lab('st', 'the same curve, stretched by 1/r', [-2.2, 1.0, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 16.6, 17.2) }),
  lab('brk', 'hourglasses scale exactly; the spectrum only roughly, since D/r varies', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(17.8) }),
]);

// ---- derivation-gated-1: gold shower over the wheels ----------------------------------------------------------------------------
const ISI1 = 0.4; const RUN1 = V.RUN04; const WX = (k) => -5.0 + k * 0.58; const WY = -0.9;
const TRAIN = V.PICK.map((i) => V.site(V.RATES[i]));
const gated1 = set('g1', (l) => {
  const tm = clamp((l - 1.0) / 6, 0, 1.2); const zmax = Math.max(...RUN1.z);
  const learnt = l > 13.0 ? 1 : clamp01((tm - ISI1) / 0.05); const out = [floor('g1-floor')];
  V.PICK.forEach((i, k) => {
    const g = V.valueAt(TRAIN[k], 'g', tm);
    out.push(...waterWheel(`g1-w${k}`, [WX(k), WY, 0], 30 * g * l, { r: 0.22 }));
    out.push(...goldPan(`g1-p${k}`, [WX(k), FT, 0.3], learnt * RUN1.z[i] / zmax));
  });
  const shower = win(tm, ISI1 - 0.02, ISI1, ISI1 + 0.05, ISI1 + 0.08);
  if (shower > 0.05 && l < 13) out.push({ id: 'g1-sh', ...cloud('gold', [WX(4.5), 1.0, 0.1], [2.9, 0.5, 0.2], { g: 160, seed: 9 }) });
  out.push(word('g1-is', `shower at the ISI, ${ISI1} s`, [WX(4.5), 1.75, 0.2], { h: 0.14, ink: 'gold' }));
  out.push(...board('g1-dv', [2.9, 1.1, -0.6], [
    'dzᵢ/dt = E f(xᵢ) yᵢ ( −zᵢ + I(US) )',
    'gate: learn only while sampling',
    'descent: toward I(US) in the shower, toward 0 after',
    `one pulse: z = 1 − exp(−E g dur) = ${f3(Z1)}  (g 0.2, 0.05 s)`,
    `D = 0 (no habituation): R peak ${f4(D0)}`,
  ], { h: 0.14, froms: [0, 1, 2, 3, 5], inks: ['gold', 'gold', 'gold', 'gold', 'rust'], from: 0 }));
  return out;
}, (l, end) => [
  lab('pan', 'pans fill only under wheels spinning at the shower', [-2.0, 1.35, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.8, 21.4) }),
  lab('brk', 'gold is not conserved: z approaches I(US) and decays if sampling outlasts the shower', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- derivation-gated-2: the sum on one tray ------------------------------------------------------------------------------------
const NORM = V.RUNS.map((run) => V.curveOf(run, 'R', 3.6, 90).map(([t, v]) => [t, v / run.amp]));
const PARTS = V.PICK.map((i, k) => V.curveOf(TRAIN[k], 'g', 1.0, 50).map(([t, v]) => [t, v * RUN1.z[i] / RUN1.amp]));
const R04 = V.curveOf(RUN1, 'R', 1.0, 60).map(([t, v]) => [t, v / RUN1.amp]);
const gated2 = set('g2', (l) => {
  const out = [floor('g2-floor')];
  const tr = V.R(RUN1, ((l * 0.25) % 1.0)) / RUN1.amp;
  out.push({ id: 'g2-tg', kind: 'slab', material: 'glass', channel: 1, pos: [-2.2, FLOOR_Y + 0.25, 0.9], size: [3.2, 0.4, 0.5], g: 60, k: 0.45 });
  out.push({ id: 'g2-tw', kind: 'water', material: 'water', channel: 2, pos: [-2.2, FLOOR_Y + 0.08 + 0.3 * tr, 0.9], radius: 0.24, ripples: 1, g: 80, k: 0.9 });
  const ch = chart('g2-c', [-2.2, 0.55, -0.5], 4.6, 2.6, { T: 1.0, vmax: 1.05, to: 3 });
  out.push(...ch.pieces, ...PARTS.map((pts, k) => plot(`g2-p${k}`, ch.map, pts, { mat: 'chalk', thick: 0.014, g: 30, to: 3 })), plot('g2-R', ch.map, R04, { mat: 'gold', from: 1, to: 3 }), marker('g2-m', ch.map, ISI1, 1.05, { mat: 'brass', from: 2, to: 3 }));
  out.push(word('g2-cn', 'ISI 0.4: each site\'s f·y·z (chalk) and their sum R (gold), scaled', [-2.2, 2.0, -0.38], { h: 0.12, ink: 'chalk', to: 3 }));
  const c2 = chart('g2-d', [-2.2, 0.55, -0.5], 4.6, 2.6, { T: 3.6, vmax: 1.05, from: 3 });
  out.push(...c2.pieces, ...NORM.map((pts, k) => plot(`g2-n${k}`, c2.map, pts, { mat: k % 2 ? 'chalk' : 'brass', from: 3 })), ...V.ISIS.map((isi, k) => marker(`g2-i${k}`, c2.map, isi, 1.08, { from: 3 })));
  out.push(word('g2-dn', 'R after training at 0.25, 0.4, 0.8, 1.6, 3 s, each scaled', [-2.2, 2.0, -0.38], { h: 0.12, ink: 'chalk', from: 3 }));
  out.push(...board('g2-dv', [2.75, 0.6, -0.4], [
    'R = Σᵢ f(xᵢ) yᵢ zᵢ',
    'ISI    peak    width   ratio',
    ...V.WEBER.map((r) => `${String(r.isi).padEnd(6)} ${f3(r.peak).padEnd(7)} ${f3(r.fwhm).padEnd(7)} ${f2(r.ratio)}`),
    `ISIs 0.4 + 1.2: peaks ${f3(V.TWO_PEAKS[0][0])}, ${f3(V.TWO_PEAKS[1][0])} s`,
  ], { h: 0.14, froms: [0, 3, 3, 3, 3, 3, 3, 5], from: 0 }));
  return out;
}, (l, end) => [
  lab('none', 'no single profile peaks at 0.4 s', [-2.8, 1.5, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.2) }),
  lab('brk', 'a tray pools what it is given; R is recomputed at every moment', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// ---- derivation-gated-3: the gold arch and the ablations --------------------------------------------------------------------------
const LX = (isi) => Math.log(isi / 0.05) / Math.log(3 / 0.05); // 0..1 on a log axis
const ARCH = UX.map((isi, k) => [LX(isi), AMPS[k]]);
const AB = [N1, N2A, N2B, WEAK].map((run) => V.curveOf(run, 'R', 2.0, 60).map(([t, v]) => [t, v / run.amp]));
const gated3 = set('g3', (l) => {
  const out = [floor('g3-floor')];
  const ch = chart('g3-c', [-2.2, 0.55, -0.5], 4.6, 2.6, { T: 1, vmax: Math.max(...AMPS), to: 3 });
  out.push(...ch.pieces, plot('g3-arch', ch.map, ARCH, { mat: 'gold', thick: 0.035, to: 3 }));
  out.push(...UX.map((isi, k) => word(`g3-x${k}`, String(isi), [ch.map(LX(isi), 0)[0], ch.map(0, 0)[1] - 0.2, ch.map(0, 0)[2]], { h: 0.12, ink: 'chalk', to: 3 })));
  out.push(word('g3-cn', 'learned height against the ISI (s, log scale)', [-2.2, 2.0, -0.38], { h: 0.12, ink: 'chalk', to: 3 }));
  const c2 = chart('g3-d', [-2.2, 0.55, -0.5], 4.6, 2.6, { T: 2.0, vmax: 1.05, from: 3 });
  out.push(...c2.pieces, plot('g3-n1', c2.map, AB[0], { mat: 'brass', from: 3, to: 4 }), plot('g3-n2', c2.map, AB[1], { mat: 'brass', from: 4, to: 5 }), plot('g3-n2b', c2.map, AB[2], { mat: 'chalk', from: 4, to: 5 }), plot('g3-wk', c2.map, AB[3], { mat: 'brass', from: 5 }));
  out.push(marker('g3-m8', c2.map, 0.8, 1.05, { from: 3 }), marker('g3-m16', c2.map, 1.6, 1.05, { from: 4, to: 5 }));
  out.push(word('g3-l1', 'n = 1, trained at 0.8 s', [-2.2, -0.95, -0.3], { h: 0.13, ink: 'gold', from: 3, to: 4 }), word('g3-l2', 'n = 2: trained at 0.8 s (brass), 1.6 s (chalk)', [-2.2, -0.95, -0.3], { h: 0.13, ink: 'gold', from: 4, to: 5 }), word('g3-l3', 'weak habituation C = 0.05, D = 4, trained at 0.8 s', [-2.2, -0.95, -0.3], { h: 0.13, ink: 'gold', from: 5 }));
  out.push(...ticks('g3-tk', c2.map, [0, 0.4, 0.8, 1.2, 1.6, 2], { from: 3, fmt: (t) => `${t}` }));
  out.push(word('g3-dn', 'ablations: R scaled to its own peak; ISIs marked', [-2.2, 2.0, -0.38], { h: 0.12, ink: 'chalk', from: 3 }));
  out.push(...board('g3-tb', [2.75, 0.6, -0.4], [
    'ISI   ' + UX.slice(0, 4).map(String).join('  '),
    'height ' + list(AMPS.slice(0, 4)),
    `n = 1, ISI 0.8: peak ${f3(N1.peak)} s`,
    `n = 2: ${f3(N2A.peak)} s (0.8), ${f3(N2B.peak)} s (1.6)`,
    `C 0.05, D 4: peak ${f3(WEAK.peak)} s, width ${f2(WEAK.fwhm / WEAK.peak)} × peak`,
    `two ISIs, weak gate: ${WEAK2.maxima.length} hump at ${f3(WEAK2.maxima[0][0])} s`,
  ], { h: 0.14, froms: [2, 2, 3, 4, 5, 5], from: 2 }));
  return out;
}, (l, end) => [
  lab('arch', 'a gold arch: little at both ends, most near 0.1 s', [-2.2, 1.85, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 12.4, 13.0) }),
  lab('lip', 'the lip\'s steepness sets which delays can be learned', [-2.2, 1.85, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.6) }),
  lab('brk', 'our parameters steepen the fall; the shape, not the slope, is the claim', [0.8, 2.75, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'derivation-step-1': step1, 'derivation-step-2': step2, 'derivation-step-3': step3, 'derivation-gated-1': gated1, 'derivation-gated-2': gated2, 'derivation-gated-3': gated3 }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
void ease;
