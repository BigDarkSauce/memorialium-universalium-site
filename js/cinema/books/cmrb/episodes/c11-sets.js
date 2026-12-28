/**
 * Film c11 (book cmrb): the first five scenes as sets for the shared dive kit (a scene is a list of pieces at a moment; the
 * kit derives grains and solid bodies). The millraces move by the dipole run of the COVERAGE set (js/core/cmrb/dipole.js
 * simulate), the gauges by its steady values, and every printed number comes from ./c11-values.js.
 */
import { set, lab, win, ease, txt, slateOn, trail, cloud, floor, FLOOR_Y, FT, millraces, cistern, bridgeOn, torch, pedestal, easel, shelf } from './c11-kit.js';
import { integral, at } from './c04-parts.js';
import * as V from './c11-values.js';

const { f3, f2 } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const shotOf = (l, ats) => { let k = 0; ats.forEach((a, i) => { if (l >= a) k = i; }); return k; };

// =============================================== comet-tail ================================================================
const TORCH_X = [-4.2, -1.8, 0.8, 0.8, 2.6, 2.6];
const TY = -0.75; const FLAME_Y = TY + 0.9;
const STILL = [4.3, TY, 0];
const ring = (c, r, n = 14) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((2 * Math.PI * i) / n), c[1] + r * Math.sin((2 * Math.PI * i) / n), c[2] + 0.05]);
const sketch = (c, r, n = 18) => [Array.from({ length: n + 1 }, (_, i) => [c[0] + r * Math.cos((2 * Math.PI * i) / n), c[1] + 0.8 * r * Math.sin((2 * Math.PI * i) / n), c[2]])];
const TZ = -0.6; // torches burn in iron brackets on the wall (its face at z -0.85); the sketch is chalked on the wall itself
const SKETCH = [-2.4, FLAME_Y + 0.2, -0.84];
const sconce = (p, x, o = {}) => [
  ...torch(p, [x, TY, TZ], o),
  { id: `${p}-arm`, kind: 'bar', material: 'iron', channel: 1, a: [x, TY + 0.35, TZ], b: [x, TY + 0.35, -0.85], thick: 0.035, g: 12, ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}) },
];

const cometTail = set('ct', () => [
  floor('ct-floor'),
  { id: 'ct-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#2c2833', pos: [0, 0.3, -0.9], size: [12, 4.4, 0.1], g: 260, k: 0.35 },
  ...TORCH_X.flatMap((x, k) => sconce(`ct-t${k}`, x, { from: k, to: k + 1 })),
  ...sconce('ct-still', STILL[0]),
  { id: 'ct-ring', kind: 'spheres', material: 'gold', channel: 3, radius: 0.045, points: ring([STILL[0], FLAME_Y + 0.2, TZ], 0.5), g: 60, float: 'the outline the still torch holds, drawn in light round its flame' },
  ...[1, 2, 3].map((k) => ({ id: `ct-emb${k}`, ...trail('ember', [[TORCH_X[0], FLAME_Y + 0.15, TZ + 0.05], [TORCH_X[k] - 0.25, FLAME_Y + 0.15, TZ + 0.05]], { g: 520, jitter: 0.5, from: k, to: k + 1 }) })),
  { id: 'ct-ash', ...trail('ash', [[TORCH_X[0], FLAME_Y + 0.1, TZ + 0.05], [TORCH_X[3], FLAME_Y + 0.1, TZ + 0.05]], { g: 420, jitter: 0.45, from: 4 }) },
  { id: 'ct-wind', ...cloud('smoke', [TORCH_X[4] - 1.4, FLAME_Y + 0.2, TZ + 0.2], [2.0, 0.9, 0.6], { g: 300, from: 4, to: 5 }) },
  { id: 'ct-sk3', kind: 'tubes', material: 'chalk', channel: 2, paths: sketch(SKETCH, 0.42), thick: 0.02, g: 50, from: 3, to: 4, alpha: 0.25 },
  { id: 'ct-sk5', kind: 'tubes', material: 'chalk', channel: 2, paths: sketch(SKETCH, 0.42), thick: 0.025, g: 70, from: 5 },
], (l, end) => [
  lab('mv', 'a moving torch', [TORCH_X[shotOf(l, [0, 5.0, 9.6, 14.2, 18.8, 23.4])], TY - 0.35, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 22.0, 22.6) }),
  lab('st', 'a torch standing still, its outline held', [STILL[0] - 0.4, FLAME_Y + 1.05, 0], { tone: 'gold', size: 'xs', alpha: win(l, 2.4, 3.0, 9.0, 9.6) }),
  lab('tail', 'boundary comet tail', [-1.6, FLAME_Y + 0.85, 0.2], { tone: 'ember', size: 'sm', alpha: win(l, 6.0, 6.6, 18.2, 18.8) }),
  lab('lost', 'a later sketch: blotted out', [SKETCH[0], SKETCH[1] - 0.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 15.2, 15.8, 18.2, 18.8) }),
  lab('wind', 'reset follows only the mover', [TORCH_X[4] - 1.4, FLAME_Y + 1.0, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 19.8, 20.4, 23.0, 23.6) }),
  lab('kept', 'the still outline is spared', [STILL[0] - 0.4, FLAME_Y - 1.0, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 20.4, 21.0, 26.4, 27.0) }),
  lab('clear', 'the sketch reads again', [SKETCH[0], SKETCH[1] - 0.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 24.4, 25.0) }),
  lab('brk', 'embers cool by themselves; a boundary is held by feedback and cut by inhibition', [0, 2.35, 0], { tone: 'dim', size: 'xs', alpha: end(27.0) }),
]);

