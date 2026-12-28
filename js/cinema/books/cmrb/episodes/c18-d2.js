/**
 * Film c18, deep dive 2: "Deriving the transmitter and the gated dipole" (plan: coverage/s5.json c18d2, clusters ch13.N, O, P).
 * It branches from the scene "fear-relief".
 *   deriving-habituative-1  an unbiased transducer in three steps, the cistern tap and its wheel (ch13.N.1)
 *   deriving-habituative-2  the equilibrium line by line: the store falls, the output rises (ch13.N.2)
 *   deriving-habituative-3  overshoot, habituation, undershoot, recovery, live (ch13.N.3)
 *   gated-dipole            twin cisterns: ON, the OFF rebound, OFF/ON = f(I)/A, contrast (ch13.O.1-O.3)
 *   rebounds-arousal        a flood in the shared inflow: the novelty rebound, the Fig 13.33 slip, unblocking (ch13.P.1-P.3)
 * The laws and worked cases are the book's (Figs 13.26-13.34, A = B = 1 etc.); every number is computed by js/core/cmrb (gate,
 * dipole). The slip of Fig 13.33 is shown crossed beside the truth, as station c04 showed it.
 */
import { makeDive, indexOf, part, textWidth } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { ownSet as set, lab, win, floor, FLOOR_Y, cistern, wheel, slateUp as slate, strike, trace, twinOn as twin, integral, at, cam, shots, clamp, plaque, cloud, rod, boardBehind, FT, phonedPlay } from './c18-kit.js';
import { sampleAt } from '../../../../core/cmrb/gate.js';
import * as V from './c18-values.js';
import { PROOFS as ALL } from './c18-rigor.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PIPE = 'a bent pipe curves round';

const { f3 } = V;

/** What a phone shows, caption by caption (c17-kit phonePlan): 'o' the objects (O), 's' the slate (S), or a named frame; each [look, span]
 *  in world units, the slate letters at least 9 px high at 390 px (height x 390 / span). */
