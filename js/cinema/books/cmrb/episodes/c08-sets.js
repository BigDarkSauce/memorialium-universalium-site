/**
 * Film c08 (book cmrb): the sets of its first four scenes (drifts, rare-events, tuned-strings, balances) for the shared dive
 * kit. Every level, tilt, prototype and turn is drawn from ./c08-values.js (js/core/cmrb art, c08-matching): the letters'
 * prototypes from the ART 1 runs, the strings' dial from the trace's share, the balances from the counting rule.
 */
import { set, lab, win, txt, cloud, trail, balanceRow, ripples, clamp01, floor, FLOOR_Y, FLOOR_TOP, easel, plinth, slab } from './c08-kit.js';
import { lantern } from '../../../../core/cinema/props.js';
import { resonanceShare } from '../../../../core/cmrb/art.js';
import { row } from '../../../../core/cmrb/c08-matching.js';
import * as V from './c08-values.js';

const { f3 } = V;
const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const FY = FLOOR_TOP;
/** A lamp on a stone post: the props lantern standing on a column, with its flame. */
const lampPost = (id, x, z, top, { height = 0.55, from } = {}) => { const L = lantern(`${id}-lamp`, { foot: [x, top, z], height, ...sh(from) }); return [...plinth(`${id}-post`, x, z, top, { radius: 0.12, ...sh(from) }), ...L.pieces, { id: `${id}-lamp-flame`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.045, points: [L.at.flame], g: 16, ...sh(from) }]; };

// =============================================== drifts =====================================================================
const STELE = [3.3, FY + 0.15 + 0.9, 1.0];
const drifts = set('dr', (l) => {
  const glow = win(l, 10.2, 11.4);
  return [
    floor('dr-floor', { pos: [0, FLOOR_Y, 0.3], size: [9.4, 0.06, 4.2] }),
    { ...ripples('sand', [-0.4, FY + 0.04, 0.3], [7.4, 0.05, 3.2], { freq: 2.2, phase: 0.0, g: 2600, to: 1, amp: 0.05 }), id: 'dr-sand0' },
    { ...ripples('sand', [-0.4, FY + 0.04, 0.3], [7.4, 0.05, 3.2], { freq: 5.0, phase: 1.3, g: 2600, from: 1, amp: 0.1, seed: 2 }), id: 'dr-sand1' },
    // the lamp stands low at the front left, clear of the grating's easel and of the corner where the Go deeper cards show
    ...lampPost('drl', -3.1, 2.05, 0.25),
    { id: 'drs-base', kind: 'slab', material: 'stone', channel: 1, tint: '#5d5751', pos: [STELE[0], FY + 0.075, STELE[2]], size: [1.3, 0.15, 0.55], g: 60, k: 0.5 },
    { id: 'drs-stele', kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: STELE, size: [1.0, 1.8, 0.32], g: 200, k: 0.6 },
    { ...txt('known', [STELE[0], STELE[1] + 0.35, STELE[2] + 0.3], { h: 0.28, font: 'serif', ink: 'chalk', to: 1 }), id: 'dr-name0' },
    { ...txt('known', [STELE[0], STELE[1] + 0.35, STELE[2] + 0.3], { h: 0.28, font: 'serif', ink: 'gold', from: 1 }), id: 'dr-name1', alpha: 0.4 + 0.6 * glow },
    { ...cloud('light', [STELE[0], STELE[1] + 0.2, STELE[2] + 0.2], [1.5, 2.2, 0.6], { g: 320, k: 1.0, from: 1 }), id: 'dr-glow' },
    { id: 'drb-board', kind: 'slab', material: 'wood', channel: 2, pos: [1.4, FY + 0.03, 0.5], size: [1.6, 0.06, 2.6], g: 120, k: 0.4, from: 2 },
    // the offset grating (solid early in its caption, bold bars on a dark board): two half-gratings of horizontal bars, offset by half a period, with no line between them, on an easel
    ...Array.from({ length: 6 }, (_, k) => ({ id: `drg-l${k}`, kind: 'bar', material: 'chalk', channel: 2, tint: '#f1ead8', a: [-3.6, -0.35 + 0.22 * k, -1.62], b: [-2.45, -0.35 + 0.22 * k, -1.62], thick: 0.07, g: 14, from: 3, delay: -1.0 })),
    ...Array.from({ length: 6 }, (_, k) => ({ id: `drg-r${k}`, kind: 'bar', material: 'chalk', channel: 2, tint: '#f1ead8', a: [-2.45, -0.24 + 0.22 * k, -1.62], b: [-1.3, -0.24 + 0.22 * k, -1.62], thick: 0.07, g: 14, from: 3, delay: -1.0 })),
    { id: 'drg-bd', kind: 'slab', material: 'stone', channel: 1, tint: '#1d1b20', pos: [-2.45, 0.2, -1.72], size: [2.7, 1.8, 0.08], g: 80, from: 3, delay: -1.0 },
    ...easel('drg-ez', { x: [-3.8, -1.1], y: [-0.7, 1.1], z: -1.72, d: 0.08, floorY: FY, from: 3 }),
    ...slab('dr-sl', [1.8, 1.55, -1.8], ['perceive: whatever is there', 'recognise: only what was learned'], { h: 0.2, from: 1, ink: 'gold' }),
    ...slab('dr-q', [1.8, 0.45, -1.8], ['patterns → symbols', 'symbols → patterns'], { h: 0.2, from: 4, ink: 'chalk' }),
  ];
}, (l, end) => [
  lab('any', 'any ripple: seen', [-1.6, FY + 0.5, 1.6], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 9.0, 9.4) }),
  lab('fam', 'a learned ripple: the stone glows', [STELE[0], STELE[1] + 1.25, STELE[2]], { tone: 'gold', size: 'sm', alpha: win(l, 10.4, 11.0, 13.2, 13.6) }),
  lab('hid', 'hidden, still recognised', [1.4, FY + 1.0, 1.9], { tone: 'light', size: 'xs', alpha: win(l, 14.6, 15.2, 17.4, 17.8) }),
  lab('gr', 'a vertical boundary known, not seen', [-2.45, 1.4, -1.6], { tone: 'gold', size: 'xs', alpha: win(l, 18.8, 19.4, 21.8, 22.2) }),
  lab('brk', 'the analogy breaks: no stone watches from outside; a category resonates with its features, and learns its pattern', [0, FY + 0.45, 2.3], { tone: 'dim', size: 'xs', alpha: win(l, 22.8, 23.4, 27.2, 27.8) }),
]);

