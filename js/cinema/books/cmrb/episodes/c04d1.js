/**
 * Film c04, deep dive 1: "Normalisation in learning: peak shift and partial reward" (plan: coverage/s1.json c04d1,
 * clusters ch01.K and ch01.L). It branches from the scene "relief".
 *   subtract       sand heaped round the rewarded 550 nm on a wooden tray, a red bell scooped out round the punished 570 nm:
 *                  the pile leans away, lower and narrower
 *   renormalise    a brass gate pours back all the sand there was: the narrower pile rises above the chalk line of the
 *                  trained peak (behavioural contrast); a few grains spill
 *   partial-reward a water wheel with two sluices: expected non-reward drains the frustration cistern, so reward arrives
 *                  with a rebound, settling to the same steady output
 *   shuttle-box    two ponds and a stone seesaw: relief from escape against fear of the refuge, until no net motivation is
 *                  left (learned helplessness); then a chain of iron nails carries affect link by link
 * Every number is computed (js/core/cmrb/gauss.js, dipole.js, c04-learning.js) and rounded half up (round.js); the
 * wavelengths and the toy schedules are the synthesis's illustrative values or ours, labelled so on screen.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { set, lab, win, at as cam, every } from '../../../episodes/ep01-parts.js';
import { peakShift, gaussian } from '../../../../core/cmrb/gauss.js';
import * as dipole from '../../../../core/cmrb/dipole.js';
import { shuttle } from '../../../../core/cmrb/c04-learning.js';
import { floor, cask, wheel, curve, FLOOR_Y, phonedAt } from './c04-parts.js';
import { column } from '../../../../core/cinema/props.js';
import { f1, f2, f3, SHIFT, gPlus, gMinus, gNet, PARTIAL, SHUTTLE } from './c04-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PIPE = 'a bent pipe curves round';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** Phone framing on every camera key (docs/MAKING-OBJECTS.md "On a phone"); desktop ignores it. */
const phoned = (keys, phone) => keys.map((k) => ({ ...k, phone }));
/** Where a thing's foot stands: the floor's upper face. */
const STAND = FLOOR_Y + 0.03;

// ---- the tray: wavelength 482..636 nm along x, response along y ---------------------------------------------------------
const TRAY_Y = -1.25; const HY = 2.1;
const X = (w) => (w - 556) * 0.042;
const map = (w, g) => [X(w), TRAY_Y + 0.06 + g * HY, 0];
const W0 = 482; const W1 = 636;
/** Grains of sand under a profile g (deterministic low-discrepancy points). */
const heap = (g) => (j) => { const w = W0 + ((j * 0.618034) % 1) * (W1 - W0); const v = (j * 0.7548777) % 1; return [X(w), TRAY_Y + 0.08 + v * g(w) * HY, (((j * 0.5698403) % 1) - 0.5) * 0.5]; };
const renorm = (w) => gNet(w) * SHIFT.areaRatio;
const TICKS = [500, 520, 540, 550, 570, 600, 620];
const TRAY_C = (X(W0) + X(W1)) / 2; const TRAY_W = X(W1) - X(W0) + 0.6;

