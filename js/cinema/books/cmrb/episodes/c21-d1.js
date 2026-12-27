/**
 * Film c21, deep dive 1: "Cues, difference vectors and a hierarchy of identical maps" (plan: coverage/s6.json c21d1, clusters
 * ch16.D, ch16.E, ch16.F). It branches from the scene "honeycomb".
 *   visual-path       a knotted cord of turns and runs and a lighthouse: two kinds of cue, SOVEREIGN's balance (ch16.D.1-D.3)
 *   looking-reaching  a reel paid out between two buoys, a throttle: VITE's difference vector D = T − P (ch16.E.1-E.3)
 *   grid-place        wax moulds pressed by brass stamps: the instar of a self-organizing map, GridPlaceMap (ch16.F.1-F.3)
 * Every number is computed by js/core/cmrb (grid.routeMoves, goApproach, reactiveDV; learn.gsd).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, txt, FLOOR_Y, boardUp as board, phonedPlay, cam, clamp01, trail, ground, onFloor, cloud } from './c21-kit.js';
import * as V from './c21-values.js';
import { PROOFS as ALL } from './c21-rigor.js';
import { shots } from './c21-play.js';
import { goApproach } from '../../../../core/cmrb/grid.js';

const { f0, f1, f2, list } = V;

/** What a phone shows per caption (c17-kit phonePlan): a named frame [look, span] per caption, arriving 0.8 s after it starts. */
const PHONE = {
  'visual-path': { O: [[-1.6, -1.0, -0.6], 5.4], S: [[3.4, -0.6, -2.6], 4.0], plan: ['o', 'o', 's', 'o', 's', 's'] },
  'looking-reaching': { O: [[0.65, -0.3, -0.8], 5.9], plan: ['o', 'o', 'o', 'o', 'o', 'o'] },
  'grid-place': { O: [[-2.6, -0.9, -0.2], 4.4], S: [[2.7, -0.4, -0.6], 4.4], plan: ['o', 'o', 's', 's', 'o', 'o'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c21d1',
  title: 'Cues, difference vectors and identical maps',
  scenes: [
    {
      id: 'visual-path', dur: 26, title: 'A lighthouse and a knotted cord',
      beats: [
        { at: 0.4, say: 'Place cells hear two voices: what the eyes see, and integrated motion.' },
        { at: 4.6, say: 'Vision is retinotopic, path integration body-centred: the coordinates must learn to agree.' },
        { at: 8.8, say: `Our voyage on a knotted cord: runs of ${V.VOYAGE_MOVES.map((m) => f0(m.d)).join(', ')} cm.` },
        { at: 13.0, say: 'SOVEREIGN learns to sail straight, yet still swerves round a sudden rock.' },
        { at: 17.2, say: 'Rhythms for later: theta 6-12 Hz, ripples 150-250 Hz, spindles 12-18 Hz.' },
        { at: 21.4, say: 'Each cell computes locally, knowing nothing of what the map is for.' },
      ],
      camera: [cam(0, [0.0, 4.2, 7.8], [0, -1.0, -0.6], 10.5), cam(13, [0.3, 4.0, 7.6], [0.2, -1.0, -0.6], 10.5), cam(26, [0.0, 4.2, 7.9], [0, -1.0, -0.6], 10.5)],
      shots: shots(6),
      model: { text: 'our voyage of five points (cm); rhythm bands as the book states', up: 0.86 },
    },
    {
      id: 'looking-reaching', dur: 26, title: 'A reel between two buoys',
      beats: [
        { at: 0.4, say: 'Looking and reaching share one law: compare target T with present P.' },
        { at: 4.6, say: 'D = T − P, and dP/dt = G·D: GO sets the pace.' },
        { at: 8.8, say: `G = 1, from 0 toward 10: P = ${list(V.GO.one)}.` },
        { at: 13.0, say: `Double GO: ${list(V.GO.two)}. A ramp G = t: ${list(V.GO.ramp)}.` },
        { at: 17.2, say: 'The line runs out as P reaches T: the movement stops itself.' },
        { at: 21.4, say: 'For the body, place cells supply P and vision supplies T.' },
      ],
      camera: [cam(1.6, [0.0, 1.6, 9.2], [0, -0.4, 0], 10.5), cam(13, [0.3, 1.8, 8.8], [0.2, -0.4, 0], 10.5), cam(26, [0.0, 1.8, 9.4], [0, -0.4, 0], 10.5)],
      shots: shots(6),
      model: { text: 'our target T = 10, start P = 0, approached by a GO signal', up: 0.86 },
    },
    {
      id: 'grid-place', dur: 26, title: 'Moulds pressed by stamps',
      beats: [
        { at: 0.4, say: 'A self-organizing map: weights filter inputs, cells compete, winners learn.' },
        { at: 4.6, say: 'The winner\'s weights move toward its input: dw/dt = ε·xⱼ·(sᵢ − w).' },
        { at: 8.8, say: `Our mould starts at ${list(V.MOULD[0])}, pressed by ${list(V.MOULD_X)}.` },
        { at: 13.0, say: `After εt = 1: ${list(V.MOULD[2])}; after 4: ${list(V.MOULD[4])}.` },
        { at: 17.2, say: 'GridPlaceMap: map one learns grids from stripes, map two places from grids.' },
        { at: 21.4, say: 'The same equations at both stages; only their inputs differ.' },
      ],
      camera: [cam(1.6, [0.0, 2.2, 9.0], [0, -0.4, -0.2], 10.5), cam(13, [0.3, 2.4, 8.6], [0.2, -0.4, -0.2], 10.5), cam(26, [0.0, 2.4, 9.2], [0, -0.4, -0.2], 10.5)],
      shots: shots(6),
      model: { text: 'our mould: four weights, ε = 1, input (0.1, 0.6, 0.2, 0.1)', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 16; on Wikipedia, path integration and self-organizing map (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Path_integration',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Voyage, target and mould are ours, computed by js/core/cmrb (grid, learn).',
});

export const ANCHORS = G('Ships and moulds', A('knotted cord', 'turns and runs counted along a voyage'), A('throttle', 'a lever that sets how fast the line is reeled in'), A('stamp', 'a brass die that presses its pattern into wax'), A('mould', 'soft wax that takes the shape of what presses it hardest'));

export const CAST = Object.freeze([
  part('path integration as turns and runs', 'knotted cord', 'thread', 'visual-path', 'path integration storing a route as turns and runs, integrated back into positions', 'a knotted cord, one knot per turn, its lengths the runs',
    'c21d1.visual-path', 'A cord is read by a navigator; SOVEREIGN has none, and its straight routes emerge from learning circuits.'),
  part('the GO signal', 'throttle', 'brass', 'looking-reaching', 'the GO signal scaling how fast the present position closes on the target', 'a throttle lever on a boat reeling in the line between two buoys',
    'c21d1.looking-reaching', 'For the body the present position is an estimate from place cells, not a measured line.'),
  part('inputs to a map cell', 'stamp', 'brass', 'grid-place', 'input patterns arriving through adaptive weights', 'brass stamps pressing a row of wax tablets',
    'c21d1.grid-place', 'Stamps press by force; inputs are signals, and only the winning cell learns from them.'),
  part('learned weights', 'mould', 'wax', 'grid-place', 'the winner\'s weights moving toward the normalized input pattern', 'the wax mould pressed deepest taking the shape of its stamp',
    'c21d1.grid-place', 'Real weights never harden; they keep tracking the input statistics.'),
]);
export const PROOFS = ALL;

// ---- visual-path ------------------------------------------------------------------------------------------------------------
const VB = { c: [-1.6, -0.4], w: 0.026 }; const VL = 200;
const vw = (p) => onFloor([p[0], p[1] + 90], { ...VB, L: VL });
const zig = V.VOYAGE.map(([x, y], i) => [x, y + (i % 2 ? 30 : -30) * (i > 0 && i < V.VOYAGE.length - 1 ? 1 : 0)]);
const visual = set('vp', (l) => {
  const out = [ground('vp-floor', { tint: '#4a5a66' }),
    { id: 'vp-sea', kind: 'water', material: 'water', channel: 2, pos: [-1.6, FLOOR_Y + 0.05, -0.6], radius: 2.8, ripples: 3, g: 300, k: 0.8 }];
  const cord = V.VOYAGE.map(vw);
  out.push({ id: 'vp-cord', kind: 'tubes', material: 'thread', channel: 2, paths: [cord.map((p) => [p[0], p[1] + 0.08, p[2]])], thick: 0.025, g: 120, straight: true, from: 2 });
  out.push({ id: 'vp-knots', kind: 'spheres', material: 'brass', channel: 3, radius: 0.08, points: cord.map((p) => [p[0], p[1] + 0.1, p[2]]), g: 40, from: 2 });
  out.push({ id: 'vp-zig', ...trail('sand', zig.map(vw), { g: 160, from: 1, to: 3 }) });
  out.push({ id: 'vp-lh', kind: 'bar', material: 'stone', channel: 1, tint: '#e8e2d6', a: [2.2, FLOOR_Y, -2.2], b: [2.2, FLOOR_Y + 1.6, -2.2], thick: 0.16, g: 60 });
  out.push({ id: 'vp-beam', ...cloud('light', [2.2, FLOOR_Y + 1.75, -2.2], [0.2, 0.15, 0.2], { g: 160 }) });
  if (l >= 13.0) out.push({ id: 'vp-rock', kind: 'spheres', material: 'stone', channel: 1, radius: 0.22, points: [vw([150, 60])], g: 40, from: 3 });
  const u = clamp01((l - 13.4) / 3); const k = Math.min(V.VOYAGE.length - 2, Math.floor(u * (V.VOYAGE.length - 1))); const s = u * (V.VOYAGE.length - 1) - k;
  const ship = [cord[k][0] + (cord[k + 1][0] - cord[k][0]) * s, FLOOR_Y + 0.2, cord[k][2] + (cord[k + 1][2] - cord[k][2]) * s];
  out.push({ id: 'vp-ship', kind: 'slab', material: 'brass', channel: 1, pos: ship, size: [0.36, 0.16, 0.18], g: 30, from: 3 });
  out.push(...board('vp-mv', [3.4, -0.35, -3.7], [
    'cord: turn, then run',
    ...V.VOYAGE_MOVES.map((m) => `${f1(m.a)}°  ${f1(m.d)} cm`),
  ], { h: 0.15, from: 2, to: 4 }));
  out.push(...board('vp-rh', [3.4, -0.35, -3.7], [
    'theta 6-12 Hz',
    'ripples 150-250 Hz',
    'spindles 12-18 Hz',
    'slow waves 0.1-4 Hz',
  ], { h: 0.16, from: 4 }));
  return out;
}, (l, end) => [
  lab('two', 'landmarks by eye · distance by counting turns and runs', [-1.6, 0.4, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.2, 8.8) }),
  lab('zig', 'first voyages zigzag; later ones run straight', [-1.6, 0.4, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 16.6, 17.2) }),
  lab('brk', 'there is no navigator: the straight route emerges from learning circuits', [3.4, -1.3, 1.5], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- looking-reaching --------------------------------------------------------------------------------------------------------
const BX0 = -3.6; const BX1 = 3.0; const bx = (P) => BX0 + ((BX1 - BX0) * P) / 10;
const runAt = (l) => (l < 13.0 ? { g: 1, p: 0, t: clamp01((l - 8.8) / 4) * 3, name: 'G = 1' } : l < 15.8 ? { g: 2, p: 0, t: clamp01((l - 13.0) / 2.6) * 2, name: 'G = 2' } : { g: 1, p: 1, t: clamp01((l - 15.8) / 3) * 3, name: 'G = t' });
const reach = set('lr', (l) => {
  const r = runAt(l); const P = goApproach([10], [0], { g: r.g, p: r.p }, r.t)[0];
  const out = [ground('lr-floor', { tint: '#4a5a66' }),
    { id: 'lr-sea', kind: 'water', material: 'water', channel: 2, pos: [-0.3, FLOOR_Y + 0.05, 0], radius: 4.2, ripples: 2, g: 300, k: 0.8 }];
  out.push({ id: 'lr-bt', kind: 'spheres', material: 'brass', channel: 1, radius: 0.24, points: [[bx(10), FLOOR_Y + 0.25, 0]], g: 40 });
  out.push({ id: 'lr-bp', kind: 'spheres', material: 'glass', channel: 1, radius: 0.2, points: [[bx(0), FLOOR_Y + 0.25, 0]], g: 40 });
  out.push({ id: 'lr-boat', kind: 'slab', material: 'brass', channel: 1, pos: [bx(P), FLOOR_Y + 0.22, 0.05], size: [0.5, 0.18, 0.3], g: 40, from: 1 });
  out.push({ id: 'lr-line', kind: 'tubes', material: 'thread', channel: 2, paths: [[[bx(P), FLOOR_Y + 0.35, 0.05], [bx(10), FLOOR_Y + 0.35, 0]]], thick: 0.02, g: 60, straight: true, from: 1 });
  const lever = 0.25 + 0.35 * Math.min(1, (r.g * Math.max(r.t, 0.3) ** r.p) / 3);
  out.push({ id: 'lr-thr', kind: 'bar', material: 'brass', channel: 1, a: [bx(P) - 0.1, FLOOR_Y + 0.3, 0.1], b: [bx(P) - 0.1 - lever * 0.5, FLOOR_Y + 0.3 + lever, 0.1], thick: 0.04, g: 20, from: 1 });
  out.push({ id: 'lr-P', ...txt(`P = ${f2(P)}`, [bx(P), FLOOR_Y + 1.0, 0.2], { h: 0.2, ink: 'gold', from: 2 }) });
  out.push({ id: 'lr-D', ...txt(`D = ${f2(10 - P)}   ${r.name}`, [bx(5), FLOOR_Y + 1.5, 0.2], { h: 0.2, ink: 'gold', from: 2 }) });
  out.push({ id: 'lr-T', ...txt('T = 10', [bx(10), FLOOR_Y + 0.7, 0.3], { h: 0.18, ink: 'chalk' }) });
  out.push(...board('lr-sl', [0.0, 1.2, -2.2], [
    'D = T − P      dP/dt = G·D',
    `G = 1:  ${list(V.GO.one)}   (t = 1, 2, 3)`,
    `G = 2:  ${list(V.GO.two)}   (t = 1, 2)`,
    `G = t:  ${list(V.GO.ramp)}   (t = 1, 2)`,
    `reactive DV = TPV − NET = (${V.DV.join(', ')})`,
  ], { h: 0.17, froms: [1, 2, 3, 3, 5], from: 1 }));
  return out;
}, (l, end) => [
  lab('stop', 'no line left: no movement', [bx(10), 0.2, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 20.8, 21.4) }),
  lab('brk', 'for the body, P is an estimate from place cells, not a measured line', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- grid-place ---------------------------------------------------------------------------------------------------------------
const TX = [-4.0, -2.6, -1.2]; const ROW_Z = [0.3, -1.3];
const mouldAt = (l) => { const t = l < 13.0 ? 0 : Math.min(4, (l - 13.0) * 1.2); return V.MOULD_Z0.map((z, i) => V.MOULD_X[i] + (z - V.MOULD_X[i]) * Math.exp(-V.MOULD_EPS * t)); };
const place = set('gp', (l) => {
  const z = mouldAt(l); const out = [ground('gp-floor', { tint: '#3a3430' })];
  TX.forEach((x, j) => ROW_Z.forEach((rz, r) => {
    const win2 = j === 1; const press = win2 && l >= 4.6 ? 0.08 : 0;
    out.push({ id: `gp-t${r}${j}`, kind: 'slab', material: 'wax', channel: 1, tint: win2 ? '#f0d48a' : '#c9a865', pos: [x, FLOOR_Y + 0.12 - press, rz], size: [1.1, 0.2, 1.0], g: 80 });
    out.push({ id: `gp-s${r}${j}`, kind: 'bar', material: 'brass', channel: 2, a: [x, FLOOR_Y + 0.22 - press, rz], b: [x, FLOOR_Y + 1.1 - press, rz], thick: 0.09, g: 30, from: 1 });
  }));
  // the winning mould's four weights as wax columns, the input as gold beside them
  z.forEach((w, i) => {
    const x = 1.0 + i * 0.55;
    out.push({ id: `gp-w${i}`, kind: 'bar', material: 'wax', channel: 1, a: [x, FLOOR_Y + 0.03, 0.6], b: [x, FLOOR_Y + 0.05 + 3 * w, 0.6], thick: 0.16, g: 30, from: 2 });
    out.push({ id: `gp-x${i}`, kind: 'bar', material: 'gold', channel: 3, a: [x + 0.24, FLOOR_Y + 0.03, 0.6], b: [x + 0.24, FLOOR_Y + 0.05 + 3 * V.MOULD_X[i], 0.6], thick: 0.05, g: 14, from: 2 });
    out.push({ id: `gp-v${i}`, ...txt(f2(w), [x, FLOOR_Y + 0.3 + 3 * Math.max(w, V.MOULD_X[i]), 0.8], { h: 0.16, ink: 'gold', from: 2 }) });
  });
  out.push({ id: 'gp-sum', ...txt(`Σw = ${f2(z.reduce((a, b) => a + b, 0))}`, [1.8, FLOOR_Y + 2.4, 0.8], { h: 0.18, ink: 'chalk', from: 3 }) });
  out.push({ id: 'gp-r1', ...txt('map 1 (MEC): grids from stripes', [-2.6, FLOOR_Y + 0.42, 1.0], { h: 0.15, ink: 'chalk', from: 4 }) });
  out.push({ id: 'gp-r2', ...txt('map 2 (hippocampus): places from grids', [-2.6, FLOOR_Y + 1.5, -1.3], { h: 0.15, ink: 'chalk', from: 4 }) });
  out.push(...board('gp-eq', [3.2, 1.3, -2.2], [
    'dwᵢⱼ/dt = ε·xⱼ·(sᵢ − wᵢⱼ)',
    'winner only; total weight kept',
    '(Royer and Paré 2003)',
  ], { h: 0.15, froms: [1, 1, 3], from: 1 }));
  return out;
}, (l, end) => [
  lab('win', 'the deepest-pressed tablet wins and learns; its neighbours flatten', [-2.6, 0.2, 1.4], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.2, 8.8) }),
  lab('brk', 'real weights never harden: they keep tracking the statistics', [-2.6, -1.3, 1.5], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'visual-path': visual, 'looking-reaching': reach, 'grid-place': place }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
