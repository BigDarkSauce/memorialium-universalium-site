/**
 * Film c05, deep dive 3: "From Seurat to radar; Matisse and the watercolour illusion" (plan: coverage/s2.json c05d3, clusters
 * ch03.Q, ch03.R, ch03.S). It branches from the scene "depth-webs".
 *   seurat-synthetic   a night road under a blinding lantern; smoked glass that darkens by the light around it; radar returns
 *                      over five decades, printed linearly and then normalised by the shunting equilibrium
 *   matisse-drawing    paper cut-outs edge to edge on a wall; dark outlines traced and wiped: assimilation computed
 *   boundary-contrast  the watercolour line: a high dike sapping a low one (boundary.js boundaryContrast), light blue spreading
 * Every number is computed (js/core/cmrb/shunting.js, boundary.js, filling.js, c05-surface.js) and rounded half up. Our study
 * shapes stand in for the paintings, which are named, never reproduced.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { floor, slate, set, lab, win, cam, every, hash, FLOOR_Y, FLOOR_TOP } from './c05-parts.js';
import { easel } from './c09-kit.js';
import { phonedAt } from './c04-parts.js';
import { A, G } from '../palettes/kit.js';
import { equilibrium } from '../../../../core/cmrb/shunting.js';
import { boundaryContrast } from '../../../../core/cmrb/boundary.js';
import { steady } from '../../../../core/cmrb/filling.js';
import * as C from '../../../../core/cmrb/c05-surface.js';
import { f2, f3, SHUNT_A, SHUNT_B, RADAR, RADAR_MAX, RADAR_NORM, RADAR_SEEN, ASSIM, WATER } from './c05-values.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);

export const ANCHORS = G('Paper and paint', A('paper', 'cut sheets of colour pinned edge to edge'));

export const PLAY = Object.freeze({
  id: 'c05d3',
  title: 'From Seurat to radar; Matisse and the watercolour illusion',
  scenes: [
    {
      id: 'seurat-synthetic', dur: 30, title: 'Starlight and a lantern through smoked glass',
      beats: [
        { at: 0.4, say: 'Seurat\'s dots group into figures: small scales see dabs, large scales the scene.' },
        { at: 5.0, say: 'Radar returns span 10⁵ in power; printed linearly, nearly all is black.' },
        { at: 9.6, say: `Linear print: ${RADAR_SEEN.linear} of ${RADAR_SEEN.total} returns show. Normalised by competition: ${RADAR_SEEN.normal}.` },
        { at: 14.2, say: 'Shunting equilibrium xᵢ = B·Iᵢ / (A + I): ratios kept, total below B.' },
        { at: 18.8, say: `(1, 2, 1) gives ${SHUNT_A.x.map(f3).join(', ')}; a hundred times stronger, ${SHUNT_B.x.map(f3).join(', ')}.` },
        { at: 23.6, say: 'Then boundaries form and fill in: posts beside a road, trees, shadows.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.6, 9.6], [0.0, 0.2, 0], 9.5), cam(30, [0.4, 0.5, 9.0], [0.2, 0.1, 0], 9)], [[0, [0.4, 0.8, -0.6], 6.0], [5.0, [0, -1.0, 0], 8.6], [14.2, [2.9, 0.9, 0.3], 4.2], [23.6, [0.45, -0.2, -0.3], 9.0]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.2, dur: 1.4, stagger: 0.3 }, { at: 9.8, dur: 1.4, stagger: 0.3 }, { at: 14.4, dur: 1.2, stagger: 0.2 }, { at: 23.8, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our radar line: 26 returns, window of 5', up: 0.86 },
    },
    {
      id: 'matisse-drawing', dur: 28, title: 'Paper cut-outs on a wall',
      beats: [
        { at: 0.4, say: 'Matisse drew directly in colour: patches edge to edge, no drawn lines.' },
        { at: 5.0, say: 'Trace dark outlines, and each adds dark contours inside every patch.' },
        { at: 9.6, say: `Filled in, a patch averages them: ${f2(ASSIM.bare)} falls to ${f2(ASSIM.outlined)} in our toy.` },
        { at: 14.2, say: 'Wipe the lines: amodal borders between colours organise without darkening.' },
        { at: 18.8, say: 'Open Window joins patches and continuous regions; their webs must not leak.' },
        { at: 23.4, say: 'Both streams fire on the same stroke, so boundary and surface look like one.' },
      ],
      camera: phonedAt([cam(2, [0.0, 0.6, 9.0], [0.0, 0.4, 0], 9), cam(28, [0.3, 0.5, 8.6], [0.0, 0.4, 0], 8.5)], [[0, [-0.3, 0.4, -0.3], 7.0]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.2, dur: 1.4, stagger: 0.3 }, { at: 14.4, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our study shapes, not the paintings · our toy: N = 10, D = 0.01', up: 0.86 },
    },
    {
      id: 'boundary-contrast', dur: 30, title: 'Two dikes, the higher one sapping the lower',
      beats: [
        { at: 0.4, say: 'A wavy dark-blue line with a light-blue line inside it, on white.' },
        { at: 5.0, say: 'Three boundaries: dark against white strongest, light blue against white weakest.' },
        { at: 9.6, say: `Stronger inhibits weaker: max(0, 0.4 − 0.5×1) = 0; strong keeps ${f2(WATER.strong)}.` },
        { at: 14.2, say: 'With that boundary gone, light blue flows into the white and tints it.' },
        { at: 18.8, say: 'The stepped strengths act like sampled shading, so the region bulges.' },
        { at: 23.6, say: 'Leonardo, Rembrandt, trompe l\'oeil and Jo Baer\'s bands found this by eye.' },
      ],
      camera: phonedAt([cam(2, [0.0, 4.2, 7.6], [0.0, -1.0, 0], 9.5), cam(30, [0.5, 3.6, 8.0], [0.2, -0.9, 0], 9.5)], [[0, [-1.3, -1.8, 0], 6.0], [5.0, [3.0, -1.3, -0.4], 3.6], [14.2, [0, -1.6, 0.3], 8.4]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 9.8, dur: 1.4, stagger: 0.3 }, { at: 14.4, dur: 1.6, stagger: 0.3 }, { at: 19.0, dur: 1.4, stagger: 0.3 }],
      model: { text: 'toy of the synthesis: strong 1, weak 0.4, k = 0.5', up: 0.86 },
    },
  ],
});

// =============================================== seurat-synthetic ==========================================================
const BX = (i) => -4.0 + i * 0.32; const BY = -1.85; const BH = 1.4;
const seurat = set('ss', (l) => {
  const out = [floor('ss-floor', { tint: '#14131a' })];
  out.push({ id: 'ss-lantern', kind: 'cloud', material: 'fire', body: false, g: 400, k: 1.4, points: (j) => { const a = hash(j, 1) * Math.PI * 2; const r = 0.25 * Math.sqrt(hash(j, 2)); return [2.6 + r * Math.cos(a), 1.6 + r * Math.sin(a), -1.4]; }, to: 1 });
  out.push({ id: 'ss-stars', kind: 'cloud', material: 'starlight', body: false, g: 300, k: 1.0, points: (j) => [-4.5 + 9 * hash(j, 3), 1.2 + 1.4 * hash(j, 4), -2.0], to: 1 });
  [-3.0, -1.6, -0.2, 1.2].forEach((x, i) => out.push({ id: `ss-post${i}`, kind: 'bar', material: 'stone', channel: 1, a: [x, -1.9, -1.0], b: [x, -0.9, -1.0], thick: 0.06, g: 30, alpha: win(l, 3.0, 4.0) * 0.35 + 0.15, to: 1 }));
  const gx = -6 + 6 * win(l, 2.0, 4.0);
  out.push({ id: 'ss-smoked-pane', kind: 'slab', material: 'glass', channel: 3, tint: '#6b6250', pos: [gx, 0.4, -0.3], size: [9.2, 3.4, 0.04], g: 160, to: 1 });
  [-4.62, 4.62].forEach((dx, k) => out.push({ id: `ss-smoked-post${'LR'[k]}`, kind: 'bar', material: 'wood', channel: 1, a: [gx + dx, FLOOR_TOP, -0.3], b: [gx + dx, 2.12, -0.3], thick: 0.05, g: 18, to: 1 }, { id: `ss-smoked-foot${'LR'[k]}`, kind: 'slab', material: 'wood', channel: 1, pos: [gx + dx, FLOOR_TOP + 0.025, -0.3], size: [0.1, 0.05, 0.6], g: 12, to: 1 }));
  // radar: linear heights, then normalised heights
  RADAR.forEach((v, i) => {
    out.push({ id: `ss-lin${i}`, kind: 'bar', material: 'iron', channel: 2, a: [BX(i), BY, 0], b: [BX(i), BY + 0.02 + BH * (v / RADAR_MAX), 0], thick: 0.06, g: 14, from: 1, to: 2 });
    out.push({ id: `ss-nrm${i}`, kind: 'bar', material: 'gold', channel: 2, a: [BX(i), BY, 0], b: [BX(i), BY + 0.02 + BH * RADAR_NORM[i], 0], thick: 0.06, g: 14, from: 2 });
  });
  const ss = slate('ss-s', [2.9, 0.9, 0.3], [{ text: 'xᵢ = B·Iᵢ / (A + Σ I)', from: 3 }, { text: 'Σ x = B·I / (A + I) < B', from: 3 }], { h: 0.22, from: 3 });
  const sz = ss[0].size; out.push(...ss, ...easel('ss-ez', { x: [2.9 - sz[0] / 2, 2.9 + sz[0] / 2], y: [0.9 - sz[1] / 2, 0.9 + sz[1] / 2], z: 0.3, d: sz[2], floorY: FLOOR_TOP, from: 3 }));
  out.push({ id: 'ss-trees', kind: 'cloud', material: 'leaf', body: false, g: 500, k: 0.9, from: 4, points: (j) => { const t = Math.floor(hash(j, 5) * 3); const a = hash(j, 6) * Math.PI * 2; const r = 0.4 * Math.sqrt(hash(j, 7)); return [-3.4 + t * 1.6 + r * Math.cos(a), 1.2 + r * Math.sin(a) * 1.3, -1.2]; } });
  return out;
}, (l, end) => [
  lab('seu', 'dabs and figures: two scales at once', [0, 2.6, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.8, 5.2) }),
  lab('lin', `linear print: brightest return ${RADAR_MAX} sets the scale`, [BX(12), BY + BH + 0.5, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 6.0, 6.6, 9.6, 10.0) }),
  lab('nrm', `normalised (A = B = 1, window 5): ${RADAR_SEEN.normal} of ${RADAR_SEEN.total} above 0.15`, [BX(12), BY + BH + 0.5, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 10.4, 11.0, 13.8, 14.2) }),
  lab('hist', 'Mingolla, Ross; MIT Lincoln Laboratory; the DARPA study, 1987–88', [0, 2.6, 0], { tone: 'dim', size: 'xs', alpha: end(24.4) }),
  lab('brk', 'glass divides by local light; the network competes, keeping edges', [BX(12), BY + BH + 0.5, 0.2], { tone: 'dim', size: 'xs', alpha: end(25.0) }),
  lab('comp', 'working machines show competence, not that brains use them', [0, -2.35, 0.6], { tone: 'light', size: 'xs', alpha: end(26.0) }),
]);

// =============================================== matisse-drawing ===========================================================
const SHAPES = [
  ['roof', [-2.2, 1.2], [1.6, 0.8], '#e2672f'], ['roof2', [-0.6, 1.2], [1.6, 0.8], '#d8442c'], ['wall', [-1.4, 0.2], [3.2, 1.2], '#f2c14e'],
  ['sea', [1.6, 0.6], [2.8, 2.0], '#2f6fd1'], ['boat', [1.6, -0.1], [1.0, 0.4], '#c62f5b'], ['hill', [-1.4, -0.8], [3.2, 0.8], '#3f9a5a'], ['sand', [1.6, -0.8], [2.8, 0.8], '#e8b86a'],
];
const dull = (hex, u) => { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - u))); return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`; };
const DULL = 0.5 * (1 - ASSIM.outlined / ASSIM.bare);
const matisse = set('md', (l) => {
  const out = [floor('md-floor'), { id: 'md-wall', kind: 'slab', material: 'chalk', channel: 1, tint: '#f4efe4', pos: [0, (FLOOR_TOP + 2.1) / 2, -0.4], size: [7.4, 2.1 - FLOOR_TOP, 0.06], g: 160 }];
  const outlined = l >= 5.2 && l < 14.4;
  SHAPES.forEach(([id, [x, y], [w, h], tint]) => {
    out.push({ id: `md-${id}`, kind: 'slab', material: 'chalk', channel: 1, tint: outlined ? dull(tint, DULL) : tint, pos: [x, y, -0.32], size: [w, h, 0.02], g: 50 });
    const pts = [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
    pts.forEach((p, i) => { const q = pts[(i + 1) % 4]; out.push({ id: `md-o${id}${i}`, kind: 'bar', material: 'iron', channel: 2, tint: '#111014', a: [p[0], p[1], -0.27], b: [q[0], q[1], -0.27], thick: 0.025, g: 10, from: 1, to: 2 }); });
  });
  return out;
}, (l, end) => [
  lab('jazz', 'drawing in colour: The Roofs of Collioure (1905), Jazz (1947)', [0, 2.45, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 4.8, 5.2) }),
  lab('dark', `walled patch, contours 1 at its two edges: mean ${f2(ASSIM.bare)}; outline −0.6 each: ${f2(ASSIM.outlined)}`, [0, 2.45, 0], { tone: 'gold', size: 'xs', alpha: win(l, 10.0, 10.6, 14.0, 14.4) }),
  lab('wipe', 'wiped: colour borders are amodal boundaries; the colours keep their glow', [0, 2.45, 0], { tone: 'gold', size: 'xs', alpha: win(l, 15.0, 15.6, 22.8, 23.2) }),
  lab('brk', 'the dulling is assimilation: the pigment and the meters are unchanged', [0, -1.95, 0.4], { tone: 'dim', size: 'xs', alpha: end(10.6) }),
  lab('co', 'blob and interblob: one stroke, two responses, tightly correlated', [0, 2.45, 0], { tone: 'light', size: 'xs', alpha: end(23.8) }),
]);

// =============================================== boundary-contrast =========================================================
const wave = (off) => Array.from({ length: 30 }, (_, i) => { const x = -4 + (i / 29) * 5.4; return [x, FLOOR_Y + 0.12, -1.2 + 0.3 * Math.sin(1.6 * x) + off]; });
const DK = [[2.6, 'strong'], [3.6, 'weak']];
const water = set('bc', (l) => {
  const after = l >= 9.8;
  const out = [floor('bc-floor', { size: [13, 0.06, 7] }), { id: 'bc-field', kind: 'slab', material: 'chalk', channel: 1, tint: '#f6f3ec', pos: [-1.3, FLOOR_Y + 0.05, 0], size: [5.8, 0.03, 4.0], g: 160 }];
  out.push({ id: 'bc-dark', kind: 'band', material: 'iron', channel: 2, tint: '#1b2d6b', path: wave(0), width: 0.14, twist: 0, g: 120 });
  out.push({ id: 'bc-light', kind: 'band', material: 'glass', channel: 3, tint: '#9cc8f5', path: wave(0.17), width: 0.1, twist: 0, g: 120 });
  out.push({ id: 'bc-tint', kind: 'cloud', material: 'water', body: false, g: 900, k: 0.8, from: 2, points: (j) => { const x = -4 + 5.4 * hash(j, 1); const z0 = -1.2 + 0.3 * Math.sin(1.6 * x) + 0.25; return [x, FLOOR_Y + 0.1, z0 + 2.4 * hash(j, 2) ** 1.6]; } });
  out.push({ id: 'bc-glaze', kind: 'lens', material: 'glass', channel: 3, tint: '#bcdcfb', pos: [-1.3, FLOOR_Y + 0.08, 0.5], rot: [-Math.PI / 2, 0, 0], radius: 1.6, thick: 0.25, g: 160, from: 3 });
  // the dikes: heights are the boundary strengths before and after competition (boundary.js)
  DK.forEach(([x, k]) => { const h0 = k === 'strong' ? 1 : 0.4; const h1 = WATER[k]; const h = after ? h1 : h0;
    out.push({ id: `bc-dike-${k}`, kind: 'slab', material: 'stone', channel: 1, tint: k === 'strong' ? '#7d86b8' : '#d8cfb4', pos: [x, FLOOR_Y + 0.05 + h * 0.8, -0.4], size: [0.6, 0.02 + h * 1.6, 0.6], g: 60 }); });
  return out;
}, (l, end) => {
  const after = l >= 9.8;
  return [
    lab('s', `dark/white: ${f2(after ? WATER.strong : 1)}`, [DK[0][0], FLOOR_Y + 1.9, -0.4], { tone: 'gold', size: 'xs', alpha: end(5.6) }),
    lab('w', `light-blue/white: ${f2(after ? WATER.weak : 0.4)}`, [DK[1][0], FLOOR_Y + 1.2, -0.4], { tone: after ? 'ember' : 'light', size: 'xs', alpha: end(6.0) }),
    lab('rule', 'weak′ = max(0, weak − k·strong)', [3.1, 0.9, -0.4], { tone: 'light', size: 'xs', alpha: win(l, 10.2, 10.8, 29.2, 30) }),
    lab('flow', 'light blue tints the white field', [-1.3, FLOOR_Y + 0.6, 1.9], { tone: 'light', size: 'xs', alpha: win(l, 15.0, 15.6, 18.6, 19.0) }),
    lab('bulge', 'a gradient of boundary strengths: webs at several depths', [-1.3, FLOOR_Y + 0.6, 1.9], { tone: 'gold', size: 'xs', alpha: win(l, 19.6, 20.2, 29.2, 30) }),
    lab('brk', 'inhibited, not eroded; the dome is perceived depth', [-1.3, 1.0, -2.4], { tone: 'dim', size: 'xs', alpha: end(24.0) }),
  ];
});

const SETS = Object.freeze({ 'seurat-synthetic': seurat, 'matisse-drawing': matisse, 'boundary-contrast': water });

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 3; on Wikipedia, Pointillism, Henri Matisse and watercolor illusion (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Watercolor_illusion',
  note: 'Our own words and drawings. Matisse\'s works are named, never reproduced: the cut-outs are our study shapes. The radar line, the patch toy and the dikes\' numbers are computed by js/core/cmrb (shunting, boundary, filling, c05-surface).',
});

/**
 * The shunting network dx_i/dt = -A x_i + (B - x_i) I_i - x_i Σ_{k≠i} I_k (A = B = 1) run by RK4 from rest to t = 12/(A + ΣI); with
 * coupled = false the off-surround is removed. Independent of shunting.js equilibrium.
 */
