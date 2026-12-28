/**
 * Film c05, deep dive 1: "The noisy retina, Kanizsa squares and what an illusion is" (plan: coverage/s2.json c05d1, clusters
 * ch03.E, ch03.H, ch03.D). It branches from the scene "invisible".
 *   noisy-retina    a frosted pane with lead tracery and a nail hole in front of a bright edge: the stabilized marks fade and
 *                   the edge is left in computed pieces; a jiggled light brings the tracery back; later stages repair it
 *   real-illusory   two bowls equally mended, one invisibly, one with gold seams; a line whose real and built parts swap as
 *                   the eye moves; the working definition of an illusion
 *   kanizsa-squares four variants on our grid: pac-men alone, line ends that brighten, lines that cross, reverse contrast;
 *                   brightness read as nearness, a luminance meter equal throughout
 * Every number is computed (js/core/cmrb/c05-surface.js through ./c05-values.js) and rounded half up.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { floor, standPaper, pacman, fieldGrains, set, lab, win, cam, every, PAPER, FLOOR_TOP } from './c05-parts.js';
import { phonedAt } from './c04-parts.js';
import { easel } from './c09-kit.js';
import { A, G } from '../palettes/kit.js';
import * as C from '../../../../core/cmrb/c05-surface.js';
import { f2, f3, FRAGS, FRAGS_MOVED, VEINS, EDGE, MEND, mendTotal, KAN } from './c05-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_GLAZE = 'glaze runs along curved seams';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);

export const ANCHORS = G('Mended things', A('window', 'a pane with fixed marks that fade from what is seen through it'), A('porcelain', 'a bowl whose mending may show as gold or not at all'));

export const PLAY = Object.freeze({
  id: 'c05d1',
  title: 'The noisy retina, Kanizsa squares and what an illusion is',
  scenes: [
    {
      id: 'noisy-retina', dur: 28, title: 'A frosted window with lead tracery',
      beats: [
        { at: 0.4, say: 'The fovea spans about one degree; the blind spot is at least as big.' },
        { at: 5.0, say: 'Veins lie before the receptors; light crosses every retinal layer first.' },
        { at: 9.6, say: 'Fixed to the retina, veins and blind spot never move, so they fade.' },
        { at: 14.0, say: `What remains of a straight edge: ${FRAGS.length} separate pieces.` },
        { at: 18.4, say: 'Jiggle a light beside the eye: moving shadows refresh, and veins appear.' },
        { at: 23.0, say: 'Later stages complete the boundary and fill the gaps: deficits compensated.' },
      ],
      camera: phonedAt([cam(0, [0.0, 0.5, 9.2], [0.0, 0.2, 0], 9), cam(28, [0.6, 0.4, 8.6], [0.1, 0.2, 0], 8.5)], [[0, [-0.6, 0.5, 0], 5.6], [9.6, [0, 0.0, -0.6], 7.6], [18.4, [-1.6, 0.6, 0], 5.6], [23.0, [0, 0.0, -0.6], 7.6]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 9.8, dur: 1.4, stagger: 0.3 }, { at: 18.6, dur: 1.2, stagger: 0.3 }, { at: 23.2, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our vein positions; the pieces are computed', up: 0.86 },
    },
    {
      id: 'real-illusory', dur: 28, title: 'Patched porcelain',
      beats: [
        { at: 0.4, say: 'Two bowls, equally mended: one with invisible glaze, one with gold seams.' },
        { at: 5.0, say: `Under the lamp the mending matches: ${f2(mendTotal(MEND.glaze))} on each bowl.` },
        { at: 9.6, say: 'Along a line, unoccluded parts send signals; built parts look identical.' },
        { at: 14.2, say: 'As the eyes move, real and built parts trade places unnoticed.' },
        { at: 18.6, say: 'An illusion: a pairing of boundary and surface that looks unfamiliar.' },
        { at: 23.2, say: 'Tentative, says the author: how familiarity is computed stays open.' },
      ],
      camera: phonedAt([cam(2, [0.0, 1.6, 8.8], [0.0, -0.2, 0], 9), cam(28, [0.4, 1.2, 8.8], [0.0, -0.3, 0], 9)], [[0, [0, 0.7, 0], 7.0], [9.6, [0, -0.6, 0.3], 8.0], [18.6, [0, 0.2, 0], 8.0]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.2, dur: 1.2, stagger: 0.3 }, { at: 9.8, dur: 1.4, stagger: 0.3 }, { at: 14.4, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'kanizsa-squares', dur: 30, title: 'A lantern square rising from a floor',
      beats: [
        { at: 0.4, say: 'Four black pac-men on white: a square, brighter than the paper.' },
        { at: 5.0, say: 'Line ends touching its sides make it brighter still, and nearer.' },
        { at: 9.8, say: 'Lines across its sides suppress it here; it completes behind them.' },
        { at: 14.4, say: 'Their inner ends raise a small bright disk in front: three depth planes.' },
        { at: 19.0, say: 'Reverse contrast: the square is recognised, but no brighter at all.' },
        { at: 23.6, say: 'Brighter looks nearer though the paper is equal: proximity-contrast covariance.' },
      ],
      camera: phonedAt([cam(2, [2.6, 1.0, 8.6], [0.0, 0.3, 0], 8.5), cam(30, [3.2, 1.2, 8.2], [0.0, 0.3, 0], 8.5)], [[0, [1.4, 0.0, -0.3], 6.8], [9.8, [1.4, 0.0, -0.3], 6.8], [19.0, [1.4, 0.0, -0.3], 6.8]]),
      shots: [{ at: 0.4, dur: 2.6, stagger: 0.5, lift: 0.6 }, { at: 5.2, dur: 1.4, stagger: 0.3 }, { at: 10.0, dur: 1.4, stagger: 0.3 }, { at: 19.2, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our grid model of each variant', up: 0.86 },
    },
  ],
});

// =============================================== noisy-retina ==============================================================
const EY = 0.2; const blind = VEINS[1];
const retina = set('nr', (l) => {
  const out = [floor('nr-floor')];
  // the straight edge stands on a low dark plinth behind the window; the window stands on an easel
  out.push({ id: 'nr-plinth', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [0, (FLOOR_TOP + EY - 0.15) / 2, -1.22], size: [EDGE[1] - EDGE[0] - 0.2, EY - 0.15 - FLOOR_TOP, 0.08], g: 60 });
  out.push(...easel('nr-ez', { x: [-4.0, 4.0], y: [-1.4, 2.2], z: 0, d: 0.06, floorY: FLOOR_TOP }));
  out.push({ id: 'nr-edge', kind: 'slab', material: 'stone', channel: 1, tint: '#f1ece2', pos: [0, EY, -1.2], size: [EDGE[1] - EDGE[0], 0.3, 0.12], g: 120, to: 1 });
  FRAGS.forEach(([a, b], i) => out.push({ id: `nr-frag${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#f1ece2', pos: [(a + b) / 2, EY, -1.2], size: [b - a, 0.3, 0.12], g: 50, from: 1, to: 3 }));
  out.push({ id: 'nr-whole', kind: 'slab', material: 'stone', channel: 1, tint: '#f1ece2', pos: [0, EY, -1.2], size: [EDGE[1] - EDGE[0], 0.3, 0.12], g: 150, from: 3 });
  const tr = 0.02 * Math.sin(23 * l) * win(l, 9.6, 10.4, 18.4, 18.8);
  out.push({ id: 'nr-pane', kind: 'slab', material: 'glass', channel: 3, pos: [tr, 0.4, 0], size: [8.0, 3.6, 0.06], g: 200, k: 0.4 });
  // lead tracery: the veins cross the edge where VEINS says; the blind spot is a dark disc
  VEINS.forEach(([a, b], i) => {
    if (i === 1) return;
    const x = (a + b) / 2; const w = (b - a) / 2;
    const th = Math.max(0.05, w); const vz = 0.03 + th + 0.005;
    [0, 2].forEach((sh) => out.push({ id: `nr-vein${i}-${sh}`, kind: 'tubes', material: 'iron', channel: 2, tint: '#3c2f2a', paths: [[[x - 0.5 + tr, 1.9, vz], [x - w * 0.2 + tr, 1.0, vz], [x + tr, EY, vz], [x + w * 0.4 + tr, -0.6, vz], [x + 0.3 + tr, -1.3, vz]]], thick: th, g: 50, from: sh, to: sh === 0 ? 1 : 3 }));
  });
  [0, 2].forEach((sh) => out.push({ id: `nr-hole-${sh}`, kind: 'disc', material: 'stone', channel: 2, tint: '#0b0a0d', pos: [(blind[0] + blind[1]) / 2 + tr, EY, 0.07], radius: (blind[1] - blind[0]) / 2, thick: 0.02, g: 60, from: sh, to: sh === 0 ? 1 : 3 }));
  out.push({ id: 'nr-torch', kind: 'cloud', material: 'light', body: false, g: 500, k: 1.2, from: 2, to: 3, points: (j) => { const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; return [-4.6 + 3.2 * u, 1.6 - 1.4 * u + (v - 0.5) * u * 1.6, 0.4 - 0.3 * u]; } });
  return out;
}, (l, end) => [
  lab('fov', 'fovea ≈ 1°: sharpest, densest colour cells', [-2.4, 2.4, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 9.4, 9.8) }),
  lab('bs', 'blind spot: no receptors, the optic nerve leaves', [(blind[0] + blind[1]) / 2, -0.7, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 2.2, 2.8, 9.4, 9.8) }),
  lab('pieces', `pieces: ${FRAGS.map(([a, b]) => f2(b - a)).join(' · ')}`, [0, -1.2, 0.3], { tone: 'gold', size: 'sm', alpha: win(l, 14.4, 15.0, 18.4, 18.8) }),
  lab('moving', 'relative motion refreshes cells that answer to change', [0, 2.4, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 19.0, 19.6, 22.8, 23.2) }),
  lab('brk', 'not a blur: change cells stop answering what never moves', [0, -1.2, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 19.4, 20.0, 22.8, 23.2) }),
  lab('fix', 'boundary completion + filling-in: one continuous edge', [0, 2.4, 0.2], { tone: 'gold', size: 'sm', alpha: end(23.8) }),
]);

// =============================================== real-illusory =============================================================
const BOWL = [[-2.2, 0.6, 0], [2.2, 0.6, 0]];
const seams = (c, lens) => { let x = -0.7; return lens.map((L, i) => { const a = [c[0] + x, c[1] + 0.35 - i * 0.25, c[2] + 0.42]; x += 0.35; const b = [a[0] + L * 0.9, a[1] - 0.2, a[2] + 0.05]; return [a, [(a[0] + b[0]) / 2, a[1] + 0.06, a[2] + 0.08], b]; }); };
const LINE_Y = -1.15;
const realSet = set('ri', (l) => {
  const out = [floor('ri-floor'), { id: 'ri-shelf', kind: 'slab', material: 'stone', channel: 1, tint: '#5d5650', pos: [0, -0.3, -0.2], size: [7.6, 0.14, 1.4], g: 120 }];
  [-3.5, 3.5].forEach((x, k) => out.push({ id: `ri-shelf-leg${'LR'[k]}`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4440', pos: [x, (FLOOR_TOP - 0.37) / 2, -0.45], size: [0.3, -0.37 - FLOOR_TOP, 0.6], g: 30 }));
  BOWL.forEach((c, i) => out.push({ id: `ri-bowl${i}`, kind: 'lens', material: 'glass', channel: 3, tint: '#f4f2ee', pos: c, rot: [0.35, 0, 0], radius: 0.95, thick: 0.45, g: 180 }));
  seams(BOWL[1], MEND.gold).forEach((path, i) => out.push({ id: `ri-gold${i}`, kind: 'band', material: 'gold', channel: 2, path, width: 0.05, twist: 0, g: 40 }));
  out.push({ id: 'ri-glaze', kind: 'tubes', smooth: SMOOTH_GLAZE, material: 'chalk', channel: 2, tint: '#cfe9ff', paths: seams(BOWL[0], MEND.glaze), thick: 0.02, g: 90, from: 1, alpha: win(l, 5.4, 6.4, 9.4, 10.4) });
  out.push({ id: 'ri-uv', kind: 'cloud', material: 'light', body: false, g: 400, k: 1.0, from: 1, to: 2, points: (j) => { const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; return [-3.6 + 7.2 * u, 0.6 + (v - 0.5) * 1.6, 0.7]; } });
  // the line on a scroll: real parts (gold) and built parts (chalk) for two eye positions
  const moved = l >= 14.4 ? 1 : 0;
  out.push({ id: 'ri-scroll-sheet', kind: 'slab', material: 'chalk', channel: 1, tint: '#e8dfc8', pos: [0, LINE_Y, 0.3], size: [7.4, 0.5, 0.04], g: 120, from: 2 });
  [-3.4, 3.4].forEach((x, k) => out.push({ id: `ri-scroll-post${'LR'[k]}`, kind: 'bar', material: 'wood', channel: 1, a: [x, FLOOR_TOP, 0.26], b: [x, LINE_Y + 0.2, 0.26], thick: 0.04, g: 16, from: 2 }));
  [2, 3].forEach((k) => {
    const fr = k === 2 ? FRAGS : FRAGS_MOVED; const oc = k === 2 ? VEINS : VEINS.map(([a, b]) => [a + 0.7, b + 0.7]);
    fr.forEach(([a, b], i) => out.push({ id: `ri-real${k}-${i}`, kind: 'bar', material: 'gold', channel: 2, a: [a, LINE_Y, 0.36], b: [b, LINE_Y, 0.36], thick: 0.04, g: 24, from: k, to: k + 1 }));
    oc.forEach(([a, b], i) => out.push({ id: `ri-built${k}-${i}`, kind: 'bar', material: 'iron', channel: 2, a: [Math.max(EDGE[0], a), LINE_Y, 0.36], b: [Math.min(EDGE[1], b), LINE_Y, 0.36], thick: 0.04, g: 16, from: k, to: k + 1 }));
  });
  const lx = -1 + 2 * moved + 0.6 * Math.sin(0.5 * l); // a reading glass on a stand, slid along the line with the eye
  out.push({ id: 'ri-mag-glass', kind: 'lens', material: 'glass', channel: 3, pos: [lx, LINE_Y + 0.05, 0.6], radius: 0.4, thick: 0.08, g: 60, from: 2 });
  out.push({ id: 'ri-mag-stem', kind: 'bar', material: 'brass', channel: 1, a: [lx, FLOOR_TOP, 0.6], b: [lx, LINE_Y + 0.05 - 0.36, 0.6], thick: 0.025, g: 14, from: 2 }, { id: 'ri-mag-foot', kind: 'disc', material: 'brass', channel: 1, pos: [lx, FLOOR_TOP + 0.015, 0.6], radius: 0.14, thick: 0.03, rot: [Math.PI / 2, 0, 0], g: 14, from: 2 });
  return out;
}, (l, end) => [
  lab('g0', 'invisible glaze: looks whole', [BOWL[0][0], 1.85, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 27.2, 28) }),
  lab('g1', 'gold seams: looks repaired', [BOWL[1][0], 1.85, 0], { tone: 'gold', size: 'xs', alpha: win(l, 1.8, 2.4, 27.2, 28) }),
  lab('uv', `lamp: ${f2(mendTotal(MEND.glaze))} of mending on each`, [0, 2.3, 0], { tone: 'gold', size: 'sm', alpha: win(l, 6.0, 6.6, 9.4, 9.8) }),
  lab('key', 'gold: signalled by the retina · iron: built by completion', [0, -1.75, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 10.6, 11.2, 27.2, 28) }),
  lab('real', `built length ${f2(FRAGS.reduce((s, [a, b]) => s - (b - a), EDGE[1] - EDGE[0]))} → ${f2(FRAGS_MOVED.reduce((s, [a, b]) => s - (b - a), EDGE[1] - EDGE[0]))} after the eye moves`, [0, 2.3, 0], { tone: 'gold', size: 'xs', alpha: win(l, 15.0, 15.6, 18.4, 18.8) }),
  lab('def', 'grating seam: unfamiliar → illusion · blind-spot edge: familiar → real', [0, 2.3, 0], { tone: 'gold', size: 'xs', alpha: win(l, 19.2, 19.8, 27.2, 28) }),
  lab('brk', 'a repair is done once; construction is continual and moves with the eyes', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: end(23.6) }),
]);

// =============================================== kanizsa-squares ===========================================================
const KC = [0, 0.4, -0.3]; const KCELL = 0.11; const KN = KAN.plain.n; const KS = 7 * KCELL; const KR = 4 * KCELL;
const KAN_D = Object.freeze({ plain: KAN.plain, lines: KAN.lines, reverse: KAN.reverse });
const GRAY = '#9d988e';
const lineSegs = (cross) => [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([dx, dy]) => {
  const reach = cross ? 3 * KCELL : 0; const a = [KC[0] + dx * (KS - reach), KC[1] + dy * (KS - reach)]; const b = [KC[0] + dx * (KS + 5 * KCELL), KC[1] + dy * (KS + 5 * KCELL)];
  return [a, b];
});
const sheetZ = (c) => KC[2] + 0.25 + 0.45 * c;
const kanSet = set('ks', (l) => {
  const out = [floor('ks-floor')];
  const rev = l >= 19.2;
  out.push(...standPaper('ks-paper', [KC[0], KC[1], KC[2] - 0.04], [KN * KCELL + 0.3, KN * KCELL + 0.3], { tint: rev ? GRAY : PAPER }));
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], i) => {
    out.push(...pacman(`ks-p${i}`, [KC[0] + sx * KS, KC[1] + sy * KS, KC[2]], KR, [-sx, -sy], { to: 3 }));
    out.push(...pacman(`ks-r${i}`, [KC[0] + sx * KS, KC[1] + sy * KS, KC[2]], KR, [-sx, -sy], { from: 3, tint: sy > 0 ? '#f6f2ea' : '#141317', material: sy > 0 ? 'chalk' : 'iron' }));
  });
  [1, 2].forEach((k) => lineSegs(k === 2).forEach(([a, b], i) => out.push({ id: `ks-l${k}-${i}`, kind: 'bar', material: 'iron', channel: 2, tint: '#141317', a: [a[0], a[1], KC[2] + 0.04], b: [b[0], b[1], KC[2] + 0.04], thick: 0.035, g: 24, from: k, to: k + 1 })));
  // glow grains: plain, lines; none for crossing (suppressed in this plane); reverse: the solver gives no difference
  [[0, KAN_D.plain, 700], [1, KAN_D.lines, 1000]].forEach(([k, f, g]) => out.push(fieldGrains(`ks-glow${k}`, f.S, KN, KC, KCELL, { material: 'light', base: f.outsideMean, g, cells: f.inside, lift: 0.1, from: k, to: k + 1 })));
  // the sheet of the square at its perceived depth: nearer with more contrast; behind the paper when crossed
  const c = l < 5.2 ? KAN_D.plain.contrast : l < 10.0 ? KAN_D.lines.contrast : 0;
  const z = l < 10.0 ? sheetZ(c) : KC[2] - 0.35;
  out.push({ id: 'ks-sheet', kind: 'slab', material: 'glass', channel: 3, tint: '#fff6dc', pos: [KC[0], KC[1], z], size: [2 * KS, 2 * KS, 0.02], g: 90, to: 3, float: 'the luminous square is a percept, drawn at the depth it is seen', alpha: l < 19.2 ? 0.9 : 0 });
  out.push({ id: 'ks-coin', kind: 'lens', material: 'glass', channel: 3, tint: '#fff6dc', pos: [KC[0], KC[1], KC[2] + 0.55], radius: 3 * KCELL, thick: 0.03, g: 80, from: 2, to: 3, float: 'the small bright disk is a percept, drawn at the depth it is seen' });
  out.push({ id: 'ks-meter', kind: 'slab', material: 'brass', channel: 1, pos: [3.4, FLOOR_TOP + 0.35, -0.8], size: [1.2, 0.7, 0.18], g: 80 });
  return out;
}, (l, end) => {
  const v = l < 5.2 ? ['pac-men alone', KAN_D.plain] : l < 10.0 ? ['with line ends', KAN_D.lines] : l < 19.2 ? null : ['reverse contrast', KAN_D.reverse];
  return [
    v ? lab('val', `${v[0]}: square ${f3(v[1].contrast)} brighter than outside`, [KC[0], KC[1] + 2.25, 0], { tone: 'gold', size: 'sm', alpha: win(l, 1.4, 2.0, 29.2, 30) }) : null,
    lab('meter', `in ${f2(KAN_D.plain.lumInside)} · out ${f2(KAN_D.plain.lumOutside)}`, [3.4, FLOOR_TOP + 0.95, -0.8], { tone: 'gold', size: 'xs', alpha: win(l, 2.4, 3.0, 18.8, 19.2) }),
    lab('meterR', `in ${f2(KAN_D.reverse.lumInside)} · out ${f2(KAN_D.reverse.lumOutside)}`, [3.4, FLOOR_TOP + 0.95, -0.8], { tone: 'gold', size: 'xs', alpha: win(l, 19.8, 20.4, 29.2, 30) }),
    lab('cross', 'crossed: no square in this plane, completed behind', [KC[0], KC[1] + 2.25, 0], { tone: 'light', size: 'xs', alpha: win(l, 10.6, 11.2, 14.2, 14.6) }),
    lab('planes', 'disk in front · lines · square behind', [KC[0], KC[1] + 2.25, 0], { tone: 'gold', size: 'xs', alpha: win(l, 14.8, 15.4, 18.8, 19.2) }),
    lab('brk', 'the glow and the height belong to the percept', [KC[0], KC[1] - 1.95, 0.3], { tone: 'dim', size: 'xs', alpha: end(24.2) }),
  ].filter(Boolean);
});

const SETS = Object.freeze({ 'noisy-retina': retina, 'real-illusory': realSet, 'kanizsa-squares': kanSet });

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 3; on Wikipedia, blind spot (vision) and illusory contours (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Blind_spot_(vision)',
  note: 'Our own words and drawings. The edge pieces, the swapped parts and the Kanizsa brightnesses are computed by js/core/cmrb/c05-surface.js; vein positions, bowl seams and the grid are our models.',
});

/**
 * The hold's paper with no illusory wall [ours, independent of inducers()]: pac-men of radius 4 at the corners of a square of half
 * side s on a 33-grid, mouths cut out, walls only where luminance differs; the mean filled-in level of the paper inside the square.
 */