// =============================================== rare-events ================================================================
const STRIP = { clay: -2.9, stone: 0, wax: 2.9 }; const SW = 2.2; const SD = 3.2; const SZ = 0.4; const SH = { clay: 0.08, stone: 0.12, wax: 0.1 };
const printsAt = (cx, seed, n = 5, y = FY + 0.07) => Array.from({ length: n }, (_, k) => [cx + (k % 2 ? 0.35 : -0.35), y, SZ - 1.2 + 0.55 * k + 0.08 * Math.sin(seed + k)]);
const proto = (id, w, pos, { ink = 'gold', from, to, alpha } = {}) => {
  const pts = []; w.forEach((v, i) => { if (v) pts.push([pos[0] + 0.09 * ((i % 5) - 2), pos[1] - 0.09 * (Math.floor(i / 5) - 2), pos[2]]); });
  return [
    { id: `${id}-bd`, kind: 'slab', material: 'stone', channel: 1, tint: '#26232a', pos: [pos[0], pos[1], pos[2] - 0.06], size: [0.58, 0.58, 0.05], g: 20, ...sh(from, to), ...(alpha !== undefined ? { alpha } : {}) },
    { id: `${id}-on`, kind: 'spheres', material: ink, channel: 3, radius: 0.036, points: pts, g: 30, ...sh(from, to), ...(alpha !== undefined ? { alpha } : {}) },
  ];
};
const strip = (k, material, tint, ki) => ({ id: `re-${k}`, kind: 'slab', material, channel: 1, tint, pos: [STRIP[k], FY + SH[k] / 2, SZ], size: [SW, SH[k], SD], g: 160, k: ki });
const ART_BOARD = [
  { id: 'reb-panel', kind: 'slab', material: 'stone', channel: 1, tint: '#23272e', pos: [-0.36, 0.83, -1.6], size: [3.7, 1.95, 0.04], g: 60, from: 3 },
  ...easel('reb-ez', { x: [-2.21, 1.49], y: [-0.145, 1.805], z: -1.6, d: 0.04, floorY: FY, from: 3 }),
];
const rareEvents = set('re', (l) => {
  const out = [
    floor('re-floor', { pos: [0, FLOOR_Y, 0.3], size: [9.6, 0.06, 4.4] }),
    strip('clay', 'stone', '#6e5036', 0.4), strip('stone', 'stone', '#8a857e', 0.5), strip('wax', 'wax', '#efe2c4', 0.6),
    { ...cloud('sand', [STRIP.clay, FY + 0.09, SZ - 0.3], [1.0, 0.04, 2.4], { g: 420, k: 0.9, to: 1, seed: 1 }), id: 're-p0' },
    { ...trail('sand', printsAt(STRIP.clay, 1, 5, FY + 0.09), { g: 420, jitter: 0.09, from: 1, to: 2 }), id: 're-p1' },
    { ...trail('sand', printsAt(STRIP.clay, 4, 5, FY + 0.09).map(([x, y, z]) => [x + 0.2, y, z]), { g: 420, jitter: 0.09, from: 2 }), id: 're-p2' },
    { id: 're-old', kind: 'spheres', material: 'stone', channel: 2, tint: '#b7a57f', radius: 0.07, points: printsAt(STRIP.wax, 7, 4, FY + SH.wax + 0.03).map(([x, y, z]) => [x - 0.45, y, z]), g: 80 },
    { id: 're-new', kind: 'spheres', material: 'stone', channel: 2, tint: '#7d5f2e', radius: 0.08, points: [[STRIP.wax + 0.35, FY + SH.wax + 0.03, SZ + 0.2], [STRIP.wax + 0.55, FY + SH.wax + 0.03, SZ + 0.75]], g: 30, from: 2 },
    ...lampPost('rel', STRIP.wax + SW / 2 + 0.45, SZ - 0.9, 0.55),
    { ...cloud('light', [STRIP.wax + 0.45, FY + 0.6, SZ + 0.45], [0.8, 1.6, 0.8], { g: 260, k: 0.9, from: 2 }), id: 're-beam' },
    ...ART_BOARD,
  ];
  // the ART 1 board: the prototypes learned from A-D, then with H once (a new category; the old ones unchanged)
  const y0 = 1.25; const z0 = -1.5; const gap = 0.72;
  V.RARE.after.forEach((w, j) => out.push(...proto(`re-a${j}`, w, [-1.8 + gap * j, y0, z0], { from: j < V.RARE.before.length ? 3 : 4, ink: j < V.RARE.before.length ? 'gold' : 'brass' })));
  V.RARE_REPLACE.after.forEach((w, j) => out.push(...proto(`re-r${j}`, w, [-1.8 + gap * j, y0 - 0.85, z0], { from: 5, ink: 'gold' })));
  return out;
}, (l, end) => [
  lab('c', 'wet clay: every print, soon erased', [STRIP.clay, FY + 0.3, SZ + 1.95], { tone: 'light', size: 'xs', alpha: win(l, 5.6, 6.2, 9.0, 9.4) }),
  lab('s', 'stone: stable, takes no print', [STRIP.stone, FY + 0.3, SZ + 1.95], { tone: 'light', size: 'xs', alpha: win(l, 9.8, 10.4, 13.2, 13.6) }),
  lab('w', 'wax under the lamp: the stranger\'s print sets', [STRIP.wax, FY + 0.3, SZ + 1.95], { tone: 'gold', size: 'xs', alpha: win(l, 18.6, 19.2, 22.0, 22.4) }),
  lab('a', `ART 1: ${V.RARE.before.length} categories, then H: ${V.RARE.after.length}, the first ${V.RARE.before.length} unchanged`, [-0.36, 2.05, -1.5], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 17.6, 18.0) }),
  lab('r', `no matching: ${V.RARE_REPLACE.after.length} category, rewritten by every letter (now A)`, [-0.36, -0.4, -1.4], { tone: 'ember', size: 'xs', alpha: win(l, 23.0, 23.6, 26.2, 26.6) }),
  lab('brk', 'memory is distributed weights, not a surface; the lamp is resonance, earned by matching', [STRIP.wax, FY + 0.3, SZ + 2.35], { tone: 'dim', size: 'xs', alpha: end(26.8) }),
]);