// =============================================== feedback-keeps ============================================================
const MAG = [-2.7, -0.5, 0];
const magnetPath = [[-0.8, 1.2, 0], [-0.8, 0.0, 0], [-0.55, -0.6, 0], [0, -0.8, 0], [0.55, -0.6, 0], [0.8, 0.0, 0], [0.8, 1.2, 0]];
const filings = (j, n) => {
  const arc = j % 5; const u = (Math.floor(j / 5) + 0.5) / Math.ceil(n / 5); const hgt = 0.25 + 0.22 * arc;
  return [MAG[0] - 0.8 + 1.6 * u, MAG[1] + 1.3 + hgt * Math.sin(Math.PI * u), -0.09 + 0.02 * Math.sin(j)];
};
const BAR_Y = -1.15; const BAR_X = 0.3; const MS = 1 / 110; const MZ = 0.12; // the magnet stands in front of the card on a rising jack

const feedbackKeeps = set('fk', (l) => {
  const lift = 0.9 * ease((l - 5.0) / 1.6);
  return [
    floor('fk-floor'),
    { id: 'fk-mag-body', kind: 'tubes', material: 'iron', channel: 1, paths: [magnetPath], pos: [MAG[0], MAG[1] + lift, MZ], thick: 0.14, g: 160 },
    { id: 'fk-mag-capL', kind: 'slab', material: 'iron', channel: 2, tint: '#8a2f2a', pos: [MAG[0] - 0.8, MAG[1] + 1.2 + lift, MZ], size: [0.32, 0.18, 0.32], g: 50 },
    { id: 'fk-mag-capR', kind: 'slab', material: 'iron', channel: 2, pos: [MAG[0] + 0.8, MAG[1] + 1.2 + lift, MZ], size: [0.32, 0.18, 0.32], g: 50 },
    ...pedestal('fk-jack', MAG[0], MZ, MAG[1] - 0.8 - 0.145 + lift, { radius: 0.1 }),
    { id: 'fk-card-sheet', kind: 'slab', material: 'stone', channel: 1, tint: '#d8cfbd', pos: [MAG[0], MAG[1] + 1.3, -0.15], size: [2.4, 1.6, 0.04], g: 100, k: 0.5 },
    ...easel('fk-card-ez', { x: [MAG[0] - 1.2, MAG[0] + 1.2], y: [MAG[1] + 0.5, MAG[1] + 2.1], z: -0.15, d: 0.04 }),
    { id: 'fk-fil', kind: 'cloud', material: 'ash', body: false, g: 420, k: 0.9, points: filings },
    ...slateOn('fk-sl', [2.3, 1.0, -0.3], [
      `left alone:   ${f2(V.HYST)} ms`,
      `rebound reset:  ${f2(V.REAL50.T)} ms`,
      'gate: z → AB/(A + S); held steady,',
      'a gate is a fixed weight: old results stand',
      'form V1 → V2 → V4 · motion V1 → MT → MST',
    ], { h: 0.19, froms: [2, 2, 3, 3, 4], from: 2 }),
    ...shelf('fk-bars', { x: [BAR_X - 0.15, BAR_X + 3.3], ys: [BAR_Y - 0.1, BAR_Y - 0.5], z: 0.2, d: 0.22, top: BAR_Y - 0.05, from: 2 }),
    { id: 'fk-bars-held', kind: 'slab', material: 'iron', channel: 2, pos: [BAR_X + (V.HYST * MS) / 2, BAR_Y, 0.2], size: [V.HYST * MS, 0.2, 0.22], g: 60, from: 2 },
    { id: 'fk-bars-cut', kind: 'slab', material: 'gold', channel: 2, pos: [BAR_X + (V.REAL50.T * MS) / 2, BAR_Y - 0.4, 0.2], size: [V.REAL50.T * MS, 0.2, 0.22], g: 40, from: 2 },
  ];
}, (l, end) => [
  lab('loop', 'positive feedback: choose the strongest, then keep it', [MAG[0], 2.55, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 9.0, 9.6) }),
  lab('stay', 'magnet lifted: the filings stay put', [MAG[0], -0.85, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 6.8, 7.4, 13.2, 13.8) }),
  lab('bh', 'held by hysteresis', [BAR_X + (V.HYST * MS) + 0.3, BAR_Y, 0.3], { tone: 'light', size: 'xs', alpha: end(10.6), align: 'left' }),
  lab('br', 'cut by the rebound', [BAR_X + (V.REAL50.T * MS) + 0.3, BAR_Y - 0.4, 0.3], { tone: 'gold', size: 'xs', alpha: end(10.8) }),
  lab('names', 'BCS · LAMINART · SMART all keep their groupings by feedback', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: win(l, 2.0, 2.6, 8.6, 9.2) }),
  lab('emb', 'Embedding Constraint: a part must work inside the whole, moving world', [0.8, -1.95, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 22.6, 23.2) }),
]);