function wallFree(s, n = 33, r = 4, D = 0.02) {
  const c = (n - 1) / 2; const lum = new Float64Array(n * n).fill(1);
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const ox = x - (c + sx * s); const oy = y - (c + sy * s);
    if (ox * ox + oy * oy <= r * r && !(-sx * ox > 0 && -sy * oy > 0)) lum[y * n + x] = 0;
  }
  const X = C.featureContours2d(lum, n); const h = new Float64Array(n * n); const v = new Float64Array(n * n);
  for (let k = 0; k < n * n; k += 1) { if (k % n < n - 1) h[k] = lum[k] === lum[k + 1] ? 1 : 0; if (k < n * (n - 1)) v[k] = lum[k] === lum[k + n] ? 1 : 0; }
  const S = C.solveGrid({ n, X, h, v, D }); let t = 0; let m = 0;
  for (let k = 0; k < n * n; k += 1) if (lum[k] === 1 && Math.abs((k % n) - c) < s && Math.abs(Math.floor(k / n) - c) < s) { t += S[k]; m += 1; }
  return t / m;
}

export const PROOFS = Object.freeze({
  'c05d1.noisy-retina': P('The pane\'s fixed marks leave an edge in pieces: for 24 sets of occluders the pieces never overlap an occluder, pieces and occluders together cover the whole edge, and the pieces are ordered and disjoint.',
    () => every(grid([[-3, 3], [-2, 2.5]], [0, 0.3, 0.9], [[[-2.3, -2.0], [-0.4, 0.4]], [[1.5, 1.75]], [[-5, -2.9], [2.6, 2.8], [2.7, 3.1]], [[-1, 1]]]), ([edge, shift, occ0]) => {
      const occ = occ0.map(([a, b]) => [a + shift, b + shift]); const fr = C.fragments(edge, occ);
      for (const [a, b] of fr) for (const [c, d] of occ) if (Math.min(b, d) - Math.max(a, c) > 1e-12) return 'a piece overlaps an occluder';
      for (let i = 1; i < fr.length; i += 1) if (!(fr[i][0] >= fr[i - 1][1])) return 'pieces overlap';
      for (let x = edge[0] + 0.005; x < edge[1]; x += 0.01) if (!fr.some(([a, b]) => x >= a && x <= b) && !occ.some(([a, b]) => x >= a && x <= b)) return `x = ${x} is neither`;
      return true;
    })),
  'c05d1.real-illusory': P('Real and built parts trade places: for 20 eye shifts, every point of the line is either signalled (a piece) or built (under an occluder), the built length equals the occluders\' overlap with the line, and some point signalled at rest is built after the shift.',
    () => every(Array.from({ length: 20 }, (_, i) => 0.1 + i * 0.12), (s) => {
      const moved = VEINS.map(([a, b]) => [a + s, b + s]); const fr = C.fragments(EDGE, moved);
      const real = fr.reduce((t, [a, b]) => t + b - a, 0); const over = C.fragments(EDGE, []).reduce((t, [a, b]) => t + b - a, 0) - real;
      const occLen = moved.reduce((t, [a, b]) => t + Math.max(0, Math.min(b, EDGE[1]) - Math.max(a, EDGE[0])), 0);
      if (Math.abs(over - occLen) > 1e-9) return `built ${over} against overlap ${occLen}`;
      const rest = C.fragments(EDGE, VEINS); const swapped = rest.some(([a, b]) => moved.some(([c, d]) => Math.min(b, d) - Math.max(a, c) > 1e-9));
      return swapped ? true : 'no part changed status';
    })),
  'c05d1.kanizsa-squares': P('On our grid, for 24 sizes and decay rates (half sides 5 to 7 cells, pac-man radii 3 and 4, never touching: support ratios from 3/7; larger squares with small pac-men go dark in our toy): black pac-men make the square brighter than outside, line ends touching its sides make it brighter still, and reverse contrast leaves no difference (below 1e-9), while the paper\'s luminance is equal inside and out.',
    () => every(grid([5, 6, 7], [3, 4], [0.02, 0.04, 0.07, 0.1]), ([s, r, D]) => {
      const p = C.kanizsa({ variant: 'plain', s, r, D }); const ln = C.kanizsa({ variant: 'lines', s, r, D }); const rv = C.kanizsa({ variant: 'reverse', s, r, D });
      if (!(p.contrast > 0)) return `plain ${p.contrast}`;
      if (!(ln.contrast > p.contrast)) return 'line ends did not brighten';
      if (Math.abs(rv.contrast) > 1e-9) return `reverse ${rv.contrast}`;
      return p.lumInside === p.lumOutside && rv.lumInside === rv.lumOutside ? true : 'the paper differs';
    })),
  'c05d1.inducers': P('The pac-men act only through the bipoles they feed: on the hold\'s grid (half sides 6 to 9, turns 0° to 55°), the jump of filled-in level across the square\'s sides shrinks with every turn while support lasts, and from the 40° band on the square equals an independent solve with no illusory wall at all (inside mean to 1e-6); just inside the band (39°) it still differs from that solve, and opening the top side lowers the jump.',
    () => every([...grid([6, 7, 8, 9], [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]).map((c) => ['turn', ...c]), ...[6, 7, 8, 9].map((s) => ['control', s, 39]), ...[6, 7, 8, 9].map((s) => ['open', s, 0])], ([kind, s, turn]) => {
      const r = C.inducers({ s, turn }); const free = wallFree(s);
      if (kind === 'control') return Math.abs(r.insideMean - free) > 1e-4 ? true : 'a supported wall left no trace';
      if (kind === 'open') return Math.abs(C.inducers({ s, turn, open: true }).step) < Math.abs(r.step) ? true : 'an open side did not lower the jump';
      if (turn > 0 && !(Math.abs(r.step) < Math.abs(C.inducers({ s, turn: turn - 5 }).step) + 1e-12)) return `the jump grew at ${turn}°`;
      if (turn >= 40) return Math.abs(r.insideMean - free) < 1e-6 ? true : `inside ${r.insideMean} against the wall-free ${free}`;
      return true;
    })),
});

