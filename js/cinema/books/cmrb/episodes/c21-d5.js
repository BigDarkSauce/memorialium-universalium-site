/**
 * Film c21, deep dive 5: "SOVEREIGN and episodic memory" (plan: coverage/s6.json c21d5, clusters ch16.T, ch16.U). It branches
 * from the scene "surveyor".
 *   sovereign-moves   a knotted cord of turns and runs; reactive and planned difference vectors (ch16.T.1-T.2)
 *   sovereign-vote    two scouts drop pebbles at a fork; motivation weighs them; the larger pile wins (ch16.T.2-T.3)
 *   toward-synthesis  two rivers each feeding a counting house and a mill: what and where (ch16.U.1-U.3)
 * Every number is computed by js/core/cmrb (grid.routeMoves, pathIntegrate, reactiveDV, cellWindow; c21-space.vote).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, txt, FLOOR_Y, boardUp as board, rod, FT, phonedPlay, cam, clamp01, trail, ground, onFloor, walker } from './c21-kit.js';
import * as V from './c21-values.js';
import { PROOFS as ALL } from './c21-rigor.js';
import { shots } from './c21-play.js';

const { f0, f1, f2, list } = V;

/** What a phone shows per caption (c17-kit phonePlan): a named frame [look, span] per caption, arriving 0.8 s after it starts. */
const PHONE = {
  'sovereign-moves': { O: [[-1.8, -1.2, -0.6], 4.6], S: [[1.35, -0.8, -2.0], 5.7], plan: ['o', 's', 's', 's', 's'] },
  'sovereign-vote': { O: [[-0.83, -1.0, 0.4], 4.4], S: [[3.4, 0.2, -1.4], 3.2], plan: ['o', 'o', 's', 'o', 'o', 's'] },
  // both sources, then each river with its house and mill, then the slate with what lies between
  'toward-synthesis': { w: [[0, -1.2, 0.4], 7.5], O: [[-2.5, -1.0, -0.6], 4.2], r: [[1.85, -1.0, -0.6], 4.2], S: [[0.06, -0.6, -2.0], 4.6], plan: ['w', 'o', 'r', 's', 's', 's'] },
};
export const PLAY = phonedPlay(PHONE, {
  id: 'c21d5',
  title: 'SOVEREIGN and episodic memory',
  scenes: [
    {
      id: 'sovereign-moves', dur: 24, title: 'A cord of turns and runs',
      beats: [
        { at: 0.4, say: 'SOVEREIGN explores reactively, then plans routes, and stays reactive throughout.', concept: 'SOVEREIGN' },
        { at: 4.6, say: 'Reactive difference vector: the seen target minus present position, TPV − NET.' },
        { at: 8.8, say: `Target (3, 4) from (1, 1): DV = (${V.DV.join(', ')}). GO picks which.` },
        { at: 13.0, say: `Our maze as (d, a) moves: ${V.MAZE_MOVES.map((m) => `(${f0(m.d)}, ${f0(m.a)}°)`).join(', ')}.` },
        { at: 17.2, say: 'Integrated back, the moves retrace the maze exactly: path integration.' },
      ],
      camera: [cam(0, [0.0, 4.2, 7.8], [0, -1.0, -0.6], 10.5), cam(12, [0.3, 4.0, 7.6], [0.2, -1.0, -0.6], 10.5), cam(24, [0.0, 4.2, 8.0], [0, -1.0, -0.6], 10.5)],
      shots: shots(5),
      model: { text: 'our maze (cm) and worked DV', up: 0.86 },
    },
    {
      id: 'sovereign-vote', dur: 26, title: 'Pebbles at a fork',
      beats: [
        { at: 0.4, say: 'Two scouts: one records landmarks seen, the other turns and paces.' },
        { at: 4.6, say: 'Both sequences enter working memories, then list chunks, side by side.' },
        { at: 8.8, say: `Motivation from READ circuits weighs them: ${f2(V.SCOUT_W[0])} and ${f2(V.SCOUT_W[1])} in our toy.` },
        { at: 13.0, say: `Maze A, only turns predict: piles ${list(V.VOTE_A.piles)}, left wins.` },
        { at: 17.2, say: `Maze B, only landmarks predict: piles ${list(V.VOTE_B.piles)}, right wins.` },
        { at: 21.4, say: 'No scouts in the brain: the votes are list chunk activities.' },
      ],
      camera: [cam(1.6, [0.0, 3.0, 8.6], [0, -0.7, -0.4], 10.5), cam(13, [0.3, 3.2, 8.2], [0.2, -0.7, -0.4], 10.5), cam(26, [0.0, 3.0, 8.8], [0, -0.7, -0.4], 10.5)],
      shots: shots(6),
      model: { text: 'our vote: weights 0.8 and 0.6, predictions 1 or ½ per branch', up: 0.86 },
    },
    {
      id: 'toward-synthesis', dur: 26, title: 'Two rivers, two mills each',
      beats: [
        { at: 0.4, say: 'Perirhinal objects and parahippocampal places each split two ways.' },
        { at: 4.6, say: 'To prefrontal working memory: object contexts and spatial contexts.' },
        { at: 8.8, say: 'To hippocampus: spectral timing and spectral spacing, the what and where of episodes.' },
        { at: 13.0, say: 'One rate law: μ rescales time, and at running speed, space.' },
        { at: 17.2, say: 'SOVEREIGN2 adds tracking, search, tools, imitation: a proposal, not a built system.' },
        { at: 21.4, say: 'A test: shift one rate parameter, and timing and grid scale shift together.' },
      ],
      camera: [cam(1.6, [0.0, 4.0, 7.8], [0, -1.0, -0.6], 10.5), cam(13, [0.3, 3.8, 7.6], [0.2, -1.0, -0.6], 10.5), cam(26, [0.0, 4.0, 8.0], [0, -1.0, -0.6], 10.5)],
      shots: shots(6),
      model: { text: 'pathways are the book\'s; the rate law is checked by our own run', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 16; on Wikipedia, episodic memory and perirhinal cortex (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Episodic_memory',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The maze, the weights and the vote are our toys, computed by js/core/cmrb (grid, c21-space).',
});

export const ANCHORS = G('Scouts, forks and rivers', A('knotted cord', 'turns and runs tied along a route'), A('pebble', 'a vote dropped at the branch a scout predicts'), A('river', 'a stream that splits to feed two works'), A('water wheel', 'a mill turned by the river it stands in'));

export const CAST = Object.freeze([
  part('routes as turns and runs', 'knotted cord', 'thread', 'sovereign-moves', 'a route stored as (d, a) elementary moves and integrated back', 'a cord with one knot per turn, its lengths the runs',
    'c21d5.sovereign-moves', 'A cord is read by someone; the brain integrates angular and linear velocity with no reader.'),
  part('the vote at a fork', 'pebble', 'stone', 'sovereign-vote', 'object and movement sequence chunks, weighted by motivation, voting for a branch', 'two scouts dropping weighed pebbles at a fork, the larger pile chosen',
    'c21d5.sovereign-vote', 'There are no scouts in the brain; the votes are list chunk activities.'),
  part('what and where streams', 'river', 'water', 'toward-synthesis', 'perirhinal and parahippocampal streams each feeding prefrontal and hippocampal learning', 'two rivers each splitting to a counting house and a mill',
    'c21d5.toward-synthesis', 'Rivers flow one way; these projections run both ways.'),
  part('one rate law in time and space', 'water wheel', 'iron', 'toward-synthesis', 'a response rate that rescales the same activity in time and, at running speed, in space', 'a water wheel whose speed is set by its river',
    'c21d5.toward-synthesis', 'A wheel turns at one speed; each group of cells has its own rate, a whole spectrum.'),
]);
export const PROOFS = ALL;

// ---- sovereign-moves -------------------------------------------------------------------------------------------------------
const SB = { c: [-1.8, -0.6], w: 0.04 }; const SL = 100;
const sm = (p) => onFloor(p, { ...SB, L: SL });
const moves = set('sm', (l) => {
  const out = [ground('sm-floor', { tint: '#4a4136' })];
  const walls = V.MAZE.map(sm);
  out.push({ id: 'sm-walls', kind: 'tubes', material: 'wood', channel: 1, paths: [walls.map((p) => [p[0], p[1] + 0.1, p[2]])], thick: 0.06, g: 120, straight: true });
  out.push({ id: 'sm-cord', kind: 'tubes', material: 'thread', channel: 2, paths: [V.MAZE_BACK.map((p) => { const q = sm(p); return [q[0], q[1] + 0.2, q[2]]; })], thick: 0.025, g: 100, straight: true, from: 3 });
  out.push({ id: 'sm-knots', kind: 'spheres', material: 'brass', channel: 3, radius: 0.08, points: V.MAZE_BACK.map((p) => { const q = sm(p); return [q[0], q[1] + 0.22, q[2]]; }), g: 40, from: 3 });
  const u = clamp01((l - 17.2) / 4); const legs = V.MAZE_BACK.length - 1; const s = u * legs; const k = Math.min(legs - 1, Math.floor(s));
  const a = V.MAZE_BACK[k]; const b = V.MAZE_BACK[k + 1]; const q = [a[0] + (b[0] - a[0]) * (s - k), a[1] + (b[1] - a[1]) * (s - k)];
  // the walker keeps 6 cm inside the walled loop, beside the cord rather than in it
  const qc = Math.hypot(50 - q[0], 50 - q[1]) || 1; const w = sm([q[0] + (6 * (50 - q[0])) / qc, q[1] + (6 * (50 - q[1])) / qc]);
  out.push(...walker('sm-w', w[0], w[2]));
  // the reactive difference vector, on a small grid at the right
  const g0 = [2.4, -1.6]; const gs = 0.45; const gw = (x, y) => [g0[0] + x * gs, FLOOR_Y + 0.08, g0[1] - y * gs];
  out.push({ id: 'sm-net', kind: 'spheres', material: 'glass', channel: 1, radius: 0.12, points: [gw(...V.NET)], g: 30, from: 1 });
  out.push({ id: 'sm-tpv', kind: 'spheres', material: 'gold', channel: 3, radius: 0.12, points: [gw(...V.TPV)], g: 30, from: 1 });
  out.push({ id: 'sm-dv', kind: 'bar', material: 'brass', channel: 2, a: gw(...V.NET), b: gw(...V.TPV), thick: 0.04, g: 30, from: 2 });
  out.push({ id: 'sm-dvt', ...txt(`DV = (${V.DV.join(', ')})`, [g0[0] + 1.0, FLOOR_Y + 0.5, g0[1] - 1.2], { h: 0.18, ink: 'gold', from: 2 }) });
  out.push(...board('sm-sl', [0.4, -0.35, -3.7], [
    'reactive DV = TPV − NET',
    'NET: present position from',
    'vision, joints, balance',
    ...V.MAZE_MOVES.map((m, i) => `move ${i + 1}: turn ${f0(m.a)}°, run ${f0(m.d)} cm`),
  ], { h: 0.17, froms: [1, 1, 1, 3, 3, 3], from: 1 }));
  return out;
}, (l, end) => [
  lab('go', 'GO chooses: the reactive DV, or the planned one', [2.4, 0.2, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 12.4, 13.0) }),
  lab('brk', 'a cord is read by someone; the brain integrates velocity with no reader', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(19.8) }),
]);

// ---- sovereign-vote ---------------------------------------------------------------------------------------------------------
const FORK = [-1.2, -0.2];
const voteSet = set('sv', (l) => {
  const maze = l < 17.2 ? V.VOTE_A : V.VOTE_B; const out = [ground('sv-floor', { tint: '#3d4a2c' })];
  out.push({ id: 'sv-path', kind: 'tubes', material: 'root', channel: 1, paths: [[[FORK[0], FLOOR_Y + 0.05, 2.0], [FORK[0], FLOOR_Y + 0.05, FORK[1]]], [[FORK[0], FLOOR_Y + 0.05, FORK[1]], [FORK[0] - 2.2, FLOOR_Y + 0.05, FORK[1] - 2.0]], [[FORK[0], FLOOR_Y + 0.05, FORK[1]], [FORK[0] + 2.2, FLOOR_Y + 0.05, FORK[1] - 2.0]]], thick: 0.08, g: 120, straight: true });
  out.push({ id: 'sv-post', kind: 'bar', material: 'wood', channel: 1, a: [FORK[0], FLOOR_Y, FORK[1] - 0.2], b: [FORK[0], FLOOR_Y + 1.2, FORK[1] - 0.2], thick: 0.06, g: 30 });
  if (l >= 13.0) [0, 1].forEach((b) => {
    const n = Math.round(maze.piles[b] * 10); const bx = FORK[0] + (b ? 1.1 : -1.1); const bz = FORK[1] - 1.0;
    const pts = Array.from({ length: n }, (_, k) => [bx + 0.16 * ((k % 4) - 1.5), FLOOR_Y + 0.08 + 0.14 * Math.floor(k / 4), bz + 0.05 * (k % 3)]);
    if (pts.length) out.push({ id: `sv-p${b}`, kind: 'spheres', material: 'stone', channel: 3, tint: b === maze.choice ? '#e8c46a' : '#9a9080', radius: 0.07, points: pts, g: 40, from: 3 });
    out.push({ id: `sv-n${b}`, ...txt(`${b ? 'right' : 'left'} ${f1(maze.piles[b])}`, [bx, FLOOR_Y + 1.0, bz + 0.3], { h: 0.17, ink: b === maze.choice ? 'gold' : 'chalk', from: 3 }) });
  });
  out.push(...walker('sv-a', FORK[0] - 0.5, 1.4)); out.push(...walker('sv-b', FORK[0] + 0.5, 1.4));
  out.push({ id: 'sv-ta', ...txt('cord: turns', [FORK[0] - 0.9, FLOOR_Y + 1.2, 1.4], { h: 0.15, ink: 'chalk', from: 1 }) });
  out.push({ id: 'sv-tb', ...txt('sketchbook: landmarks', [FORK[0] + 1.3, FLOOR_Y + 1.2, 1.4], { h: 0.15, ink: 'chalk', from: 1 }) });
  out.push(...board('sv-sl', [3.4, 1.0, -2.2], [
    'pile = Σ weight × prediction',
    `weights ${V.SCOUT_W.join(', ')}`,
    `maze A: ${list(V.VOTE_A.piles)} → left`,
    `maze B: ${list(V.VOTE_B.piles)} → right`,
  ], { h: 0.15, froms: [2, 2, 3, 4], from: 2 }));
  return out;
}, (l, end) => [
  lab('heter', 'parallel READ circuits: whichever drive is strongest leads', [3.4, -0.2, 0.0], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 12.4, 13.0) }),
  lab('brk', 'no scouts in the brain: the votes are list chunk activities', [3.4, -1.3, 1.5], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

// ---- toward-synthesis -------------------------------------------------------------------------------------------------------
const RIV = [{ name: 'PRC: what', x: -2.4 }, { name: 'PHC: where', x: 1.8 }];
const chain = (a, b, n) => Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * (k + 0.5)) / n, FLOOR_Y + 0.07, a[2] + ((b[2] - a[2]) * (k + 0.5)) / n]);
const rivers = set('ts', (l) => {
  const out = [ground('ts-floor', { tint: '#6a7a5a' })];
  RIV.forEach((r, i) => {
    const src = [r.x, 0, 1.4]; const fork = [r.x, 0, 0.1]; const a = [r.x - 1.2, 0, -1.9]; const b = [r.x + 1.2, 0, -1.9];
    const pools = [...chain(src, fork, 4).map((p) => [p, 0]), ...chain(fork, a, 4).map((p) => [p, 1]), ...chain(fork, b, 4).map((p) => [p, 2])];
    [[src, fork, 0], [fork, a, 1], [fork, b, 2]].forEach(([p0, p1, br], k) => {
      const dx = p1[0] - p0[0]; const dz = p1[2] - p0[2];
      out.push({ id: `ts-bed${i}-${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#3d6f93', pos: [(p0[0] + p1[0]) / 2, FLOOR_Y + 0.04, (p0[2] + p1[2]) / 2], rot: [0, -Math.atan2(dz, dx), 0], size: [Math.hypot(dx, dz) + 0.3, 0.05, 0.42], g: 60, k: 0.8, ...(br ? { from: br } : {}) });
    });
    pools.forEach(([p, br], k) => out.push({ id: `ts-w${i}-${k}`, kind: 'water', material: 'water', channel: 2, pos: p, radius: 0.24, ripples: 2, g: 20, ...(br ? { from: br } : {}) }));
    out.push({ id: `ts-h${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#d8ccb4', pos: [a[0], FLOOR_Y + 0.42, a[2]], size: [0.7, 0.7, 0.6], g: 60, from: 1 });
    out.push({ id: `ts-m${i}`, kind: 'gear', material: 'iron', channel: 2, pos: [b[0], FLOOR_Y + 0.55, b[2]], radius: 0.45, teeth: 12, angle: l * 0.8, thick: 0.15, g: 120, from: 2 });
    out.push({ id: `ts-n${i}`, ...txt(r.name, [r.x + (i ? 1.05 : -0.6), FLOOR_Y + 0.45, 1.6], { h: 0.2, ink: 'gold' }) });
    out.push({ id: `ts-ha${i}`, ...txt(i ? 'DLPFC: spatial context' : 'VLPFC: object context', [a[0] + (i ? 0.4 : 0), FLOOR_Y + 1.0, a[2]], { h: 0.14, ink: 'chalk', from: 1 }) });
    out.push({ id: `ts-mb${i}`, ...txt(i ? 'spectral spacing' : 'spectral timing', [b[0] + (i ? 0.2 : -0.2), FLOOR_Y + 1.25, b[2]], { h: 0.14, ink: 'gold', from: 2 }) });
  });
  out.push(...board('ts-sl', [0, -0.35, -3.7], [
    `μ rescales time: windows from ${f2(V.WINDOWS[0].duration)} s to ${f2(V.WINDOWS[9].duration)} s`,
    `at 25 cm/s, space: ${f1(V.WINDOWS[0].window)} to ${f1(V.WINDOWS[9].window)} cm`,
    'declarative (prefrontal) + episodic (hippocampal)',
  ], { h: 0.15, froms: [3, 3, 4], from: 3 }));
  return out;
}, (l, end) => [
  lab('town', 'the town uses both mills: what happened, and where', [1.85, 0.4, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 12.4, 13.0) }),
  lab('brk', 'rivers flow one way; these projections run both ways', [0, -1.3, 2.3], { tone: 'dim', size: 'xs', alpha: end(21.8) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'sovereign-moves': moves, 'sovereign-vote': voteSet, 'toward-synthesis': rivers }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