export const PLAY = Object.freeze({
  id: 'c04d1',
  title: 'Normalisation in learning: peak shift and partial reward',
  scenes: [
    {
      id: 'subtract', dur: 36, title: 'Sand on a curved tray',
      beats: [
        { at: 0.4, say: 'Reward pecking at 550 nm: responding spreads to nearby colours.', concept: 'generalisation gradient' },
        { at: 5.2, say: 'Then train no pecking at 570 nm: a negative gradient centred there.' },
        { at: 10.0, say: `Subtract: the net peak moves to ${f1(SHIFT.peak)} nm, away from the punished colour.`, concept: 'peak shift' },
        { at: 15.0, say: `But subtraction only lowers: the net peak is ${f3(SHIFT.netPeak)}, below the old 1.` },
        { at: 20.0, say: `And narrower: ${f1(SHIFT.widthNet)} nm wide at half height, against ${f1(SHIFT.widthPlus)} nm.` },
        { at: 25.0, say: 'Gradients that overlap and slide need orderly maps of colour.' },
        { at: 30.4, say: 'Subtraction explains the shift, but not pecking more than ever.' },
      ],
      camera: phoned([cam(0, [0.2, 0.7, 9.6], [0.2, 0.0, 0], 9.5), cam(20, [-0.2, 0.5, 8.8], [-0.2, -0.1, 0], 9), cam(36, [0.0, 0.6, 9.2], [0.0, 0.0, 0], 9)], { look: [0.1, 0.1, 0], span: 7.4 }),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.4, dur: 1.6, stagger: 0.3 }, { at: 10.2, dur: 2.4, stagger: 0.5, lift: 0.4 }],
      model: { text: 'illustrative gradients: σ = 20 nm, punished height 0.8', up: 0.86 },
    },
    {
      id: 'renormalise', dur: 34, title: 'All the sand poured back',
      beats: [
        { at: 0.4, say: 'Shunting networks keep their total activity nearly fixed.', concept: 'normalisation' },
        { at: 5.0, say: 'So a brass gate pours all the sand back into the narrower outline.' },
        { at: 10.0, say: `The areas differ ${f2(SHIFT.areaRatio)} times: the peak rises from ${f3(SHIFT.netPeak)} to ${f3(SHIFT.renormPeak)}.` },
        { at: 15.0, say: 'Above the trained peak, at a colour never trained: behavioural contrast.', concept: 'behavioural contrast' },
        { at: 20.0, say: `Exact conservation is not needed: any factor above ${f2(SHIFT.contrastNeeds)} gives contrast.` },
        { at: 25.0, say: 'The same normalisation shapes brightness and the bowed serial curve.' },
        { at: 29.6, say: 'A few grains spill: the network conserves only approximately.' },
      ],
      camera: phoned([cam(2, [0.0, 0.9, 9.4], [0.0, 0.2, 0], 9.5), cam(34, [0.3, 0.8, 9.0], [0.0, 0.3, 0], 9)], { look: [0.1, 0.5, 0], span: 7.4 }),
      shots: [{ at: 0.4, dur: 1.6, stagger: 0.3 }, { at: 9.8, dur: 3.0, stagger: 0.6, lift: 0.6 }],
      model: { text: 'illustrative gradients: σ = 20 nm, punished height 0.8', up: 0.86 },
    },
    {
      id: 'partial-reward', dur: 36, title: 'A wheel with two sluices',
      beats: [
        { at: 0.4, say: 'Rats rewarded on only some runs run faster, and persist longer.', concept: 'partial reward' },
        { at: 5.0, say: 'On a partial schedule they come to expect no reward on this run.' },
        { at: 10.0, say: 'That expectation drains the frustration channel\'s cistern ahead of time.' },
        { at: 15.0, say: 'Reward then removes it and adds J: a rebound joins the reward.' },
        { at: 20.0, say: `Onset ${f3(PARTIAL.partialOnset)} against ${f3(PARTIAL.continuousOnset)} on a continuous schedule; the excess is the rebound.` },
        { at: 25.4, say: `Both settle to ${f3(PARTIAL.steady)}: the boost is brief, tied to the moment.` },
        { at: 30.6, say: 'Gambling and a rare phone call follow this logic; persistence can also help.' },
      ],
      camera: phoned([cam(2, [0.0, 1.2, 10.2], [0.0, 0.0, 0], 10), cam(36, [0.4, 1.0, 9.8], [0.2, 0.0, 0], 10)], { look: [0.0, 0.2, 0], span: 8.4 }),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 10.2, dur: 1.4, stagger: 0.3 }, { at: 15.2, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our numbers: A = B = 1, I = 0.5, J = 1, expected non-reward 1', up: 0.86 },
    },
    {
      id: 'shuttle-box', dur: 36, title: 'Two ponds and a seesaw',
      beats: [
        { at: 0.4, say: 'In a shuttle box the floor shocks; the animal flees to the other half.', concept: 'learned helplessness' },
        { at: 5.0, say: 'Escape earns relief, a rebound; but then that half is shocked too.' },
        { at: 10.0, say: `Relief stays ${f3(SHUTTLE.relief)}, while fear of the refuge climbs toward ${f3(SHUTTLE.fearMax)}.` },
        { at: 15.0, say: `From crossing ${SHUTTLE.stopsAt + 1}, fear outweighs relief: no reason left to escape.` },
        { at: 20.0, say: 'Learned helplessness: no exploring, persistent distress, as Seligman found.' },
        { at: 25.0, say: 'Conditioned reinforcers carry feeling: the sight of food, then chains of cues.', concept: 'conditioned reinforcers' },
        { at: 30.4, say: 'Advertising pairs a product with an arousing image to borrow its pull.' },
      ],
      camera: phonedAt([cam(2, [0.0, 1.6, 10.0], [0.0, -0.2, 0], 10), cam(24, [0.2, 1.2, 9.6], [0.4, 0.0, 0], 9.5), cam(36, [0.6, 1.0, 9.4], [0.8, 0.2, 0], 9.5)], [[0, [0.0, 0.2, 0], 6.6], [25.0, [4.85, 1.3, 0], 3.0]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 25.2, dur: 1.6, stagger: 0.4 }],
      model: { text: 'our toy: fear of the refuge grows 30% of the way per shock', up: 0.86 },
    },
  ],
});