function shuntRun(I, coupled) {
  const tot = I.reduce((a, b) => a + b, 0); const rate = 1 + (coupled ? tot : Math.min(...I)); const T = 40 / rate; const steps = 4000; const dt = T / steps;
  const f = (x) => x.map((xi, i) => -xi + (1 - xi) * I[i] - (coupled ? xi * (tot - I[i]) : 0));
  let x = I.map(() => 0);
  for (let s = 0; s < steps; s += 1) {
    const k1 = f(x); const k2 = f(x.map((v, i) => v + dt / 2 * k1[i])); const k3 = f(x.map((v, i) => v + dt / 2 * k2[i])); const k4 = f(x.map((v, i) => v + dt * k3[i]));
    x = x.map((v, i) => v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  return x;
}
/** Filled-in mean of a walled patch of N cells by the exact tridiagonal steady state (filling.js steady with walls at both ends). */
function patchMean(X, D) { const Pm = new Float64Array(X.length - 1).fill(1); const S = steady(X, Pm, D); return S.reduce((a, b) => a + b, 0) / S.length; }
/** Least k in (0, 1) at which the weaker boundary vanishes, found by bisection on boundaryContrast (Infinity if it never does). */
function breakK(strong, weak) {
  if (boundaryContrast({ strong, weak, k: 1 }).weak > 0) return Infinity;
  let lo = 0; let hi = 1;
  for (let i = 0; i < 60; i += 1) { const m = (lo + hi) / 2; if (boundaryContrast({ strong, weak, k: m }).weak === 0) hi = m; else lo = m; }
  return hi;
}

export const PROOFS = Object.freeze({
  'c05d3.seurat-synthetic': P('Shunting keeps ratios without saturating: for 24 input patterns scaled from 1 to 10^5, the shunting on-centre off-surround network integrated by RK4 from rest settles on the closed-form equilibrium (to 1e-7 relative), its ratios xᵢ/xⱼ equal Iᵢ/Iⱼ, its total stays below B and rises with the light; uncoupled cells (no off-surround) lose the ratios and are rejected.',
    () => every([...grid([[1, 2, 1], [5, 1, 3, 1], [1, 1, 1, 1, 100], [0.2, 0.4]], [1, 10, 100, 1e3, 1e4, 1e5]), 'control'], (c) => {
      if (c === 'control') { const x = shuntRun([1, 2, 1].map((v) => v * 100), false); return Math.abs(x[1] / x[0] - 2) > 0.1 ? true : 'uncoupled cells kept the ratios'; }
      const [I, s] = c; const In = I.map((v) => v * s); const x = shuntRun(In, true); const p = equilibrium(In, { A: 1, B: 1 }); const q = equilibrium(In.map((v) => v * 10), { A: 1, B: 1 });
      for (let i = 0; i < I.length; i += 1) if (Math.abs(x[i] - p.x[i]) > 1e-7 * Math.max(p.x[i], 1e-9)) return `RK4 ${x[i]} against ${p.x[i]}`;
      for (let i = 1; i < I.length; i += 1) if (Math.abs(x[i] / x[0] - I[i] / I[0]) > 1e-6 * I[i] / I[0]) return 'ratio changed';
      const tot = x.reduce((a, b) => a + b, 0);
      return tot < 1 && q.total > tot ? true : 'saturated or fell';
    })),
  'c05d3.smoked-glass': P('Glass that darkens by local light: on 20 return lines whose peak spans two to five decades, every normalised value lies in [0, B), and more returns reach 0.15 after normalising than reach 1% of the peak in a linear print.',
    () => every(grid([1e2, 1e3, 1e4, 1e5], [0, 1, 2, 3, 4]), ([peak, shift]) => {
      const I = RADAR.map((v, i) => (i === (15 + shift) % RADAR.length ? peak : v === 100000 ? 1 : v));
      const x = C.localNormalize(I, { A: 1, B: 1, r: 2 });
      if (!x.every((v) => v >= 0 && v < 1)) return 'outside [0, B)';
      const order = [...I].sort((a, b) => b - a);
      return x.filter((v) => v >= 0.15).length > I.filter((v) => v / order[0] >= 0.01).length ? true : 'normalising revealed nothing';
    })),
  'c05d3.matisse-drawing': P('A dark outline darkens a walled patch: for 24 patches the exact tridiagonal steady state of the filling-in law (walls at both ends) has the mean that assimilation reports, bare and outlined (to 1e-9), so a dark contour d > 0 at each edge lowers it by 2d/(D·N) and d = 0 changes nothing; a patch left open to its surround (no walls) does not keep that mean and is rejected.',
    () => every([...grid([4, 10, 20], [0.5, 1], [0, 0.3, 0.6, 1], [0.01]), 'control'], (c) => {
      if (c === 'control') { const X = [1, 0, 0, 1]; const open = [0, 0, ...X, 0, 0]; const S = steady(open, new Float64Array(open.length - 1).fill(1), 0.01); const m = S.slice(2, 6).reduce((a, b) => a + b, 0) / 4; return Math.abs(m - patchMean(X, 0.01)) > 1 ? true : 'an open patch kept its mean'; }
      const [N, cc, d, D] = c; const a = C.assimilation({ N, c: cc, d, D });
      const X = new Array(N).fill(0); X[0] = cc; X[N - 1] = cc; const Y = X.map((v, i) => (i === 0 || i === N - 1 ? v - d : v));
      const bare = patchMean(X, D); const lined = patchMean(Y, D); const tol = 1e-9 * Math.max(1, Math.abs(bare));
      if (Math.abs(bare - a.bare) > tol || Math.abs(lined - a.outlined) > tol) return `solve ${bare}/${lined} against ${a.bare}/${a.outlined}`;
      return Math.abs(bare - lined - (2 * d) / (D * N)) < tol ? true : 'the drop is not 2d/(D·N)';
    })),
  'c05d3.boundary-contrast': P('The higher dike saps the lower: for 24 pairs of strengths (strong above weak) and k in (0, 1), the weak boundary loses at least as much as the strong one; the k at which it vanishes, found by bisection on boundaryContrast, equals the hand-solved weak/strong (to 1e-12), and it is gone exactly for k at or above that; a rule that saps the strong by the weak would break at another k and is rejected.',
    () => every([...grid([[1, 0.4], [1, 0.6], [0.8, 0.3], [1, 0.9]], [0.2, 0.4, 0.5, 0.6, 0.8, 0.95]), 'control'], (c) => {
      if (c === 'control') return Math.abs(breakK(0.4, 1) - 0.4) > 0.1 ? true : 'a reversed rule broke at weak/strong';
      const [[s, w], k] = c; const r = boundaryContrast({ strong: s, weak: w, k });
      if (!(w - r.weak >= s - r.strong - 1e-12)) return 'the weak lost less';
      const kb = breakK(s, w); if (Math.abs(kb - w / s) > 1e-12) return `breaks at ${kb}, not ${w / s}`;
      return (r.weak === 0) === (k >= kb - 1e-12) ? true : 'vanishing does not follow the break point';
    })),
});

export const CAST = Object.freeze([
  part('normalised feature contours', 'starlight', 'starlight', 'seurat-synthetic', 'activities x = B·I/(A + I) that keep ratios over five decades of input', 'faint stars and a blinding lantern both visible once seen through adapting glass',
    'c05d3.seurat-synthetic', 'Stars are seen by their light; the network computes ratios through competition, which also keeps edges and drops uniform regions.'),
  part('discounting by local light', 'glass', 'glass', 'seurat-synthetic', 'a shunting network normalising each place by its neighbourhood', 'a smoked glass sheet whose darkness at each point follows the light around it',
    'c05d3.smoked-glass', 'Glass merely divides by the light; the network competes, which keeps edges and suppresses uniform regions.'),
  part('drawing in colour', 'paper', 'chalk', 'matisse-drawing', 'colour patches whose borders are amodal boundaries that organise filling-in', 'coloured paper shapes pinned edge to edge on a white wall',
    'c05d3.matisse-drawing', 'The dulling under outlines is assimilation in the percept; the pigment and a meter on each patch are unchanged.'),
  part('boundary contrast', 'dike', 'stone', 'boundary-contrast', 'a stronger boundary inhibiting a weaker one nearby more than the reverse', 'a high stone dike sapping a low one beside it until the water behind it seeps out',
    'c05d3.boundary-contrast', 'In the brain the weaker boundary is inhibited by the stronger signal at once, not eroded over time.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
