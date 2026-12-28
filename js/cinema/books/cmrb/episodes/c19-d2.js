/**
 * Film c19, deep dive 2: "Availability, visual search and contextual cueing" (plan: coverage/s6.json c19d2, clusters ch14.I,
 * L, M). It branches from the scene "two-seesaws".
 *   availability-vlpfc  three wells and a pouch of five pebbles: Rudebeck's probabilistic task; how long a history close odds
 *                       need (c19-pfc.js identifyBest) and what no history achieves (winStay) (ch14.I)
 *   visual-search       a red poppy in the grass and a friend in a crowd: Buschman and Miller's orderings, graded slopes
 *                       (our toy searchSlope) and ARTSCENE's gist and votes (ch14.L)
 *   contextual-cueing   a gardener learning where the eggs are: Old against New layouts in fixations (our toy cueing) (ch14.M)
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { set, lab, win, ease, clamp01, txt, floor, FLOOR_Y, cloud, gauge, well, pebbles, plotFn, cam, S3, shot, phonedPlay, slateFit, easel, block, FT, boardBehind, phoned } from './c19-kit.js';
import { grid, near, control } from './c19-rigor.js';
import { identifyBest, winStay, searchSlope, cueing } from '../../../../core/cmrb/c19-pfc.js';
import * as V from './c19-values.js';

const { f1, f2 } = V;
const FY = FLOOR_Y;
const pc = (x) => f1(100 * x);

/** What a phone shows per caption (c17-kit phonePlan): 'w' the whole set, every word whole; 's' the slate alone, legible; or a named frame. */
const PHONE = {
  'availability-vlpfc': { w: [[0.46, -0.4, -0.4], 8.6], S: [[-1.35, 1.3, -1.9], 5.0], plan: ['w', 'w', 'w', 'w', 'w', 's', 's'] },
  // visual-search: the meadow, then the crowd, then the timer, the vote and the slate, each framed alone and legible
  'visual-search': { w: [[-2.0, -0.4, -0.4], 4.6], b: [[2.2, -0.2, -0.4], 4.4], t: [[-2.25, -0.4, -0.4], 4.8], v: [[-1.25, 0.0, -0.8], 4.2], S: [[2.2, 0.6, -1.2], 5.6], plan: ['w', 'w', 'b', 't', 't', 'v', 's'] },
  'contextual-cueing': { w: [[0.95, -0.4, -0.4], 9.2], S: [[-0.9, 1.15, -1.8], 5.4], p: [[3.6, -0.3, -0.6], 3.8], plan: ['w', 'w', 's', 's', 'p', 'p', 'w'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c19d2',
  title: 'Availability, visual search and contextual cueing',
  scenes: [
    {
      id: 'availability-vlpfc', dur: 32, title: 'Three wells and a pouch of pebbles',
      beats: [
        { at: 0.4, say: 'Rudebeck\'s first experiment: three new pictures, rewards by chance, 300 trials.', concept: 'probabilistic availability' },
        { at: 4.8, say: 'After VLPFC lesions monkeys fail most when the odds are close.' },
        { at: 9.2, say: 'With one near-certain well, the lesioned monkeys still do well.' },
        { at: 13.6, say: 'They switch more, even after reward: the last five trials stop counting.' },
        { at: 18.0, say: `Best well after 5 draws each: ${pc(V.PICK.easy5)}% when easy, ${pc(V.PICK.hard5)}% when close.` },
        { at: 22.4, say: `No history, win-stay lose-shift: ${f2(V.WS_SURE.reward)} of ${f2(V.WS_SURE.best)} on a near-certain well.` },
        { at: 26.8, say: 'P300 grows for rarer targets and after longer runs: stored statistics.' },
      ],
      camera: [cam(0, [0.0, 2.4, 8.8], [0, -0.6, 0], 10), cam(16, [1.0, 2.8, 8.2], [0.2, -0.6, 0], 10), cam(32, [0.0, 2.4, 9.0], [0, -0.4, 0], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our toy chooser: exact binomial odds; win-stay lose-shift', up: 0.86 },
    },
    {
      id: 'visual-search', dur: 32, title: 'A poppy in the grass, a friend in a crowd',
      beats: [
        { at: 0.4, say: 'Buschman and Miller recorded parietal and prefrontal cortex at once.', concept: 'visual search and contextual cueing' },
        { at: 4.8, say: 'Pop-out: LIP fires first, then FEF and DLPFC. Bottom-up.' },
        { at: 9.2, say: 'Search by memory: prefrontal leads, parietal follows, and later.' },
        { at: 13.6, say: 'Slopes are graded: similar targets slow search; similar distractors speed it.' },
        { at: 18.0, say: `Our toy slope: ${f1(V.SLOPES.pop)}, then ${f1(V.SLOPES.mid)}, then ${f1(V.SLOPES.hard)} ms per item.` },
        { at: 22.4, say: 'ARTSCENE: a coarse gist first, then three attended regions vote.' },
        { at: 26.8, say: 'It cut rival classifiers\' error by 16.15%, on one benchmark.' },
      ],
      camera: [cam(1.6, [0.0, 2.0, 9.0], [0, -0.4, 0], 10), cam(16, [-0.8, 2.2, 8.4], [-0.3, -0.4, 0], 10), cam(32, [0.6, 2.0, 9.0], [0.3, -0.3, 0], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our toy slope 40 ms × TD × (1 − DD/2); 16.15% is the book\'s figure', up: 0.86 },
    },
    {
      id: 'contextual-cueing', dur: 32, title: 'A gardener learning where the eggs are',
      beats: [
        { at: 0.4, say: 'Spatial cueing: on a beach photo, look at the sand first.' },
        { at: 4.8, say: 'Object cueing: a stove and a sink suggest a refrigerator nearby.' },
        { at: 9.2, say: 'ARTSCENE Search: each PHC position votes for DLPFC target positions.' },
        { at: 13.6, say: 'Learning is gated by a dopamine burst when the target is found.' },
        { at: 18.0, say: `Our toy, epoch 6: ${f2(V.CUE[6].old)} fixations in Old layouts, ${f2(V.CUE[6].fresh)} in New.` },
        { at: 22.4, say: 'New layouts improve too: a target position predicts itself.' },
        { at: 26.8, say: 'The model counts fixations; milliseconds per fixation remain untested.' },
      ],
      camera: [cam(1.6, [0.0, 2.2, 9.0], [0, -0.3, 0], 10), cam(16, [0.8, 2.0, 8.6], [0.3, -0.3, 0], 10), cam(32, [0.0, 2.2, 9.2], [0, -0.2, 0], 10)],
      shots: [S3, shot(5.0), shot(9.4), shot(13.8), shot(18.2), shot(22.6), shot(27.0)],
      model: { text: 'our cueing toy: 12 items, self 0.15, context 0.25, κ 0.5', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 14; on Wikipedia, visual search and contextual cueing (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Visual_search',
  note: 'Our own words and drawings. The chooser, the slope and the cueing curves are our toys (js/core/cmrb/c19-pfc.js); 16.15% and the recording orders are the book\'s reports.',
});

// =============================================== availability-vlpfc =========================================================
const WX = [-3.0, -1.6, -0.2];
const HISTORY = Object.freeze([1, 0, 1, 1, 0, 1, 1, 0]); // the pouch's record, one pebble per draw (dark: water)
const availability = set('av', (l) => {
  const sched = l < 9.4 ? V.HARD : V.SURE; const lesion = l >= 13.8 && l < 18.2;
  const k = Math.min(HISTORY.length - 5, Math.max(0, Math.floor((l - 1) / 3)));
  const out = [floor('av-floor'), { id: 'av-yard', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4239', pos: [-1.2, FY + 0.04, -0.2], size: [5.0, 0.08, 2.4], g: 140, k: 0.4 }];
  sched.forEach((p, i) => {
    out.push(...well(`av-w${i}`, [WX[i], FY + 0.08, -0.4], p));
    out.push({ ...txt(`p = ${f1(p)}`, [WX[i], FY + 1.25, -0.3], { h: 0.15, ink: 'gold' }), id: `av-p${i}-${p}` });
  });
  out.push({ id: 'av-post', kind: 'bar', material: 'wood', channel: 1, a: [2.2, FY, 0.4], b: [2.2, FY + 1.7, 0.4], thick: 0.05, g: 20 });
  out.push(...pebbles('av-pouch', [1.7, FY + 1.55, 0.5], [2.7, FY + 1.55, 0.5], HISTORY.slice(k, k + 5), { alpha: lesion ? 0.25 : 1 }));
  out.push({ ...txt(lesion ? 'pouch removed: each draw starts afresh' : 'the last five draws', [2.2, FY + 1.85, 0.55], { h: 0.12, ink: lesion ? 'rust' : 'chalk' }), id: `av-pt${lesion ? 'L' : ''}` });
  // chance of picking the best, and what no history earns
  const bars = [['easy, 1 draw', V.PICK.easy1], ['easy, 5', V.PICK.easy5], ['close, 5', V.PICK.hard5], ['close, 25', V.PICK.hard25]];
  bars.forEach(([name, v], i) => {
    out.push(...gauge(`av-g${i}`, [2.7 + 0.55 * i, FY + 0.1, -0.2], v, { h: 1.3, mat: 'gold', from: 4 }));
    out.push({ ...txt(pc(v), [2.7 + 0.55 * i, FY + 1.55, -0.1], { h: 0.11, ink: 'gold', from: 4 }), id: `av-gv${i}` });
    out.push({ ...txt(name, [2.7 + 0.55 * i, FY + 0.21 - 0.13 * (i % 2), 0.3], { h: 0.1, ink: 'chalk', from: 4 }), id: `av-gn${i}` });
  });
  out.push(...slateFit('av-sl', [-1.2, 1.3, -1.9], [
    `win-stay lose-shift (no history): stays where p is high, π ∝ 1/(1 − p)`,
    `near-certain (0.9, 0.1, 0.1): ${f2(V.WS_SURE.reward)} of best ${f2(V.WS_SURE.best)} · close (0.5, 0.4, 0.3): ${f2(V.WS_HARD.reward)} of ${f2(V.WS_HARD.best)}`,
    `history to tell p from q ≈ p(1 − p)/(p − q)²: ${f2(V.HIST_EASY)} for 0.8/0.2, ${f2(V.HIST_HARD)} for 0.5/0.4`,
  ], { h: 0.14, froms: [5, 5, 6], w: 8.4 }));
  return out;
}, (l, end) => [
  lab('close', 'close odds: (0.5, 0.4, 0.3)', ([-0.6, FY + 1.6, 0.4]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 9.0, 9.4) }),
  lab('sure', 'one near-certain well: (0.9, 0.1, 0.1): repeating the last good choice is enough', ([-0.6, FY + 1.6, 0.4]).map((v, i) => v + [0, 0.6, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('oddball', 'oddball runs: a rare target after a long run violates a stronger expectation; pupils widen with load', ([-0.6, FY + 1.6, 0.4]).map((v, i) => v + [0, 0.6, 0][i]), { tone: 'light', size: 'xs', alpha: end(27.2) }),
  lab('brk', 'the analogy breaks: the real history is a working memory pattern that gets chunked, not five tokens', [0, FY - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
]);

// =============================================== visual-search ==============================================================
const blades = (cx, cz, n, w, d) => Array.from({ length: n }, (_, j) => {
  const x = cx + ((((j * 0.618034) % 1) - 0.5) * w); const z = cz + ((((j * 0.7548777) % 1) - 0.5) * d);
  return [[x, FY + 0.08, z], [x + 0.03, FY + 0.32 + 0.1 * ((j * 0.5698) % 1), z]];
});
const search = set('vs', (l) => {
  const hue = ease((l - 13.8) / 3.5); const slope = searchSlope({ td: 0.1 + 0.8 * hue, dd: 1 - hue });
  const out = [
    floor('vs-floor'),
    { id: 'vs-meadow', kind: 'tubes', material: 'leaf', channel: 1, paths: blades(-2.0, 0.0, 90, 3.0, 1.8), thick: 0.018, g: 260 },
    { id: 'vs-poppy', kind: 'spheres', material: 'glass', channel: 3, tint: '#e03a2a', radius: 0.11, points: [[-1.6, FY + 0.42, 0.2]], g: 30 },
  ];
  if (hue > 0) out.push({ id: 'vs-red', kind: 'spheres', material: 'glass', channel: 2, tint: '#c86a3a', radius: 0.07, points: Array.from({ length: 10 }, (_, j) => [-3.2 + 0.25 * j, FY + 0.38, -0.5 + 0.1 * (j % 3)]), g: 40, alpha: hue });
  // the crowd: pale faces, the remembered face found by hops
  const crowd = Array.from({ length: 12 }, (_, j) => [1.2 + 0.42 * (j % 4), FY + 0.5 + 0.38 * Math.floor(j / 4), -0.1 - 0.3 * Math.floor(j / 4)]);
  [0, 1, 2].forEach((r) => out.push({ ...block(`vs-tier${r}`, 1.83, -0.1 - 0.3 * r, FY + 0.37 + 0.38 * r, 1.8, 0.3, { mat: 'wood', tint: '#6a4a30', from: 2 }), id: `vs-tier${r}` }));
  out.push({ id: 'vs-crowd', kind: 'spheres', material: 'glass', channel: 2, tint: '#e8d8c4', radius: 0.13, points: crowd, g: 70, from: 2 });
  const hop = Math.min(11, Math.max(0, Math.floor((l - 9.4) / 0.4))); const target = 9;
  out.push({ id: 'vs-eye', kind: 'spheres', material: 'gold', channel: 3, radius: 0.07, points: [[crowd[Math.min(hop, target)][0], crowd[Math.min(hop, target)][1], crowd[Math.min(hop, target)][2] + 0.2]], g: 20, from: 2 });
  out.push({ ...txt('pop-out: LIP → FEF → DLPFC', [-2.0, FY + 1.3, 0.3], { h: 0.15, ink: 'gold', from: 1 }), id: 'vs-o1' });
  out.push({ ...txt('search: DLPFC → FEF → LIP, later', [2.3, FY + 1.85, 0.3], { h: 0.15, ink: 'gold', from: 2 }), id: 'vs-o2' });
  out.push(...gauge('vs-timer', [-3.75, FY + 0.1, 0.2], slope / 40, { h: 1.4, mat: 'brass', from: 3 }));
  out.push({ ...txt(`${f1(slope)} ms/item`, [-3.75, FY + 1.7, 0.3], { h: 0.15, ink: 'gold', from: 3 }), id: 'vs-sv' });
  // ARTSCENE: three patches lift from the fog and vote
  const vote = clamp01((l - 22.6) / 3);
  out.push(...boardBehind('vs-pb', { x: [-3.15, 0.75], y: [FY + 1.45, FY + 2.6], z: -1.3, from: 5 }));
  [-2.6, -1.6, -0.6].forEach((x, k) => out.push({ id: `vs-patch${k}`, kind: 'slab', material: 'wax', channel: 1, tint: '#9ab07a', pos: [x, FY + 1.9, -1.2], size: [0.8, 0.5, 0.06], g: 40, from: 5, alpha: clamp01(vote * 3 - k) }));
  if (vote > 0) out.push({ id: 'vs-stones', kind: 'spheres', material: 'stone', channel: 2, tint: '#8f867b', radius: 0.1, points: [0, 1, 2].filter((k) => vote * 3 > k + 0.5).map((k) => [0.4, FY + 1.7 + 0.2 * k, -1.2]), g: 30, from: 5 });
  out.push({ ...txt('meadow', [0.4, FY + 2.4, -1.1], { h: 0.16, ink: 'gold', font: 'serif', from: 5 }), id: 'vs-label' });
  out.push(...slateFit('vs-sl', [2.2, 0.4 + 1.2, -2.0], ['error of rival scene classifiers cut by 16.15% (the book\'s figure)'], { h: 0.14, from: 6 }));
  return out;
}, (l, end) => [
  lab('pop', 'one red poppy in green grass: it pops out', [-1.6, FY + 0.85, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('face', 'a remembered face guides the eyes from face to face', [2.0, FY + 2.15, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('hue', 'the grass reddens: the target looks like the distractors, which differ among themselves', [-2.0, FY + 0.9, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 21.8, 22.2) }),
  lab('brk', 'the analogy breaks: which area leads, LIP or PFC, is drawn as words; the picture cannot show it', [0, FY - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: end(27.2) }),
]);

// =============================================== contextual-cueing ==========================================================
const STONES = Object.freeze([[-0.6, -0.3], [0.5, 0.3], [-0.2, 0.5], [0.7, -0.4], [0.1, -0.1]]);
const cueingSet = set('cc', (l) => {
  const epoch = Math.min(6, Math.max(0, (l - 13.8) / 0.7));
  const shuffle = (k, s) => [STONES[(k + s) % 5][0] * (s % 2 ? -1 : 1), STONES[(k + 2 * s) % 5][1]];
  const day = Math.floor(epoch);
  const out = [floor('cc-floor')];
  [['Old: same layout', -2.4, 0], ['New: shuffled', 0.6, day]].forEach(([name, cx, s], i) => {
    out.push({ id: `cc-plot${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#4b4636', pos: [cx, FY + 0.05, 0], size: [2.2, 0.1, 1.8], g: 100 });
    out.push({ id: `cc-st${i}`, kind: 'spheres', material: 'stone', channel: 2, tint: '#9a9184', radius: 0.12, points: STONES.map((p, k) => { const q = i ? shuffle(k, s) : p; return [cx + q[0], FY + 0.2, q[1]]; }), g: 50 });
    out.push({ id: `cc-egg${i}`, kind: 'spheres', material: 'glass', channel: 3, tint: '#f4eee0', radius: 0.1, points: [[cx + 0.85, FY + 0.2, 0.55]], g: 24 });
    out.push({ ...txt(name, [cx, FY + 0.65, -0.95], { h: 0.16, ink: 'gold', font: 'serif' }), id: `cc-n${i}` });
  });
  // the slate of curves: fixations per epoch, Old and New
  const o = [2.3, FY + 0.5, -0.6]; const w = 2.6; const h = 1.6;
  out.push({ id: 'cc-slate', kind: 'slab', material: 'stone', channel: 1, tint: '#2a2a2a', pos: [o[0] + w / 2, o[1] + h / 2, o[2] - 0.07], size: [w + 0.9, h + 0.7, 0.08], g: 120, from: 3 });
  out.push(...easel('cc-ez', { x: [o[0] - 0.45, o[0] + w + 0.45], y: [o[1] - 0.35, o[1] + h + 0.35], z: o[2] - 0.07, d: 0.08, floorY: FT, from: 3 }));
  const upto = Math.max(0.01, epoch);
  out.push(plotFn('cc-new', (e) => cueing(Math.min(e, upto)).fresh, { o, w, h, xr: [0, 6], yr: [1, 7], mat: 'chalk', from: 3 }));
  out.push(plotFn('cc-old', (e) => cueing(Math.min(e, upto)).old, { o: [o[0], o[1], o[2] + 0.02], w, h, xr: [0, 6], yr: [1, 7], mat: 'brass', tint: '#ffd36b', from: 3 }));
  out.push({ ...txt('New', [o[0] + w + 0.3, o[1] + (h * (cueing(upto).fresh - 1)) / 6, o[2]], { h: 0.13, ink: 'chalk', from: 3 }), id: 'cc-ln' });
  out.push({ ...txt('Old', [o[0] + w + 0.3, o[1] + (h * (cueing(upto).old - 1)) / 6, o[2]], { h: 0.13, ink: 'gold', from: 3 }), id: 'cc-lo' });
  out.push({ ...txt(`epoch ${f1(epoch)}: Old ${f2(cueing(epoch).old)}, New ${f2(cueing(epoch).fresh)}`, [o[0] + w / 2, o[1] + h + 0.15, o[2]], { h: 0.13, ink: 'gold', from: 3 }), id: 'cc-now' });
  out.push(...slateFit('cc-sl', [-0.9, 1.15, -1.8], [
    'objects in VLPFC and PRC · positions in DLPFC and PHC',
    'association ∝ co-occurrence × attentional valence; gated by a dopamine burst',
  ], { h: 0.14, froms: [2, 3], w: 7.4 }));
  return out;
}, (l, end) => [
  lab('beach', 'people are found on the sand, not in the sky', [-0.9, FY + 1.3, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 4.4, 4.8) }),
  lab('kitchen', 'a stove and a sink: a kitchen, so a refrigerator, somewhere', ([-0.9, FY + 1.3, 0.6]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.8, 9.2) }),
  lab('self', 'the gardener first checks last week\'s nest: a position predicts itself', [0.6, FY + 1.1, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
  lab('brk', 'the analogy breaks: the model computes fixation counts; converting to milliseconds is an open step', [0, FY - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: end(27.2) }),
]);

// =============================================== cast and proofs ============================================================
export const ANCHORS = Object.freeze({
  domain: 'Garden and field',
  anchors: Object.freeze([
    Object.freeze({ noun: 'meadow', shares: 'one red flower stands out from uniform grass' }),
    Object.freeze({ noun: 'egg', shares: 'laid again where it was laid before' }),
    Object.freeze({ noun: 'slate', shares: 'keeps the chalk curves of many days side by side' }),
  ]),
});

export const CAST = Object.freeze([
  part('probabilistic availability', 'well', 'water', 'availability-vlpfc', `the learned chance that a choice pays; close odds need long histories (best found ${pc(V.PICK.hard5)}% of the time after five draws each)`, 'three stone wells that yield water with different chances',
    'c19d2.availability-vlpfc', 'Wells hold water; the brain holds only a record of past draws and their outcomes.'),
  part('choice-outcome history', 'pebble', 'stone', 'availability-vlpfc', 'the last trials\' choices and outcomes, which lose their influence after VLPFC lesions', 'a pouch of five pebbles, dark for water and pale for none',
    'c19d2.pebble', 'The real history is a working memory pattern that gets chunked, not five tokens.'),
  part('graded search', 'meadow', 'leaf', 'visual-search', 'search slope rising with target-distractor similarity and falling with distractor-distractor similarity (our toy)', 'a meadow whose grass reddens until the poppy no longer pops out',
    'c19d2.meadow', 'Grass colour is one feature; real search weighs many, and the slope formula is our toy.'),
  part('contextual cueing', 'egg', 'glass', 'contextual-cueing', 'context positions vote for target positions; a target position also predicts itself, so New layouts improve too', 'a gardener learning that the eggs lie by the third stone, and checking last week\'s nest',
    'c19d2.egg', 'The model counts fixations, not milliseconds; the gardener walks, the eyes jump.'),
]);

/** Chance the best of three (p against two equal q) is picked, by a separate route: the others' distribution functions. */
function bestByCdf(p, q, n) {
  const C = (a, b) => { let c = 1; for (let i = 1; i <= b; i += 1) c = (c * (a - b + i)) / i; return c; };
  const pmf = (r, k) => C(n, k) * r ** k * (1 - r) ** (n - k); const cdf = (r, k) => { let s = 0; for (let j = 0; j <= k; j += 1) s += pmf(r, j); return s; };
  let tot = 0;
  for (let k = 0; k <= n; k += 1) {
    const eq = pmf(q, k); const lt = k > 0 ? cdf(q, k - 1) : 0;
    tot += pmf(p, k) * (lt * lt + 2 * eq * lt / 2 + eq * eq / 3);
  }
  return tot;
}

export const PROOFS = Object.freeze({
  'c19d2.availability-vlpfc': P('Close odds need long histories: for a best well p of 0.6 to 0.9 against two wells at q of 0.1 to 0.5 and 1, 3 or 5 draws each, identifyBest\'s enumeration agrees with a separate sum over the other wells\' distribution functions (ties split evenly), and five draws find the best at least as often as one.',
    () => every(grid([0.6, 0.7, 0.8, 0.9], [0.1, 0.3, 0.5], [1, 3, 5]), ([p, q, n]) => {
      const a = identifyBest([p, q, q], n); const b = bestByCdf(p, q, n);
      if (!near(a, b, 1e-12)) return `${a} vs ${b}`;
      return n === 1 || identifyBest([p, q, q], n) >= identifyBest([p, q, q], 1) - 1e-12 ? true : 'more draws did worse';
    })),
  'c19d2.pebble': P('No history: for twenty schedules of three wells, the win-stay lose-shift choice π ∝ 1/(1 − p) is a stationary distribution of the stay-or-shift chain (πP = π), earns at least the random chooser\'s mean, at most the best well, and earns most of the best only when one well is near-certain.',
    () => every(grid([0.5, 0.7, 0.8, 0.9, 0.95], [0.1, 0.2, 0.3, 0.45]), ([a, b]) => {
      const ps = [a, b, b / 2]; const w = winStay(ps);
      const next = ps.map((_, j) => w.pi.reduce((s, x, i) => s + x * (i === j ? ps[i] : (1 - ps[i]) / 2), 0));
      if (!next.every((v, j) => near(v, w.pi[j], 1e-12))) return 'not stationary';
      if (!(w.reward >= w.random - 1e-12 && w.reward <= w.best + 1e-12)) return `reward ${w.reward}`;
      return a < 0.9 || w.reward / w.best > 0.75 ? true : `near-certain only ${w.reward / w.best}`;
    })),
  'c19d2.meadow': P('Graded search: over target-distractor similarity 0 to 1 and distractor-distractor similarity 0 to 1 in quarters (25 cases), our slope is flat for a target unlike all distractors, never exceeds 40 ms per item or goes below 0, rises as the target resembles the distractors and falls as the distractors resemble one another; and along the scene\'s own morph from pop-out (TD 0.1, DD 1) to hard search (TD 0.9, DD 0), at eleven steps, the gauge rises at every step (11 cases). This is a property scan of our toy formula (the book prints none). Negative control: an additive rule k(TD − DD/2) goes negative, which the bounds check catches.',
    () => {
      const sound = (slope) => ([td, dd]) => {
        const s = slope({ td, dd });
        if (td === 0) return s === 0 ? true : 'not flat';
        if (s > 40 || s < 0) return `slope ${s}`;
        if (!(s > slope({ td: td - 0.25, dd }))) return 'did not rise with TD';
        return dd === 0 || s < slope({ td, dd: dd - 0.25 }) ? true : 'did not fall with DD';
      };
      const path = (k) => ({ td: 0.1 + 0.8 * (k / 10), dd: 1 - k / 10 });
      const r = every([...grid([0, 0.25, 0.5, 0.75, 1], [0, 0.25, 0.5, 0.75, 1]), ...Array.from({ length: 11 }, (_, k) => ['path', k])], (c) => {
        if (c[0] !== 'path') return sound(searchSlope)(c);
        const k = c[1]; return k === 0 || searchSlope(path(k)) > searchSlope(path(k - 1)) ? true : `the gauge fell at step ${k}`;
      });
      const additive = ({ td, dd }) => 40 * (td - dd / 2);
      return control(r, () => grid([0, 0.25, 0.5, 0.75, 1], [0, 0.25, 0.5, 0.75, 1]).some((c) => sound(additive)(c) !== true), 'an additive slope passed');
    }),
  'c19d2.egg': P('Eggs by the third stone: for epochs 1 to 20, the fixation counts of c19-pfc.js cueing equal a separate computation (the self- and context associations learned trial by trial, s ← s + a(1 − s), w ← w + b(1 − w), and the expected fixations of a random search found by the recursion E(k) = 1 + (k − 1)/k·E(k − 1) over the twelve items) to 10⁻¹²; Old layouts need fewer fixations than New, both curves fall every epoch, the gap never closes, and with the target\'s self-association removed the New curve stays flat at (1 + n)/2. Negative control: with context learning removed (b = 0) the gap closes, which the gap check catches.',
    () => {
      const n = 12; const a = 0.15; const b = 0.25; const kappa = 0.5;
      let E = 1; for (let k = 2; k <= n; k += 1) E = 1 + ((k - 1) / k) * E;
      let s = 0; let w = 0;
      const r = every(Array.from({ length: 20 }, (_, i) => i + 1), (e) => {
        s += a * (1 - s); w += b * (1 - w);
        const qNew = kappa * s; const qOld = 1 - (1 - kappa * s) * (1 - w); const fix = (q) => q + (1 - q) * E;
        const c = cueing(e); const p = cueing(e - 1);
        if (!near(c.fresh, fix(qNew), 1e-12) || !near(c.old, fix(qOld), 1e-12)) return `cueing ${c.old}, ${c.fresh} vs ${fix(qOld)}, ${fix(qNew)}`;
        if (!(c.old < c.fresh)) return 'Old not below New';
        if (!(c.old < p.old && c.fresh < p.fresh)) return 'a curve rose';
        if (!(c.gap > 0)) return 'gap';
        return near(cueing(e, { a: 0 }).fresh, E, 1e-12) ? true : 'New fell without self-association';
      });
      return control(r, () => !(cueing(10, { b: 0 }).gap > 0), 'no context learning kept a gap');
    }),
});

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'availability-vlpfc': availability, 'visual-search': search, 'contextual-cueing': cueingSet }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