// =============================================== crosswise =================================================================
const RUN = V.COV_RUN; const CUM_H = integral(RUN, 'T1'); const CUM_V = integral(RUN, 'T2');
const simT = (l) => clamp(l / 2, 0, 16);
export const millracesAt = (prefix, t, o = {}) => millraces(prefix, {
  yH: at(RUN, 'y1', t), yV: at(RUN, 'y2', t), net: at(RUN, 'net', t),
  aH: -1.2 * at(CUM_H, 'cum', t), aV: 1.2 * at(CUM_V, 'cum', t), jOn: at(RUN, 'J', t) > 0 ? 1 : 0, ...o,
});

const crosswise = set('cw', (l) => [
  floor('cw-floor'),
  ...millracesAt('cw', simT(l)),
  ...slateOn('cw-sl', [0, 2.35, -0.9], [
    '1  tonic arousal (end-cut cells)',
    '2  habituative gates',
    '3  perpendicular opponents',
    '4  rectified outputs',
  ], { h: 0.28, froms: [1, 2, 3, 5], from: 1 }),
], (l, end) => {
  const t = simT(l); const net = at(RUN, 'net', t);
  return [
    lab('h', `horizontal: z = ${f3(at(RUN, 'y1', t))}`, [-4.4, 0.3, 0.3], { tone: 'ember', size: 'sm', alpha: end(2.0) }),
    lab('v', `vertical: z = ${f3(at(RUN, 'y2', t))}`, [4.4, 0.3, 0.3], { tone: 'light', size: 'sm', alpha: end(2.4) }),
    lab('net', `net ${f3(net)}  ${net > 0.005 ? '(horizontal wins)' : net < -0.005 ? '(vertical rebounds)' : '(balanced)'}`, [0, 0.85, 0.3], { tone: net < -0.005 ? 'light' : 'gold', size: 'sm', alpha: end(3.0) }),
    lab('J', at(RUN, 'J', t) > 0 ? 'extra stream J: the horizontal edge' : 'J shut: the edge has moved on', [-4.9, -2.15, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 3.6, 4.2, 29.0, 29.6) }),
    lab('brk', 'synapses gate by multiplying; channels inhibit; no water is pushed', [0, -1.75, 0.8], { tone: 'dim', size: 'xs', alpha: end(27.4) }),
  ];
});

// =============================================== rebound-law ===============================================================
const C = V.COV; const I = V.COVERAGE.I; const IJ = V.COVERAGE.I + V.COVERAGE.J;
const GH = [-3.6, FLOOR_Y + 0.02, 0]; const GV = [-1.8, FLOOR_Y + 0.02, 0];
const levelY = (lv) => GH[1] + 0.12 + lv * (1.4 - 0.24);
const RL = [0.4, 4.8, 9.0, 13.2, 17.4, 21.6, 25.8];

