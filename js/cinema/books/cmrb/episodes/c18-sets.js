/**
 * Film c18 (book cmrb): the first four scenes as sets for the shared dive kit (a scene is a list of pieces at a moment; the kit
 * derives grains and solid bodies): the hearth house, the two worn paths, the lantern carried back, the village bell. Levels,
 * paths and lights move by js/core/cmrb (cogem, c18-feeling); every printed number comes from ./c18-values.js.
 */
import { ownSet as set, lab, win, floor, FLOOR_Y, house, HX, plaque, plaqueOn, lantern, bellIn as bell, slateUp as slate, curve, ids, clamp, clamp01, flame, cloud, txt, balanceHung as balance, boardBehind, FT } from './c18-kit.js';
import { sampleAt } from '../../../../core/cmrb/gate.js';
import * as V from './c18-values.js';

const { f3 } = V;

// =============================================== hearth-house ============================================================
const PLQ_Y = 2.15; const PLQ_Z = -0.7;
const hearthHouse = set('hh', (l) => {
  const thirst = win(l, 25.8, 27.0);
  return [
    floor('hh-floor'),
    ...house('hh', { loaf: win(l, 4.8, 5.8), glow: 0.25 + 0.75 * win(l, 9.0, 10.4), level: 0.35 + 0.35 * win(l, 9.0, 11.0), set: win(l, 13.4, 14.6), door: win(l, 17.6, 19.4) }),
    ...plaque('hh-p0', [HX.window, PLQ_Y, PLQ_Z], 'object', { from: 1 }),
    ...plaque('hh-p1', [HX.hearth, PLQ_Y, PLQ_Z], 'value', { from: 1 }),
    ...plaque('hh-p2', [HX.table, PLQ_Y, PLQ_Z], 'object-value', { from: 3 }),
    ...plaque('hh-p3', [HX.door, PLQ_Y, PLQ_Z], 'action', { from: 4 }),
    ...plaque('hh-p4', [HX.hearth, -1.55, 0.75], 'drive: hunger', { h: 0.17, from: 2 }),
    // a second hearth (thirst) for the break: several drives compete for one table
    { id: 'hh-h2', kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [-4.6, -1.5, 0.6], size: [0.7, 0.8, 0.6], g: 40, from: 6, alpha: thirst },
    ...(thirst > 0.05 ? [{ id: 'hh-f2', ...flame([-4.6, -1.05, 0.6], { g: 160, h: 0.5, w: 0.16, from: 6 }) }] : []),
  ];
}, (l, end) => [
  lab('w', 'temporal cortex', [HX.window, -0.45, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 21.0, 21.6) }),
  lab('h', 'amygdala', [HX.hearth, 1.25, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 5.6, 6.2, 21.0, 21.6) }),
  lab('c', 'hypothalamus', [HX.hearth - 1.3, -1.0, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 21.0, 21.6) }),
  lab('t', 'orbitofrontal cortex', [HX.table, -0.2, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 13.6, 14.2, 21.0, 21.6) }),
  lab('d', 'motor cortex, cerebellum', [HX.door, 1.05, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 17.8, 18.4, 21.0, 21.6) }),
  lab('loop', 'object → value → object-value → object: one loop', [0, 3.05, 0], { tone: 'gold', size: 'sm', alpha: win(l, 21.6, 22.2, 25.4, 25.8) }),
  lab('brk', 'other hearths, thirst and fear, compete for the same table', [-2.0, 3.2, 0.2], { tone: 'dim', size: 'xs', alpha: end(26.4) }),
]);