// ---- sets ---------------------------------------------------------------------------------------------------------------------
/** The tray on two stone trestles, a brass ruler along its front edge. */
const tray = (id) => [
  { id: `${id}-tray-top`, kind: 'slab', material: 'wood', channel: 1, pos: [TRAY_C, TRAY_Y - 0.06, 0], size: [TRAY_W, 0.12, 1.0], g: 200, k: 0.5 },
  ...[TRAY_C - TRAY_W / 2 + 0.5, TRAY_C + TRAY_W / 2 - 0.5].map((x, i) => ({ id: `${id}-tray-trestle${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5f5852', pos: [x, (STAND + TRAY_Y - 0.12) / 2, 0], size: [0.34, TRAY_Y - 0.12 - STAND, 0.8], g: 40, k: 0.5 })),
  { id: `${id}-tray-ruler`, kind: 'bar', material: 'brass', channel: 1, a: [X(W0), TRAY_Y + 0.01, 0.52], b: [X(W1), TRAY_Y + 0.01, 0.52], thick: 0.02, g: 40 },
];
const tickLabels = (end, from = 1.2) => TICKS.map((w, i) => lab(`w${w}`, String(w), [X(w), TRAY_Y - (i % 2 ? 0.72 : 0.32), 0.55], { tone: w === 550 ? 'gold' : w === 570 ? 'ember' : 'dim', size: 'xs', alpha: end(from + 0.1 * i) }));
const chalkLine = (id, o = {}) => curve(id, gPlus, { x0: W0, x1: W1, n: 50, map, material: 'chalk', thick: 0.018, ...o });

const subtract = set('ps', () => [
  floor('ps-floor'), ...tray('ps'),
  { id: 'ps-plus', kind: 'cloud', material: 'sand', body: false, g: 2600, k: 1.0, points: heap(gPlus), to: 2 },
  curve('ps-minus', gMinus, { x0: W0, x1: W1, n: 50, map, material: 'iron', tint: '#c8553a', thick: 0.03, from: 1 }),
  { id: 'ps-net', kind: 'cloud', material: 'sand', body: false, g: 2600, k: 1.0, points: heap(gNet), from: 2 },
  chalkLine('ps-chalk', { from: 2 }),
  { id: 'ps-peak', kind: 'bar', material: 'gold', channel: 3, a: map(SHIFT.peak, 0), b: map(SHIFT.peak, SHIFT.netPeak + 0.08), thick: 0.02, g: 90, from: 2 },
], (l, end) => [
  ...tickLabels(end),
  lab('gp', 'G+: rewarded, around 550', [X(550), TRAY_Y + HY + 0.35, 0], { tone: 'gold', size: 'sm', alpha: win(l, 1.4, 2.0, 9.8, 10.2) }),
  lab('gm', 'G−: punished, around 570', [X(605), TRAY_Y + 0.8 * HY + 0.1, 0], { tone: 'ember', size: 'sm', alpha: end(6.0) }),
  lab('pk', `net peak ${f3(SHIFT.netPeak)} at ${f1(SHIFT.peak)} nm`, [X(SHIFT.peak) - 1.8, TRAY_Y + SHIFT.netPeak * HY + 0.25, 0], { tone: 'gold', size: 'sm', alpha: end(11.0) }),
  lab('ch', 'chalk: the old gradient, peak 1', [X(510) - 0.8, TRAY_Y + HY + 0.2, 0], { tone: 'light', size: 'xs', alpha: end(15.6) }),
  lab('wd', `half-height widths: ${f1(SHIFT.widthNet)} nm against ${f1(SHIFT.widthPlus)} nm`, [0, 2.3, 0], { tone: 'light', size: 'xs', alpha: end(20.4) }),
  lab('eq', 'N(w) = max(G+(w) − G−(w), 0)', [0, 2.7, 0], { tone: 'gold', size: 'sm', alpha: end(10.6) }),
]);

const renormalise = set('rn', (l) => {
  const pour = win(l, 6.0, 9.6);
  return [
    floor('rn-floor'), ...tray('rn'),
    { id: 'rn-net', kind: 'cloud', material: 'sand', body: false, g: 2400, k: 1.0, points: heap(gNet), to: 1 },
    { id: 'rn-full', kind: 'cloud', material: 'sand', body: false, g: 3000, k: 1.0, points: heap(renorm), from: 1 },
    { id: 'rn-spill', kind: 'cloud', material: 'sand', body: false, g: 120, k: 0.8, from: 1, points: (j) => [X(W1) + 0.2 + ((j * 0.618) % 1) * 0.6, FLOOR_Y + 0.05 + ((j * 0.7548) % 1) * 0.1, (((j * 0.5698) % 1) - 0.5) * 0.6] },
    chalkLine('rn-chalk'),
    curve('rn-outline', renorm, { x0: W0, x1: W1, n: 60, map, material: 'brass', thick: 0.03, from: 1 }),
    // the hopper: a wooden post behind the tray, an arm holding the brass chute, and the gate that slides up the post to pour
    { id: 'rn-hopper-post', kind: 'bar', material: 'wood', channel: 1, a: [-2.4, STAND, -0.7], b: [-2.4, 2.9, -0.7], thick: 0.05, g: 30 },
    { id: 'rn-hopper-arm', kind: 'bar', material: 'wood', channel: 1, a: [-2.4, 2.08, -0.7], b: [-2.4, 2.08, 0.03], thick: 0.035, g: 14 },
    { id: 'rn-hopper-gate', kind: 'slab', material: 'brass', channel: 1, pos: [-2.4, 2.35 + 0.4 * pour, -0.235], size: [0.5, 0.22, 0.87], g: 60 },
    { id: 'rn-hopper-chute', kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[-2.4, 2.21, 0], [-2.4, 1.95, 0], [X(SHIFT.peak) - 0.25, TRAY_Y + SHIFT.renormPeak * HY + 0.3, 0]]], thick: 0.05, g: 60 },
  ];
}, (l, end) => [
  ...tickLabels(end, 0.8),
  lab('one', 'chalk: trained peak 1 at 550', [X(505), TRAY_Y + HY + 0.15, 0], { tone: 'light', size: 'xs', alpha: end(1.6) }),
  lab('ratio', `area of G+ ÷ area of N = ${f2(SHIFT.areaRatio)}`, [0, 2.85, 0], { tone: 'gold', size: 'sm', alpha: end(10.4) }),
  lab('top', `${f3(SHIFT.renormPeak)} at ${f1(SHIFT.peak)} nm`, [X(SHIFT.peak) + 1.7, TRAY_Y + SHIFT.renormPeak * HY + 0.1, 0], { tone: 'gold', size: 'md', alpha: end(11.0) }),
  lab('need', `contrast needs a factor over 1/${f3(SHIFT.netPeak)} = ${f2(SHIFT.contrastNeeds)}`, [0, 2.4, 0], { tone: 'light', size: 'xs', alpha: end(20.4) }),
  lab('spill', 'only approximately conserved', [X(W1) - 0.3, TRAY_Y + 0.45, 0.3], { tone: 'dim', size: 'xs', alpha: end(30.0) }),
]);

// partial reward: a reward cistern and a frustration cistern feed a wheel through two sluices
const RC = [-3.4, FLOOR_Y + 0.03, 0]; const FC = [3.4, FLOOR_Y + 0.03, 0]; const WH = [0, -0.2, 0];
const A1 = 1; const B1 = 1; const I1 = 0.5; const JN = 1;
const yRest = dipole.steady({ I: I1, J: 0, A: A1, B: B1 }).y2; const yDrained = dipole.steady({ I: I1 + JN, J: 0, A: A1, B: B1 }).y2;
const partialSet = set('pr', (l) => {
  const drained = win(l, 10.4, 13.0);
  const yF = yRest + (yDrained - yRest) * drained;
  const speed = l < 15.2 ? PARTIAL.continuousOnset : PARTIAL.partialOnset;
  const both = l >= 15.2 ? 1 : 0;
  return [
    floor('pr-floor'),
    ...cask('pr-r', RC, yRest).pieces,
    ...cask('pr-f', FC, yF).pieces,
    wheel('pr-wheel-gear', WH, -1.4 * speed * l, { radius: 0.9 }),
    { id: 'pr-wheel-axle', kind: 'bar', material: 'iron', channel: 1, a: WH, b: [0, FLOOR_Y, -0.3], thick: 0.07, g: 20 },
    // each sluice leaves its jar through the wall low down and pours over the top of the wheel
    { id: 'pr-sluiceA-pipe', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'iron', channel: 1, paths: [[[-2.81, -1.2, 0.2], [-2.0, 1.4, 0.2], [-0.6, 1.2, 0.2]]], thick: 0.06, g: 70 },
    { id: 'pr-sluiceB-pipe', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'iron', channel: 1, paths: [[[2.81, -1.2, 0.2], [2.0, 1.4, 0.2], [0.6, 1.2, 0.2]]], thick: 0.06, g: 70, alpha: 0.35 + 0.65 * both },
    { id: 'pr-pourA', kind: 'cloud', material: 'water', body: false, g: 140, k: 1.1, points: (j, n) => [-0.55 + 0.03 * Math.sin(j), 1.15 - ((j + 0.5) / n) * 0.5, 0.25] },
    { id: 'pr-pourB', kind: 'cloud', material: 'water', body: false, g: 140, k: 1.1, from: 2, points: (j, n) => [0.55 + 0.03 * Math.sin(j), 1.15 - ((j + 0.5) / n) * 0.5, 0.25] },
  ];
}, (l, end) => [
  lab('r', 'reward channel', [RC[0], 0.45, 0.6], { tone: 'gold', size: 'xs', alpha: end(1.6) }),
  lab('f', 'frustration channel', [FC[0], 0.45, 0.6], { tone: 'ember', size: 'xs', alpha: end(1.8) }),
  lab('yr', `gate ${f3(yRest)}`, [RC[0], 0.0, 0.6], { tone: 'light', size: 'sm', alpha: end(2.4) }),
  lab('yf', `gate ${f3(l < 10.4 ? yRest : yDrained)}`, [FC[0], 0.0, 0.6], { tone: 'light', size: 'sm', alpha: end(2.6) }),
  lab('cont', `continuous: (I+J)·${f3(yRest)} − I·${f3(yRest)} = ${f3(PARTIAL.continuousOnset)}`, [0, 2.4, 0], { tone: 'light', size: 'sm', alpha: win(l, 3.0, 3.6, 19.6, 20.0) }),
  lab('part', `partial: (I+J)·${f3(yRest)} − I·${f3(yDrained)} = ${f3(PARTIAL.partialOnset)}`, [0, 2.0, 0], { tone: 'gold', size: 'sm', alpha: end(16.0) }),
  lab('ex', `excess ${f3(PARTIAL.excess)} = I·(${f3(yRest)} − ${f3(yDrained)}), the rebound`, [0, 2.5, 0], { tone: 'gold', size: 'xs', alpha: end(20.4) }),
  lab('st', `steady, both schedules: ${f3(PARTIAL.steady)}`, [0, -1.2, 1.2], { tone: 'light', size: 'xs', alpha: end(25.8) }),
  lab('brk', 'not momentum: the wheel is braked between runs; persistence is learned', [0, -1.7, 1.2], { tone: 'dim', size: 'xs', alpha: end(31.0) }),
]);

// the shuttle box: two ponds, a stone seesaw of net motivation, then a chain of iron nails
const PONDS = [[-2.0, FLOOR_Y + 0.05, 0.4], [2.0, FLOOR_Y + 0.05, 0.4]];
const crossing = (l) => clamp(Math.floor((l - 6) / 2.2), 0, SHUTTLE.net.length - 1);
const SEE = [0, -0.6, -0.6]; const BOTTLE_Y = -0.45; const GAL_X = 3.4; const HANG_X = 4.0;
const shuttleSet = set('sb', (l) => {
  const k = crossing(l); const net = l < 6 ? SHUTTLE.relief : SHUTTLE.net[k];
  const tilt = clamp(-2.2 * net, -0.5, 0.5); const L = 2.2;
  const side = l < 6 ? 0 : (k + 1) % 2;
  return [
    floor('sb-floor'),
    ...PONDS.map((p, i) => ({ id: `sb-basin${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5f5852', pos: [p[0], p[1] - 0.03, p[2]], size: [2.2, 0.1, 1.4], g: 60 })),
    ...PONDS.map((p, i) => ({ id: `sb-pond${i}`, kind: 'water', material: 'water', channel: 2, tint: '#c4f0ff', pos: [p[0], p[1] + 0.06, p[2]], radius: 0.62, ripples: 3, g: 120 })),
    { id: 'sb-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [0, FLOOR_Y + 0.3, 0.4], size: [0.12, 0.6, 1.4], g: 40 },
    { id: 'sb-animal', kind: 'spheres', material: 'gold', channel: 3, radius: 0.16, points: [[PONDS[side][0], PONDS[side][1] + 0.2, PONDS[side][2]]], g: 90, to: 1 },
    { id: 'sb-fulcrum-post', kind: 'bar', material: 'stone', channel: 1, a: [SEE[0], FLOOR_Y, SEE[2]], b: [SEE[0], SEE[1] - 0.1, SEE[2]], thick: 0.06, g: 30 },
    { id: 'sb-seesaw-plank', kind: 'slab', material: 'wood', channel: 1, pos: SEE, rot: [0, 0, tilt], size: [2 * L, 0.1, 0.36], g: 60 },
    // a gallows post holds the magnet; the nails hang from it link by link; the product stands below on a plinth
    { id: 'sb-gallows-post', kind: 'bar', material: 'wood', channel: 1, a: [GAL_X, STAND, -0.4], b: [GAL_X, 2.54, -0.4], thick: 0.05, g: 30, from: 1 },
    { id: 'sb-gallows-arm', kind: 'bar', material: 'wood', channel: 1, a: [GAL_X, 2.5, -0.4], b: [GAL_X + 1.0, 2.5, -0.4], thick: 0.04, g: 20, from: 1 },
    { id: 'sb-magnet-block', kind: 'slab', material: 'iron', channel: 1, pos: [HANG_X, 2.3, -0.4], size: [0.7, 0.3, 0.3], g: 40, from: 1 },
    { id: 'sb-chain-nails', kind: 'spheres', material: 'stone', channel: 3, tint: '#93a0ad', radius: 0.07, points: Array.from({ length: 7 }, (_, i) => [HANG_X + 0.05 * Math.sin(i), 2.0 - i * 0.28, -0.4]), g: 50, from: 1, alpha: win(l, 26.4, 28.0) },
    ...column('sb-plinth', { foot: [HANG_X, STAND, -0.4], height: BOTTLE_Y - STAND, radius: 0.14, from: 1 }).pieces,
    { id: 'sb-bottle-glass', kind: 'lathe', material: 'glass', channel: 3, tint: '#ffd36b', pos: [HANG_X, BOTTLE_Y, -0.4], profile: [[0, 0], [0.15, 0], [0.16, 0.03], [0.16, 0.28], [0.1, 0.36], [0.05, 0.4], [0.05, 0.48], [0.065, 0.5], [0, 0.5]], g: 60, from: 1, alpha: win(l, 28.0, 29.0) },
  ];
}, (l, end) => {
  const k = crossing(l); const net = l < 6 ? SHUTTLE.relief : SHUTTLE.net[k];
  return [
    lab('rl', 'relief of escaping', [-2.2, 0.3, -0.6], { tone: 'light', size: 'xs', alpha: end(5.4) }),
    lab('fr', 'fear of the refuge', [2.2, 0.3, -0.6], { tone: 'ember', size: 'xs', alpha: end(5.8) }),
    lab('net', l < 6 ? `relief ${f3(SHUTTLE.relief)}` : `crossing ${k + 1}: relief ${f3(SHUTTLE.relief)} − fear ${f3(SHUTTLE.fear[k])} = ${f3(net)}`, [0, 2.4, 0], { tone: net > 0 ? 'light' : 'ember', size: 'sm', alpha: win(l, 3.0, 3.6, 24.6, 25.0) }),
    lab('stop', 'no net motivation: helplessness', [0, 2.0, 0], { tone: 'ember', size: 'xs', alpha: win(l, 16.0, 16.6, 24.6, 25.0) }),
    lab('chain', 'secondary conditioning: cue after cue, link by link', [4.85, 3.0, -0.4], { tone: 'gold', size: 'xs', alpha: end(26.6) }),
    lab('bottle', 'the product, glowing with borrowed affect', [5.3, -0.2, -0.4], { tone: 'light', size: 'xs', alpha: end(30.8) }),
  ];
});

const SETS = { subtract, renormalise, 'partial-reward': partialSet, 'shuttle-box': shuttleSet };

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 1; on Wikipedia, learned helplessness (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Learned_helplessness',
  note: 'Our own words and drawings; no figure of the book is reproduced. Peak shift is computed by js/core/cmrb/gauss.js on illustrative gradients, partial reward by js/core/cmrb/dipole.js, the shuttle box by our toy in js/core/cmrb/c04-learning.js.',
});

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
/**
 * Two transmitter gates dy/dt = A(B − y) − S·y integrated by RK4 [an independent route to partialReward]: equilibrated to
 * signals `before` (ON, OFF) for 40/A, then switched to `after`; returns the net output S1·y1 − S2·y2 at the switch and
 * long after it.
 */
function gatesRun(before, after, { A, B }, dt = 0.002) {
  const step = (y, S) => { const d = (v) => A * (B - v) - S * v; const k1 = d(y); const k2 = d(y + 0.5 * dt * k1); const k3 = d(y + 0.5 * dt * k2); const k4 = d(y + dt * k3); return y + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); };
  let y1 = 0; let y2 = 0; const n = Math.round(40 / A / dt);
  for (let q = 0; q < n; q += 1) { y1 = step(y1, before[0]); y2 = step(y2, before[1]); }
  const onset = after[0] * y1 - after[1] * y2;
  for (let q = 0; q < n; q += 1) { y1 = step(y1, after[0]); y2 = step(y2, after[1]); }
  return { onset, settled: after[0] * y1 - after[1] * y2 };
}
const simpson = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i += 1) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };

