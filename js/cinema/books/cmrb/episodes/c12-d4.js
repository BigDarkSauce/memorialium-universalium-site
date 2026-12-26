/**
 * Film c12, deep dive 4: "Barberpoles, transparency and the chopsticks" (plan: coverage/s4.json c12d4, clusters ch08.P, Q,
 * R). It branches from the scene "tuning-forks".
 *   barberpole-motion    a corner balance with two salt pans and a glass pointer: averaging (smooth) against cancellation
 *                        (a snap), as the line turns from 30 to 60 degrees
 *   motion-transparency  two ice panes with drifts and wax gates: the gated dipole between opposite directions, and near
 *                        scales inhibiting far ones (a 5% nudge splits near right from far left)
 *   chopsticks-illusion  crossed glass rods and a ring of four stone stations: occluders decide together or apart
 * Every number is computed (js/core/cmrb/motion.js, c12-motion.js) and rounded half up; the band, weights and bias are ours.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c12-values.js';
import { floor, slate, FY, set, lab, win, every, grid, clamp01, mix, hash, arrow, arrows, gauge, curve } from './c12-kit.js';

const { f1, f2, f3 } = V;
const M = V.M;
const at = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
const MODEL = { up: 0.86 };
const D = V.MAE; const Ly = V.LAYERS; const CH = V.CHOP;
const deg = (a) => `${f1(a)}°`;

export const PLAY = Object.freeze({
  id: 'c12d4',
  title: 'Barberpoles, transparency and the chopsticks',
  scenes: [
    {
      id: 'barberpole-motion', dur: 34, title: 'Two salt pans and a pointer',
      beats: [
        { at: 0.4, say: 'At a barberpole\'s corner, terminators on two edges pull different ways.' },
        { at: 4.6, say: 'Averaging would weigh them by contact: direction turns smoothly with tilt.' },
        { at: 8.8, say: `Averaging at 30, 45, 60°: ${[0, 2, 4].map((i) => deg(V.CORNER_AVG[i])).join(', ')}.` },
        { at: 13.0, say: 'The book favours cancellation: near-equal pulls cancel, leaving the normal.' },
        { at: 17.2, say: 'Past a threshold, the edge nearest perpendicular wins outright: a snap.' },
        { at: 21.4, say: `Cancellation at 30, 45, 60°: ${[0, 2, 4].map((i) => deg(V.CORNER_CANCEL[i])).join(', ')}. A step.` },
        { at: 25.6, say: 'Between the corners both ends ride horizontal edges: horizontal motion.' },
        { at: 29.8, say: 'An informal observation: two accounts, two testable curves.' },
      ],
      camera: [at(0, [0.0, 0.9, 9.8], [0.0, 0.1, 0]), at(34, [0.4, 1.0, 10.0], [0.2, 0.1, 0])],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }, { at: 21.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our corner: tie band ±3° about 45°; weights sin φ, cos φ', ...MODEL },
    },
    {
      id: 'motion-transparency', dur: 40, title: 'Two panes of ice',
      beats: [
        { at: 0.4, say: 'Two sheets of dots slide through each other: we see two layers.' },
        { at: 4.6, say: 'Opposite directions compete through habituative gates: a gated dipole.' },
        { at: 8.8, say: `With A=B=1, J=1, I=2: z_on = ${f2(D.zOn)}, z_off = ${f2(D.zOff)}.` },
        { at: 13.0, say: `Outputs ${f2(D.on)} and ${f2(D.off)}: net ON ${f2(D.net)}.` },
        { at: 17.2, say: `Input off, gates unchanged: OFF ${f2(D.reboundOff)} beats ON ${f2(D.reboundOn)}. Rebound ${f2(D.rebound)}.` },
        { at: 21.4, say: 'Within each direction, near scales inhibit far scales.' },
        { at: 25.6, say: `Nudge near-right by 5%: near right ${f3(Ly.bigRight)}, near left ${f3(Ly.bigLeft)}.` },
        { at: 29.8, say: `Far right ${f3(Ly.smallRight)}, far left ${f3(Ly.smallLeft)}: near goes right, far left.` },
        { at: 34.0, say: 'Attention on one direction and scale spreads by MT–MSTv feedback.' },
      ],
      camera: [at(0, [1.0, 1.6, 9.8], [0.0, 0.0, 0], 9), at(6, [1.4, 2.0, 8.2], [0.0, 0.0, 0], 8.5), at(34, [-1.2, 1.9, 8.4], [0.0, 0.0, 0], 8.5), at(40, [-0.8, 1.6, 9.6], [0.0, 0.0, 0], 9)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }, { at: 21.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our weights: opponent 0.8, near-to-far 0.5, bias 5%', ...MODEL },
    },
    {
      id: 'chopsticks-illusion', dur: 36, title: 'Crossed glass rods',
      beats: [
        { at: 0.4, say: 'Two bars cross like chopsticks, sliding opposite ways.' },
        { at: 4.6, say: 'With visible occluders at their ends, the terminators are extrinsic, weak.' },
        { at: 8.8, say: `The crossing wins: both bars move up together at one depth (${CH.visible.state}).` },
        { at: 13.0, say: 'Hide the occluders: the bars\' own ends pull left and right, strongly.' },
        { at: 17.2, say: `Perfectly balanced, the crossing is ${CH.tie.state}.` },
        { at: 21.4, say: 'A small bias on bar A runs MST to MT to V1 to V2.' },
        { at: 25.6, say: 'V2 completes A through the crossing; B\'s boundary gains end gaps.' },
        { at: 29.8, say: `A near, sliding ${CH.onA.dirA}; B far, sliding ${CH.onA.dirB}. Bias B: the reverse.` },
      ],
      camera: [at(0, [0.0, 0.8, 9.6], [0.0, 0.1, 0]), at(26, [2.4, 1.0, 9.0], [0.0, 0.1, 0]), at(36, [3.2, 1.2, 8.4], [0.0, 0.1, 0])],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.2, stagger: 0.3 }, { at: 25.8, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our votes: crossing 1, ends 0.2 or 1, bias 0.05', ...MODEL },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 8 (3D FORMOTION; Berzhanskaya, Grossberg and Mingolla 2007); on Wikipedia, Barberpole illusion and Motion aftereffect (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Barberpole_illusion',
  note: 'Our own drawings of the displays. The corner rule, the layer weights and the chopsticks votes are our toys of the stated accounts, labelled ours.',
});

export const ANCHORS = Object.freeze({
  domain: 'Balances and salt',
  anchors: Object.freeze([
    Object.freeze({ noun: 'balance', shares: 'tips toward the heavier of two pans' }),
    Object.freeze({ noun: 'salt', shares: 'piles grain by grain into a pan' }),
  ]),
});

export const CAST = Object.freeze([
  part('cancellation at a corner', 'balance', 'brass', 'barberpole-motion',
    'near-equal terminator votes cancel and leave the normal φ − 90°; outside the band the edge nearest perpendicular wins outright', 'a brass corner balance whose glass pointer rests at the normal and snaps when one pan outweighs',
    'c12d4.balance', 'A balance swings smoothly through its tipping point; the snap is the book\'s informal reading, not a measured curve.'),
  part('terminators as weights', 'salt', 'salt', 'barberpole-motion',
    'horizontal-edge terminators weigh sin φ, vertical-edge ones cos φ; averaging gives the smooth direction atan2(−cos φ, sin φ)', 'salt pouring into each pan as terminators slide along its edge',
    'c12d4.salt', 'Salt adds up linearly; terminator signals are not simply counted, they compete.'),
  part('two depths from opponent directions', 'ice', 'ice', 'motion-transparency',
    'a gated dipole z = A/(A + BS) between opposite directions, and near-to-far inhibition: a 5% bias gives near right, far left', 'two panes of ice, near and far, each carrying one of two drifts once the other is stilled',
    'c12d4.ice', 'The panes flatten into one plane in the real display: depth is constructed, not given.'),
  part('together or apart', 'glass', 'glass', 'chopsticks-illusion',
    'the crossing\'s vote 1 against each bar\'s terminator vote: weak ends give one rising pair; strong ends and a bias give the biased bar near', 'two crossed glass rods that rise as one when their ends are hidden by blocks and slide apart in depth when not',
    'c12d4.glass', 'The ember passing station to station is a cartoon: all four areas work at once, and the crack heals when it leaves.'),
]);

const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const wrap = (a) => ((a % 360) + 360) % 360;
const angDist = (a, b) => { const d = Math.abs(wrap(a) - wrap(b)); return Math.min(d, 360 - d); };
export const PROOFS = Object.freeze({
  'c12d4.balance': P('The pointer rests at the normal and snaps: inside the tie band the cancellation reading is exactly φ − 90°; outside it, it is 0° for φ > 45° and 270° for φ < 45°, a jump of at least 45° across the band, while averaging changes by under 2° per degree of tilt.',
    () => every(grid([20, 25, 30, 35, 40, 42, 43, 44, 45, 46, 47, 48, 50, 55, 60, 65, 70], [2, 3]), ([phi, band]) => {
      const c = M.cornerDirection(phi, band); const a = V.C.averagingCorner(phi);
      if (Math.abs(phi - 45) <= band && !near(c, wrap(phi - 90))) return 'not the normal inside the band';
      if (Math.abs(phi - 45) > band && c !== (phi > 45 ? 0 : 270)) return 'not the winning edge outside the band';
      if (angDist(V.C.averagingCorner(phi + 1), a) > 2) return 'averaging jumped';
      if (angDist(M.cornerDirection(45 + band + 0.5, band), M.cornerDirection(45 - band - 0.5, band)) < 45) return 'no snap';
      return true;
    })),
  'c12d4.salt': P('The pans weigh sin φ and cos φ: averaging their unit votes gives a direction between 270° and 360° that equals the normal at 45°, and outside the tie band the cancellation winner is always the heavier pan.',
    () => every(grid([10, 20, 30, 38, 45, 52, 60, 70, 80, 85], [0, 3]), ([phi, band]) => {
      const a = V.C.averagingCorner(phi); const s = Math.sin((phi * Math.PI) / 180); const c = Math.cos((phi * Math.PI) / 180);
      if (!(a >= 270 - 1e-9 && a <= 360 + 1e-9)) return 'outside the corner';
      if (phi === 45 && !near(a, 315, 1e-9)) return 'not the normal at 45°';
      const win = M.cornerDirection(phi, band);
      if (Math.abs(phi - 45) > band && win !== (s > c ? 0 : 270)) return 'the lighter pan won';
      return true;
    })),
  'c12d4.ice': P('The panes split by depth: the gated dipole drives the input channel while it lasts and rebounds its opponent at offset, and with near-to-far inhibition any positive nudge to near-right gives near right over near left and far left over far right, with all four layer equations satisfied.',
    () => every(grid([0.5, 0.8, 0.9], [0.3, 0.5, 0.8], [0.02, 0.05, 0.2]), ([w, v, boost]) => {
      const r = M.transparencyScales({ w, v, boost });
      if (!near(r.bigRight, 1 + boost - w * r.bigLeft) || !near(r.bigLeft, 1 - w * r.bigRight)) return 'near equations';
      if (!near(r.smallRight, 1 - w * r.smallLeft - v * r.bigRight) || !near(r.smallLeft, 1 - w * r.smallRight - v * r.bigLeft)) return 'far equations';
      if (!(r.bigRight > r.bigLeft && r.smallLeft > r.smallRight)) return 'no split';
      const d = M.transparencyDipole({ A: 1, B: 1, J: 1, I: 1 + boost * 10 });
      if (!(d.net > 0 && d.rebound > 0)) return 'dipole';
      return true;
    })),
  'c12d4.glass': P('The rods rise together or slide apart: with weak (extrinsic) ends both bars move up as one at one depth for every bias up to 0.1; with strong ends the biased bar is seen near and the outcome flips with the bias\'s sign; with no bias it is unstable.',
    () => every(grid([0.1, 0.2, 0.3, 0.5, 1, 1.2], [-0.1, -0.05, 0, 0.05, 0.1]), ([tw, b]) => {
      const r = V.C.chopsticks({ termWeight: tw, bias: b });
      if (tw <= 0.5) return r.state === 'together' && r.depths === 1 ? true : `weak ends gave ${r.state}`;
      if (b === 0) return r.state === 'unstable' ? true : `no bias gave ${r.state}`;
      if (r.state !== 'apart' || r.depths !== 2) return `strong ends gave ${r.state}`;
      return r.near === (b > 0 ? 'A' : 'B') ? true : 'the wrong bar came near';
    })),
});

// =============================================== barberpole motion =======================================================
const AP = { cx: -2.2, cy: 0.4, w: 2.0, h: 1.6 }; const BAL = [1.0, 1.1, 0.3]; const PLOT = { x0: 2.0, y0: -1.4, sx: 0.06, sy: 0.022 };
const phiAt = (l) => mix(30, 60, clamp01((l - 9.0) / 16));
const bpSet = set('bm', (l) => {
  const phi = phiAt(l); const s = Math.sin((phi * Math.PI) / 180); const c = Math.cos((phi * Math.PI) / 180);
  const cancel = M.cornerDirection(phi, 3); const avg = V.C.averagingCorner(phi); const tilt = Math.max(-0.35, Math.min(0.35, (s - c) * 1.2));
  const ptr = (dirDeg, len) => [BAL[0] + len * Math.cos((dirDeg * Math.PI) / 180), BAL[1] - 0.25 + len * Math.sin((dirDeg * Math.PI) / 180), BAL[2] + 0.1];
  const L = 0.9; const lp = [AP.cx + 0.2, AP.cy - 0.05, 0.05];
  return [
    floor('bm-floor', { size: [12, 0.06, 5] }),
    ...[[0, AP.h / 2], [0, -AP.h / 2]].map(([dx, dy], i) => ({ id: `bm-h${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5f574e', pos: [AP.cx + dx, AP.cy + dy + (dy > 0 ? 0.1 : -0.1), 0], size: [AP.w + 0.4, 0.2, 0.3], g: 80 })),
    ...[[AP.w / 2, 0], [-AP.w / 2, 0]].map(([dx], i) => ({ id: `bm-v${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5f574e', pos: [AP.cx + dx + (dx > 0 ? 0.1 : -0.1), AP.cy, 0], size: [0.2, AP.h, 0.3], g: 80 })),
    { id: 'bm-line', kind: 'bar', material: 'chalk', channel: 2, a: [lp[0] - L * Math.cos((phi * Math.PI) / 180), lp[1] - L * Math.sin((phi * Math.PI) / 180), 0.05], b: [lp[0] + 0.6 * Math.cos((phi * Math.PI) / 180), lp[1] + 0.6 * Math.sin((phi * Math.PI) / 180), 0.05], thick: 0.035, g: 40 },
    // the corner balance: a brass beam tilted by the weights, salt in each pan, a glass pointer (cancellation) and a ghost (averaging)
    { id: 'bm-post', kind: 'bar', material: 'brass', channel: 1, a: [BAL[0], FY, BAL[2]], b: [BAL[0], BAL[1] - 0.1, BAL[2]], thick: 0.04, g: 30 },
    { id: 'bm-beam', kind: 'bar', material: 'brass', channel: 1, a: [BAL[0] - 0.9 * Math.cos(tilt), BAL[1] + 0.9 * Math.sin(tilt), BAL[2]], b: [BAL[0] + 0.9 * Math.cos(tilt), BAL[1] - 0.9 * Math.sin(tilt), BAL[2]], thick: 0.03, g: 30 },
    { id: 'bm-panL', kind: 'bowl', material: 'brass', channel: 2, pos: [BAL[0] - 0.9 * Math.cos(tilt), BAL[1] + 0.9 * Math.sin(tilt) - 0.3, BAL[2]], radius: 0.25, depth: 0.08, g: 40 },
    { id: 'bm-panR', kind: 'bowl', material: 'brass', channel: 2, pos: [BAL[0] + 0.9 * Math.cos(tilt), BAL[1] - 0.9 * Math.sin(tilt) - 0.3, BAL[2]], radius: 0.25, depth: 0.08, g: 40 },
    { id: 'bm-saltL', kind: 'cloud', material: 'salt', body: false, g: 260, k: 1.1, points: (j) => [BAL[0] - 0.9 + (hash(j, 3) - 0.5) * 0.35, BAL[1] - 0.25 + hash(j, 5) * 0.12, BAL[2] + (hash(j, 7) - 0.5) * 0.2] },
    { id: 'bm-saltR', kind: 'cloud', material: 'salt', body: false, g: 260, k: 1.1, points: (j) => [BAL[0] + 0.9 + (hash(j, 3) - 0.5) * 0.35, BAL[1] - 0.25 + hash(j, 5) * 0.12, BAL[2] + (hash(j, 7) - 0.5) * 0.2] },
    { id: 'bm-ptr', kind: 'bar', material: 'glass', channel: 3, a: [BAL[0], BAL[1] - 0.25, BAL[2] + 0.1], b: ptr(cancel, 0.75), thick: 0.035, g: 30 },
    { id: 'bm-ghost', kind: 'bar', material: 'chalk', channel: 3, a: [BAL[0], BAL[1] - 0.25, BAL[2] + 0.14], b: ptr(avg, 0.7), thick: 0.012, g: 20, from: 1 },
    // the two curves: direction against φ (averaging smooth, cancellation a step)
    curve('bm-avg', (p) => V.C.averagingCorner(p), { x0: 30, x1: 60, n: 31, map: (p, d) => [PLOT.x0 + (p - 30) * PLOT.sx, PLOT.y0 + (d - 260) * PLOT.sy, 0.2], material: 'chalk', thick: 0.015, from: 1 }),
    curve('bm-can', (p) => M.cornerDirection(p, 3) || 360, { x0: 30, x1: 60, n: 121, map: (p, d) => [PLOT.x0 + (p - 30) * PLOT.sx, PLOT.y0 + (d - 260) * PLOT.sy, 0.22], material: 'brass', thick: 0.02, from: 2 }),
    { id: 'bm-now', kind: 'bar', material: 'iron', channel: 2, a: [PLOT.x0 + (phi - 30) * PLOT.sx, PLOT.y0 - 0.1, 0.2], b: [PLOT.x0 + (phi - 30) * PLOT.sx, PLOT.y0 + 2.4, 0.2], thick: 0.008, g: 20, from: 1 },
    ...slate('bm-slate', [-1.4, 2.35, -0.8], [
      { text: 'averaging: atan2(−cos φ, sin φ)', from: 1 },
      { text: `φ = 30, 45, 60:  ${[0, 2, 4].map((i) => f1(V.CORNER_AVG[i])).join(', ')}°`, from: 1 },
      { text: `cancellation: ${[0, 2, 4].map((i) => f1(V.CORNER_CANCEL[i])).join(', ')}°`, from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => {
  const phi = phiAt(l);
  return [
    lab('phi', `φ = ${f1(phi)}° · cancellation ${f1(M.cornerDirection(phi, 3))}° · averaging ${f1(V.C.averagingCorner(phi))}°`, [0, -1.6, 0.8], { tone: 'gold', size: 'sm', alpha: end(9.2) }),
    lab('pl', 'direction against tilt φ', [PLOT.x0 + 0.9, PLOT.y0 + 2.6, 0.3], { tone: 'light', size: 'xs', alpha: end(9.6) }),
    lab('mid', 'middle region: both ends on horizontal edges → horizontal', [AP.cx, AP.cy + 1.25, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 25.8, 26.4, 29.4, 29.8) }),
    lab('brk', 'the ghost pointer swings smoothly: the averaging prediction', [AP.cx, AP.cy + 1.25, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
  ];
});

// =============================================== motion transparency =====================================================
const NEAR = { c: [-0.6, 0.7, 0.6], w: 3.8, d: 1.6 }; const FAR = { c: [-0.6, -1.0, -0.6], w: 2.8, d: 1.2 };
const transSet = set('mt', (l) => {
  const off = l >= 17.2 && l < 21.4; const split = clamp01((l - 25.6) / 4);
  const zOn = D.zOn; const zOff = D.zOff;
  const nR = mix(1, Ly.bigRight, split); const nL = mix(1, Ly.bigLeft, split); const fR = mix(1, Ly.smallRight, split); const fL = mix(1, Ly.smallLeft, split);
  return [
    floor('mt-floor', { size: [12, 0.06, 5] }),
    { id: 'mt-near', kind: 'slab', material: 'ice', channel: 1, pos: NEAR.c, size: [NEAR.w, 0.06, NEAR.d], g: 160, k: 0.5 },
    { id: 'mt-far', kind: 'slab', material: 'ice', channel: 1, pos: FAR.c, size: [FAR.w, 0.06, FAR.d], g: 140, k: 0.5 },
    { id: 'mt-dN', kind: 'cloud', material: 'sand', body: false, g: 500, k: 1, points: (j) => [NEAR.c[0] + (hash(j, 3) - 0.5) * NEAR.w * 0.9, NEAR.c[1] + 0.06 + hash(j, 5) * 0.06, NEAR.c[2] + (hash(j, 7) - 0.5) * NEAR.d * 0.8] },
    { id: 'mt-dF', kind: 'cloud', material: 'sand', body: false, g: 400, k: 1, points: (j) => [FAR.c[0] + (hash(j, 3) - 0.5) * FAR.w * 0.9, FAR.c[1] + 0.06 + hash(j, 5) * 0.06, FAR.c[2] + (hash(j, 7) - 0.5) * FAR.d * 0.8] },
    ...arrow('mt-nR', [NEAR.c[0] + 0.2, NEAR.c[1] + 0.25, NEAR.c[2] + 0.3], 0, 1.2 * nR, { mat: 'brass', from: 2, thick: 0.05, bead: 0.09 }),
    ...arrow('mt-nL', [NEAR.c[0] - 0.2, NEAR.c[1] + 0.25, NEAR.c[2] - 0.3], 180, 1.2 * nL, { mat: 'chalk', from: 2, thick: 0.05, bead: 0.09 }),
    ...arrow('mt-fR', [FAR.c[0] + 0.2, FAR.c[1] + 0.25, FAR.c[2] + 0.2], 0, 1.2 * fR, { mat: 'brass', from: 2, thick: 0.05, bead: 0.09 }),
    ...arrow('mt-fL', [FAR.c[0] - 0.2, FAR.c[1] + 0.25, FAR.c[2] - 0.2], 180, 1.2 * Math.max(0.02, fL), { mat: 'chalk', from: 2, thick: 0.05, bead: 0.09 }),
    // the dipole's wax gates (height = transmitter z) and output gauges (on, then the rebound)
    { id: 'mt-gOn', kind: 'slab', material: 'wax', channel: 2, tint: '#e8d6b0', pos: [3.2, FY + zOn * 1.6 / 2, 0.4], size: [0.3, Math.max(0.03, zOn * 1.6), 0.3], g: 60, to: 2 },
    { id: 'mt-gOff', kind: 'slab', material: 'wax', channel: 2, tint: '#e8d6b0', pos: [3.7, FY + zOff * 1.6 / 2, 0.4], size: [0.3, Math.max(0.03, zOff * 1.6), 0.3], g: 60, to: 2 },
    gauge('mt-oOn', [3.2, FY, 1.0], off ? D.reboundOn : D.on, { scale: 1.6, mat: 'gold', thick: 0.1, from: 1, to: 2 }),
    gauge('mt-oOff', [3.7, FY, 1.0], off ? D.reboundOff : D.off, { scale: 1.6, mat: 'iron', thick: 0.1, from: 1, to: 2 }),
    ...slate('mt-slate', [-2.6, 2.4, -1.0], [
      { text: 'z = A / (A + B S)', from: 0, to: 2 },
      { text: `on ${f2(D.on)}, off ${f2(D.off)}; rebound ${f2(D.rebound)}`, from: 1, to: 2 },
      { text: 'near: R = 1.05 − 0.8 L,  L = 1 − 0.8 R', from: 2 },
      { text: 'far:  R = 1 − 0.8 L − 0.5 R_near, ...', from: 2 },
      { text: `near ${f3(Ly.bigRight)} / ${f3(Ly.bigLeft)};  far ${f3(Ly.smallRight)} / ${f3(Ly.smallLeft)}`, from: 2 },
    ], { h: 0.14 }),
  ];
}, (l, end) => [
  lab('near', 'near pane (big scale)', [NEAR.c[0] - 1.6, NEAR.c[1] + 0.4, NEAR.c[2]], { tone: 'light', size: 'xs', alpha: end(1.0) }),
  lab('far', 'far pane (small scale)', [FAR.c[0] - 1.2, FAR.c[1] + 0.4, FAR.c[2]], { tone: 'light', size: 'xs', alpha: end(1.4) }),
  lab('g', l >= 17.2 && l < 21.4 ? 'input off: the rested gate rebounds' : 'wax gates: z on · z off', [3.45, FY + 1.6, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 21.0, 21.4) }),
  lab('brk', 'flattened, the panes are one plane: depth was constructed', [0, -1.65, 1.0], { tone: 'dim', size: 'xs', alpha: end(34.2) }),
]);

// =============================================== chopsticks ==============================================================
const X0 = [0, 0.2, 0]; const STN = [[0, 2.0], [2.2, 0.2], [0, -1.6], [-2.2, 0.2]]; const STN_NAMES = ['MST', 'MT', 'V1', 'V2'];
const chopSet = set('cs', (l) => {
  const visible = l < 13.0; const apart = l >= 25.6; const st = visible ? CH.visible : apart ? CH.onA : CH.tie;
  const u = (l % 3) / 3; const up = visible ? 0.6 * Math.sin(u * 2 * Math.PI) : 0; const slide = apart ? 0.8 * Math.sin(u * 2 * Math.PI) : st.state === 'unstable' ? 0.08 * Math.sin(l * 9) : 0;
  const zA = apart ? 0.5 * clamp01((l - 25.6) / 1.5) : 0; const zB = apart ? -0.5 * clamp01((l - 25.6) / 1.5) : 0;
  const ring = clamp01((l - 21.4) / 4); const k = Math.min(3, Math.floor(ring * 4)); const e = STN[k];
  return [
    floor('cs-floor', { size: [12, 0.06, 5] }),
    { id: 'cs-A', kind: 'bar', material: 'glass', channel: 2, a: [X0[0] - 1.4 - slide, X0[1] - 0.6 + up, zA], b: [X0[0] + 1.4 - slide, X0[1] + 0.6 + up, zA], thick: 0.06, g: 80 },
    { id: 'cs-B', kind: 'bar', material: 'glass', channel: 2, tint: '#b8d4e6', a: [X0[0] - 1.4 + slide, X0[1] + 0.6 + up, zB], b: [X0[0] + 1.4 + slide, X0[1] - 0.6 + up, zB], thick: 0.06, g: 80 },
    ...[[-1.5, 1], [1.5, 1], [-1.5, -1], [1.5, -1]].map(([x, y], i) => ({ id: `cs-occ${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [x, X0[1] + y * 0.65, 0.3], size: [0.5, 0.5, 0.2], g: 60, alpha: visible ? 1 : 0.02 })),
    ...STN.map(([x, y], i) => ({ id: `cs-st${i}`, kind: 'disc', material: 'stone', channel: 1, tint: '#5a524a', pos: [x * 1.4, y, -0.8], radius: 0.32, thick: 0.1, g: 60, from: 1 })),
    { id: 'cs-ember', kind: 'spheres', material: 'gold', channel: 3, tint: '#ff8a3a', radius: 0.1, points: [[e[0] * 1.4, e[1], -0.65]], g: 20, from: 1, alpha: l >= 21.4 && l < 25.8 ? 1 : 0.02 },
    { id: 'cs-glow', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffd27a', radius: 0.06, points: STN.map(([x, y]) => [x * 1.4, y, -0.65]), g: 20, from: 2, alpha: apart ? 0.6 : 0.02 },
    ...slate('cs-slate', [3.4, 2.1, -1.0], [
      { text: `visible occluders: ${CH.visible.state}`, from: 0 },
      { text: `hidden, no bias: ${CH.tie.state}`, from: 1 },
      { text: `bias A: A ${CH.onA.near === 'A' ? 'near' : 'far'}, ${CH.onA.dirA}`, from: 2 },
      { text: `bias B: B ${CH.onB.near === 'B' ? 'near' : 'far'}`, from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => [
  ...STN.map(([x, y], i) => lab(`n${i}`, STN_NAMES[i], [x * 1.4, y + 0.5, -0.6], { tone: 'light', size: 'xs', alpha: end(13.6 + 0.2 * i) })),
  lab('occ', 'occluders: the ends are not the bars\' own', [0, -1.55, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 12.6, 13.0) }),
  lab('brk', 'all four areas work at once; the passing ember is a cartoon', [0, -1.55, 0.8], { tone: 'dim', size: 'xs', alpha: end(29.9) }),
]);

const SETS = Object.freeze({ 'barberpole-motion': bpSet, 'motion-transparency': transSet, 'chopsticks-illusion': chopSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
