/**
 * Film c15, deep dive 4: "Rivalry by habituation, the Necker cube and natural scenes" (plan: coverage/s4.json c15d4, clusters
 * ch11.P, Q, R). It branches from the scene "rivalry".
 *   stimulus-rivalry   two mills whose wheels are swapped: fast swaps keep the winner (stimulus rivalry), slow strong swaps
 *                      follow the eye (eye rivalry); Flicker-and-Swap arithmetic and our toy's runs (ch11.P)
 *   slanted-surfaces   a wire cube with brass hinges flips as the hinges tire; a lamp forces a flip; the log-polar map
 *                      bends a straight road (ch11.Q)
 *   3d-reconstruction  a stereo pair carved into a stone relief by line-of-sight matching, checked against its ruler (ch11.R)
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { ownSet as set, lab, win, ease, txt, floor, FLOOR_Y, cam, S3, shot, phonedAt, cloud, plotFn, slateOn, woodShelf, rod, easel, chalkBoard, block, FT } from './c15-kit.js';
import { cistern, wheel } from './c04-parts.js';
import { grid, near, control } from './c15-rigor.js';
import { gateGap, rivalryRun } from '../../../../core/cmrb/stereo.js';
import { rivalryTrace, traceAt, logPolar, lineImage, stereoToy } from '../../../../core/cmrb/c15-depth.js';
import * as V from './c15-values.js';

const { f1, f2, f3 } = V;
const GAP = { c1f: gateGap(0.333, { c: 1 }), c2f: gateGap(0.333, { c: 2 }), c1s: gateGap(1, { c: 1 }), c2s: gateGap(1, { c: 2 }) };
const FAST = V.RIV_SWAP; const SLOW = V.RIV_SLOW;

export const PLAY = Object.freeze({
  id: 'c15d4',
  title: 'Rivalry by habituation, the Necker cube and natural scenes',
  scenes: [
    {
      id: 'stimulus-rivalry', dur: 34, title: 'Water wheels swapped between mills',
      beats: [
        { at: 0.4, say: 'Flicker-and-Swap (Logothetis, Leopold and Sheinberg 1996): gratings swapped every 333 ms.' },
        { at: 4.8, say: `Flickered at 18 Hz: a ${f1(V.FS.periodMs)} ms period, ${f1(V.FS.cyclesPerSwap)} cycles per swap.` },
        { at: 9.2, say: `Dominance near 2.35 s spans ${f2(V.FS.swapsPerDominance)} swaps: stimulus rivalry.` },
        { at: 13.6, say: 'Lee and Blake (1999): only at low contrast and fast swaps; otherwise, eye rivalry.' },
        { at: 18.0, say: `The gates explain it: after 333 ms the rested gate leads by only ${f3(GAP.c1f)}.` },
        { at: 22.4, say: `Slow, strong swaps: ${f3(GAP.c2s)}. The rested wheel wins at every swap.` },
        { at: 26.8, say: `Our toy: fast, ${f1(FAST.swapsPerPhase)} swaps a phase; slow, strong, ${SLOW.switchesAtSwaps} of ${SLOW.switches.length} at swaps.` },
        { at: 31.0, say: 'Contrast speeds habituation, as in visual persistence.' },
      ],
      camera: phonedAt([cam(0, [0.0, 1.4, 9.6], [0, 0.4, 0], 10), cam(17, [0.6, 1.2, 9.2], [0.3, 0.4, 0], 10), cam(34, [0.0, 1.4, 9.6], [0, 0.5, 0], 10)], [[0, [0, -1, 0], 6.6], [18.6, [0, 4.25, -0.8], 4.0], [27.2, [-3.95, 0.6, -0.2], 3.6], [31.4, [-0.95, 1.4, -0.4], 8.2]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our rivalry toy (not the book\'s equations); gate A = 0.5, λ = 1 for the gaps', up: 0.86 },
    },
    {
      id: 'slanted-surfaces', dur: 30, title: 'A wire cube flips under a lamp',
      beats: [
        { at: 0.4, say: 'One green edge slopes away in one figure, toward you in another.' },
        { at: 4.8, say: 'Angles between faces decide which edges look flat or slanted.' },
        { at: 9.2, say: 'Collinear and flat: bipole cells. Along a disparity gradient: disparity-gradient cells.' },
        { at: 13.6, say: 'Not collinear: angle cells, learned by instars and outstars (Grossberg and Swaminathan 2004).' },
        { at: 18.0, say: 'As the hinges tire, the Necker cube flips: habituation again.' },
        { at: 22.4, say: 'Attend to one edge, it comes forward and forces a flip.' },
        { at: 26.8, say: `On the log-polar map a straight line bends: at 60°, log r = ${f3(V.LOG60)}.` },
      ],
      camera: phonedAt([cam(1.6, [0.0, 0.8, 9.2], [0, 0.3, 0], 9.5), cam(15, [2.2, 1.6, 8.6], [0, 0.3, 0], 9.5), cam(30, [-1.0, 1.2, 9.0], [0.4, 0.2, 0], 9.5)], [[0, [0, 1, -0.4], 5], [9.8, [-3.4, 2.2, -0.8], 4.6], [18.2, [0.7, 1, -0.4], 4.3], [27.4, [3.2, -0.3, 0], 3.6]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our cube; flips every 4 s stand for tiring hinges', up: 0.86 },
    },
    {
      id: '3d-reconstruction', dur: 30, title: 'A stereo pair carved into stone',
      beats: [
        { at: 0.4, say: 'Cao and Grossberg (2019): a desk scene photographed from two places.' },
        { at: 4.8, say: 'Lamp, statue head, bottle, camera, bookcase: separated in depth and filled in.' },
        { at: 9.2, say: `Against the ground truth, ${f1(V.TSUKUBA.acc)}% of the disparities are right.` },
        { at: 13.6, say: `So ${f1(V.TSUKUBA.miss)} of every 100 checked pixels fall outside tolerance.` },
        { at: 18.0, say: `Our own terraced scene, matched along lines of sight: ${f1(V.TOY.accuracy)}%.` },
        { at: 22.4, say: 'The model also yields lightness; the score measures disparity only.' },
        { at: 26.8, say: 'Radar images too: three boundary scales, blended into one picture.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 1.4, 9.0], [0, 0.0, 0], 9.5), cam(15, [2.4, 2.4, 8.0], [0, -0.2, 0], 9.5), cam(30, [-1.6, 2.0, 8.6], [0, -0.1, 0], 9.5)], [[0, [0.6, 0.3, -0.8], 7.8]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our terraced scene and matcher stand beside the book\'s benchmark', right: 0.1, up: 0.5 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 11; on Wikipedia, binocular rivalry and Necker cube (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Binocular_rivalry',
  note: 'Our own words and drawings. The rivalry toy, the gate gaps, the cube and the terraced scene are ours, computed by js/core/cmrb/stereo.js and c15-depth.js; 96.2% is the book\'s reported benchmark.',
});

// =============================================== stimulus-rivalry ===========================================================
const T0 = -3.4; const TW = 6.8; const TS = 10; // timeline: 10 s over 6.8 units
const tx = (t) => T0 + (TW * t) / TS;
function timeline(p, run, swapMs, y, from) {
  const out = [{ id: `${p}-base`, kind: 'slab', material: 'stone', channel: 1, tint: '#2a2622', pos: [0, y, -0.4], size: [TW + 0.3, 0.26, 0.08], g: 80, from }];
  const sw = swapMs / 1000; const ticks = [];
  for (let t = sw; t < TS; t += sw) ticks.push([[tx(t), y - 0.14, -0.3], [tx(t), y + 0.14, -0.3]]);
  out.push({ id: `${p}-ticks`, kind: 'tubes', material: 'iron', channel: 1, paths: ticks, thick: 0.008, g: 60, from });
  const sws = [0, ...run.switches.filter((t) => t < TS), TS];
  for (let k = 0; k + 1 < sws.length; k += 1) out.push({ id: `${p}-d${k}`, kind: 'slab', material: 'brass', channel: 2, tint: k % 2 ? '#b07a3a' : '#e8c47a', pos: [(tx(sws[k]) + tx(sws[k + 1])) / 2, y + 0.2, -0.3], size: [Math.max(0.02, tx(sws[k + 1]) - tx(sws[k]) - 0.03), 0.12, 0.08], g: 20, from });
  return out;
}
const stim = set('sr', (l) => {
  const tr = rivalryTrace({ swapMs: 333 }); const t = Math.min(29, Math.max(0, l - 4));
  const zV = traceAt(tr, 'zV', t); const zH = traceAt(tr, 'zH', t);
  const out = [floor('sr-floor')];
  out.push(...cistern('sr-cV', [-2.2, FLOOR_Y, -0.2], zV, { w: 1.0, h: 1.0, d: 0.8 }), ...cistern('sr-cH', [1.0, FLOOR_Y, -0.2], zH, { w: 1.0, h: 1.0, d: 0.8 }));
  // each wheel turns on an iron axle post behind it
  out.push(wheel('sr-wV', [-0.95, FLOOR_Y + 0.6, -0.2], 4 * (l + traceAt(tr, 'bV', t)), { radius: 0.4 }), wheel('sr-wH', [2.25, FLOOR_Y + 0.6, -0.2], 4 * (l + traceAt(tr, 'bH', t)), { radius: 0.4 }));
  out.push(...rod('sr-wV-axle', [-0.95, FLOOR_Y + 0.6, -0.36]), ...rod('sr-wH-axle', [2.25, FLOOR_Y + 0.6, -0.36]));
  // the two timelines lie on the ledges of a wooden wall shelf
  out.push(...woodShelf('sr-shelf', { x: [-3.75, 3.75], ys: [1.05 - 0.13, 1.75 - 0.13], z: -0.4, d: 0.08, top: 2.0, floorY: FT, from: 4 }));
  out.push({ ...txt('vertical', [-1.6, FLOOR_Y + 1.25, 0.3], { h: 0.16, ink: 'gold', font: 'serif' }), id: 'sr-tv' });
  out.push({ ...txt('horizontal', [1.6, FLOOR_Y + 1.25, 0.3], { h: 0.16, ink: 'gold', font: 'serif' }), id: 'sr-th' });
  out.push(...timeline('sr-fast', FAST, 333, 1.75, 4));
  out.push(...timeline('sr-slow', SLOW, 1000, 1.05, 5));
  out.push({ ...txt('fast, low contrast', [tx(0) - 0.15, 1.75, -0.2], { h: 0.14, ink: 'gold', font: 'serif', align: 'right', from: 4 }), id: 'sr-lf' });
  out.push({ ...txt('slow, high contrast', [tx(0) - 0.15, 1.05, -0.2], { h: 0.14, ink: 'gold', font: 'serif', align: 'right', from: 5 }), id: 'sr-ls' });
  out.push(...slateOn('sr-sl', [0, 2.75, -1.0], ['gap after a swap:', `${f3(GAP.c1f)} (c 1, 333 ms) · ${f3(GAP.c2f)} (c 2)`, `${f3(GAP.c1s)} (c 1, 1 s) · ${f3(GAP.c2s)} (c 2, 1 s)`], { h: 0.15, from: 4 }));
  return out;
}, (l, end) => [
  lab('res', 'reservoirs: the habituative gates of the two groupings', [-0.6, FLOOR_Y - 0.1, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('eye', 'eye-swap and stimulus-change experiments (Blake and colleagues) favour eye rivalry; V4 binocular cells (Leopold and Logothetis) favour stimulus rivalry', ([0, FLOOR_Y + 1.7, 0.6]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('bars', 'bars: dominance phases of our toy; ticks: swaps', [0, 2.2, -0.2], { tone: 'gold', size: 'xs', alpha: win(l, 27.2, 27.8, 33.4, 33.8) }),
  lab('brk', 'the analogy breaks: the model also needs binocular grouping and feedback to V1; mills alone would give eye rivalry only', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
]);

// =============================================== slanted-surfaces ===========================================================
const CUBE = [-0.8, 0.4, 0]; const SZ = 1.1;
/** The Necker cube's 8 corners: the offset square is the back face when flip = 0 and the front face when flip = 1. */
function corners(flip) {
  const z = (back) => (back ? -1 : 1) * (1 - 2 * flip) * 0.55;
  const front = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => [CUBE[0] + SZ * x, CUBE[1] + SZ * y, CUBE[2] + z(false)]);
  const back = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => [CUBE[0] + SZ * x + 0.45, CUBE[1] + SZ * y + 0.45, CUBE[2] + z(true)]);
  return [...front, ...back];
}
const EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
const slanted = set('ss', (l) => {
  const flip = l < 18.2 ? 0 : l < 22.6 ? (Math.floor((l - 18.2) / 2.2) % 2 ? 1 - ease(((l - 18.2) % 2.2) / 0.8) : ease(((l - 18.2) % 2.2) / 0.8)) : ease((l - 22.6) / 1.0);
  const c = corners(clampFlip(flip));
  // the glass pane stands on an easel; the wire cube on an iron stand whose top holds the middle of one connecting edge (its
  // midpoint never moves when the cube flips)
  const G = [CUBE[0] + 0.75, CUBE[1] + 0.75, -1.0];
  const out = [floor('ss-floor'), { id: 'ss-glass-pane', kind: 'slab', material: 'glass', channel: 1, tint: '#5b7c88', pos: G, size: [2.6, 2.6, 0.04], g: 120 },
    ...easel('ss-glass-ez', { x: [G[0] - 1.3, G[0] + 1.3], y: [G[1] - 1.3, G[1] + 1.3], z: G[2], d: 0.04, floorY: FT })];
  out.push({ id: 'ss-wire', kind: 'tubes', material: 'iron', channel: 2, paths: EDGES.filter((_, k) => k !== 9).map(([a, b]) => [c[a], c[b]]), thick: 0.025, g: 200 });
  out.push(...rod('ss-stand', [CUBE[0] + 0.225, CUBE[1] + 0.225 - 0.03, 0]));
  out.push({ id: 'ss-green', kind: 'tubes', material: 'thread', channel: 2, tint: '#7fe08a', paths: [[c[1], c[5]]], thick: 0.04, g: 60 });
  out.push({ id: 'ss-hinges', kind: 'spheres', material: 'brass', channel: 3, radius: 0.08, points: c, g: 70, from: 3 });
  out.push({ ...cloud('light', [(c[1][0] + c[5][0]) / 2, (c[1][1] + c[5][1]) / 2, (c[1][2] + c[5][2]) / 2 + 0.2], [0.4, 0.4, 0.3], { g: 220, from: 5 }), id: 'ss-lamp' });
  // inset: the straight line x = 1 and its log-polar image
  out.push(...chalkBoard('ss-board', [3.2, -0.35, -0.08], [2.8, 1.6], { floorY: FT, from: 6 }));
  out.push(plotFn('ss-lp', (th) => lineImage(th), { o: [2.0, -1.0, 0], w: 2.4, h: 1.1, xr: [-1.2, 1.2], yr: [0, 1.1], mat: 'chalk', from: 6 }));
  out.push({ id: 'ss-axis', kind: 'tubes', material: 'iron', channel: 1, paths: [[[2.0, -1.0, 0], [4.4, -1.0, 0]]], thick: 0.012, g: 30, from: 6 });
  out.push({ ...txt(`log r = −log cos θ · 60° → ${f3(V.LOG60)}`, [3.2, 0.35, 0], { h: 0.14, ink: 'gold', from: 6 }), id: 'ss-lt' });
  out.push(...slateOn('ss-sl', [-3.4, 2.2, -0.8], ['flat, collinear: bipole cells', 'collinear in depth: disparity-gradient cells', 'not collinear: angle cells'], { h: 0.14, from: 2, froms: [2, 2, 3], w: 4.0 }));
  return out;
}, (l, end) => [
  lab('green', 'the same green edge: far-to-near here, near-to-far in the other figure', [CUBE[0] + 0.6, CUBE[1] + 2.0, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('lamp', 'attention on one edge brings it forward', [CUBE[0] + 1.5, CUBE[1] - 0.45, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
  lab('only', 'claimed the only simulation of the cube\'s properties; even flat bipoles are angle cells on a curved map', [0.8, FLOOR_Y + 0.15, 1.2], { tone: 'light', size: 'xs', alpha: end(27.2) }),
  lab('brk', 'the analogy breaks: hinges stand for learned cells on a curved cortical map; nothing physical snaps', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 18.4, 19.0, 22.0, 22.4) }),
]);
function clampFlip(u) { return Math.min(1, Math.max(0, u)); }

// =============================================== 3d-reconstruction ==========================================================
const RX = (x) => -3.2 + 0.1 * x; const RZ = (y) => -0.8 + 0.22 * y; const RY = FLOOR_Y + 0.25;
const reliefPts = (want) => {
  const pts = []; V.TOY.found.forEach((row, y) => row.forEach((d, x) => { if (x % 2 === 0 && (d === V.TOY.truth[y][x]) === want) pts.push([RX(x), RY + 0.28 * -d, RZ(y)]); }));
  return pts;
};
const GOOD = reliefPts(true); const BAD = reliefPts(false);
const recon = set('rc', (l) => {
  const rise = ease((l - 4.8) / 3); const sweep = clamp((l - 18.2) / 4);
  // the relief's stone base stands on the floor; the two photographs stand on easels behind it, the slate between
  const out = [floor('rc-floor', { size: [12, 0.06, 5], pos: [0, FLOOR_Y, -0.5] }), block('rc-base', RX(32), RZ(3.5), RY - 0.03, 6.8, 2.0, { tint: '#3a332c' })];
  [-1.8, 1.0].forEach((x, i) => {
    const P = [x, 1.55, -1.9];
    out.push({ id: `rc-photo${'LR'[i]}-print`, kind: 'slab', material: 'stone', channel: 1, tint: '#4e5560', pos: P, size: [2.2, 1.3, 0.05], g: 100 });
    out.push(...easel(`rc-photo${'LR'[i]}-ez`, { x: [x - 1.1, x + 1.1], y: [P[1] - 0.65, P[1] + 0.65], z: P[2], d: 0.05, floorY: FT }));
  });
  out.push({ ...txt('left photograph', [-1.8, 2.35, -1.8], { h: 0.15, ink: 'gold', font: 'serif' }), id: 'rc-tl' });
  out.push({ ...txt('right photograph', [1.0, 2.35, -1.8], { h: 0.15, ink: 'gold', font: 'serif' }), id: 'rc-tr' });
  out.push({ id: 'rc-good', kind: 'spheres', material: 'stone', channel: 2, tint: '#d8cdb8', radius: 0.06, points: GOOD.map((p) => [p[0], RY + (p[1] - RY) * rise, p[2]]), g: 300, from: 1 });
  out.push({ id: 'rc-bad', kind: 'spheres', material: 'glass', channel: 2, radius: 0.06, points: BAD.map((p) => [p[0], RY + (p[1] - RY) * rise, p[2]]), g: 60, from: 4 });
  out.push({ id: 'rc-ruler', kind: 'bar', material: 'brass', channel: 1, a: [RX(64 * sweep), RY, RZ(-1)], b: [RX(64 * sweep), RY, RZ(8)], thick: 0.04, g: 40, from: 4 });
  out.push(...slateOn('rc-sl', [2.4, 0.75, -1.3], [`book (Tsukuba): ${f1(V.TSUKUBA.acc)}% · ${f1(V.TSUKUBA.miss)} in 100 missed`, `our terraces: ${f1(V.TOY.accuracy)}% of ${V.TOY.total}`], { h: 0.14, from: 2, froms: [2, 4], w: 4.2 }));
  return out;
}, (l, end) => [
  lab('zk', 'comparable to Zitnick and Kanade (2000), which gave a disparity map only, by no brain-like means', [0, 2.9, -1.2], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 17.6, 18.0) }),
  lab('glass', 'glass beads: our matcher\'s misses (most at the half-occluded edges)', [RX(40), RY + 1.4, RZ(4)], { tone: 'light', size: 'xs', alpha: win(l, 18.4, 19.0, 22.0, 22.4) }),
  lab('sar', 'three nets over a bridge: small scales see the posts, large ones the span', [0, 2.9, -1.2], { tone: 'light', size: 'xs', alpha: end(27.2) }),
  lab('brk', 'the analogy breaks: one benchmark scene; accuracy measures disparity, not the lightness the model also produces', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
]);
function clamp(u) { return Math.min(1, Math.max(0, u)); }

// =============================================== cast and proofs ============================================================
export const ANCHORS = Object.freeze({
  domain: 'Iron, brass and stone',
  anchors: Object.freeze([
    Object.freeze({ noun: 'hinge', shares: 'snaps one way or the other at a corner' }),
    Object.freeze({ noun: 'wire', shares: 'outlines a figure without saying which side is near' }),
    Object.freeze({ noun: 'stone', shares: 'holds carved heights once they are cut' }),
  ]),
});

export const CAST = Object.freeze([
  part('gates across swaps', 'water wheel', 'iron', 'stimulus-rivalry', 'after a switch the winner\'s gate depletes at rate A + λc while the loser\'s recovers at rate A; the gap grows with time and contrast', 'two water wheels swapped between mills; a long-run wheel has drained its reservoir',
    'c15d4.stimulus-rivalry', 'The model also needs binocular grouping and feedback to V1; mills alone would give eye rivalry only.'),
  part('stimulus against eye rivalry', 'cistern', 'water', 'stimulus-rivalry', 'fast low-contrast swaps leave the winner winning for many swaps; slow high-contrast swaps switch at the swaps', 'reservoirs that barely change in a fast swap and swing in a slow one',
    'c15d4.cistern', 'Reservoirs suggest the eye is a container; in the model monocular, binocular and feedback stages all matter.'),
  part('Necker bistability', 'hinge', 'brass', 'slanted-surfaces', 'two groupings competing through habituative gates alternate whatever the contrast or head start; without habituation they lock', 'brass hinges at a wire cube\'s corners that tire and let the cube flip',
    'c15d4.slanted-surfaces', 'Hinges stand for learned cells on a curved cortical map, see the inset; nothing physical snaps.'),
  part('the log-polar map', 'wire', 'iron', 'slanted-surfaces', 'w = log r + iθ maps the straight line x = 1 onto the curve log r = −log cos θ', 'a straight wire road drawn curved on a fisheye map',
    'c15d4.wire', 'The cortical map is learned and continuous; the inset only shows the geometry of one straight line.'),
  part('a reconstructed scene', 'stone', 'stone', '3d-reconstruction', 'disparity found by line-of-sight matching of two views, scored against ground truth', 'a stone relief carved from two photographs, checked with a ruler',
    'c15d4.3d-reconstruction', 'One benchmark scene; accuracy measures disparity only, not the lightness the model also produces.'),
]);

export const PROOFS = Object.freeze({
  'c15d4.stimulus-rivalry': P('The gap between the gates: for contrasts 0.5 to 3 and swap intervals 0.2 to 1.5 s (25 cases), stereo.js gateGap equals an RK4 integration (step 1 ms) of the two habituative gates dz/dt = A(1 − z) − λSz from z = 0.5, the loser recovering under S = 0 and the winner depleting under S = c (A = 0.5, λ = 1), to 10⁻⁹; and the gap grows with the interval and with contrast. Negative control: integrating the winner without its signal (both gates recovering) gives no gap, which the agreement check catches.',
    () => {
      const gate = (S, t, A = 0.5, lam = 1, dt = 1e-3) => {
        const f = (z) => A * (1 - z) - lam * S * z; let z = 0.5; const n = Math.round(t / dt); const h = t / n;
        for (let i = 0; i < n; i += 1) { const k1 = f(z); const k2 = f(z + (h / 2) * k1); const k3 = f(z + (h / 2) * k2); const k4 = f(z + h * k3); z += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4); }
        return z;
      };
      return control(every(grid([0.5, 1, 1.5, 2, 3], [0.2, 0.333, 0.5, 1, 1.5]), ([c, t]) => {
        const g = gateGap(t, { c }); const want = gate(0, t) - gate(c, t);
        if (Math.abs(g - want) > 1e-9) return `gap ${g} vs RK4 ${want}`;
        return gateGap(t * 1.2, { c }) > g && gateGap(t, { c: c + 0.5 }) > g ? true : 'not growing';
      }), () => Math.abs(gateGap(1, { c: 2 }) - (gate(0, 1) - gate(0, 1))) > 1e-9, 'a winner integrated without its signal');
    }),
  'c15d4.cistern': P('Stimulus against eye rivalry in our toy, over its whole tested domain (contrast 1 or 2; no swap, 333 ms, 1 s, 1.5 s): unswapped dominance lasts 1.5 to 3 s and shortens with contrast; fast swaps keep the percept for 3 or more swaps; slow high-contrast swaps put at least 80% of switches at swaps with phases near the swap interval; slow low-contrast ones keep 1.4 or more swaps per phase.',
    () => every(grid([1, 2], [null, 333, 1000, 1500]), ([c, sw]) => {
      const r = rivalryRun({ contrast: c, swapMs: sw });
      if (sw === null) return r.meanDominance > 1.5 && r.meanDominance < 3 && (c === 1 || r.meanDominance < rivalryRun({}).meanDominance) ? true : `unswapped ${r.meanDominance}`;
      if (sw === 333) return r.swapsPerPhase >= 3 ? true : `fast ${r.swapsPerPhase}`;
      if (c === 2) return r.switchesAtSwaps / r.switches.length >= 0.8 && Math.abs(r.meanDominance / (sw / 1000) - 1) < 0.1 ? true : `slow strong ${r.switchesAtSwaps}/${r.switches.length}`;
      return r.swapsPerPhase >= 1.4 ? true : `slow weak ${r.swapsPerPhase}`;
    }), { cases: 8, domain: 'contrast 1, 2 × swaps none, 333 ms, 1 s, 1.5 s (Flicker-and-Swap regimes of the toy)' }),
  'c15d4.slanted-surfaces': P('Tiring hinges: for two balanced groupings at contrasts 0.8 to 2 with head starts 0.01 to 0.1, our toy alternates at least four times in 30 s whatever the start; with no habituation (λ = 0) it never switches.',
    () => {
      if (rivalryRun({ lambda: 0 }).switches.length !== 0) return { ok: false, cases: 1, fault: 'λ = 0 switched' };
      return every(grid([0.8, 1, 1.2, 1.5, 2], [0.01, 0.02, 0.05, 0.1]), ([c, b]) => (rivalryRun({ contrast: c, bias: b }).switches.length >= 4 ? true : `${c}, ${b}`));
    }),
  'c15d4.wire': P('A straight road bends: for 21 angles from −80° to 80°, the log-polar image of the point (1, tan θ) on the line x = 1 has log r = −log cos θ (60° gives log 2), and its second difference in θ is positive: a curve, not a line.',
    () => every(Array.from({ length: 21 }, (_, i) => (-80 + 8 * i) * (Math.PI / 180)), (th) => {
      const w = logPolar(1, Math.tan(th)); if (!near(w.u, lineImage(th), 1e-12) || !near(w.v, th, 1e-12)) return `image ${w.u}`;
      const h = 0.01; return lineImage(th + h) - 2 * lineImage(th) + lineImage(th - h) > 0 ? true : 'not curved';
    })),
  'c15d4.3d-reconstruction': P('The relief: for twenty seeds of our terraced scene (a wall, a shelf two units nearer and a post four nearer), line-of-sight matching searching disparities up to 5 recovers more than 85% of the disparities both eyes see and never reports one outside the searched range. Negative control: the same matching limited to disparities of 1 cannot reach the shelf or the post and scores below 85% on seed 1, which the check catches.',
    () => control(every(Array.from({ length: 20 }, (_, i) => i + 1), (seed) => {
      const r = stereoToy({ seed }); if (!(r.accuracy > 85)) return `accuracy ${r.accuracy}`;
      return r.found.every((row) => row.every((d) => Math.abs(d) <= 5)) ? true : 'out of range';
    }), () => !(stereoToy({ seed: 1, dmax: 1 }).accuracy > 85), 'a search too narrow for the shelf')),
});

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'stimulus-rivalry': stim, 'slanted-surfaces': slanted, '3d-reconstruction': recon }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