const PHONE = {
  'deriving-habituative-1': { O: [[-2.6, 0.0, 0], 5.2], S: [[2.6, 0.75, -0.3], 5.4], plan: ['o', 's', 's', 'o', 's', 'o', 'o'] },
  'deriving-habituative-2': { O: [[-2.6, 0.0, 0], 5.2], S: [[2.5, 0.85, -0.3], 5.0], plan: ['o', 's', 's', 's', 's', 'o', 'o'] },
  'deriving-habituative-3': { O: [[-2.6, 0.0, 0], 5.2], S: [[2.8, 2.25, -0.4], 5.0], plan: ['o', 's', 'B', 's', 's', 'B', 'o'], B: [[2.8, -0.5, 0], 5.2] },
  'gated-dipole': { O: [[-0.4, -0.6, 0], 7.6], S: [[0, 1.95, -0.9], 6.6], plan: ['o', 's', 's', 's', 'o', 's', 'o', 'o'] },
  'rebounds-arousal': { O: [[0, -0.2, 0.4], 7.6], S: [[0, 2.05, -0.9], 6.0], plan: ['o', 's', 's', 'o', 'P', 'T', 'U', 'o'], P: [[-2.6, 2.05, -0.9], 4.4], T: [[2.6, 2.05, -0.9], 4.4], U: [[0, 2.05, -0.9], 4.0] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c18d2',
  title: 'Deriving the transmitter and the gated dipole',
  scenes: [
    {
      id: 'deriving-habituative-1', dur: 30, title: 'An unbiased answer in three steps',
      beats: [
        { at: 0.4, say: 'Seek an unbiased response T to a signal S arriving down an axon.' },
        { at: 4.6, say: 'Step 1: proportion, T = S·B. Equal steps in, equal steps out.' },
        { at: 8.8, say: 'Step 2: a chemical carries the gain: T = S·y, mass action.' },
        { at: 13.0, say: 'Step 3: nothing happens at once. Turn both demands into rates.' },
        { at: 17.2, say: 'dy/dt = A(B − y) − S·y: refill toward B, minus what is released.' },
        { at: 21.4, say: 'Drop the refill: the store drains to silence. Drop the release: no habituation.' },
        { at: 25.6, say: 'A real tank drains by the root of its head; here outflow is S·y.' },
      ],
      camera: [cam(0, [-0.4, 0.4, 9.0], [-0.4, 0.2, 0], 9.5), cam(15, [0, 0.5, 9.6], [0, 0.3, 0], 10), cam(30, [0, 0.6, 9.8], [0, 0.3, 0], 10)],
      shots: shots(7),
    },
    {
      id: 'deriving-habituative-2', dur: 30, title: 'The minor mathematical miracle',
      beats: [
        { at: 0.4, say: 'The worry: more signal spends more transmitter, so the answer might shrink.' },
        { at: 4.6, say: 'Fix S; the rate is zero at rest: 0 = AB−Ay−Sy.' },
        { at: 8.8, say: 'Gather y: (A + S)y = AB. Divide: y* = AB/(A + S).' },
        { at: 13.0, say: 'Multiply by S: T* = ABS/(A + S). The store falls; the output rises.' },
        { at: 17.2, say: 'dT*/dS = A²B/(A + S)², always positive: the minor mathematical miracle.' },
        { at: 21.4, say: `With A = B = 1, S = 0.1/1/3/1000: ${V.GATE_T.map((g) => f3(g.T)).join(', ')}.` },
        { at: 25.6, say: 'Small S: T ≈ B·S, unbiased. Large S: T saturates at AB.' },
      ],
      camera: [cam(1.6, [0, 0.5, 9.8], [0, 0.3, 0], 10), cam(15, [0.3, 0.5, 9.6], [0.2, 0.3, 0], 10), cam(30, [0, 0.6, 9.8], [0, 0.3, 0], 10)],
      shots: shots(7),
    },
    {
      id: 'deriving-habituative-3', dur: 30, title: 'Overshoot, habituation, undershoot',
      beats: [
        { at: 0.4, say: 'S is fast, y is slow: y relaxes at rate A + S.' },
        { at: 4.6, say: `S steps 1 → 3; the old store meets it: T leaps to ${f3(V.GATE_STEP.overshoot)}.` },
        { at: 8.8, say: `The store habituates: ${f3(V.GATE_MID.up025)} after 0.25, ${f3(V.GATE_MID.up1)} after 1, then ${f3(V.GATE_STEP.habituated)}.` },
        { at: 13.0, say: `S steps back to 1; the low store meets it: T sinks to ${f3(V.GATE_STEP.undershoot)}.` },
        { at: 17.2, say: `It recovers: ${f3(V.GATE_MID.down05)} after 0.5, then ${f3(V.GATE_STEP.recovered)} again.` },
        { at: 21.4, say: 'The law of 1968 and 1969; depressing synapses and dynamic synapses, 1997.' },
        { at: 25.6, say: 'Photoreceptors adapting to light follow the same Weber form.' },
      ],
      camera: [cam(1.6, [0.4, 0.4, 10.4], [0.4, 0.2, 0], 10.5), cam(30, [0.4, 0.5, 10.6], [0.4, 0.2, 0], 10.5)],
      shots: shots(7),
    },
    {
      id: 'gated-dipole', dur: 34, title: 'Twin cisterns, two wheels',
      beats: [
        { at: 0.4, say: 'Twin cisterns share tonic arousal I; the ON cistern also takes the shock J.' },
        { at: 4.6, say: 'Step 1: T₁ − T₂ = AB[S₁/(A + S₁) − S₂/(A + S₂)].' },
        { at: 8.8, say: 'Step 2, a common denominator. Step 3: the cross terms S₁S₂ cancel.' },
        { at: 13.0, say: `ON = A²B[f(I+J) − f(I)]/((A + f(I))(A + f(I+J))) = ${f3(V.DIP_STEADY.on)}.` },
        { at: 17.2, say: 'Shut J off. The signals change at once; the gates remember.' },
        { at: 21.4, say: `OFF = f(I)(y₂−y₁) = ${f3(V.DIP_STEADY.rebound)}; OFF/ON = f(I)/A, so ${f3(V.DIP3.ratio)} at I = 3.` },
        { at: 25.6, say: `Food cut 3→1 at I = 2: net ${f3(V.CONTRAST.drop)}. Frustration, yet food remains.` },
        { at: 29.8, say: `No arousal, no rebound: I = 0 gives ON ${f3(V.NO_AROUSAL.on)}, OFF ${f3(V.NO_AROUSAL.rebound)}.` },
      ],
      camera: [cam(1.6, [0, 0.7, 10.8], [0, 0.4, 0], 11), cam(17, [0.3, 0.8, 10.6], [0.2, 0.4, 0], 11), cam(34, [0, 0.8, 11.0], [0, 0.4, 0], 11)],
      shots: shots(8),
      model: { text: 'the book\'s worked case: A = B = 1, f(w) = w, I = 1, J = 2', up: 0.86 },
    },
    {
      id: 'rebounds-arousal', dur: 34, title: 'A flood in the shared inflow',
      beats: [
        { at: 0.4, say: 'Keep J, and suddenly raise the shared arousal: I jumps to I + ΔI.' },
        { at: 4.6, say: 'The gates have not moved yet: OFF = f(I*)·y₂ − f(I* + J)·y₁.' },
        { at: 8.8, say: 'With f = C·w the numerator collapses to ABCJ(CΔI − A).' },
        { at: 13.0, say: `Rebound at ΔI = 2, 1, 0.5: ${f3(V.NOVEL.big)}, ${f3(V.NOVEL.edge)}, ${f3(V.NOVEL.small)}: none.` },
        { at: 17.2, say: `Figure 13.33 swaps signal and gate, misprinting the numerator: ${f3(V.SLIP.printed)}, not ${f3(V.SLIP.truth)}.` },
        { at: 21.4, say: 'One burst reaches every dipole; the busiest reset hardest: a dipole field.' },
        { at: 25.6, say: `Faster than linear: weak J = 0.1 rises ${f3(V.UNBLOCK_SQ[0].before)} → ${f3(V.UNBLOCK_SQ[0].after)}; strong ones flip.` },
        { at: 29.8, say: 'Blocked features rise and active ones fall: attentional unblocking.' },
      ],
      camera: [cam(1.6, [0, 0.8, 11.0], [0, 0.5, 0], 11), cam(17, [0, 0.9, 11.4], [0, 0.6, 0], 11.5), cam(34, [0, 0.9, 11.2], [0, 0.5, 0], 11)],
      shots: shots(8),
      model: { text: 'A = B = C = 1, I = 1, J = 2; the slip check A = 2, ΔI = 3; unblocking f(w) = ([w − 1]⁺)²', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 13, Figures 13.26-13.34 (laws and worked cases, in our words); on Wikipedia, synaptic depression and afterimage (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Synaptic_fatigue',
  note: 'Our own words and drawings; no figure of the book is reproduced. The derivations are worked line by line and every number is computed by js/core/cmrb (gate, dipole). Figure 13.33\'s slips are shown crossed beside the corrected form, checked at A = 2, B = 1, f(w) = w, I = 1, J = 2, ΔI = 3.',
});

export const ANCHORS = G('Sluices', A('sluice gate', 'an opening that lets water out in proportion to itself'));

export const CAST = Object.freeze([
  part('the derived habituative transmitter', 'cistern', 'water', 'deriving-habituative-1',
    'transmitter y refilled at A(B − y) and released at S·y', 'a cistern refilled by a spring in proportion to its shortfall and drained through a gate',
    'c18d2.deriving-habituative-1', 'Real outflow from a tank goes with the square root of its head, so the mass-action outflow is stipulated; and transmitter is also inactivated, not only delivered.'),
  part('the gated output rises while the store falls', 'sluice gate', 'iron', 'deriving-habituative-2',
    'the signal S opening the gate: y* = AB/(A + S) falls while T* = ABS/(A + S) rises', 'a sluice gate opened wider: the cistern drops, the wheel still turns faster',
    'c18d2.deriving-habituative-2', 'A wider sluice would eventually empty a real cistern; here the output saturates gracefully at AB because refilling keeps pace.'),
  part('the gated dipole at equilibrium', 'water wheel', 'water', 'gated-dipole',
    'two habituative channels competing: net T₁ − T₂, and the OFF rebound when J stops', 'twin cisterns feeding two opposed wheels geared against each other',
    'c18d2.gated-dipole', 'Gearing for subtraction is an artifice: neural opponency is inhibition between populations, and its outputs are thresholded, not signed.'),
  part('the novelty rebound', 'seesaw', 'brass', 'rebounds-arousal',
    'an arousal jump larger than the recovery rate (CΔI > A) tipping the rested OFF side up', 'a seesaw whose rested side rises when a flood swells both inflows',
    'c18d2.rebounds-arousal', 'A flood rises gradually and a seesaw has inertia; an arousal burst is abrupt and brief, and nothing is stored in the tilt.'),
]);
export const PROOFS = ALL;

// ---- deriving-habituative-1: the cistern, the tap and the wheel ---------------------------------------------------------
const CX = -3.0; const WX = -0.9;
const tapWheel = (p, l, y, S, ang) => [
  ...cistern(`${p}-c`, [CX, FLOOR_Y + 0.02, 0], y, { w: 1.5, h: 1.8, d: 1.0 }),
  { id: `${p}-spring`, kind: 'tubes', smooth: SMOOTH_PIPE, material: 'iron', channel: 1, paths: [[[-5.0, 1.6, 0], [-4.0, 1.6, 0], [-3.4, 1.0, 0], [-3.3, 0.1, 0]]], thick: 0.06, g: 70 },
  ...rod(`${p}-spring`, [-4.0, 1.54, 0], { thick: 0.035 }),
  { id: `${p}-fall`, kind: 'cloud', material: 'water', body: false, g: 140, k: 1.1, points: (j, n) => { const u = (j + 0.5) / n; return [-3.3 + 0.04 * Math.sin(j), 0.1 - u * 0.9, 0.03 * Math.cos(j * 1.7)]; } },
  { id: `${p}-out`, kind: 'tubes', smooth: SMOOTH_PIPE, material: 'iron', channel: 1, paths: [[[CX + 0.87, -1.55, 0.2], [CX + 1.3, -1.55, 0.2], [CX + 1.5, -0.4, 0.2], [WX - 0.2, -0.45, 0.2]]], thick: 0.06, g: 70 },
  { id: `${p}-gate`, kind: 'slab', material: 'iron', channel: 1, pos: [CX + 1.05, -1.25 + 0.25 * clamp(S / 3, 0, 1), 0.2], size: [0.08, 0.5, 0.5], g: 40 },
  { id: `${p}-gate-guide`, kind: 'bar', material: 'iron', channel: 1, a: [CX + 1.05, FT, -0.07], b: [CX + 1.05, -0.6, -0.07], thick: 0.02, g: 12 },
  wheel(`${p}-w`, [WX, -0.95, 0], ang, { radius: 0.62 }),
];
const habit1 = set('h1', (l) => [
  floor('h1-floor'),
  ...tapWheel('h1', l, l > 21.6 && l < 23.4 ? 0.15 : 0.5, 1, -0.8 * l * 0.5),
  ...slate('h1-sl', [2.6, 0.75, -0.3], [
    { text: 'step 1:  T = S·B', from: 1 },
    { text: 'step 2:  T = S·y', from: 2 },
    { text: 'step 3:  dy/dt = A(B − y) − S·y', from: 4 },
    { text: 'A(B − y): refill toward B', from: 4 },
    { text: '−S·y: released as it acts', from: 4 },
  ], { h: 0.22 }),
], (l, end) => [
  lab('S', 'signal S opens the gate', [CX + 1.1, -0.65, 0.6], { tone: 'light', size: 'xs', alpha: end(1.0) }),
  lab('y', 'store y', [CX, 0.25, 0.6], { tone: 'gold', size: 'xs', alpha: end(9.2) }),
  lab('T', 'output T turns the wheel', [WX, 0.0, 0.5], { tone: 'gold', size: 'xs', alpha: end(9.6) }),
  lab('spr', 'spring: production at rate A', [-4.3, 2.0, 0], { tone: 'light', size: 'xs', alpha: end(17.6) }),
  lab('drop', 'no refill → y → 0, silence · no release → T = S·B, no habituation', [0, 2.65, 0], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
  lab('brk', 'a real tank drains as √head: the S·y outflow is stipulated', [0, 2.65, 0], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

// ---- deriving-habituative-2: the equilibrium line by line ----------------------------------------------------------------
const S_AT = (l) => (l < 21.4 ? 1 : V.GATE_S[clamp(Math.floor((l - 21.4) / 1.0), 0, 2)]);
const habit2 = set('h2', (l) => {
  const S = S_AT(l); const g = V.GATE_T[V.GATE_S.indexOf(S)] ?? V.GATE_T[1];
  return [
    floor('h2-floor'),
    ...tapWheel('h2', l, g.y, S, -1.5 * l * g.T),
    ...slate('h2-sl', [2.5, 0.85, -0.3], [
      { text: '0 = A(B − y) − S·y', from: 1 },
      { text: '0 = AB − Ay − Sy', from: 1 },
      { text: '(A + S)·y = AB', from: 2 },
      { text: 'y* = AB / (A + S)', from: 2 },
      { text: 'T* = S·y* = ABS / (A + S)', from: 3 },
      { text: 'dT*/dS = A²B / (A + S)² > 0', from: 4 },
    ], { h: 0.22 }),
  ];
}, (l, end) => {
  const S = S_AT(l); const g = V.GATE_T[V.GATE_S.indexOf(S)] ?? V.GATE_T[1];
  return [
    lab('v', `S = ${S}:  y* = ${f3(g.y)},  T* = ${f3(g.T)}`, [2.5, 2.35, 0.3], { tone: 'gold', size: 'sm', alpha: end(1.4) }),
    lab('fall', 'more use, less store', [CX, 0.4, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 21.0, 21.4) }),
    lab('rise', 'yet a faster wheel', ([WX, 0.05, 0.6]).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 13.8, 14.4, 21.0, 21.4) }),
    lab('lim', `S = 1000: T* = ${f3(V.GATE_T[3].T)}, just under AB = 1`, [2.5, 2.8, 0.3], { tone: 'light', size: 'xs', alpha: end(25.8) }),
  ];
});

// ---- deriving-habituative-3: the step response, live --------------------------------------------------------------------
const tOf3 = (l) => clamp(0.595 * (l - 1.44), 0, 12);
const GCUM = integral(V.GATE_RUN, 'T');
const G0 = [0.6, -1.5]; const GW = 4.4; const GH = 1.2;
const mapG = (t, T) => [G0[0] + (t / 12) * GW, G0[1] + T * GH, 0.12];
const habit3 = set('h3', (l) => {
  const t = tOf3(l); const y = sampleAt(V.GATE_RUN, 'y', t); const S = sampleAt(V.GATE_RUN, 'S', t);
  return [
    floor('h3-floor'),
    ...tapWheel('h3', l, y, S, -1.4 * at(GCUM, 'cum', t)),
    { id: 'h3-ax', kind: 'tubes', material: 'iron', channel: 1, paths: [[[G0[0], G0[1] + 2.0, 0.1], [G0[0], G0[1], 0.1], [G0[0] + GW, G0[1], 0.1]]], thick: 0.02, straight: true, g: 40 },
    ...boardBehind('h3-pb', { x: [0.4, 5.2], y: [-1.65, 0.65], z: 0.0 }),
    trace('h3-tr', (x) => sampleAt(V.GATE_RUN, 'T', x), { x0: 0, x1: 12, xNow: t, n: 70, map: mapG, radius: 0.035 }),
    ...slate('h3-sl', [2.8, 2.25, -0.4], [
      { text: `overshoot  S₁·AB/(A + S₀) = ${f3(V.GATE_STEP.overshoot)}`, from: 1 },
      { text: `habituated ABS₁/(A + S₁) = ${f3(V.GATE_STEP.habituated)}`, from: 2 },
      { text: `undershoot S₀·AB/(A + S₁) = ${f3(V.GATE_STEP.undershoot)}`, from: 3 },
      { text: `recovered  ABS₀/(A + S₀) = ${f3(V.GATE_STEP.recovered)}`, from: 4 },
    ], { h: 0.19 }),
  ];
}, (l, end) => {
  const t = tOf3(l); const T = sampleAt(V.GATE_RUN, 'T', t); const S = sampleAt(V.GATE_RUN, 'S', t);
  return [
    lab('now', `t = ${V.f2(t)}  ·  S = ${Math.round(S)}  ·  T = ${f3(T)}`, [mapG(6, 0)[0], G0[1] - 0.35, 0.3], { tone: 'gold', size: 'sm', alpha: end(1.0) }),
    lab('rate', 'y relaxes at rate A + S: 4 after the rise, 2 after the fall', [-2.0, 1.4, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.4, 8.8) }),
    lab('who', 'Abbott and colleagues · Tsodyks and Markram', [-2.0, 1.4, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
    lab('ph', 'photoreceptors: Carpenter and Grossberg 1981', [-2.0, 1.4, 0.3], { tone: 'light', size: 'xs', alpha: end(25.8) }),
  ];
});

// ---- gated-dipole: twin cisterns -------------------------------------------------------------------------------------------
const tOf4 = (l) => clamp(l < 17.2 ? 0.33 * l : 5.676 + 0.35 * (l - 17.2), 0, 12); // J is shut at model time 6
const D1 = integral(V.DIP_RUN, 'T1'); const D2 = integral(V.DIP_RUN, 'T2');
const dipole = set('gd', (l) => {
  const t = tOf4(l); const jOn = sampleAt(V.DIP_RUN, 'J', t) > 0 ? 1 : 0;
  return [
    floor('gd-floor'),
    ...twin('gd', { y1: sampleAt(V.DIP_RUN, 'y1', t), y2: sampleAt(V.DIP_RUN, 'y2', t), net: sampleAt(V.DIP_RUN, 'net', t), a1: -1.6 * at(D1, 'cum', t), a2: 1.6 * at(D2, 'cum', t), jOn }),
    ...slate('gd-a', [0, 1.95, -0.9], [
      { text: 'T₁ − T₂ = AB[S₁/(A+S₁) − S₂/(A+S₂)]', from: 1 },
      { text: '= AB[S₁(A+S₂) − S₂(A+S₁)] / ((A+S₁)(A+S₂))', from: 2 },
      { text: 'S₁A + S₁S₂ − S₂A − S₂S₁ = A(S₁ − S₂)', from: 2 },
      { text: 'ON = A²B[f(I+J) − f(I)] / ((A+f(I))(A+f(I+J)))', from: 3 },
    ], { h: 0.19, from: 1, to: 4 }),
    ...slate('gd-b', [0, 1.95, -0.9], [
      { text: 'J off:  OFF = f(I)·(y₂ − y₁)', from: 4 },
      { text: '= ABf(I)[f(I+J) − f(I)] / ((A+f(I))(A+f(I+J)))', from: 4 },
      { text: 'OFF / ON = f(I) / A', from: 5 },
    ], { h: 0.19, from: 4 }),
  ];
}, (l, end) => {
  const t = tOf4(l); const net = sampleAt(V.DIP_RUN, 'net', t);
  return [
    lab('net', `net ${f3(net)} ${net > 0.005 ? '(ON)' : net < -0.005 ? '(OFF rebound)' : ''}`, [0, -0.55, 0.6], { tone: net < -0.005 ? 'light' : 'gold', size: 'sm', alpha: end(1.0) }),
    lab('ion', 'ON: I + J', [-2.4, 0.0, 0.6], { tone: 'ember', size: 'xs', alpha: end(1.6) }),
    lab('ioff', 'OFF: I alone', [2.4, 0.0, 0.6], { tone: 'light', size: 'xs', alpha: end(2.0) }),
    lab('w', `the Weber denominator: y₁ = ${f3(V.DIP_STEADY.y1)}, y₂ = ${f3(V.DIP_STEADY.y2)}`, [0, 0.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
    lab('dec', `the rebound fades: ${f3(V.DIP_LATER[0])} after 0.5, ${f3(V.DIP_LATER[1])} after 1`, [0, 0.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
    lab('rey', `Reynolds 1968: J 1 → 3 at I = 2 doubles ON ${f3(V.REYNOLDS.low.on)} → ${f3(V.REYNOLDS.high.on)}, OFF ${f3(V.REYNOLDS.low.rebound)} → ${f3(V.REYNOLDS.high.rebound)}`, [0, 0.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 25.8, 26.4, 29.4, 29.8) }),
    lab('four', 'arousal, gating, competition, thresholding: all four needed', [0, 0.75, 0.3], { tone: 'gold', size: 'xs', alpha: end(30.0) }),
  ];
});

// ---- rebounds-arousal: the flood, the slip, unblocking ------------------------------------------------------------------
const tOf5 = (l) => clamp(l < 13 ? 0.32 * l : 4.2 + 0.2 * (l - 13), 0, 9); // the flood comes at model time 4
const N1 = integral(V.NOVEL_RUN, 'T1'); const N2 = integral(V.NOVEL_RUN, 'T2');
const PRINTED = ['AB(f(I*) − f(I*+J))', '− B(f(I*)f(I+J) − f(I)f(I*+J))'];
const TRUE = ['A²B(f(I*) − f(I*+J))', '+ AB(f(I*)f(I+J) − f(I)f(I*+J))'];
const SY = 2.05; const SH = 0.18; const SZ = -0.9;
const rebounds = set('ra', (l) => {
  const t = tOf5(l); const flood = sampleAt(V.NOVEL_RUN, 'I', t) > 1 ? 1 : 0; const net = sampleAt(V.NOVEL_RUN, 'net', t);
  const tilt = clamp(-0.5 * net, -0.35, 0.35);
  return [
    floor('ra-floor'),
    ...twin('ra', { y1: sampleAt(V.NOVEL_RUN, 'y1', t), y2: sampleAt(V.NOVEL_RUN, 'y2', t), net, a1: -1.6 * at(N1, 'cum', t), a2: 1.6 * at(N2, 'cum', t), jOn: 1, flood }),
    { id: 'ra-ss', kind: 'bar', material: 'brass', channel: 1, a: [-1.1, 0.95 + 1.1 * Math.sin(tilt), 0.95], b: [1.1, 0.95 - 1.1 * Math.sin(tilt), 0.95], thick: 0.07, g: 60 },
    { id: 'ra-fc', kind: 'slab', material: 'stone', channel: 1, tint: '#5f5852', pos: [0, 0.65, 0.95], rot: [0, 0, Math.PI / 4], size: [0.32, 0.32, 0.3], g: 30 },
    ...rod('ra-fc', [0, 0.424, 0.95], { thick: 0.04 }),
    ...slate('ra-a', [0, SY, SZ], [
      { text: 'OFF = f(I*)·y₂ − f(I*+J)·y₁', from: 1 },
      { text: 'f = C·w:  numerator ABCJ(CΔI − A)', from: 2 },
      { text: 'OFF = ABCJ(CΔI − A) / ((A+CI)(A+C(I+J)))', from: 2 },
    ], { h: 0.2, from: 1, to: 4 }),
    ...slate('ra-p', [-2.6, SY, SZ], PRINTED.map((text) => ({ text, ink: 'chalk' })), { h: SH, from: 4, to: 6, w: Math.max(...PRINTED.map((x) => textWidth(x, SH))) + 0.6 }),
    ...PRINTED.map((text, i) => strike(`ra-x${i}`, [-2.6, SY + (0.5 - i) * SH * 1.55 + 0.01, SZ + 0.06 + 0.035], text, SH, { from: 4, to: 6, thick: 0.006, tint: '#d0643a' })),
    ...slate('ra-t', [2.6, SY, SZ], TRUE.map((text) => ({ text })), { h: SH, from: 4, to: 6 }),
    ...slate('ra-u', [0, SY, SZ], V.UNBLOCK_SQ.filter((_, i) => i !== 1).map((r) => ({ text: `J = ${String(r.J).padEnd(3)}  ${f3(r.before).padStart(6)} → ${f3(r.after).padStart(6)}` })), { h: 0.19, from: 6 }),
  ];
}, (l, end) => {
  const t = tOf5(l); const net = sampleAt(V.NOVEL_RUN, 'net', t);
  return [
    lab('net', `net ${f3(net)} ${net > 0.005 ? '(ON)' : net < -0.005 ? '(OFF rebound)' : ''}`, [0, -0.25, 0.4], { tone: net < -0.005 ? 'light' : 'gold', size: 'sm', alpha: end(1.0) }),
    lab('jump', 'arousal I: 1 → 3 at once, J held at 2', [0, 1.4, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 12.6, 13.0) }),
    lab('pr', `printed: ${f3(V.SLIP.printed)}`, [-2.6, SY - 0.6, SZ + 0.2], { tone: 'ember', size: 'sm', alpha: win(l, 17.6, 18.2, 25.2, 25.6) }),
    lab('tr', `corrected: ${f3(V.SLIP.truth)}`, [2.6, SY - 0.6, SZ + 0.2], { tone: 'gold', size: 'sm', alpha: win(l, 18.0, 18.6, 25.2, 25.6) }),
    lab('c04', 'as station four showed: f(I*) meets y₂, f(I*+J) meets y₁', [0, SY + 0.75, -0.3], { tone: 'light', size: 'xs', alpha: win(l, 18.4, 19.0, 25.2, 25.6) }),
    lab('field', 'one arousal source, many dipoles: a dipole field', [0, SY + 0.75, -0.3], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
    lab('sq', 'before → after the burst ΔI = 2, f(w) = ([w − 1]⁺)²', [0, SY + 0.75, -0.3], { tone: 'light', size: 'xs', alpha: end(25.8) }),
    lab('brk', 'a flood rises slowly; a burst is abrupt and brief', [0, -2.2, 0.9], { tone: 'dim', size: 'xs', alpha: end(30.2) }),
  ];
});

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'deriving-habituative-1': habit1, 'deriving-habituative-2': habit2, 'deriving-habituative-3': habit3, 'gated-dipole': dipole, 'rebounds-arousal': rebounds }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { plaque, cloud };