// =============================================== tuned-strings ==============================================================
const NS = 12; const SX = (i) => -2.75 + 0.5 * i; const Y0 = -1.1; const Y1 = 1.5; const EXPECT = new Set([2, 5, 6, 9]);
const RING = [9.6, 9.6 + V.RESONANT.t]; const DIAL = [4.5, 0.2, 0];
/** Seconds of resonance by scene time l (the strings ring only between RING[0] and RING[1]). */
const ringing = (l) => Math.max(0, Math.min(l, RING[1]) - RING[0]);
const stringPath = (i, l) => {
  const free = EXPECT.has(i); const live = l > RING[0] && l < RING[1] + 1.2 && free;
  const amp = live ? 0.09 * Math.exp(-Math.max(0, l - RING[1]) * 3) : 0;
  return Array.from({ length: 9 }, (_, k) => { const s = k / 8; return [SX(i) + amp * Math.sin(Math.PI * s) * Math.cos(38 * l + i), Y0 + (Y1 - Y0) * s, 0]; });
};
const tunedStrings = set('ts', (l) => {
  const turn = resonanceShare(V.TAU, ringing(l)); const xl = SX(0) - 0.4; const xr = SX(NS - 1) + 0.4;
  return [
    floor('ts-floor'),
    // the frame: two iron posts on flat feet, the strings' bars between them
    ...[xl, xr].flatMap((x, k) => [
      { id: `tsf-post${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FY, 0], b: [x, Y1 + 0.06, 0], thick: 0.08, g: 50 },
      { id: `tsf-foot${k}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, FY + 0.04, 0], size: [0.22, 0.08, 0.7], g: 20 },
    ]),
    { id: 'tsf-top', kind: 'bar', material: 'iron', channel: 1, a: [xl, Y1, 0], b: [xr, Y1, 0], thick: 0.08, g: 60 },
    { id: 'tsf-bot', kind: 'bar', material: 'iron', channel: 1, a: [xl, Y0, 0], b: [xr, Y0, 0], thick: 0.08, g: 60 },
    ...Array.from({ length: NS }, (_, i) => ({ id: `tsf-s${i}`, kind: 'tubes', material: 'brass', channel: 2, paths: [stringPath(i, l)], thick: 0.018, g: 40 })),
    // the damping hand: felt pads on a rail across the frame, over every string but the expected ones
    { id: 'tsd-rail', kind: 'bar', material: 'wood', channel: 1, a: [xl, 1.1, 0.12], b: [xr, 1.1, 0.12], thick: 0.04, g: 40, from: 1 },
    ...Array.from({ length: NS }, (_, i) => (EXPECT.has(i) ? null : { id: `tsd-f${i}`, kind: 'slab', material: 'wax', channel: 3, tint: '#cfc2a8', pos: [SX(i), 0.9, 0.12], size: [0.22, 0.36, 0.1], g: 14, from: 1 })),
    { ...trail('light', [[-5.2, 0.2, 0.6], [-4.2, 0.35, 0.5], [-3.3, 0.15, 0.4]], { g: 260, jitter: 0.2, from: 2, to: 3 }), id: 'ts-wave' },
    // the learning dial on its post
    { id: 'tsg-post', kind: 'bar', material: 'iron', channel: 1, a: [DIAL[0], FY, -0.16], b: [DIAL[0], DIAL[1], -0.16], thick: 0.05, g: 20 },
    { id: 'tsg-foot', kind: 'slab', material: 'iron', channel: 1, pos: [DIAL[0], FY + 0.03, -0.16], size: [0.4, 0.06, 0.4], g: 14 },
    { id: 'tsg-dial', kind: 'gear', material: 'brass', channel: 2, pos: DIAL, radius: 0.55, teeth: 12, angle: -2 * Math.PI * turn, g: 160 },
    { id: 'tsg-hand', kind: 'bar', material: 'iron', channel: 1, a: [DIAL[0], DIAL[1], 0.17], b: [DIAL[0] + 0.45 * Math.sin(2 * Math.PI * turn), DIAL[1] + 0.45 * Math.cos(2 * Math.PI * turn), 0.17], thick: 0.025, g: 20 },
    ...slab('ts-sl', [DIAL[0], -1.15, 0.3], [`${V.BRIEF.t} s flicker: ${f3(V.BRIEF.share)}`, `${V.RESONANT.t} s resonance: ${f3(V.RESONANT.share)}`, 'share = 1 − exp(−t/τ)'], { h: 0.16, from: 3, ink: 'gold' }),
  ];
}, (l, end) => [
  lab('exp', 'the expected notes: left free', [0, 1.9, 0], { tone: 'gold', size: 'xs', alpha: win(l, 5.8, 6.4, 13.0, 13.4) }),
  lab('ring', 'ringing: resonance', [0, -1.5, 0.3], { tone: 'gold', size: 'sm', alpha: win(l, 9.8, 10.4, 13.0, 13.4) }),
  lab('dial', 'learning turns only while they ring', [DIAL[0], 1.05, 0], { tone: 'light', size: 'xs', alpha: win(l, 13.8, 14.4, 21.8, 22.2) }),
  lab('int', 'two senses: anticipating events; reading out planned sequences (Chapter 12)', [0, 1.95, 0], { tone: 'light', size: 'xs', alpha: win(l, 23.0, 23.6, 27.2, 27.8) }),
  lab('brk', 'strings ring without learning: a real expectation is learned, and its damping is an active off-surround', [DIAL[0], -1.95, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 14.2, 14.8, 21.8, 22.2) }),
]);

