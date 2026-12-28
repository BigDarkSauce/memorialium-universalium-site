/**
 * Film c15, deep dive 3: "Scales and depth: the shaded ellipse, LIGHTSHAFT and Kulikowski" (plan: coverage/s4.json c15d3,
 * clusters ch11.K, M, N). It branches from the scene "chalk-line".
 *   multiple-scales     nested wax rings round a shaded egg: each ring's puddle at the depth its scales vote (ch11.K)
 *   scale-depth         ropes from five sieves to five shelves: scale s votes depths 1..s, 15 links (ch11.M)
 *   kulikowski-kaufman  a loom: the coarse warp fuses into a relief, the fine weft rivals; seams float a square (ch11.N)
 * Depths come from stereo.js (scaleDepthMap, voteDepth, ellipseDepth: our toy rule), fusion from sizeDisparity.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { ownSet as set, lab, win, ease, txt, floor, FLOOR_Y, cam, S3, shot, phonedAt, cloud, plotFn, slateOn, rod, chalkBoard, FT } from './c15-kit.js';
import { grid, near, control, summitsByScan } from './c15-rigor.js';
import { scaleDepthMap, voteDepth, ellipseDepth, sizeDisparity } from '../../../../core/cmrb/stereo.js';
import { sumAt } from '../../../../core/cmrb/gauss.js';
import * as V from './c15-values.js';

const { f2, f3 } = V;
const RET1 = 0.1 / 1; const RET10 = 1 / 10; // retinal size S/Z of 0.1 m at 1 m and of 1 m at 10 m [ext]
const KD = 2; const COARSE = sizeDisparity({ D: KD, sigma: 2 }); const FINE = sizeDisparity({ D: KD, sigma: 0.5 });

export const PLAY = Object.freeze({
  id: 'c15d3',
  title: 'Scales and depth: the shaded ellipse, LIGHTSHAFT and Kulikowski',
  scenes: [
    {
      id: 'multiple-scales', dur: 30, title: 'Nested wax rings round a shaded egg',
      beats: [
        { at: 0.4, say: `Size misleads: 0.1 m at 1 m, 1 m at 10 m: ${f2(RET1)} rad.` },
        { at: 4.8, say: 'A shaded ellipse: complex cells pool both polarities, so its outline stays whole.' },
        { at: 9.2, say: 'Edge detectors alone would see a flat grey disc.' },
        { at: 13.6, say: 'Small scales answer near the rim, large ones deeper, where shading is gentle.' },
        { at: 18.0, say: `Each ring's puddle sits at its scales' vote: rim ${f2(V.ELLIPSE[5].depth)}, centre ${f2(V.ELLIPSE[0].depth)}.` },
        { at: 22.4, say: 'Brown and Weisstein (1988): the finer grating usually looks nearer, and switches.' },
        { at: 26.8, say: 'Near and far belong to groupings of scales, not to one size.' },
      ],
      camera: phonedAt([cam(0, [0.0, 2.6, 8.8], [0, -0.6, 0], 9.5), cam(15, [1.2, 2.0, 8.6], [0.2, -0.6, 0], 9.5), cam(30, [0.0, 1.0, 9.2], [0, -0.4, 0], 9.5)], [[0, [0.2, 0, 0], 7.4]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our toy: scale s answers from the rim to radius 1 − s/5 and votes depths 1..s', up: 0.86 },
    },
    {
      id: 'scale-depth', dur: 30, title: 'Ropes from sieves to shelves',
      beats: [
        { at: 0.4, say: 'Five sieves, fine to coarse; five shelves, far to near.' },
        { at: 4.8, say: `Finest sieve: farthest shelf only; coarsest: every shelf. ${V.SDM.links} ropes.` },
        { at: 9.2, say: `The finest scale alone votes depth ${f2(V.VOTE_FINE.depth)}; the coarsest alone ${f2(V.VOTE_COARSE.depth)}.` },
        { at: 13.6, say: 'Sand from the rim passes fine sieves and lifts far shelves.' },
        { at: 18.0, say: 'Sand from the centre passes coarse sieves and lifts near ones: a dome.' },
        { at: 22.4, say: 'Scale-to-depth and depth-to-scale maps were proposed in 1994.' },
        { at: 26.8, say: 'LIGHTSHAFT fits Todd and Akerstrom\'s judgements; three rope patterns fit equally.' },
      ],
      camera: [cam(1.6, [0.0, 1.6, 9.6], [0, 0.0, 0], 10), cam(15, [0.6, 1.4, 9.4], [0.3, 0.0, 0], 10), cam(30, [1.4, 1.8, 9.2], [0.8, -0.1, 0], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6)],
      model: { text: 'our five-by-five rope matrix, an illustration of Figure 11.30', up: 0.86 },
    },
    {
      id: 'kulikowski-kaufman', dur: 32, title: 'A loom of coarse warp and fine weft',
      beats: [
        { at: 0.4, say: 'Kulikowski (1978): sinusoids at a disparity fuse into a sinusoid in depth.' },
        { at: 4.8, say: 'Rectangles drive low and high frequencies at once.' },
        { at: 9.2, say: `Coarse warp, σ = 2 at disparity 2: ${COARSE.fuses ? 'one summit' : 'two'}, fusion in depth.` },
        { at: 13.6, say: `Fine weft, σ = 0.5: two summits at ±${f3(FINE.peaks[1])}, so its edges rival.` },
        { at: 18.0, say: 'Kaufman (1974): corners make end cuts that group into an illusory square.' },
        { at: 22.4, say: 'Its displaced verticals fuse: the square floats forward, as in sparse dots.' },
        { at: 26.8, say: 'Perpendicular lines rival at the second competitive stage, after binocular combination.' },
      ],
      camera: phonedAt([cam(1.6, [0.0, 2.2, 9.0], [0, 0.0, 0], 10), cam(16, [1.6, 1.6, 8.8], [0.2, 0.0, 0], 10), cam(32, [2.4, 1.2, 8.4], [0.2, 0.2, 0], 10)], [[0, [-1.2, 0.2, 0], 5.2], [9.8, [0.5, 0.3, 0], 7.8]]),
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our scales: σ = 2 and 0.5 at disparity 2 (Gaussian toy)', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 11; on Wikipedia, stereopsis (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Stereopsis',
  note: 'Our own words and drawings. The ellipse toy, the rope matrix and the two scales are ours, computed by js/core/cmrb/stereo.js and gauss.js.',
});

// =============================================== multiple-scales ============================================================
const EGG = [-1.0, FLOOR_Y + 0.1, 0]; const RINGS = 5; const R0 = 1.6;
const depthY = (dep) => 0.25 + 0.45 * (dep - 2); // depth 2 (rim) to 3 (centre)
const multi = set('ms', (l) => {
  const PAPER = FT + 0.04; // the paper lies on the floor
  const out = [floor('ms-floor'), { id: 'ms-paper', kind: 'slab', material: 'stone', channel: 1, tint: '#d8cdb8', pos: [EGG[0], FT + 0.02, 0], size: [4.0, 0.04, 2.6], g: 160, k: 0.4 }];
  const laid = Math.min(RINGS, Math.floor((l - 13.8) / 0.8) + 1);
  // each wax ring's top is where it was drawn; a raised ring is a layer reaching down to the one below (a stepped dome), and the
  // rings not yet raised lie flat on the highest raised one
  const tops = Array.from({ length: RINGS }, (_, k) => { const dep = ellipseDepth(1 - k / RINGS - 1e-9); return EGG[1] + 0.05 + depthY(dep) + 0.025; });
  const raised = l >= 13.8 ? laid : 0; let below = PAPER;
  for (let k = 0; k < RINGS; k += 1) {
    const radius = R0 * (1 - k / RINGS); const top = k < raised ? tops[k] : below + 0.04;
    out.push({ id: `ms-ring${k}`, kind: 'disc', material: 'wax', channel: 2, tint: ['#efe2c4', '#e2d3b0', '#d4c39c', '#c6b388', '#b8a374'][k], pos: [EGG[0], (top + below) / 2, 0], rot: [-Math.PI / 2, 0, 0], radius, thick: top - below, g: 120 });
    below = top;
  }
  out.push({ id: 'ms-flat', kind: 'disc', material: 'wax', channel: 2, tint: '#9b9182', pos: [2.6, FT + 0.025, 0], rot: [-Math.PI / 2, 0, 0], radius: 0.9, thick: 0.05, g: 120, from: 2 });
  out.push({ ...txt('edges only: flat grey', [2.6, EGG[1] + 0.4, 1.1], { h: 0.16, ink: 'gold', font: 'serif', from: 2 }), id: 'ms-ft' });
  out.push({ ...cloud('ink', [EGG[0], EGG[1] + 0.6, 0], [2.6, 0.2, 1.6], { g: 160, from: 4 }), id: 'ms-ink' });
  out.push(...slateOn('ms-sl', [1.6, 1.9, -1.5], [`retinal size S/Z: 0.1/1 = 1/10 = ${f2(RET10)} rad`, `votes: rim ${f2(V.ELLIPSE[5].depth)} … centre ${f2(V.ELLIPSE[0].depth)} (higher = nearer)`], { h: 0.14, froms: [0, 4], w: 4.6 }));
  return out;
}, (l, end) => [
  lab('pool', 'complex cells pool opposite polarities: the reversing outline stays continuous', [EGG[0], EGG[1] + 1.4, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.8, 9.2) }),
  lab('dome', 'the puddles together: a dome', [EGG[0], EGG[1] + 1.6, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 22.0, 22.4) }),
  lab('grat', 'reuse the low frequency as the high one beside an even lower one: now it looks nearer', ([0, FLOOR_Y + 0.35, 1.4]).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
  lab('brk', 'the analogy breaks: rings are drawn concentric for clarity; real boundary webs are oriented and overlap', [0, FLOOR_Y - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: end(27.2) }),
]);

// =============================================== scale-depth ================================================================
const SIEVE = (s) => [-3.0, -1.2 + 0.62 * s, 0]; const SHELF = (k) => [2.4, -1.35 + 0.62 * (4 - k), 0]; // k = 0 farthest
const dome = (l) => { const u = ease((l - 18.2) / 3); return Array.from({ length: 5 }, (_, k) => u * Math.max(0, 1 - Math.abs(k - 2) / 2.5)); };
const scaleDepth = set('sd', (l) => {
  // the sieves rest against two iron posts behind them, the glass shelves slide on two more
  const out = [floor('sd-floor'), ...[-0.3, 0.3].flatMap((dx, i) => rod(`sd-sieves-post${'LR'[i]}`, [SIEVE(0)[0] + dx, SIEVE(4)[1] + 0.12, -0.45], { thick: 0.04 })),
    ...[-0.6, 0.6].flatMap((dx, i) => rod(`sd-shelves-post${'LR'[i]}`, [SHELF(0)[0] + dx, SHELF(0)[1] + 0.3, -0.44], { thick: 0.04 }))];
  for (let s = 0; s < 5; s += 1) {
    const c = SIEVE(s); const m = 2 + (4 - s); const xs = Array.from({ length: m }, (_, i) => -0.4 + (0.8 * i) / (m - 1));
    out.push({ id: `sd-sv${s}`, kind: 'grid', material: 'iron', channel: 1, pos: c, rot: [-Math.PI / 2, 0, 0], xs, ys: xs, z: 0, thick: 0.012, g: 60 });
    out.push({ ...txt(['finest', '', '', '', 'coarsest'][s] || `scale ${s + 1}`, [c[0] - 0.6, c[1], 0.2], { h: 0.15, ink: 'gold', font: 'serif', align: 'right' }), id: `sd-sn${s}` });
  }
  const lift = dome(l);
  for (let k = 0; k < 5; k += 1) {
    const c = SHELF(k);
    out.push({ id: `sd-sh${k}`, kind: 'slab', material: 'glass', channel: 1, tint: '#5b7c88', pos: [c[0], c[1] + 0.15 * lift[k], c[2]], size: [1.4, 0.05, 0.8], g: 70 });
    out.push({ ...txt(['farthest', '', '', '', 'nearest'][k] || `depth ${k + 1}`, [c[0] + 1.15, c[1], 0.2], { h: 0.15, ink: 'gold', font: 'serif', align: 'left' }), id: `sd-hn${k}` });
  }
  const ropes = []; V.SDM.matrix.forEach((row, s) => row.forEach((on, k) => { if (on) ropes.push([[SIEVE(s)[0] + 0.45, SIEVE(s)[1], 0], [SHELF(k)[0] - 0.7, SHELF(k)[1], 0]]); }));
  out.push({ id: 'sd-ropes', kind: 'tubes', material: 'thread', channel: 2, tint: '#d8b070', paths: ropes, thick: 0.014, g: 200, from: 1 });
  out.push({ ...cloud('sand', [SIEVE(0)[0], SIEVE(0)[1] - 0.25, 0], [0.6, 0.3, 0.4], { g: 160, from: 3, to: 4 }), id: 'sd-rim' });
  out.push({ ...cloud('sand', [SIEVE(4)[0], SIEVE(4)[1] - 0.25, 0], [0.6, 0.3, 0.4], { g: 160, from: 4 }), id: 'sd-mid' });
  out.push(...slateOn('sd-sl', [0, 2.45, -0.8], [`links: 1 + 2 + 3 + 4 + 5 = ${V.SDM.links}`, `finest alone → ${f2(V.VOTE_FINE.depth)} · coarsest alone → ${f2(V.VOTE_COARSE.depth)}`], { h: 0.14, from: 1, froms: [1, 2], w: 4.4 }));
  return out;
}, (l, end) => [
  lab('r', 'the rim: only fine scales answer, so far shelves rise', [0, -1.75, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('c', 'the centre: coarse scales, near shelves: the shelves trace a dome', [0, -1.75, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 22.0, 22.4) }),
  lab('ls', 'LIGHTSHAFT (Grossberg, Kuhlmann and Mingolla 2007): lightness and shape from texture', [0, -1.75, 0.6], { fixed: true, tone: 'gold', size: 'xs', alpha: end(23.0) }),
  lab('brk', 'the analogy breaks: ropes are drawn fixed; the brain learns them, and three patterns fit the data equally', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: end(27.0) }),
]);

// =============================================== kulikowski-kaufman =========================================================
const LOOM_Y = 0.2;
const warp = (shift, z) => Array.from({ length: 7 }, (_, i) => { const x = -3.0 + 0.6 * i + shift; return [[x, LOOM_Y - 1.2, z], [x, LOOM_Y + 1.2, z]]; });
const weft = (horizontal, z) => Array.from({ length: 13 }, (_, i) => (horizontal
  ? [[-3.0, LOOM_Y - 1.2 + 0.2 * i, z], [0.6, LOOM_Y - 1.2 + 0.2 * i, z]]
  : [[-3.0 + 0.3 * i, LOOM_Y - 1.2, z], [-3.0 + 0.3 * i, LOOM_Y + 1.2, z]]));
const kk = set('kk', (l) => {
  const lift = ease((l - 9.4) / 2); const turn = Math.floor(Math.max(0, l - 13.8) / 1.6) % 2;
  const out = [floor('kk-floor')];
  // the loom: two wooden side boards on the floor, the dark board held between them, each warp strung between two iron beams
  out.push(...[-3.34, 0.94].map((x, i) => ({ id: `kk-loom-side${'LR'[i]}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, (FT + 1.65) / 2, 0.05], size: [0.08, 1.65 - FT, 0.8], g: 60 })));
  out.push({ id: 'kk-table', kind: 'slab', material: 'stone', channel: 1, tint: '#2a2622', pos: [-1.2, LOOM_Y, -0.26], size: [4.2, 2.8, 0.06], g: 160, k: 0.4 });
  const beams = (p, z, dy, o = {}) => [-1, 1].map((sg, i) => ({ id: `${p}-beam${'BT'[i]}`, kind: 'bar', material: 'iron', channel: 1, a: [-3.29, LOOM_Y + sg * (1.2 + dy), z], b: [0.89, LOOM_Y + sg * (1.2 + dy), z], thick: 0.03, g: 40, ...o }));
  const zL = -0.2 + 0.5 * lift; const zR = -0.18 + 0.5 * lift;
  out.push({ id: 'kk-warpL-threads', kind: 'tubes', material: 'thread', channel: 2, tint: '#9fd7f0', paths: warp(0, zL), thick: 0.035, g: 160 }, ...beams('kk-warpL', zL, 0.05));
  out.push({ id: 'kk-warpR-threads', kind: 'tubes', material: 'thread', channel: 2, tint: '#f0c38a', paths: warp(0.12 * (1 - lift), zR), thick: 0.035, g: 160, from: 1 }, ...beams('kk-warpR', zR, 0.11, { from: 1 }));
  out.push({ id: 'kk-weftA', kind: 'tubes', material: 'thread', channel: 2, tint: '#7fe0cf', paths: weft(false, -0.1), thick: 0.012, g: 120, from: 3, alpha: turn ? 0.25 : 1 });
  out.push({ id: 'kk-weftB', kind: 'tubes', material: 'thread', channel: 2, tint: '#f3d98a', paths: weft(true, -0.12), thick: 0.012, g: 120, from: 3, alpha: turn ? 1 : 0.25 });
  const sqZ = 0.2 + 0.6 * ease((l - 22.6) / 2);
  out.push({ id: 'kk-square-pane', kind: 'slab', material: 'glass', channel: 2, pos: [-1.2, LOOM_Y, sqZ], size: [1.2, 1.2, 0.03], g: 120, from: 4 }, ...rod('kk-square-stand', [-1.2, LOOM_Y - 0.6, sqZ], { from: 4 }));
  out.push(...chalkBoard('kk-board', [2.8, 0.4, -0.08], [3.0, 2.9], { floorY: FT, from: 2 }));
  const cP = (D, s) => (x) => sumAt([{ mu: -D / 2, sigma: s }, { mu: D / 2, sigma: s }], x) / 2;
  out.push(plotFn('kk-c', cP(KD, 2), { o: [1.6, 0.6, 0], w: 2.4, h: 0.9, xr: [-4, 4], yr: [0, 1], from: 2 }));
  out.push(plotFn('kk-f', cP(KD, 0.5), { o: [1.6, -0.8, 0], w: 2.4, h: 0.9, xr: [-4, 4], yr: [0, 1], from: 3 }));
  out.push({ ...txt('coarse σ = 2: fuses', [2.8, 1.65, 0], { h: 0.15, ink: 'gold', font: 'serif', from: 2 }), id: 'kk-ct' });
  out.push({ ...txt('fine σ = 0.5: rivals', [2.8, 0.25, 0], { h: 0.15, ink: 'gold', font: 'serif', from: 3 }), id: 'kk-ft' });
  return out;
}, (l, end) => [
  lab('frame', 'fused vertical lines frame both figures', [-1.2, LOOM_Y + 1.5, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('swap', 'fine threads take turns in patches: one orientation wins over a region by bipole grouping', [-1.2, LOOM_Y - 1.55, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 21.8, 22.2) }),
  lab('seam', 'seams at the corners: end cuts grouping into a square', ([-1.2, LOOM_Y + 1.5, 0.4]).map((v, i) => v + [0, 0.6, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 18.4, 19.0, 26.4, 26.8) }),
  lab('brk', 'the analogy breaks: in the percept the fine lines take turns over seconds; they are never physically on top', [0, FLOOR_Y - 0.25, 1.2], { tone: 'dim', size: 'xs', alpha: end(27.2) }),
]);

// =============================================== cast and proofs ============================================================
export const ANCHORS = Object.freeze({
  domain: 'Workshop',
  anchors: Object.freeze([
    Object.freeze({ noun: 'egg', shares: 'a curved surface whose shading changes gently inward' }),
    Object.freeze({ noun: 'sieve', shares: 'passes grains up to its own mesh size' }),
    Object.freeze({ noun: 'rope', shares: 'ties one place to another so pulls travel' }),
    Object.freeze({ noun: 'loom', shares: 'crosses coarse and fine threads in one cloth' }),
  ]),
});

export const CAST = Object.freeze([
  part('the shaded ellipse in depth', 'egg', 'wax', 'multiple-scales', 'multiple-scale boundary webs: fine scales at the rim vote far, coarse scales deeper vote near', 'wax rings laid round a shaded egg, each holding a puddle at the depth its scales vote',
    'c15d3.multiple-scales', 'Rings are drawn concentric for clarity; real boundary webs are oriented and overlap.'),
  part('scale-to-depth map', 'sieve', 'iron', 'scale-depth', 'scale s connects to depths 1..s: the finest to the farthest only, the coarsest to all', 'five iron sieves, fine to coarse, beside five shelves, far to near',
    'c15d3.scale-depth', 'Sieves pass grains by size; a scale responds to contrast at its own width, and the map is learned.'),
  part('votes along the ropes', 'rope', 'thread', 'scale-depth', 'each active scale spreads its response evenly over its depths; the percept is the mean depth', 'ropes from each sieve to its shelves; sand through a sieve pulls on its ropes and lifts those shelves',
    'c15d3.rope', 'Ropes are drawn fixed, the brain learns them, and three different rope patterns fit the data equally.'),
  part('simultaneous fusion and rivalry', 'loom', 'thread', 'kulikowski-kaufman', 'at one disparity a coarse scale makes one summit (fuses) while a fine scale makes two (rivals)', 'a loom whose coarse warp aligns into a raised relief while its fine weft takes turns on top',
    'c15d3.kulikowski-kaufman', 'In the percept the fine lines take turns over seconds; they are not physically on top of each other.'),
]);

export const PROOFS = Object.freeze({
  'c15d3.multiple-scales': P('The egg: for 3 to 7 scales and radii from centre to rim, the voted depth never grows from centre toward the rim; the centre, where only the coarsest scale answers, sits at (n + 1)/2; the rim, where every scale answers, at (n + 3)/4, recomputed from each scale\'s mean vote (s + 1)/2.',
    () => every(grid([3, 4, 5, 6, 7], [0, 0.25, 0.5, 0.75, 1]), ([n, r]) => {
      const d = ellipseDepth(r, n); if (r < 1 && ellipseDepth(r + 0.25, n) > d + 1e-12) return `grows at ${r}`;
      if (r === 0 && !near(d, (n + 1) / 2, 1e-12)) return `centre ${d}`;
      if (r === 1 && !near(d, (n + 3) / 4, 1e-12)) return `rim ${d}`;
      return true;
    })),
  'c15d3.scale-depth': P('Sieves to shelves: for 2 to 21 scales (20 cases), each row of stereo.js scaleDepthMap links scale s to exactly the depths that voteDepth\'s own spreading loop sends a single active scale s to, the s farthest; the links counted cell by cell equal those supports summed and n(n + 1)/2; and a scale alone votes its mean depth (s + 1)/2. Negative control: a map whose scale s reaches the s nearest depths disagrees with the votes at five scales, which the check catches.',
    () => {
      const support = (n, s) => voteDepth(Array.from({ length: n }, (_, k) => (k === s ? 1 : 0))).votes.map((v) => (v > 0 ? 1 : 0));
      const rowsAgree = (n, matrix) => matrix.every((row, s) => row.every((v, k) => v === support(n, s)[k]));
      return control(every(Array.from({ length: 20 }, (_, i) => i + 2), (n) => {
        const m = scaleDepthMap(n); const count = m.matrix.flat().reduce((a, b) => a + b, 0);
        if (!rowsAgree(n, m.matrix)) return 'the map and the votes disagree';
        const sup = m.matrix.reduce((a, _, s) => a + support(n, s).reduce((x, y) => x + y, 0), 0);
        if (count !== sup || count !== (n * (n + 1)) / 2 || m.links !== count) return `links ${count}, supports ${sup}`;
        return m.matrix.every((_, s) => near(voteDepth(Array.from({ length: n }, (_, k) => (k === s ? 1 : 0))).depth, (s + 2) / 2, 1e-12)) ? true : 'single votes';
      }), () => !rowsAgree(5, Array.from({ length: 5 }, (_, s) => Array.from({ length: 5 }, (_, k) => (k >= 4 - s ? 1 : 0)))), 'a near-reaching map');
    }),
  'c15d3.rope': P('Pulls on the ropes: for every one of the 31 non-empty sets of five scales, each with its own response 1 to 5, the voted depth equals the response-weighted mean of the scales\' mean depths, Σ r_s (s + 1)/2 / Σ r_s, computed independently.',
    () => every(Array.from({ length: 31 }, (_, i) => i + 1), (mask) => {
      const r = Array.from({ length: 5 }, (_, s) => ((mask >> s) & 1 ? s + 1 : 0)); const want = r.reduce((a, v, s) => a + v * ((s + 2) / 2), 0) / r.reduce((a, v) => a + v, 0);
      return near(voteDepth(r).depth, want, 1e-12) ? true : `${r}: ${voteDepth(r).depth} vs ${want}`;
    }), { cases: 31, domain: 'all 31 non-empty subsets of 5 scales, response s + 1 for scale s' }),
  'c15d3.kulikowski-kaufman': P('Warp and weft: for disparities 0.25 to 5 (steps of 0.25, 20 cases), the summits of the summed heaps counted by scanning agree with stereo.js for a coarse scale σ = 2 and a fine scale σ = 0.5: both fuse (one summit) up to 1, fusion and rivalry hold at once exactly for 1 < D ≤ 4, and both rival beyond 4. Negative control: the fine scale claimed fused at D = 2 shows two summits in the scan, which the check catches.',
    () => control(every(Array.from({ length: 20 }, (_, i) => 0.25 * (i + 1)), (D) => {
      const c = sizeDisparity({ D, sigma: 2 }).fuses; const f = sizeDisparity({ D, sigma: 0.5 }).fuses;
      const sc = summitsByScan(D, 2) === 1; const sf = summitsByScan(D, 0.5) === 1;
      const want = D <= 1 ? [true, true] : D <= 4 ? [true, false] : [false, false];
      return c === sc && f === sf && c === want[0] && f === want[1] ? true : `D ${D}: coarse ${c} (scan ${sc}), fine ${f} (scan ${sf})`;
    }), () => summitsByScan(2, 0.5) !== 1, 'the fine scale fused at D = 2')),
});

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'multiple-scales': multi, 'scale-depth': scaleDepth, 'kulikowski-kaufman': kk }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
