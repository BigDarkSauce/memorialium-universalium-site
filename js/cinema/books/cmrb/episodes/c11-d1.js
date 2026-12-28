/**
 * Film c11, deep dive 1: "Eight persistence properties, computed" (plan: coverage/s3.json c11d1, clusters ch07.E-H). It
 * branches from the scene "reset-blade".
 *   real-contours        the reservoir gauges timed with stopwatches: longer and brighter flashes rebound more (ch07.E)
 *   illusory-contours    a bridge with blades only at its anchors unravels inward; rise then fall (ch07.F)
 *   persistence-after    an adapter pre-drains one reservoir or the other (ch07.G)
 *   persistence-spatial  a neighbour's lamp dims a candle's afterglow; the interval paradox; lessons (ch07.H)
 * Rebounds use the COVERAGE set, milliseconds the STUDY set of js/core/cmrb/persistence.js; both are named on screen.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, txt, slateOn, floor, FLOOR_Y, FT, cistern, millraces, stopwatch, plot, flame, cloud, trail, cam, phonedAt, chalkBoard, shelf } from './c11-kit.js';
import * as V from './c11-values.js';
import { PROOFS as ALL } from './c11-rigor.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PIPE = 'a bent pipe curves round';
// A plot's line runs point to point between its computed values (a smooth curve would invent values between them).
const straightCurve = (p) => (p?.kind === 'tubes' && /-cv$/.test(p.id ?? '') ? { ...p, straight: true } : p);

const { f3, f2, f1, f0 } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const DUR_LABELS = V.COV_DUR.map((r) => r.duration);

export const PLAY = Object.freeze({
  id: 'c11d1',
  title: 'Eight persistence properties, computed',
  scenes: [
    {
      id: 'real-contours', dur: 30, title: 'The gauges timed with stopwatches',
      beats: [
        { at: 0.4, say: 'Bowen, Pola and Matin: real contours persist less after longer flashes.' },
        { at: 4.6, say: 'And brighter flashes persist less still: the paradox at the core.' },
        { at: 8.8, say: 'Derive: while the flash is on, the horizontal gate relaxes toward its drained level.' },
        { at: 13.0, say: `Durations 0.25 to 4: z falls ${f3(V.COV_DUR[0].yOn)} → ${f3(V.COV_DUR[4].yOn)}; rebound rises ${f3(V.COV_DUR[0].rebound)} → ${f3(V.COV_DUR[4].rebound)}.` },
        { at: 17.2, say: `Brighter: J = 1, 2, 4 give rebounds ${f3(V.COV_J[0].rebound)}, ${f3(V.COV_J[1].rebound)}, ${f3(V.COV_J[2].rebound)}.` },
        { at: 21.4, say: `Bigger rebound, faster cut: our persistence falls ${f1(V.REAL_DUR[0])} → ${f1(V.REAL_DUR[4])} ms.` },
        { at: 25.6, say: 'The curves flatten: once the gate has settled, longer adds nothing.' },
      ],
      camera: phonedAt([cam(0, [0.2, 1.0, 11.6], [0.2, 0.2, 0], 11.5), cam(15, [0.4, 0.9, 11.2], [0.4, 0.2, 0], 11.5), cam(30, [0.2, 1.0, 11.6], [0.2, 0.3, 0], 11.5)], [[0, [-3.75, -0.6, 0], 4.2], [9.6, [-3.6, 1.15, -0.4], 6.2], [13.0, [3.0, 0.3, -0.2], 3.8], [21.4, [0.65, 2.1, 0], 3.9], [23.2, [3.15, 2.1, 0], 3.9]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.0, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.0, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'rebounds: set COVERAGE · ms: set STUDY (our model, directions only)', up: 0.86 },
    },
    {
      id: 'illusory-contours', dur: 32, title: 'Blades only at the anchors',
      beats: [
        { at: 0.4, say: 'Meyer and Ming: illusory contours persist longer than real ones.' },
        { at: 4.6, say: `Reset starts only where input stops: ${V.SITES.real} sites if real, ${V.SITES.illusory} if illusory.` },
        { at: 8.8, say: 'Bipoles need both flanks, so the illusory contour unravels from its ends inward.' },
        { at: 13.0, say: 'Francis, Grossberg and Mingolla simulated it; Ringach and Shapley later saw it.' },
        { at: 17.2, say: `Building takes time: after 10, 20, 50 ms, strength ${f3(V.FORM[0])}, ${f3(V.FORM[1])}, ${f3(V.FORM[2])}.` },
        { at: 21.4, say: `So illusory persistence rises, then falls: peak ${f1(V.PEAK.T)} ms at ${f0(V.PEAK.duration)} ms.`, concept: 'rise then fall' },
        { at: 25.6, say: 'Rise is building, fall is habituation; real contours show only the fall.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.2, 12.0], [0, 0.0, 0], 12), cam(16, [0.0, 1.0, 11.6], [0, 0.0, 0], 12), cam(32, [0.0, 1.0, 12.0], [0, -0.2, 0], 12)], [[0, [-2.75, 0.3, 0], 5.2], [4.8, [3.05, 0.3, 0], 5.8], [17.8, [3.6, -1.3, -0.3], 4.2], [21.8, [0.05, -1.0, 0.5], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.0, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.0, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'set STUDY; illusory: 4 of 20 sites, building time 10 ms (our model)', up: 0.86 },
    },
    {
      id: 'persistence-after', dur: 30, title: 'Pre-draining one reservoir',
      beats: [
        { at: 0.4, say: 'Meyer, Lawson and Cohen: an adapting bar shown before the test.' },
        { at: 4.6, say: 'Same orientation: shorter persistence. Perpendicular: longer.' },
        { at: 8.8, say: 'A same adapter pre-drains the test\'s own reservoir: like a longer flash.' },
        { at: 13.0, say: `Perpendicular drains the opponent: z_OFF ${f3(V.PRE[0].zOff)}, ${f3(V.PRE[1].zOff)}, ${f3(V.PRE[2].zOff)}: rebounds ${f3(V.PRE[0].rebound)}, ${f3(V.PRE[1].rebound)}, ${f3(V.PRE[2].rebound)}.` },
        { at: 17.2, say: `Our model in ms: none ${f1(V.ADAPT_T.none)}, same ${f1(V.ADAPT_T.same)}, perpendicular ${f1(V.ADAPT_T.perpendicular)}.` },
        { at: 21.4, say: 'Simple fatigue would shorten after same, but never lengthen after perpendicular.' },
        { at: 25.6, say: 'Gates in both channels, perpendicular opponents, and rebound size setting reset speed.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.8, 13.4], [0, 0.4, 0], 13), cam(15, [0.0, 1.6, 13.0], [0, 0.4, 0], 13), cam(30, [0.0, 1.8, 13.4], [0, 0.5, 0], 13)], [[0, [-3.3, 0.0, 0], 4.6], [9.2, [-2.6, 0.2, 0], 5.6], [13.4, [0, 2.65, -0.7], 3.4], [17.6, [4.0, 2.9, -0.4], 4.4], [21.6, [-4.0, 2.4, -0.6], 3.6], [25.8, [0, 0.6, 0], 7.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.0, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'gauges: set STUDY, adapter 500 ms, blank 30 ms; z_OFF 0.45, 0.40 illustrative', up: 0.86 },
    },
    {
      id: 'persistence-spatial', dur: 30, title: 'A lamp beside a candle',
      beats: [
        { at: 0.4, say: 'Farrell, Pavel and Sperling: a closer trailing flank shortens persistence.' },
        { at: 4.6, say: `Our model, flank 0.5 to 3 widths away: ${f1(V.FLANK[0])} ms rising to ${f1(V.FLANK.at(-1))} ms.` },
        { at: 8.8, say: 'Spatial competition at the first stage: the inverted-U\'s own distance law.' },
        { at: 13.0, say: `Switch competition off: every distance gives ${f1(V.FLANK_OFF[0])} ms. The effect vanishes.` },
        { at: 17.2, say: 'Francis: a later flank cuts more, the boundary already weakened by rebound.' },
        { at: 21.4, say: 'Speech too: a longer silence turns gray chip into great chip.' },
        { at: 25.6, say: 'Parametric data test each mechanism and their order; the BCS survived.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.4, 9.6], [0, 0.0, 0], 10), cam(15, [0.3, 1.2, 9.2], [0.2, 0.0, 0], 10), cam(30, [0.0, 1.4, 9.8], [0, 0.1, 0], 10)], [[0, [-0.3, 0.2, 0], 5.0], [13.0, [1.05, 1.3, -0.2], 5.6], [21.6, [0.4, 0.6, 0], 4.8], [26.2, [0.65, 1.1, -0.2], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 17.4, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.0, stagger: 0.2 }, { at: 25.8, dur: 1.0, stagger: 0.2 }],
      model: { text: 'set STUDY; flank competition 0.6, width 1 (our model)', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 7; on Wikipedia, illusory contours and persistence of vision (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Persistence_of_vision',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb/persistence.js and c11-reset.js; the constants are ours and reproduce directions, not the experiments\' milliseconds.',
});

export const CAST = Object.freeze([
  part('rebound calibrated by habituation', 'cistern', 'water', 'real-contours', 'the ON gate at offset, z = z* + (z0 − z*)e^(−(A+I+J)D), lower for longer and brighter flashes', 'a reservoir drained further by a longer or stronger extra stream',
    'c11d1.real-contours', 'A reservoir keeps its water; a transmitter is made and destroyed, and the numbers here are for illustration with our constants.'),
  part('illusory contours erode from their inducers', 'rope bridge', 'thread', 'illusory-contours', 'bipole cells that need both flanks, reset only at the inducers, collapsing one position per step from each end', 'a bridge cut only at its anchors that unravels inward',
    'c11d1.illusory-contours', 'Ropes are strung at once, while illusory contours take time to build; the rising limb needs the building the bridge lacks.'),
  part('pre-adaptation of one channel', 'seesaw', 'brass', 'persistence-after', 'an adapter draining the test\'s own or the opponent gate, enlarging or shrinking the rebound', 'the beam between the races tipping far or barely at the test\'s offset',
    'c11d1.persistence-after', 'The adapted reservoir refills during the blank; how much it refills sets the size of the effect, and our numbers are illustrative.'),
  part('spatial competition shortens persistence', 'candle', 'fire', 'persistence-spatial', 'a flank dividing the test boundary\'s strength by 1 + c·e^(−d²/2w²) before the reset', 'a neighbour\'s lamp dimming a candle\'s afterglow more the closer it stands',
    'c11d1.persistence-spatial', 'A wick fades by itself, a boundary is held by feedback and cut by rebound; distance is visual angle, not room space.'),
]);

export const PROOFS = ALL;

// ---- real-contours ---------------------------------------------------------------------------------------------------------
const GH = [-4.6, FLOOR_Y + 0.02, 0]; const GV = [-2.9, FLOOR_Y + 0.02, 0];
const WX = (i) => -0.6 + 1.25 * i; const WY = 2.4;
const realLevel = (l) => {
  if (l < 13.2) return V.COV.y2 + (V.COV_DUR[4].yOn - V.COV.y2) * ease((l - 9.2) / 1.6);
  if (l < 17.4) return V.COV_DUR[clamp(Math.floor((l - 13.2) / 0.84), 0, 4)].yOn;
  if (l < 21.6) return V.COV_J[clamp(Math.floor((l - 17.4) / 1.4), 0, 2)].y1;
  return V.COV_DUR[4].yOn;
};
const realContours = set('rc', (l) => [
  floor('rc-floor'),
  ...cistern('rc-h', GH, realLevel(l)), ...cistern('rc-v', GV, V.COV.y2),
  ...slateOn('rc-d', [-3.6, 1.15, -0.4], [
    'z(D) = z* + (z0 − z*)·e^(−(A+I+J)·D)',
    `z0 = AB/(A+I) = ${f3(V.COV.y2)}   z* = AB/(A+I+J) = ${f3(V.COV.y1)}`,
    'rebound = I·(z_OFF − z(D))',
  ], { h: 0.16, froms: [2, 2, 2], from: 2 }),
  ...slateOn('rc-t', [3.0, 0.15, -0.4], [
    ...V.COV_DUR.map((r) => `D = ${r.duration}:  z ${f3(r.yOn)}  rebound ${f3(r.rebound)}`),
    `J = 1, 2, 4:  rebound ${V.COV_J.map((d) => f3(d.rebound)).join(', ')}`,
  ], { h: 0.15, froms: [3, 3, 3, 3, 3, 4], from: 3 }),
  // the stopwatches stand on one wooden shelf above the tables
  ...shelf('rc-ws', { x: [-1.0, 5.3], ys: [WY - 0.345], z: 0, d: 0.08, top: WY - 0.3, from: 5 }),
  ...V.DURS.flatMap((D, i) => [
    ...stopwatch(`rc-w${i}`, [WX(i), WY, 0], V.REAL_DUR[i] / 400, { r: 0.34, from: 5 }),
    { id: `rc-wl${i}`, ...txt(`${D} ms: ${f1(V.REAL_DUR[i])}`, [WX(i), WY - 0.55, 0.1], { h: 0.12, ink: 'gold', from: 5 }) },
  ]),
  { id: 'rc-jp-pipe', kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[GH[0] - 1.0, FT, 0.2], [GH[0] - 1.0, 0.5, 0.2], [GH[0] - 0.4, 0.5, 0.2], [GH[0] - 0.3, -0.2, 0.2]]], thick: 0.04 + 0.03 * (l >= 17.4 && l < 21.6 ? clamp(Math.floor((l - 17.4) / 1.4), 0, 2) : 0), g: 30, alpha: win(l, 9.0, 9.6, 21.6, 22.2) },
], (l, end) => [
  lab('h', 'horizontal: flashed', ([GH[0], 0.0, 0.6]).map((v, i) => v + [-0.4, 1.5, 0][i]), { tone: 'ember', size: 'xs', alpha: end(1.4) }),
  lab('v', 'vertical: tonic only', ([GV[0], -0.35, 0.6]).map((v, i) => v + [2.5, 1.5, 0][i]), { tone: 'light', size: 'xs', alpha: end(1.6) }),
  lab('dur', l >= 13.2 && l < 17.4 ? `flash D = ${DUR_LABELS[clamp(Math.floor((l - 13.2) / 0.84), 0, 4)]}` : '', [GH[0], 0.35, 0.6], { tone: 'gold', size: 'sm', alpha: win(l, 13.4, 13.8, 17.0, 17.4) }),
  lab('slip', `the study map printed 0.130 for D = 0.5; computed: ${f3(V.COV_DUR[1].rebound)}`, [3.0, -1.5, -0.2], { tone: 'ember', size: 'xs', alpha: win(l, 14.4, 15.0, 21.2, 21.8) }),
  lab('wl', 'stopwatches: persistence after flashes of 10 to 200 ms (our ms)', [WX(2), WY + 0.6, 0], { tone: 'light', size: 'xs', alpha: end(22.6) }),
  lab('brk', 'illustration with arbitrary constants; the book\'s simulation is qualitative', [0, 1.25, 0.6], { end: 'top', tone: 'dim', size: 'xs', alpha: end(26.2) }),
]);

// ---- illusory-contours -----------------------------------------------------------------------------------------------------
const N9 = V.EROSION.steps[0].length; const SP = 0.48;
const PX = (side, i) => (side === 'real' ? -4.9 : 0.9) + SP * (i + 0.5);
const BY = 0.55;
const stepAt = (l) => (l < 9.2 ? -1 : clamp(Math.floor((l - 9.2) / 1.5), 0, V.EROSION.steps.length - 1));
function ropeRow(side, alive, l, t0) {
  return alive.flatMap((on, i) => {
    const drop = on ? 0 : 1.1 * ease((l - t0[i]) / 0.8); const a = on ? 1 : 1 - ease((l - t0[i] - 0.4) / 0.6);
    if (a <= 0.01) return [];
    const x = PX(side, i); const y = BY - drop;
    return [{ id: `ic-${side}-rope${i}`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[x - SP / 2 + 0.02, y, 0], [x, y - 0.05, 0], [x + SP / 2 - 0.02, y, 0]]], thick: 0.03, g: 24, alpha: a, ...(drop > 0.001 ? { float: 'a rope segment falling as its bipole is cut' } : side === 'ill' && l >= 9.2 ? { float: 'the illusory contour\'s middle, still held by bipoles that see both flanks' } : {}) }];
  });
}
const lostAt = (() => { const t = Array(N9).fill(Infinity); V.EROSION.lost.forEach((ids, s) => ids.forEach((i) => { t[i] = 9.2 + 1.5 * s; })); return t; })();
const illusory = set('ic', (l) => {
  const s = stepAt(l); const ill = s < 0 ? Array(N9).fill(1) : V.EROSION.steps[s].map((v, i) => (v || lostAt[i] > l ? v : 0));
  const real = Array(N9).fill(l < 9.2 ? 1 : 0);
  // posts from the floor to the rope; each blade on its own iron rod from the floor (all parts of one bridge)
  const posts = (side) => [0, N9].map((k, j) => ({ id: `ic-${side}-post${j}`, kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [PX(side, k) - SP / 2, (FT + BY + 0.3) / 2, 0], size: [0.3, BY + 0.3 - FT, 0.3], g: 40 }));
  const blades = (side, xs) => xs.flatMap((x, j) => { const y = BY + 0.05 + 0.3 * win(l, 8.8, 9.4); return [
    { id: `ic-${side}-blade${j}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, y, 0.15], rot: [0, 0, (1 - win(l, 8.8, 9.4)) * Math.PI / 2], size: [0.05, 0.55, 0.3], g: 16 },
    { id: `ic-${side}-rod${j}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FT, 0.15], b: [x, y, 0.15], thick: 0.02, g: 12 }]; });
  return [
    floor('ic-floor'),
    ...posts('real'), ...posts('ill'),
    ...ropeRow('real', real, l, Array(N9).fill(9.2)),
    ...ropeRow('ill', ill, l, lostAt),
    ...blades('real', Array.from({ length: N9 }, (_, i) => PX('real', i))),
    ...blades('ill', [PX('ill', 0), PX('ill', N9 - 1)]),
    ...chalkBoard('ic-pb', [0.05, -1.15, 0.5], [3.7, 1.3], { from: 5 }),
    ...plot('ic-pi', [-1.6, -1.75, 0.57], { w: 3.2, h: 1.0, data: V.ILL.map((r) => [r.duration, r.illusory]), xr: [0, 200], yr: [0, 300], from: 5 }).map(straightCurve),
    ...plot('ic-pr', [-1.6, -1.75, 0.57], { w: 3.2, h: 1.0, data: V.ILL.map((r) => [r.duration, r.real]), xr: [0, 200], yr: [0, 300], mat: 'iron', beads: false, from: 5 }).slice(1).map(straightCurve),
    { id: 'ic-pk', ...txt(`peak ${f1(V.PEAK.T)} ms at ${f0(V.PEAK.duration)} ms`, [0.0, -0.25, 0.62], { h: 0.15, from: 5 }) },
    ...slateOn('ic-f', [3.6, -1.3, -0.3], V.FORM.map((v, k) => `${[10, 20, 50][k]} ms: strength ${f3(v)}`), { h: 0.14, from: 4 }),
  ];
}, (l, end) => [
  lab('r', `real: rebound at all ${V.SITES.real} sites`, [PX('real', 4), BY + 1.0, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.4, 16.8, 17.2) }),
  lab('i', `illusory: only ${V.SITES.illusory}, at the inducers`, [PX('ill', 4), BY + 1.0, 0], { tone: 'gold', size: 'xs', alpha: win(l, 2.0, 2.8, 16.8, 17.2) }),
  lab('in', 'unravelling from both ends to the middle', [PX('ill', 4), BY - 0.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 10.0, 10.6, 16.6, 17.2) }),
  lab('b', 'building inward from the inducers takes time', [3.6, -0.55, -0.3], { tone: 'light', size: 'xs', alpha: win(l, 18.2, 18.8, 25.2, 25.8) }),
  lab('pl', 'gold: illusory · iron: real (our ms against inducer ms)', [0, -2.25, 0.4], { tone: 'light', size: 'xs', alpha: end(22.4) }),
]);

// ---- persistence-after -----------------------------------------------------------------------------------------------------
const GATES = [V.ADAPT.none, V.ADAPT.same, V.ADAPT.perpendicular];
const runOf = (l) => (l < 9.0 ? 0 : l < 13.2 ? 1 : 2);
const BARS = [['none', V.ADAPT_T.none], ['same', V.ADAPT_T.same], ['perpendicular', V.ADAPT_T.perpendicular]];
const after = set('pa', (l) => {
  const g = GATES[runOf(l)]; const net = V.STUDY.I * (g.yOn - g.yOff);
  const side = runOf(l) === 2 ? 1 : runOf(l) === 1 ? -1 : 0;
  return [
    floor('pa-floor'),
    ...millraces('pa', { yH: g.yOn, yV: g.yOff, net: 3 * net, falls: true }),
    // the adapter's feed branches off the tonic pipe (its run at y 0.55, z -0.5) and leans over the reservoir it drains
    { id: 'pa-ad-pipe', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'brass', channel: 1, paths: [[[side * 2.4, 0.61, -0.5], [side * 2.4, 0.95, -0.2], [side * 3.4, 0.4, 0.3]]], thick: 0.05, g: 40, alpha: side ? 1 : 0.2 },
    ...slateOn('pa-sl', [0, 2.75, -0.9], [
      `z_ON = ${f3(V.PRE_ZON)} at offset (COVERAGE)`,
      ...V.PRE.map((p) => `z_OFF ${f3(p.zOff)}  →  rebound ${f3(p.rebound)}`),
    ], { h: 0.15, from: 2 }),
    ...chalkBoard('pa-gb', [-4.0, 2.4, -0.62], [1.6, 1.1], { from: 3 }),
    ...BARS.flatMap(([name, ms], i) => [
      { id: `pa-gb-bar${i}`, kind: 'slab', material: i === 2 ? 'gold' : 'iron', channel: 3, pos: [-4.6 + 0.6 * i, 2.0 + ms / 120 / 2, -0.45], size: [0.4, ms / 120, 0.2], g: 30, from: 3 },
      { id: `pa-bt${i}`, ...txt(`${name}: ${f1(ms)} ms`, [3.6, 3.2 - 0.32 * i, -0.4], { h: 0.16, ink: 'gold', from: 3 }) },
    ]),
  ];
}, (l, end) => [
  lab('run', ['test alone', 'adapter drains the horizontal (same) reservoir', 'adapter drains the vertical (perpendicular) one'][runOf(l)], [-3.6, 1.6, 0.4], { tone: 'ember', size: 'xs', alpha: end(1.6) }),
  lab('g', `at test offset: z_H ${f3(GATES[runOf(l)].yOn)} · z_V ${f3(GATES[runOf(l)].yOff)} · rebound ${f3(GATES[runOf(l)].rebound)}`, [0, 0.12, 0.6], { tone: 'gold', size: 'sm', alpha: end(2.0) }),
  lab('fat', 'fatigue of the test channel alone predicts no lengthening', [0, -2.2, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 22.2, 22.8, 25.4, 26.0) }),
  lab('brk', 'the adapted reservoir refills in the blank; the size of the effect hangs on it', [0, -2.2, 0.8], { tone: 'dim', size: 'xs', alpha: end(26.2) }),
]);

// ---- persistence-spatial ---------------------------------------------------------------------------------------------------
const CANDLE = [-1.6, -0.75, 0]; const TABLE_Y = -0.85;
const flankX = (d) => CANDLE[0] + 0.6 + 0.9 * d;
const SHOW = [null, 0, 3, 3, 1, null, null]; // flank distance index shown per shot
const glowOf = (ms) => clamp(ms / 70, 0.1, 1);
const spatial = set('ps', (l) => {
  const out = [
    floor('ps-floor'),
    { id: 'ps-table-top', kind: 'slab', material: 'stone', channel: 1, tint: '#4a3a2c', pos: [0, (TABLE_Y + FT) / 2, 0], size: [8.0, TABLE_Y - FT, 2.0], g: 160, k: 0.45 },
    { id: 'ps-candle', kind: 'bar', material: 'wax', channel: 1, a: [CANDLE[0], TABLE_Y, 0], b: [CANDLE[0], CANDLE[1] + 0.55, 0], thick: 0.14, g: 60 },
    { id: 'ps-flame0', ...flame([CANDLE[0], CANDLE[1] + 0.62, 0], { g: 320, h: 0.6, to: 1 }) },
    { id: 'ps-sw-lever', kind: 'slab', material: 'brass', channel: 1, pos: [3.6, TABLE_Y + 0.28, 0.6], rot: [0, 0, l >= 13.2 && l < 17.4 ? -0.5 : 0.5], size: [0.1, 0.4, 0.1], g: 16 },
    { id: 'ps-sw-base', kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b28', pos: [3.6, TABLE_Y + 0.05, 0.6], size: [0.5, 0.1, 0.3], g: 20 },
  ];
  [1, 2, 3, 4].forEach((k) => {
    const di = SHOW[k]; const ms = k === 3 ? V.FLANK_OFF[di] : V.FLANK[di]; const x = flankX(V.FLANK_D[di]);
    out.push({ id: `ps-wick${k}`, ...cloud('ember', [CANDLE[0], CANDLE[1] + 0.62, 0], [0.12, 0.2 + 0.3 * glowOf(ms), 0.12], { g: Math.round(60 + 240 * glowOf(ms)), from: k, to: k + 1 }) });
    out.push({ id: `ps-lf${k}`, ...flame([x, CANDLE[1] + 0.62, 0], { g: 260, h: 0.45, mat: 'light', from: k, to: k + 1 }) });
    out.push({ id: `ps-lm${k}`, kind: 'bar', material: 'brass', channel: 1, a: [x, TABLE_Y, 0], b: [x, CANDLE[1] + 0.55, 0], thick: 0.06, g: 20, from: k, to: k + 1 });
    // the late flank's sentence is two lines, broken at its colon, so a phone reads it whole at 12 px an em
    if (k === 4) [['flank arrives late:', 1.12], ['the fading wick goes out at once', 0.88]].forEach(([s, y], j) => out.push({ id: j ? 'ps-t4b' : 'ps-t4', ...txt(s, [0.4, y, 0], { h: 0.18, ink: 'gold', from: k, to: k + 1 }) }));
    else out.push({ id: `ps-t${k}`, ...txt(`flank at ${V.FLANK_D[di]}: ${f1(ms)} ms${k === 3 ? ' (competition off)' : ''}`, [0.4, 1.0, 0], { h: 0.18, ink: 'gold', from: k, to: k + 1 }) });
  });
  out.push(...slateOn('ps-sl', [2.2, 1.85, -0.6], [
    `on:  ${V.FLANK.map((v) => f1(v)).join(' · ')} ms`,
    `off: ${V.FLANK_OFF.map((v) => f1(v)).join(' · ')} ms`,
  ], { h: 0.15, from: 3, to: 5, floorY: TABLE_Y }));
  out.push({ id: 'ps-sp', ...txt('gray · silence · chip  →  great chip', [0.4, 1.0, 0], { h: 0.2, ink: 'chalk', from: 5, to: 6 }) });
  out.push(...slateOn('ps-ls', [0.65, 1.1, -0.2], ['duration, luminance: habituation', 'adapters: opponent channels', 'flank distance: spatial competition', 'inducer kind: bipole completion'], { h: 0.16, from: 6, floorY: TABLE_Y }));
  return out;
}, (l, end) => [
  lab('c', 'the test boundary: a candle', [CANDLE[0], CANDLE[1] - 0.45, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.2) }),
  lab('w', 'its afterglow: persistence', [CANDLE[0], CANDLE[1] + 1.45, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 5.4, 6.0, 12.6, 13.2) }),
  lab('s', 'spatial competition: off', [3.6, TABLE_Y + 0.6, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 13.6, 14.2, 16.8, 17.4) }),
  lab('h2', 'soon after the test its loop is strong; later the flank finishes a weakened boundary', [0.4, -1.5, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 17.8, 18.4, 21.0, 21.6) }),
  lab('unc', 'how this squares with a later mask lengthening persistence is our reading, not the chapter\'s', [0.4, -1.85, 0.8], { tone: 'dim', size: 'xs', alpha: win(l, 18.4, 19.0, 21.0, 21.6) }),
  lab('brk', 'a wick fades by itself; a boundary is held by feedback and cut by rebound', [0.4, -1.5, 0.8], { tone: 'dim', size: 'xs', alpha: end(26.4) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'real-contours': realContours, 'illusory-contours': illusory, 'persistence-after': after, 'persistence-spatial': spatial }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
export { trail };