// =============================================== balances ===================================================================
const REST = row({ expect: false, input: false });
const STAGES = [[0, REST], [5.0, V.ROW_BU], [9.4, V.ROW_PRIME], [13.8, V.ROW_MATCH]];
/** The cells shown at scene time l and their drawn activities (each case eases in over a second). */
export function balanceCells(l) {
  let k = 0; while (k + 1 < STAGES.length && l >= STAGES[k + 1][0]) k += 1;
  const cur = STAGES[k][1].cells; const prev = STAGES[Math.max(0, k - 1)][1].cells; const u = clamp01((l - STAGES[k][0]) / 1.0);
  return { cells: cur, xs: cur.map((c, i) => prev[i].x + (c.x - prev[i].x) * (k ? u : 1)) };
}
export const BAL_SLATE = (o = {}) => slab('bl-sl', [0, 2.15, -0.6], ['dx/dt = −A·x + (B − x)·E − (C + x)·N', 'x = (B·E − C·N)/(A + E + N)'], { h: 0.19, ink: 'gold', ...o });
const balances = set('bl', (l) => {
  const { cells, xs } = balanceCells(l);
  return [
    floor('bl-floor'),
    ...balanceRow(cells, { xs }),
    ...BAL_SLATE({ from: 1 }),
  ];
}, (l, end) => {
  const which = l < 5 ? '' : l < 9.4 ? 'input alone: 1 − 0' : l < 13.8 ? 'prototype alone: 1 − 1' : 'input and prototype: 2 − 1, 1 − 1, 0 − 1';
  return [
    lab('case', which, [l >= 18 && l < 22.4 ? 2 : -2, -1.6, 0.6], { tone: 'gold', size: 'sm', alpha: win(l, 5.4, 6.0) }),
    lab('pan', 'pans: stones from below (input), pale stones from above (prototype); iron: the off-surround', [-2.0, 1.4, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 8.8, 9.2) }),
    lab('mm', 'the input the prototype lacks: held level', [V.ROW_MATCH.cells.findIndex((c) => c.kind === 'mismatch') * 1 - 3.5, 1.15, 0], { tone: 'light', size: 'xs', alpha: win(l, 18.4, 19.0, 22.0, 22.4) }),
    lab('pr', 'pressed below rest', [-3.5, 1.15, 0], { tone: 'ember', size: 'xs', alpha: win(l, 22.8, 23.4, 26.2, 26.6) }),
    lab('brk', 'a shunting membrane saturates, and matched cells synchronise: a scale shows neither', [0, 3.05, -0.6], { tone: 'dim', size: 'xs', alpha: end(27.0) }),
  ];
});

export const SETS1 = Object.freeze({ drifts, 'rare-events': rareEvents, 'tuned-strings': tunedStrings, balances });