export const PROOFS = Object.freeze({
  'c04d1.peak-shift': P('The sand left after scooping is N = max(G+ − G−, 0): for every punished colour above the rewarded one and every scoop depth tried, the net peak moves away from the punished colour, stays below the rewarded peak of 1, and the pile is narrower at half height.',
    () => every(grid([10, 20, 30, 40], [0.4, 0.6, 0.8], [15, 20]), ([d, amp, sigma]) => {
      const r = peakShift({ plus: { mu: 550, sigma }, minus: { mu: 550 + d, sigma, amp } });
      if (!(r.shift < 0)) return `peak moved toward the punished colour (${r.shift})`;
      if (!(r.netPeak < 1)) return `net peak ${r.netPeak}`;
      if (!(r.widthNet < r.widthPlus)) return 'not narrower';
      return true;
    })),
  'c04d1.contrast': P('Pouring back all the sand: N* = N·(∫G+/∫N) holds the area of G+ (checked by our own Simpson integral), its peak is the net peak times the area ratio, and it rises above the trained peak exactly when that ratio exceeds 1/(net peak).',
    () => every(grid([10, 20, 30, 40], [0.4, 0.6, 0.8], [15, 20]), ([d, amp, sigma]) => {
      const r = peakShift({ plus: { mu: 550, sigma }, minus: { mu: 550 + d, sigma, amp } });
      const N = (w) => Math.max(gaussian(w, 550, sigma) - gaussian(w, 550 + d, sigma, amp), 0) * r.areaRatio;
      const area = simpson(N, 400, 720);
      if (Math.abs(area - r.areaPlus) > 1e-3 * r.areaPlus) return `area ${area} against ${r.areaPlus}`;
      if (Math.abs(r.renormPeak - r.netPeak * r.areaRatio) > 1e-12) return 'peak is not net peak times the ratio';
      if ((r.renormPeak > 1) !== (r.areaRatio > r.contrastNeeds)) return 'contrast condition fails';
      return true;
    })),
  'c04d1.partial-reward': P('The second sluice is the rebound: for 24 arousals, rewards and expected non-rewards, two transmitter gates integrated by RK4 (OFF gate first drained by I + Jn, or only by I on continuous reward, then reward I + J on ON and I on OFF) give onsets equal to dipole.partialReward\'s, the partial onset above the continuous one by I·(y − y_drained) with y = AB/(A + I), y_drained = AB/(A + I + Jn), and both settling to the same steady ON A²B·J/((A + I)(A + I + J)).',
    () => every(grid([0.25, 0.5, 1, 2], [0.5, 1, 2], [0.5, 1]), ([I, J, Jn]) => {
      const A = 1; const B = 1; const r = dipole.partialReward({ I, J, Jn, A, B });
      const part = gatesRun([I, I + Jn], [I + J, I], { A, B }); const cont = gatesRun([I, I], [I + J, I], { A, B });
      if (Math.abs(part.onset - r.partialOnset) > 1e-9 || Math.abs(cont.onset - r.continuousOnset) > 1e-9) return `onsets ${part.onset}, ${cont.onset}`;
      const y = (A * B) / (A + I); const yd = (A * B) / (A + I + Jn);
      if (!(part.onset > cont.onset) || Math.abs(part.onset - cont.onset - I * (y - yd)) > 1e-9) return `excess ${part.onset - cont.onset}`;
      const on = (A * A * B * J) / ((A + I) * (A + I + J));
      return (Math.abs(part.settled - on) < 1e-9 && Math.abs(cont.settled - on) < 1e-9 && Math.abs(r.steady - on) < 1e-12) || 'steady differs';
    })),
  'c04d1.shuttle-box': P('The seesaw is relief minus learned fear of the refuge: for 40 arousals below the gate rate (I < A), rates and shocks, the relief and the shock\'s fear the toy uses equal the rebound and ON of the dipole run by RK4 (dipole.simulate), relief is below fear, the net motivation falls at every crossing until it runs out (and never rises after), and it first reaches zero at the crossing the closed form k* = ⌈ln(1 − relief/fear)/ln(1 − rate)⌉ predicts (either side of an exact tie), within sixty. Negative control: with arousal above the gate rate (I = 1.5 A) relief exceeds fear and motivation never runs out, which the same test reports.',
    () => {
      const runDipole = (I, J) => { const dt = 0.002; const run = dipole.simulate({ I: [[0, I]], J: [[0, 0], [1, J], [31, 0]] }, { A: 1, B: 1, dt, T: 31.01 }); const k = Math.round(31 / dt); return { on: run.net[k - 1], rebound: -run.net[k] }; };
      const r = every(grid([0.1, 0.25, 0.5, 0.8], [0.1, 0.3, 0.5, 0.7, 0.9], [1, 2]), ([I, rate, J]) => {
        const s = shuttle(60, { I, J, A: 1, B: 1, rate }); const d = runDipole(I, J);
        if (Math.abs(s.relief - d.rebound) > 1e-6 || Math.abs(s.fearMax - d.on) > 1e-6) return `toy ${s.relief}/${s.fearMax} vs RK4 ${d.rebound}/${d.on}`;
        if (!(s.relief < s.fearMax)) return 'relief not below fear';
        for (let k = 1; k < s.net.length; k += 1) if (!(s.net[k] <= s.net[k - 1]) || (k <= s.stopsAt && !(s.net[k] < s.net[k - 1]))) return `net did not fall at ${k}`;
        const x = Math.log(1 - s.relief / s.fearMax) / Math.log(1 - rate); const kStar = Math.ceil(x) - 1;
        const tie = Math.abs(x - Math.round(x)) < 1e-9; // fear equals relief exactly at a crossing: rounding decides which side
        return (s.stopsAt >= 0 && (s.stopsAt === kStar || (tie && s.stopsAt === Math.round(x)))) || `stops at ${s.stopsAt}, closed form ${kStar}`;
      });
      if (!r.ok) return r;
      const neg = shuttle(60, { I: 1.5, J: 1, A: 1, B: 1, rate: 0.5 });
      return neg.relief > neg.fearMax && neg.stopsAt === -1 ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: 'negative control: motivation ran out above the gate rate' };
    }),
});