export const CAST = Object.freeze([
  part('stabilized occluders fading', 'window', 'glass', 'noisy-retina', 'veins and the blind spot fixed to the retina, unrefreshed and so unseen', 'a trembling frosted pane whose lead tracery blurs out of the picture',
    'c05d1.noisy-retina', 'The eye does not average the veins away like a blurred lens: cells that respond to change stop responding to what never moves.'),
  part('real versus constructed parts', 'porcelain', 'gold', 'real-illusory', 'retinally signalled and constructed parts of a seen line', 'a bowl mended with gold seams beside one mended with invisible glaze',
    'c05d1.real-illusory', 'A repair is done once by a person; perceptual construction is continual, automatic and moves with the eyes.'),
  part('the luminous Kanizsa square', 'lantern', 'light', 'kanizsa-squares', 'the filled-in square, brighter than its surround and so seen as nearer', 'a pale lantern sheet rising from the paper, higher as it glows brighter',
    'c05d1.kanizsa-squares', 'A luminance meter reads the same paper inside and out: the glow and the height belong to the percept.'),
  part('inducers', 'stone', 'iron', 'kanizsa-squares', 'the pac-men whose edges are the only sources of the square\'s feature contours', 'four black discs with their mouths cut, set like stones on the paper',
    'c05d1.inducers', 'Stones are solid objects; inducers are only contrasts, and a white pac-man on gray works as well as a black one.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