// =============================================== two-bridges =============================================================
const GY = FLOOR_Y + 0.08;
const ROOM = Object.freeze({ window: [-3.2, GY, 0.9], hearth: [0, GY, -0.9], table: [3.2, GY, 0.9], other: [3.2, GY, -1.6] });
const trialsAt = (l) => (l < 9 ? 0 : clamp(Math.floor((l - 9) / 1.5) + 1, 1, 6));
const band = (id, a, b, w, o = {}) => ({ id, kind: 'band', material: 'chalk', channel: 2, path: [[a[0], GY + 0.15, a[2]], [(a[0] + b[0]) / 2, GY + 0.15, (a[2] + b[2]) / 2 + 0.25], [b[0], GY + 0.15, b[2]]], width: Math.max(0.05, w), flat: true, g: 90, ...o });
const twoBridges = set('tb', (l) => {
  const n = trialsAt(l); const p = V.PAIR_STEPS[n]; const recall = l > 21.4;
  const lit = (k) => ({ window: l > 0.6 ? 1 : 0, hearth: (l > 9 && l < 21) || (recall && p.after.v > 0.3) || l > 25.6 ? 1 : 0, table: (l > 13.2 && l < 21) || (recall && p.fires[0]) ? 1 : 0 })[k];
  // seen from above, a stand's foot under the letters is drawn over them: the plaque stands on two rods outside its words
  const room = (k, label) => [
    { id: `tb-${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5f5852', pos: ROOM[k], size: [1.6, 0.16, 1.1], g: 50 },
    ...plaqueOn(`tb-p${k}`, [ROOM[k][0], GY + 0.55, ROOM[k][2] - 0.75], label, { h: 0.2, rods: 'ends', w: 1.75 }),
  ];
  return [
    floor('tb-floor', { size: [12, 0.06, 6], pos: [0, FLOOR_Y, 0] }),
    ...room('window', 'window'), ...room('hearth', 'hearth'), ...room('table', 'table'),
    { id: 'tb-other', kind: 'slab', material: 'stone', channel: 1, tint: '#3c3833', pos: ROOM.other, size: [1.3, 0.14, 0.9], g: 40 },
    { id: 'tb-loaf', kind: 'spheres', material: 'gold', channel: 3, radius: 0.16, points: [[ROOM.window[0] - 0.2, GY + 0.2, ROOM.window[2]], [ROOM.window[0] + 0.15, GY + 0.2, ROOM.window[2] + 0.1]], g: 30, alpha: lit('window') },
    ...(lit('hearth') ? [{ id: 'tb-fire', ...flame([ROOM.hearth[0], GY + 0.1, ROOM.hearth[2]], { g: 300, h: 0.9, w: 0.3 }) }] : []),
    { id: 'tb-plates', kind: 'spheres', material: 'glass', channel: 3, radius: 0.13, points: [[ROOM.table[0] - 0.35, GY + 0.2, ROOM.table[2]], [ROOM.table[0] + 0.35, GY + 0.2, ROOM.table[2]]], g: 24, alpha: lit('table') },
    band('tb-r', ROOM.window, ROOM.hearth, 0.06 + 0.5 * p.w[0]),
    band('tb-i', ROOM.hearth, ROOM.table, 0.06 + 0.5 * p.z[0]),
    band('tb-u', ROOM.hearth, ROOM.other, 0.03 + 0.5 * p.z[1], { tint: '#9a9389' }),
    ...slate('tb-sl', [0, GY + 1.25, -2.4], [
      { text: `pairings ${n}   ·   window → hearth  w = ${f3(p.w[0])}` },
      { text: `hearth → table  z = ${f3(p.z[0])}   ·   unused table ${f3(p.z[1])}` },
      { text: `bell alone: hearth ${f3(p.after.v)}, table ${f3(p.after.ov[0])} ${p.fires[0] ? '≥' : '<'} 1.2` },
    ], { h: 0.22 }),
  ];
}, (l, end) => [
  lab('cr', 'conditioned reinforcer path', ([-1.7, GY + 0.35, 0.4]).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: end(9.4) }),
  lab('in', 'incentive path', [1.8, GY + 0.35, 0.4], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
  lab('un', 'unused table: its path fades', [3.2, GY + 0.35, -1.95], { tone: 'light', size: 'xs', alpha: end(17.4) }),
  lab('set', 'emotional set: hunger alone primes every table it has learned', [0, GY + 0.4, 1.9], { tone: 'light', size: 'xs', alpha: end(25.8) }),
  lab('brk', 'stone only deepens; these weights also shrink where tables stay dark', [0, GY + 0.4, 2.45], { tone: 'dim', size: 'xs', alpha: end(18.0) }),
]);

// =============================================== lantern-back ============================================================
const WIN = [-3.2, 0.3, 0]; const TBX = -0.2; const SILL_Y = WIN[1] - 0.98 + 0.03; const SILL_X = (WIN[0] - 1.17 - 1.55) / 2; const SILL_W = -1.55 - (WIN[0] - 1.17); const RUN_T = (l) => clamp((l - 4.8) * 1.6, 0, 40);
const lanternBack = set('lb', (l) => {
  const t = RUN_T(l); const x1 = sampleAt(V.BLOCK_RUN, 'x1', t); const x2 = sampleAt(V.BLOCK_RUN, 'x2', t);
  const carry = clamp01((l - 0.6) / 3.4); const lx = TBX + (WIN[0] + 1.25 - TBX) * carry; const ly = -0.94 + (SILL_Y + 0.94) * carry + 1.1 * Math.sin(Math.PI * carry);
  const empty = win(l, 30.2, 31.2);
  const mapX = (u) => 1.5 + (u / 40) * 3.4; const mapY = (y) => -0.55 + 2.0 * y;
  return [
    floor('lb-floor'),
    { id: 'lb-wgl', kind: 'slab', material: 'glass', channel: 3, pos: [WIN[0], WIN[1], -0.3], size: [2.2, 1.9, 0.04], g: 60, k: 0.4 },
    ...[[[-1.12, -0.98], [1.12, -0.98]], [[-1.12, 0.98], [1.12, 0.98]], [[-1.12, FT - WIN[1]], [-1.12, 0.98]], [[1.12, FT - WIN[1]], [1.12, 0.98]]].map(([a, b], i) => ({ id: `lb-wf${i}`, kind: 'bar', material: 'iron', channel: 1, a: [WIN[0] + a[0], WIN[1] + a[1], -0.22], b: [WIN[0] + b[0], WIN[1] + b[1], -0.22], thick: 0.05, g: 24 })),
    { id: 'lb-sill', kind: 'slab', material: 'stone', channel: 1, tint: '#6a625a', pos: [SILL_X, SILL_Y - 0.03, 0.15], size: [SILL_W, 0.06, 0.64], g: 40 },
    { id: 'lb-loaf', kind: 'spheres', material: 'gold', channel: 3, radius: 0.08 + 0.4 * x1, points: [[WIN[0] - 0.5, SILL_Y + 0.08 + 0.4 * x1, 0.1]], g: 40, alpha: 1 - empty },
    { id: 'lb-rival', kind: 'spheres', material: 'glass', channel: 3, radius: 0.08 + 0.4 * x2, points: [[WIN[0] + 0.5, SILL_Y + 0.08 + 0.4 * x2, 0.1]], g: 40, alpha: 1 - empty },
    { id: 'lb-table', kind: 'slab', material: 'stone', channel: 1, tint: '#8a7a64', pos: [TBX, -1.0, 0.3], size: [1.6, 0.12, 0.8], g: 50 },
    ...[[-0.7, 0], [0.7, 0]].map(([dx], i) => ({ id: `lb-tl${i}`, kind: 'bar', material: 'iron', channel: 1, a: [TBX + dx, -1.05, 0.3], b: [TBX + dx, FLOOR_Y + 0.04, 0.3], thick: 0.04, g: 12 })),
    ...lantern('lb-ln', [lx, ly, 0.3], { fl: 1 }).map((q) => (carry > 0 && carry < 1 ? { ...q, float: 'the lantern carried in an arc from the table to the window sill' } : q)),
    ...boardBehind('lb-pb', { x: [1.25, 5.15], y: [-0.8, 1.05], z: 0.02, from: 1 }),
    { id: 'lb-ax', kind: 'tubes', material: 'iron', channel: 1, paths: [[[mapX(0), mapY(0.7), 0.1], [mapX(0), mapY(0), 0.1], [mapX(40), mapY(0), 0.1]]], thick: 0.02, straight: true, g: 40, from: 1 },
    curve('lb-c1', (u) => sampleAt(V.BLOCK_RUN, 'x1', u), { x0: 0, x1: Math.max(0.05, t), n: 40, map: (u, y) => [mapX(u), mapY(y), 0.12], material: 'brass', thick: 0.03, from: 1 }),
    curve('lb-c2', (u) => sampleAt(V.BLOCK_RUN, 'x2', u), { x0: 0, x1: Math.max(0.05, t), n: 40, map: (u, y) => [mapX(u), mapY(y), 0.12], material: 'chalk', thick: 0.03, from: 1 }),
    { id: 'lb-th', kind: 'bar', material: 'rust', channel: 1, a: [mapX(0), mapY(V.BLOCK_THETA), 0.1], b: [mapX(40), mapY(V.BLOCK_THETA), 0.1], thick: 0.012, g: 30, from: 1 },
    ...slate('lb-sl', [0.6, 2.35, -0.6], [
      { text: 'dx₁/dt = −x₁ + (1 − x₁)(1 + 4d) − x₁', from: 2 },
      { text: 'rest, d = x₁:  4x₁² − x₁ − 1 = 0', from: 3 },
      { text: `x₁ = (1 + √17)/8 = ${f3(V.BLOCK.x1)}`, from: 3 },
      { text: `x₂ = 1/(3 + 4x₁) = ${f3(V.BLOCK.x2)} < 0.25`, from: 4 },
    ], { h: 0.21, from: 2 }),
  ];
}, (l, end) => {
  const t = RUN_T(l);
  return [
    lab('x1', `valued cue ${f3(sampleAt(V.BLOCK_RUN, 'x1', t))}`, [WIN[0] - 0.55, WIN[1] + 0.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 30.0, 30.4) }),
    lab('x2', `rival cue ${f3(sampleAt(V.BLOCK_RUN, 'x2', t))}`, [WIN[0] + 0.5, SILL_Y - 0.35, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 30.0, 30.4) }),
    lab('eq', 'equal at first: the loop has not yet closed', [3.2, 1.25, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.6, 6.2, 8.6, 9.0) }),
    lab('th', 'sampling threshold 0.25', [4.2, -0.25, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 17.4, 18.0, 25.2, 25.6) }),
    lab('nf', `no loop: ${f3(V.BLOCK0.x1)} and ${f3(V.BLOCK0.x2)}, both above 0.25`, [3.2, 1.25, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
    lab('res', 'temporal → amygdala → orbitofrontal → temporal: a resonance', [0, -1.55, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 25.8, 26.4, 29.6, 30.0) }),
    lab('brk', 'an empty window: the lantern lights nothing; feedback only primes', [WIN[0] + 0.6, -1.15, 0.6], { tone: 'dim', size: 'xs', alpha: end(30.6) }),
  ];
});

// =============================================== village-bell ============================================================
const HOUSES = [-4.4, -2.6, 2.6, 4.4];
const villageBell = set('vb', (l) => {
  const cart = clamp01((l - 0.6) / 3.6); const ring = win(l, 13.2, 13.8); const sw = 0.35 * Math.sin(5 * l) * ring;
  const open = win(l, 17.4, 18.8); const scale = win(l, 22.0, 23.0);
  const out = [floor('vb-floor', { size: [12, 0.06, 5] })];
  HOUSES.forEach((x, i) => {
    out.push({ id: `vb-h${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, -1.2, -0.6], size: [1.4, 1.4, 1.0], g: 60 });
    out.push({ id: `vb-r${i}`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[x - 0.8, -0.5, -0.1], [x, 0.15, -0.1], [x + 0.8, -0.5, -0.1]]], thick: 0.05, straight: true, g: 30 });
    out.push({ id: `vb-s${i}`, kind: 'slab', material: 'iron', channel: 2, pos: [x - 0.25 - 0.12 * open, -1.05, -0.08 + 0.2 * open], rot: [0, -1.2 * open, 0], size: [0.32, 0.45, 0.04], g: 24 });
    out.push({ id: `vb-g${i}`, kind: 'slab', material: 'gold', channel: 3, pos: [x - 0.25, -1.05, -0.1], size: [0.28, 0.4, 0.02], g: 20, alpha: open });
  });
  out.push({ id: 'vb-tower', kind: 'slab', material: 'stone', channel: 1, tint: '#5f5852', pos: [0, -0.4, -0.8], size: [1.0, 3.0, 0.9], g: 90 });
  out.push(...[-0.47, 0.47].map((dx, i) => ({ id: `vb-post${i}`, kind: 'bar', material: 'iron', channel: 1, a: [dx, 1.1, -0.4], b: [dx, 2.3, -0.4], thick: 0.05, g: 20 })));
  out.push({ id: 'vb-cap', kind: 'slab', material: 'stone', channel: 1, tint: '#5f5852', pos: [0, 2.4, -0.6], size: [1.2, 0.18, 0.9], g: 40 });
  out.push(...bell('vb-bell', [0, 2.15, -0.4], { r: 0.36, swing: sw }));
  out.push({ id: 'vb-cart', kind: 'slab', material: 'stone', channel: 1, tint: '#8a7a64', pos: [-6 + 4.6 * cart, -1.45, 1.2], size: [1.2, 0.5, 0.7], g: 40 });
  out.push({ id: 'vb-wh', kind: 'gear', material: 'iron', channel: 2, pos: [-6.4 + 4.6 * cart, -1.75, 1.6], radius: 0.3, teeth: 12, angle: -6 * cart, thick: 0.08, g: 60 });
  out.push(...slate('vb-sl', [0, 3.3, -1.35], [
    { text: `shock 2 → 3:  net ${f3(V.UNBLOCK.up)}   more fear`, from: 1 },
    { text: `shock 2 → 1:  net ${f3(V.UNBLOCK.down)}   relief`, from: 1 },
    { text: 'equal novelty, opposite sign', from: 2 },
  ], { h: 0.21, from: 1, to: 3 }));
  out.push(...slate('vb-s2', [0, 3.3, -1.35], [
    { text: 'expectation mismatched → arousal to all', from: 3 },
    { text: 'every recent cue searched, then relearned', from: 4 },
  ], { h: 0.21, from: 3 }));
  if (scale > 0.02) out.push(...balance('vb-bal', 2.0, 0.35 * scale, { L: 0.6, top: -0.9, z: 0.85, from: 5 }));
  return out;
}, (l, end) => [
  lab('us2', 'the cart: a changed shock (US2)', [-2.4, -0.75, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 3.6, 4.2, 12.6, 13.0) }),
  lab('ring', 'nonspecific arousal: heard by every house', [0, 1.3, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 13.6, 14.2, 21.0, 21.4) }),
  lab('open', 'recent cues reopened', [3.5, -0.1, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 18.0, 18.6, 21.0, 21.4) }),
  lab('brk', 'no watchman decides: a tipping scale, a mismatch, rings by itself', [2.0, -1.95, 1.0], { tone: 'dim', size: 'xs', alpha: end(22.4) }),
]);

export const SETS1 = Object.freeze({ 'hearth-house': hearthHouse, 'two-bridges': twoBridges, 'lantern-back': lanternBack, 'village-bell': villageBell });
export { txt, cloud };