export const CAST = Object.freeze([
  part('peak shift by normalisation', 'sand', 'sand', 'subtract', 'the net generalisation gradient N = max(G+ − G−, 0)', 'the sand left on the tray after a red bell of it is scooped out',
    'c04d1.peak-shift', 'Real gradients are firing rates in a map of colour cells, not a heap; the tray only shows the shape.'),
  part('behavioural contrast', 'sand', 'sand', 'renormalise', 'renormalisation of the total activity of a shunting map', 'all the sand there was poured back into the narrower outline',
    'c04d1.contrast', 'The network conserves its total only approximately; a few grains spill to mark the approximation.'),
  part('partial reward', 'water wheel', 'iron', 'partial-reward', 'the net output at reward onset, direct reward plus the rebound from disconfirmed non-reward', 'an iron wheel turned by two sluices at once',
    'c04d1.partial-reward', 'The wheel\'s momentum is not the mechanism; persistence is learned, so the wheel is braked between runs.'),
  part('learned helplessness', 'seesaw', 'wood', 'shuttle-box', 'net motivation to escape: relief from escape minus learned fear of the refuge', 'a stone seesaw that sinks from the relief side as fear of the refuge is loaded on',
    'c04d1.shuttle-box', 'A seesaw weighs mass; here the loads are learned predictions, and the toy rate of fear learning is ours.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