const reboundLaw = set('rl', (l) => {
  const hLv = C.y2 + (C.y1 - C.y2) * ease((l - 13.2) / 1.4);
  return [
    floor('rl-floor'),
    ...cistern('rl-h', GH, hLv), ...cistern('rl-v', GV, C.y2),
    // brass marks pinned to the horizontal cistern's left wall (its face at GH - 0.7), one per drained level
    ...V.COV_J.map((d, k) => ({ id: `rl-h-m${k}`, kind: 'bar', material: 'brass', channel: 1, a: [GH[0] - 1.0, levelY(d.y1), 0.4], b: [GH[0] - 0.71, levelY(d.y1), 0.4], thick: 0.02, g: 12, from: 6 })),
    { id: 'rl-jp-pipe', kind: 'tubes', material: 'brass', channel: 1, paths: [[[GH[0] - 1.25, FT, 0.2], [GH[0] - 1.25, 0.6, 0.2], [GH[0] - 0.4, 0.6, 0.2], [GH[0] - 0.3, -0.2, 0.2]]], thick: 0.05, g: 50, straight: true, alpha: win(l, 13.2, 13.8, 21.6, 22.2) },
    ...slateOn('rl-sl', [2.35, 0.55, -0.3], [
      'dz/dt = A(B − z) − S·z',
      'rest: 0 = AB − (A + S)·z  ⇒  z = AB/(A + S)',
      `vertical, S = I = ${I}:  z = ${f3(C.y2)}`,
      `horizontal, S = I + J = ${IJ}:  z = ${f3(C.y1)}`,
      `J on:  ${IJ} × ${f3(C.y1)} = ${f3(C.T1)}  >  ${I} × ${f3(C.y2)} = ${f3(C.T2)}`,
      `J off:  ${I} × ${f3(C.y1)} = ${f3(I * C.y1)}  <  ${f3(I * C.y2)}:`,
      `rebound ${f3(C.rebound)}`,
      `J = 2: ${f3(V.COV_J[1].rebound)}   J = 4: ${f3(V.COV_J[2].rebound)}`,
    ], { h: 0.165, froms: [0, 1, 2, 3, 4, 5, 5, 6], from: 0 }),
  ];
}, (l, end) => [
  lab('h', 'horizontal', [GH[0], 0.0, 0.6], { tone: 'ember', size: 'xs', alpha: end(1.6) }),
  lab('v', 'vertical', [GV[0], 0.0, 0.6], { tone: 'light', size: 'xs', alpha: end(1.8) }),
  lab('refill', 'A(B − z): refill toward B', [-2.7, 1.25, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 8.4, 9.0) }),
  lab('drain', 'S·z: drain by use', [-2.7, 0.9, 0], { tone: 'light', size: 'xs', alpha: win(l, 2.4, 3.0, 8.4, 9.0) }),
  lab('marks', 'drained levels for J = 1, 2, 4', [GH[0] - 0.3, -2.25, 0.6], { tone: 'gold', size: 'xs', alpha: end(26.8) }),
  lab('ratio', `rebound / ON response = I / A = ${f3(C.ratio)}`, [2.35, -1.55, -0.3], { tone: 'gold', size: 'xs', alpha: win(l, RL[5] + 1.2, RL[5] + 1.8, RL[6] - 0.2, RL[6] + 0.4) }),
]);

// =============================================== reset-blade ===============================================================
const B1 = { x0: -3.4, x1: 1.4, y: 0.0, z: 0.4 }; const B2 = { x0: -1.4, x1: 3.6, y: 0.45, z: -1.6 };
const BLADES = [-2.6, -1.6, -0.6, 0.4];
const resetBlade = set('rb', (l) => {
  const back = win(l, 26.4, 27.8);
  const load = 1 - win(l, 9.4, 10.6) + back; const raise = win(l, 13.8, 15.4) * (1 - back); const cut = win(l, 18.2, 20.2) * (1 - back);
  return [
    floor('rb-floor'),
    ...bridgeOn('rb-1', { ...B1, load: clamp(load, 0, 1), raise, cut, blades: BLADES }),
    ...bridgeOn('rb-2', { ...B2, load: 1 }),
  ];
}, (l, end) => [
  lab('b1', 'bridge one: a horizontal boundary', [B1.x0 + 0.4, 1.0, B1.z], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 9.0, 9.6) }),
  lab('b2', 'bridge two: its input still on', [B2.x1 - 0.6, 1.45, B2.z], { tone: 'light', size: 'xs', alpha: win(l, 2.2, 2.8, 9.0, 9.6) }),
  lab('loop', 'posts pull on each other: bipole ⇄ hypercomplex', [-1.0, -1.2, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 9.0, 9.6) }),
  lab('off', 'load gone: horizontal input off', [-1.0, -1.2, 0.8], { tone: 'ember', size: 'xs', alpha: win(l, 10.0, 10.6, 13.6, 14.2) }),
  lab('up', 'vertical rebound: blades rise', [-1.0, 1.25, 0.6], { tone: 'gold', size: 'sm', alpha: win(l, 14.6, 15.2, 21.8, 22.4) }),
  lab('cut', 'bipoles inhibited: the grouping collapses', [-1.0, -1.2, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 19.0, 19.6, 25.8, 26.4) }),
  lab('keep', 'untouched', [B2.x1 - 0.4, 1.45, B2.z], { tone: 'gold', size: 'xs', alpha: win(l, 22.8, 23.4, 26.0, 26.6) }),
  lab('brk', 'input back: the bridge re-forms at once; ropes never do that', [0, 2.2, 0], { tone: 'dim', size: 'xs', alpha: end(27.0) }),
]);

export const SETS1 = Object.freeze({ 'comet-tail': cometTail, 'feedback-keeps': feedbackKeeps, crosswise, 'rebound-law': reboundLaw, 'reset-blade': resetBlade });
export { txt };
