/**
 * Film c04 (book cmrb): the scenes of the main film as sets for the shared dive kit (a scene is a list of pieces at a
 * moment; the kit derives the grains and the solid bodies). Every moving thing moves by a computed series: the bell's
 * learned rod by the surprise rule's weights, the balance by the gated dipole's net output, the cistern's water by the
 * transmitter's exact time course, the twin wheels and their beam by the dipole run, the canals by the choice function,
 * the organ's curves by the Inverted U (all from ./c04-values.js). Labels print the same numbers.
 */
import { set, lab, win, flame, cloud } from '../../../episodes/ep01-parts.js';
import { figure } from '../../../episodes/ep05-kit.js';
import { rotate, textWidth } from '../../../dive-kit.js';
import { floor, cask, wheel, slate, strike, integral, at, trace, curve, FLOOR_Y } from './c04-parts.js';
import { bell as castBell, balance, lantern, board } from '../../../../core/cinema/props.js';
import { easel } from './c09-kit.js';
import * as V from './c04-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PIPE = 'a bent pipe curves round';
const SMOOTH_THREAD = 'a hanging thread sags';

const { f3, f2 } = V;
const cloudOf = (pts) => (j) => pts[j % pts.length];
/** Where a thing's foot stands: the floor's upper face. */
const STAND = FLOOR_Y + 0.03;
/** Diagrams hang on purpose (tools/scene-check.mjs lets a piece with `float` be). */
const SLATE = 'a slate of the derivation: the formulas the scene is about, not furniture';
const GRAPH = 'a graph of computed values: a diagram, not a thing in the room';
const afloat = (pieces, why) => pieces.map((p) => ({ ...p, float: why }));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// =============================================== bell-meal =================================================================
const BELL_PIVOT = [-2.7, 2.3, 0];
const TABLE = [1.8, -0.82, 0]; const BOWL = [2.3, -0.52, 0];
const MOUTH = [-0.72, -0.42, 0.42];
const KNOT = [-0.8, 1.35, 0.3];
const STARTS = [['knowing', [-2.4, 0.5, 0.3]], ['feeling', [-1.4, -0.2, 0.7]], ['wanting', [0.6, -0.2, 0.7]], ['doing', [1.6, 0.5, 0.3]]];
const ringing = (l) => (l >= 4.6 && l < 13.8) || (l >= 14.4 && l < 18.2);
const mealIndex = (l) => clamp(Math.floor(((l - 4.6) / 9.2) * V.DINING.length), 0, V.DINING.length - 1);
const weightsAt = (l) => (l < 4.6 ? { bell: 0, wallpaper: 0 } : V.DINING_RUN.history[mealIndex(l)]);

const bellMeal = set('bm', (l) => {
  const sw = ringing(l) ? 0.32 * Math.sin(9 * l) : 0;
  const bellProp = castBell('bm-bell', { top: BELL_PIVOT, height: 0.6, swing: sw, floorY: STAND });
  const w = weightsAt(l);
  const meal = win(l, 4.4, 5.0, 13.8, 14.4);
  return [
    floor('bm-floor'),
    { id: 'bm-wall-face', kind: 'slab', material: 'stone', channel: 1, tint: '#41364a', pos: [0, 0.5, -1.45], size: [10.5, 4.9, 0.1], g: 260, k: 0.4 },
    { id: 'bm-wall-paper', kind: 'grid', material: 'brass', channel: 1, pos: [0, 0, -1.36], xs: Array.from({ length: 16 }, (_, i) => -4.5 + i * 0.6), ys: Array.from({ length: 8 }, (_, i) => -1.6 + i * 0.6), z: 0, thick: 0.012, g: 260, k: 0.5 },
    { id: 'bm-table-top', kind: 'slab', material: 'wood', channel: 1, pos: TABLE, size: [3.2, 0.14, 1.3], g: 140, k: 0.6 },
    ...[[0.4, -0.45], [3.2, -0.45], [0.4, 0.45], [3.2, 0.45]].map(([x, z], i) => ({ id: `bm-table-leg${i}`, kind: 'bar', material: 'wood', channel: 1, a: [x, -0.9, z], b: [x, -1.9, z], thick: 0.06, g: 20 })),
    // a turned brass bowl on a low foot standing on the table, the honey in it
    { id: 'bm-bowl-body', kind: 'lathe', material: 'brass', channel: 1, pos: [BOWL[0], TABLE[1] + 0.07, BOWL[2]], profile: [[0, 0], [0.2, 0], [0.22, 0.025], [0.36, 0.08], [0.47, 0.18], [0.52, 0.24], [0.5, 0.25], [0.45, 0.19], [0.34, 0.1], [0.18, 0.05], [0, 0.05]], g: 120 },
    { id: 'bm-bowl-honey', kind: 'water', material: 'honey', channel: 2, pos: [BOWL[0], BOWL[1] - 0.06, BOWL[2]], radius: 0.42, ripples: 1, g: 120, alpha: meal },
    ...bellProp.pieces,
    { id: 'bm-diner', kind: 'cloud', material: 'salt', body: false, g: 420, k: 1.1, points: cloudOf(figure([-1.0, FLOOR_Y, 0.3], 1.75, 420, 4)) },
    { id: 'bm-ur-glow', kind: 'spheres', material: 'glass', channel: 3, tint: '#ffd36b', radius: 0.17, points: [MOUTH], g: 110, alpha: meal, float: 'saliva: a glow at the mouth of a diner made of grains, a sign and not a thing' },
    { id: 'bm-cr-glow', kind: 'spheres', material: 'glass', channel: 3, tint: '#ffd36b', radius: 0.08, points: [MOUTH], g: 90, from: 1, alpha: win(l, 14.6, 15.2, 18.2, 18.8), float: 'saliva: a glow at the mouth of a diner made of grains, a sign and not a thing' },
    // the learned link: a brass rod from the bell frame's post to the bowl's rim, as solid as the weight is strong
    { id: 'bm-rod-bar', kind: 'bar', material: 'brass', channel: 1, a: [BELL_PIVOT[0] + 0.61, 1.5, 0.0], b: [BOWL[0] - 0.5, TABLE[1] + 0.31, 0.0], thick: 0.03, g: 40, from: 1, alpha: clamp(w.bell, 0, 1) },
    ...afloat([
      ...STARTS.map(([, p], i) => ({ id: `bm-threads-${i}`, kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 2, paths: [[p, [(p[0] + KNOT[0]) / 2, (p[1] + KNOT[1]) / 2 + 0.3, 0.5], KNOT]], thick: 0.03, g: 70, from: 2 })),
      { id: 'bm-threads-knot', kind: 'spheres', material: 'gold', channel: 3, radius: 0.13, points: [KNOT], g: 30, from: 2 },
    ], 'the resonance: four threads knotted, a diagram of a state of the brain and not a thing in the room'),
  ];
}, (l, end) => {
  const w = weightsAt(l); const k = Math.min(V.MEALS, Math.floor((mealIndex(l) + 1) / 2) + (mealIndex(l) % 2 === 0 ? 1 : 0));
  return [
    lab('cs', 'CS: the bell', [BELL_PIVOT[0], 1.1, 0.3], { tone: 'gold', alpha: end(9.6) }),
    lab('us', 'US: the meal', [BOWL[0] + 0.3, -0.3, 0.3], { tone: 'gold', alpha: end(9.8) }),
    lab('ur', 'UR: saliva', [MOUTH[0] + 0.9, MOUTH[1] + 0.35, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 10.0, 10.6, 13.6, 14.0) }),
    lab('count', `meal ${l < 4.6 ? 0 : k} of ${V.MEALS}, and an empty room after each`, [0.2, 2.75, 0], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 13.8, 14.4) }),
    lab('wb', `bell → meal: ${f3(w.bell)}`, [2.4, 1.6, 0], { tone: 'gold', size: 'sm', alpha: end(6.0) }),
    lab('ww', `wallpaper → meal: ${f3(w.wallpaper)}`, [2.4, 1.15, 0], { tone: 'dim', size: 'sm', alpha: end(6.4) }),
    lab('cr', 'CR: bell alone, a smaller glow', [0.2, 2.8, 0], { tone: 'light', size: 'xs', alpha: win(l, 14.8, 15.4, 18.2, 18.6) }),
    lab('part', 'a CR is only part of the UR', [0.2, 2.35, 0], { tone: 'dim', size: 'xs', alpha: win(l, 15.6, 16.2, 18.2, 18.6) }),
    lab('wall', 'wallpaper alone: no response', [0.2, 2.75, 0], { tone: 'ember', size: 'sm', alpha: win(l, 19.0, 19.6, 23.0, 23.4) }),
    ...STARTS.map(([name, p], i) => lab(`t${i}`, name, [p[0], p[1] - 0.3, p[2]], { tone: 'thread', size: 'xs', alpha: end(24.6 + 0.3 * i) })),
    lab('res', 'a resonance is a state:', [0.2, 2.8, 0], { tone: 'dim', size: 'xs', alpha: end(25.6) }),
    lab('res2', 'the knot loosens when the meal is gone', [0.2, 2.35, 0], { tone: 'dim', size: 'xs', alpha: end(25.6) }),
  ];
});

// =============================================== blocking ==================================================================
const LX = [-4.0, -3.0, -2.0, -1.0]; const LY = 0.0; const NAMES = ['buzzer', 'light', 'wallpaper', 'chair'];
const WIN_X = 0.4; const SHOCK = [1, 1, 2, 0.3, 2];
const BOARD = [-2.3, 2.45, -0.4]; const BOARD_WH = [4.7, 1.75];
const SHELF_TOP = -0.35; const LAMP_H = 0.85; const LAMP_FLAME = SHELF_TOP + LAMP_H * 0.56;
/** Per shot, each lantern's fire: [material, grains]. */
const FIRES = [
  [['fire', 320], null, ['ember', 26], ['ember', 26]],
  [['fire', 320], ['ember', 40], ['ember', 26], ['ember', 26]],
  [['fire', 220], ['fire', 340], ['ember', 26], ['ember', 26]],
  [['fire', 160], ['light', 300], ['ember', 26], ['ember', 26]],
  [['ember', 130], ['ember', 130], ['ember', 130], ['ember', 130]],
];
const TABLE_ROWS = ['CS1 + US      : fear of CS1', 'CS1+CS2 + US  : CS2 blocked', 'CS1+CS2 + US↑ : fear of CS2', 'CS1+CS2 + US↓ : relief, CS2'];

const blockingSet = set('bl', (l) => {
  const out = [
    floor('bl-floor'),
    { id: 'bl-shelf-top', kind: 'slab', material: 'wood', channel: 1, pos: [-2.5, -0.42, 0], size: [4.4, 0.14, 0.9], g: 160, k: 0.5 },
    ...[-4.4, -0.6].map((x, i) => ({ id: `bl-shelf-post${i}`, kind: 'bar', material: 'wood', channel: 1, a: [x, -0.5, 0], b: [x, -1.9, 0], thick: 0.08, g: 30 })),
    // four oil lanterns standing on the shelf (props lantern), each burning as brightly as its cue predicts
    ...LX.flatMap((x, i) => lantern(`bl-lamp${i}`, { foot: [x, SHELF_TOP, 0], height: LAMP_H }).pieces),
    ...[[WIN_X - 0.45, -1.9, WIN_X - 0.45, 1.3], [WIN_X + 0.45, -1.9, WIN_X + 0.45, 1.3], [WIN_X - 0.45, 1.3, WIN_X + 0.45, 1.3]].map(([x0, y0, x1, y1], i) => ({ id: `bl-window-${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x0, y0, 0], b: [x1, y1, 0], thick: 0.04, g: 30 })),
    // the table of outcomes: a slate in a wooden frame on an easel, a row arriving with each shot
    // the table of outcomes stands on an easel behind the shelf, above the lanterns
    ...board('bl-table', { pos: BOARD, size: BOARD_WH }).pieces,
    ...easel('bl-easel', { x: [BOARD[0] - BOARD_WH[0] / 2 - 0.06, BOARD[0] + BOARD_WH[0] / 2 + 0.06], y: [BOARD[1] - BOARD_WH[1] / 2 - 0.06, BOARD[1] + BOARD_WH[1] / 2 + 0.06], z: BOARD[2], d: 0.09, floorY: STAND }),
    ...TABLE_ROWS.map((t, i) => ({ id: `bl-row${i}`, kind: 'text', text: t, pos: [BOARD[0], BOARD[1] + 0.6 - i * 0.4, BOARD[2] + 0.12], height: 0.26, font: 'mono', material: i === 1 ? 'chalk' : 'gold', channel: 3, from: i })),
  ];
  FIRES.forEach((row, k) => row.forEach((f, i) => { if (f) out.push({ id: `bl-f${k}-${i}`, ...flame([LX[i], LAMP_FLAME - 0.06, 0], { g: f[1], h: f[0] === 'ember' ? 0.16 : 0.36, w: 0.075, mat: f[0], from: k, to: k + 1 }) }); }));
  SHOCK.forEach((s, k) => out.push({ id: `bl-shock${k}`, ...flame([WIN_X, -1.85, 0], { g: 360, h: 1.3 * s / 2 + 0.25, w: 0.3, from: k, to: k + 1 }) }));
  out.push({ id: 'bl-gust', ...cloud('smoke', [-2.4, 0.3, 0.2], [5.2, 0.9, 0.8], { g: 900, k: 0.7, from: 4 }) });
  return out;
}, (l, end) => [
  ...NAMES.map((nm, i) => lab(`n${i}`, nm, [LX[i], i % 2 ? -1.05 : -0.75, 0.5], { tone: i < 2 ? 'light' : 'dim', size: 'xs', alpha: end(1.6 + 0.2 * i) })),
  lab('shock', 'shock', [WIN_X + 0.35, 1.75, 0], { tone: 'ember', size: 'xs', alpha: end(2.0) }),
  lab('wsame', `light learns ${f3(V.BLOCK.same.light)}`, [-3.4, 1.15, 0.3], { tone: 'dim', size: 'sm', alpha: win(l, 6.2, 6.8, 13.6, 14.0) }),
  lab('wmore', `light learns ${f3(V.BLOCK.more.light)}: fear`, [-3.4, 1.15, 0.3], { tone: 'ember', size: 'sm', alpha: win(l, 14.6, 15.2, 16.2, 16.6) }),
  lab('wless', `light learns ${f3(V.BLOCK.less.light)}: relief`, [-3.4, 1.15, 0.3], { tone: 'light', size: 'sm', alpha: win(l, 17.2, 17.8, 22.4, 22.8) }),
  lab('stm', 'held in short-term memory', [0.35, 1.15, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 18.8, 19.4, 22.4, 22.8) }),
  lab('gust', 'nonspecific arousal: it reaches every stored cue', [-1.9, 0.85, 0.3], { tone: 'gold', size: 'sm', alpha: end(23.4) }),
  lab('pick', 'the gust only resets; matching the outcome picks the cue', [-1.9, 1.3, 0.3], { tone: 'dim', size: 'xs', alpha: end(27.0) }),
]);

// =============================================== relief ====================================================================
const PIV = [0, 0.7, 0]; const ARM = 2.0;
const reliefSim = (l) => l + 0.8; // model time of the dipole run (J on 1.5..10)
const tiltAt = (l) => 1.4 * at(V.DIP_RUN, 'net', reliefSim(l));
function armEnds(d) { return [[PIV[0] - ARM * Math.cos(d), PIV[1] - ARM * Math.sin(d), 0], [PIV[0] + ARM * Math.cos(d), PIV[1] + ARM * Math.sin(d), 0]]; }

const reliefSet = set('rl', (l) => {
  const ext = win(l, 18.2, 19.4);
  const d = (1 - ext) * tiltAt(l);
  // the cast balance of js/core/cinema/props.js: stand, knife edge, pierced beam, pans hung on chains
  const bal = balance('rl-bal', { pivot: PIV, arm: ARM, tilt: d, floorY: STAND });
  const panL = bal.at.left; const panR = bal.at.right;
  const st = reliefSim(l); const lift = clamp((st - 10) * 1.6, 0, 3);
  const stoneOn = st >= 1.5 && l < 18.2;
  return [
    floor('rl-floor'),
    ...bal.pieces,
    { id: 'rl-stone-ball', kind: 'spheres', material: 'stone', channel: 3, radius: 0.22, points: [[panL[0], panL[1] + 0.22 + lift, 0]], g: 100, to: 1, alpha: stoneOn ? 1 - clamp(lift / 2, 0, 1) : 0 },
    { id: 'rl-weight-ball', kind: 'spheres', material: 'stone', channel: 3, radius: 0.2, points: [[panL[0], panL[1] + 0.2, 0]], g: 30, from: 1 },
    { id: 'rl-beads-heap', kind: 'spheres', material: 'gold', channel: 3, radius: 0.08, points: Array.from({ length: 6 }, (_, i) => [panR[0] - 0.16 + 0.16 * (i % 3), panR[1] + 0.08 + 0.13 * Math.floor(i / 3), 0.06 * (i % 2) - 0.03]), g: 40, from: 1 },
    { id: 'rl-gateA-slab', kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [-3.0, -1.1, -0.6], size: [1.1, 1.6, 0.12], g: 60, from: 1 },
    { id: 'rl-gateB-slab', kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [3.0, -1.1, -0.6], size: [1.1, 1.6, 0.12], rot: [0, -1.1 * ext, 0], g: 60, from: 1 },
  ];
}, (l, end) => {
  const net = at(V.DIP_RUN, 'net', reliefSim(l));
  const [le, re] = armEnds(tiltAt(l));
  return [
    lab('fear', 'fear', [le[0], le[1] + 0.35, 0], { tone: 'ember', alpha: win(l, 1.6, 2.2, 17.8, 18.2) }),
    lab('relief', 'relief', [re[0], re[1] + 0.35, 0], { tone: 'light', alpha: win(l, 1.8, 2.4, 17.8, 18.2) }),
    lab('net', `the dipole's net output: ${f3(net)}`, [0, 2.25, 0], { tone: net < -0.005 ? 'light' : 'gold', size: 'sm', alpha: win(l, 2.6, 3.2, 17.8, 18.2) }),
    lab('swing', 'past level: relief, from a tired fear channel', [0, 2.7, 0], { tone: 'light', size: 'xs', alpha: win(l, 9.8, 10.4, 17.8, 18.2) }),
    lab('frus', 'reward withdrawn: the same swing, frustration', [0, 3.12, 0], { tone: 'ember', size: 'xs', alpha: win(l, 13.8, 14.4, 17.8, 18.2) }),
    lab('brk', 'a real beam swings by inertia;', [0, 3.12, 0], { tone: 'dim', size: 'xs', alpha: win(l, 5.0, 5.6, 8.6, 9.0) }),
    lab('brk2', 'this swing is the computed rebound', [0, 2.7, 0], { tone: 'dim', size: 'xs', alpha: win(l, 5.0, 5.6, 8.6, 9.0) }),
    lab('ext', 'relief, repeated, balances learned fear: extinction', [0, 2.25, 0], { tone: 'gold', size: 'sm', alpha: end(18.8) }),
    lab('gA', 'feeding here:', [-3.0, 1.45, -0.4], { tone: 'dim', size: 'xs', alpha: end(19.6) }),
    lab('gA2', 'given up', [-3.0, 1.05, -0.4], { tone: 'dim', size: 'xs', alpha: end(19.6) }),
    lab('gB', 'exploring:', [3.0, 1.45, -0.4], { tone: 'light', size: 'xs', alpha: end(20.0) }),
    lab('gB2', 'open again', [3.0, 1.05, -0.4], { tone: 'light', size: 'xs', alpha: end(20.0) }),
    lab('deep', 'go deeper: peak shift and partial reward', [0, 3.12, 0], { tone: 'gold', size: 'xs', alpha: end(22.4) }),
  ];
});

// =============================================== cistern ===================================================================
const C1 = [-2.7, FLOOR_Y + 0.03, 0]; const W1 = [-0.7, -0.7, 0];
const RUN0 = 18.7; const simC = (l) => clamp(l - RUN0, 0, 10);
const GATE_CUM = integral(V.GATE_RUN, 'T');
const G0 = [1.0, -1.75, 0]; const GW = 3.4; const GH = 0.95; // the trace of T over the run
const mapT = (t, T) => [G0[0] + (t / 10) * GW, G0[1] + T * GH, 0.1];

const cisternSet = set('cs', (l) => {
  const t = simC(l); const y = l < RUN0 ? V.GATE_LOW.y : at(V.GATE_RUN, 'y', t);
  const ang = -0.9 * (l < RUN0 ? l * V.GATE_LOW.T : RUN0 * V.GATE_LOW.T + at(GATE_CUM, 'cum', t));
  return [
    floor('cs-floor'),
    ...cask('cs-c', [C1[0], STAND, C1[2]], y / V.GATE.B).pieces,
    // the spring: a standpipe rising from the floor and bending over the jar
    { id: 'cs-spring-pipe', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'iron', channel: 1, paths: [[[-4.1, STAND, 0], [-4.1, 1.7, 0], [-3.9, 2.2, 0], [-3.4, 2.2, 0], [-3.0, 1.3, 0], [-2.9, 0.2, 0]]], thick: 0.06, g: 80 },
    { id: 'cs-drain-pipe', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'iron', channel: 1, paths: [[[-2.15, -1.55, 0.3], [-1.5, -1.4, 0.3], [-1.2, 0.2, 0.3], [-0.75, 0.05, 0.3]]], thick: 0.06, g: 80 },
    { id: 'cs-fall', kind: 'cloud', material: 'water', body: false, g: 160, k: 1.1, points: (j, n) => { const u = (j + 0.5) / n; return [-2.9 + 0.04 * Math.sin(j), 0.2 - u * 0.9, 0.03 * Math.cos(j * 1.7)]; } },
    wheel('cs-wheel-gear', W1, ang, { radius: 0.62 }),
    { id: 'cs-wheel-axle', kind: 'bar', material: 'iron', channel: 1, a: [W1[0], W1[1], 0], b: [W1[0], -1.9, -0.2], thick: 0.06, g: 20 },
    ...slate('cs-slate', [2.45, 1.05, -0.2], [
      { text: 'dy/dt = A(B − y) − S·y', from: 0 },
      { text: '0 = AB − (A + S)·y', from: 1 },
      { text: 'y* = AB / (A + S)', from: 2 },
      { text: 'T* = S·y* = ABS / (A + S)', from: 3 },
    ], { h: 0.26 }),
    { id: 'cs-axes', float: 'the axes of the plot of T over the run: a chart drawn in the air', kind: 'tubes', material: 'iron', channel: 1, paths: [[[G0[0], G0[1] + 1.55, 0.05], [G0[0], G0[1], 0.05], [G0[0] + GW, G0[1], 0.05]]], thick: 0.02, straight: true, g: 50, from: 3 },
    { ...trace('cs-trace', (x) => at(V.GATE_RUN, 'T', x), { x0: 0, x1: 10, xNow: l < RUN0 ? 0 : t, n: 60, map: mapT, from: 3, alpha: win(l, RUN0, RUN0 + 0.6) }), float: 'the computed trace of T, plotted over its axes' },
  ];
}, (l, end) => {
  const t = simC(l); const S = l < RUN0 ? 1 : at(V.GATE_RUN, 'S', t); const y = l < RUN0 ? V.GATE_LOW.y : at(V.GATE_RUN, 'y', t); const T = S * y;
  const s = V.GATE_STEP;
  return [
    lab('prod', 'spring: production A(B − y)', [-2.1, 2.45, 0], { tone: 'light', size: 'xs', alpha: end(5.4) }),
    lab('use', 'drain: use S·y', [-1.3, 0.65, 0.3], { tone: 'light', size: 'xs', alpha: end(6.0) }),
    lab('y', `y = ${f3(y)}`, [C1[0] - 0.8, 0.8, 0], { tone: 'gold', size: 'sm', alpha: end(6.6) }),
    lab('S', `signal S = ${Math.round(S)}`, [W1[0], 0.35, 0.3], { tone: 'light', size: 'sm', alpha: end(7.0) }),
    lab('T', `wheel T = S·y = ${f3(T)}`, [W1[0] + 0.2, -1.55, 0.6], { tone: 'gold', size: 'sm', alpha: end(7.4) }),
    lab('rise', 'y* falls with S, but T* rises: dT*/dS = A²B/(A+S)² > 0', [-2.1, 2.9, 0], { tone: 'light', size: 'xs', alpha: win(l, 17.0, 17.6, RUN0, RUN0 + 0.4) }),
    lab('marks', `T: ${f3(s.overshoot)} → ${f3(s.habituated)} → ${f3(s.undershoot)} → ${f3(s.recovered)}`, [G0[0] + GW / 2, G0[1] - 0.35, 0.2], { tone: 'gold', size: 'xs', alpha: end(RUN0 + 2.4) }),
    lab('brk', 'water is kept; transmitter is made and destroyed', [0.4, 2.9, 0], { tone: 'dim', size: 'xs', alpha: win(l, 10.0, 10.6, 16.6, 17.0) }),
  ];
});

// =============================================== twin cisterns =============================================================
const CON = [-3.35, FLOOR_Y + 0.03, 0]; const COFF = [3.35, FLOOR_Y + 0.03, 0]; const JAR_R = 0.55;
const BEAM_Y = -1.0; const BEAM_Z = 0.32;
const WON = [-2.15, -1.0, 0.1]; const WOFF = [2.15, -1.0, 0.1]; const WR = 0.5;
const DIP_CUM1 = integral(V.DIP_RUN, 'T1'); const DIP_CUM2 = integral(V.DIP_RUN, 'T2');
const NOV_CUM1 = integral(V.NOVEL_RUN, 'T1'); const NOV_CUM2 = integral(V.NOVEL_RUN, 'T2');

/** The twin cisterns at model time t of a run: levels, wheels, the beam pushed by the net output, the scale. */
function twin(prefix, run, cums, t, { jOn, extra = 0, from, to } = {}) {
  const y1 = at(run, 'y1', t); const y2 = at(run, 'y2', t); const net = at(run, 'net', t);
  const dx = clamp(1.6 * net, -0.9, 0.9); const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  const by = BEAM_Y - 0.075; // the beam's underside, where it rides on the stone bench
  const bearing = (k, x) => [
    { id: `${prefix}-${k}-post`, kind: 'bar', material: 'wood', channel: 1, a: [x, STAND, -0.2], b: [x, BEAM_Y + 0.04, -0.2], thick: 0.07, g: 20, ...sh },
    { id: `${prefix}-${k}-axle`, kind: 'bar', material: 'iron', channel: 1, a: [x, BEAM_Y, -0.2], b: [x, BEAM_Y, 0.25], thick: 0.05, g: 10, ...sh },
  ];
  return [
    ...cask(`${prefix}-on`, CON, y1, { ...sh, radius: JAR_R }).pieces, ...cask(`${prefix}-off`, COFF, y2, { ...sh, radius: JAR_R }).pieces,
    wheel(`${prefix}-won-gear`, WON, -1.2 * at(cums[0], 'cum', t), { radius: WR, ...sh }), ...bearing('won', WON[0]),
    wheel(`${prefix}-woff-gear`, WOFF, 1.2 * at(cums[1], 'cum', t), { radius: WR, ...sh }), ...bearing('woff', WOFF[0]),
    // the beam slides on a stone bench in front of the wheels' faces; its needle reads against a scale on the bench's post
    { id: `${prefix}-bench-block`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [0, (STAND + by) / 2, BEAM_Z - 0.07], size: [1.5, by - STAND, 0.3], g: 60, ...sh },
    { id: `${prefix}-bench-post`, kind: 'bar', material: 'iron', channel: 1, a: [0, by, 0.12], b: [0, -0.3, 0.12], thick: 0.03, g: 16, ...sh },
    { id: `${prefix}-bench-scale`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [0, -0.25, 0.12], size: [2.2, 0.1, 0.16], g: 60, ...sh },
    { id: `${prefix}-beam-bar`, kind: 'bar', material: 'brass', channel: 1, a: [-1.6 + dx, BEAM_Y, BEAM_Z], b: [1.6 + dx, BEAM_Y, BEAM_Z], thick: 0.07, g: 60, ...sh },
    { id: `${prefix}-beam-needle`, kind: 'bar', material: 'brass', channel: 1, a: [dx, BEAM_Y, BEAM_Z], b: [dx, -0.35, BEAM_Z], thick: 0.025, g: 20, ...sh },
    // tonic arousal I: one iron pipe over both jars, on a post of its own, pouring into each mouth
    { id: `${prefix}-pipe-tube`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[CON[0], -0.42, -0.3], [CON[0], 0.55, -0.3], [COFF[0], 0.55, -0.3], [COFF[0], -0.42, -0.3]]], thick: 0.05, g: 90, straight: true, ...sh },
    { id: `${prefix}-pipe-post`, kind: 'bar', material: 'iron', channel: 1, a: [0, STAND, -0.3], b: [0, 0.55, -0.3], thick: 0.06, g: 20, ...sh },
    { id: `${prefix}-jpipe-tube`, kind: 'tubes', smooth: SMOOTH_PIPE, material: 'brass', channel: 1, paths: [[[-4.45, 0.9, -0.1], [-4.0, 0.9, -0.1], [-3.82, -0.47, -0.1]]], thick: 0.05, g: 60, alpha: jOn, ...sh },
    { id: `${prefix}-jpipe-post`, kind: 'bar', material: 'wood', channel: 1, a: [-4.3, STAND, -0.1], b: [-4.3, 0.86, -0.1], thick: 0.05, g: 16, alpha: jOn, ...sh },
    ...(extra ? [{ id: `${prefix}-dI-tube`, kind: 'tubes', material: 'brass', channel: 1, paths: [[[0, 0.8, -0.3], [0, 0.58, -0.3]]], thick: 0.09, g: 30, alpha: extra, ...sh }] : []),
  ];
}
const simD = (l) => 0.6 * l;
const twinSet = set('tw', (l) => {
  const t = simD(l); const jOn = at(V.DIP_RUN, 'J', t) > 0 ? 1 : 0;
  const pageA = [
    { text: 'ON − OFF = T(I+J) − T(I)', from: 1, to: 3 },
    { text: '= AB[(I+J)/(A+I+J) − I/(A+I)]', from: 2, to: 3 },
    { text: '= A²B·J / ((A+I)(A+I+J))', from: 2, to: 3 },
  ];
  const pageB = [
    { text: 'J off:  OFF − ON = I·(y₂ − y₁)', from: 3 },
    { text: '= AB·I·J / ((A+I)(A+I+J))', from: 3 },
    { text: 'rebound / ON = I / A', from: 4 },
  ];
  return [
    floor('tw-floor'),
    ...twin('tw', V.DIP_RUN, [DIP_CUM1, DIP_CUM2], t, { jOn }),
    ...afloat(slate('tw-a', [0, 2.05, -0.3], pageA, { h: 0.28, from: 1, to: 3 }), SLATE),
    ...afloat(slate('tw-b', [0, 2.05, -0.3], pageB, { h: 0.28, from: 3 }), SLATE),
  ];
}, (l, end) => {
  const t = simD(l); const net = at(V.DIP_RUN, 'net', t); const d = V.DIP_STEADY;
  return [
    lab('ion', 'ON: I + J', [CON[0], 0.35, 0.6], { tone: 'ember', size: 'sm', alpha: end(5.0) }),
    lab('ioff', 'OFF: I alone', [COFF[0], 0.35, 0.6], { tone: 'light', size: 'sm', alpha: end(5.4) }),
    lab('I', 'tonic arousal I, to both', [0, 0.85, 0], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.6, 9.0) }),
    lab('J', 'phasic input J', [-3.6, 1.65, 0.2], { tone: 'ember', size: 'xs', alpha: end(5.8) }),
    lab('net', `net ${f3(net)}  ${net > 0.005 ? '(ON wins)' : net < -0.005 ? '(OFF rebounds)' : '(balanced)'}`, [0, 0.3, 0.3], { tone: net < -0.005 ? 'light' : 'gold', size: 'sm', alpha: end(2.0) }),
    lab('scaleL', 'OFF', [-1.45, -0.25, 0.3], { tone: 'light', size: 'xs', alpha: end(2.4) }),
    lab('scaleR', 'ON', [1.45, -0.25, 0.3], { tone: 'ember', size: 'xs', alpha: end(2.4) }),
    lab('cancel', 'numerator (I+J)(A+I) − I(A+I+J) = AJ', [0, 0.95, 0], { tone: 'dim', size: 'xs', alpha: win(l, 14.0, 14.6, 21.0, 21.4) }),
    lab('vals', `ON ${f3(d.on)} · rebound ${f3(d.rebound)} · ratio ${f3(d.ratio)} = I/A`, [0, 0.95, 0], { tone: 'gold', size: 'sm', alpha: win(l, 26.0, 26.6, 33.6, 34.0) }),
    lab('par', 'A = B = 1, I = 0.5, J = 1', [0, 3.2, 0], { tone: 'dim', size: 'xs', alpha: end(9.6) }),
    lab('decay', `rebound after 1 unit ${f3(V.DIP_LATER[0])}, after 2 ${f3(V.DIP_LATER[1])}`, [0, -2.0, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 30.2, 30.8, 33.6, 34.0) }),
    lab('brk', 'water is kept; transmitter is made and destroyed; wheels with no flywheels', [0, 0.95, 0], { tone: 'dim', size: 'xs', alpha: end(34.4) }),
  ];
});

// =============================================== arousal ===================================================================
const simN = (l) => 0.5 * l;
const PRINTED = ['AB(f(I*) − f(I*+J))', '− B(f(I*)f(I+J) − f(I)f(I*+J))'];
const TRUE = ['AB[A(f(I*) − f(I*+J))', '+ f(I*)f(I+J) − f(I)f(I*+J)]'];
const arousalSet = set('ar', (l) => {
  const t = simN(l); const jumped = at(V.NOVEL_RUN, 'I', t) > 1 ? 1 : 0;
  const h = 0.2; const yP = 1.85;
  return [
    floor('ar-floor'),
    ...twin('ar', V.NOVEL_RUN, [NOV_CUM1, NOV_CUM2], t, { jOn: 1, extra: jumped }),
    ...afloat(slate('ar-n', [0, 2.2, -0.3], [{ text: 'rebound = ABCJ(CΔI − A)' }, { text: '÷ (A + CI)(A + C(I+J))' }], { h: 0.28, from: 0, to: 1 }), SLATE),
    // The printed slip: dim chalk letters on a wider slab, crossed by a thin rust line (legible under it, still clearly struck).
    ...afloat(slate('ar-p', [-2.6, yP, -0.3], PRINTED.map((text) => ({ text, ink: 'chalk' })), { h, from: 1, w: Math.max(...PRINTED.map((t) => textWidth(t, h))) + 0.6 })
      .map((p) => (p.kind === 'text' ? { ...p, tint: '#9c968c' } : p)), SLATE),
    ...afloat(PRINTED.map((text, i) => strike(`ar-p-x${i}`, [-2.6, yP + (0.5 - i) * h * 1.55 + 0.01, -0.3 + 0.06 + 0.12], text, h, { from: 2, thick: 0.006, tint: '#d0643a' })), SLATE),
    ...afloat(slate('ar-t', [2.6, yP, -0.3], TRUE.map((text) => ({ text })), { h, from: 2 }), SLATE),
  ];
}, (l, end) => {
  const t = simN(l); const net = at(V.NOVEL_RUN, 'net', t);
  return [
    lab('net', `net ${f3(net)}  ${net > 0.005 ? '(ON wins)' : net < -0.005 ? '(OFF rebounds)' : ''}`, [0, 0.3, 0.3], { tone: net < -0.005 ? 'light' : 'gold', size: 'sm', alpha: end(1.2) }),
    lab('jump', 'arousal jumps: I 1 → 3, J kept at 2', [0, 1.42, 0], { tone: 'light', size: 'xs', alpha: win(l, 7.6, 8.2, 13.6, 14.0) }),
    lab('big', `ΔI = 2: ${f3(V.NOVEL_BIG)}   ΔI = 0.5: ${f3(V.NOVEL_SMALL)}`, [0, 1.0, 0], { tone: 'gold', size: 'sm', alpha: win(l, 9.8, 10.4, 13.6, 14.0) }),
    lab('pr', 'printed in Figure 13.33', [-2.6, 2.65, -0.2], { tone: 'ember', size: 'xs', alpha: end(14.8) }),
    lab('prv', `= ${f3(V.SLIP_PRINTED)}`, [-3.4, 1.0, -0.2], { tone: 'ember', size: 'sm', alpha: end(18.8) }),
    lab('tr', 'corrected: f(I*) meets y₂,', [2.6, 3.1, -0.2], { tone: 'gold', size: 'xs', alpha: end(19.0) }),
    lab('tr2', 'f(I*+J) meets y₁', [2.6, 2.65, -0.2], { tone: 'gold', size: 'xs', alpha: end(19.0) }),
    lab('trv', `= ${f3(V.SLIP_TRUE)}`, [3.4, 1.0, -0.2], { tone: 'gold', size: 'sm', alpha: end(19.4) }),
    lab('den', 'both ÷ (A + f(I))(A + f(I+J))', [0, 1.0, 0], { tone: 'dim', size: 'xs', alpha: end(20.0) }),
  ];
});

// =============================================== canals ====================================================================
const GY = -1.82;
const RES = { eat: [-2.7, GY, -1.3], mate: [2.7, GY, -1.3] };
const LOCK = [0, GY, 1.75];
const band = (id, pts, score, o = {}) => ({ id, kind: 'band', material: 'thread', channel: 2, tint: '#4fb3d9', path: pts.map(([x, z]) => [x, GY + 0.04, z]), width: Math.max(0.06, 0.5 * score), flat: true, g: 140, ...o });
const canalsSet = set('cn', (l) => {
  const gateUp = win(l, 14.2, 15.4) * 0.55;
  return [
    floor('cn-floor', { size: [12, 0.06, 6], pos: [0, FLOOR_Y, 0.2] }),
    ...Object.entries(RES).map(([k, p]) => ({ id: `cn-basin-${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [p[0], GY - 0.05, p[2]], size: [1.5, 0.1, 1.5], g: 70 })),
    ...Object.entries(RES).map(([k, p]) => ({ id: `cn-res-${k}`, kind: 'water', material: 'water', channel: 2, tint: '#c4f0ff', pos: [p[0], GY + 0.03, p[2]], radius: 0.62, ripples: 2, g: 140 })),
    ...[-0.95, 0.95].map((x, i) => ({ id: `cn-pier${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [x, GY + 0.3, LOCK[2]], size: [0.3, 0.7, 0.4], g: 40 })),
    { id: 'cn-gate', kind: 'slab', material: 'iron', channel: 1, pos: [0, GY + 0.28 + gateUp, LOCK[2]], size: [1.6, 0.5, 0.1], g: 60 },
    // hierarchy (shot 0): drives race; the mating canal wins the gate, the hunger canal is dammed, the food cue runs dry
    band('cn-h-mate', [[2.7, -0.7], [1.2, 0.5], [0.2, 1.5]], V.CHANNELS[1].drive, { to: 1 }),
    band('cn-h-eat', [[-2.7, -0.7], [-1.9, 0.0], [-1.4, 0.4]], V.CHANNELS[0].drive, { to: 1 }),
    { id: 'cn-dam', kind: 'slab', material: 'stone', channel: 1, tint: '#8a8070', pos: [-1.15, GY + 0.12, 0.6], size: [0.5, 0.3, 0.18], rot: [0, 0.7, 0], g: 30, to: 1 },
    band('cn-h-cue', [[-4.6, 0.9], [-3.0, 0.6], [-1.9, 0.35]], V.CHANNELS[0].cue, { to: 1 }),
    // heterarchy (shot 1) and dessert (shot 2): cue joins drive first; the sum passes the lock
    ...[1, 2].flatMap((k) => {
      const ch = k === 1 ? V.CHANNELS : V.DESSERT; const sc = k === 1 ? V.HETER.scores : V.DESSERT_HETER.scores;
      return [
        band(`cn-${k}-eatd`, [[-2.7, -0.7], [-2.2, -0.2], [-1.6, 0.2]], ch[0].drive, { from: k, to: k + 1 }),
        band(`cn-${k}-cue`, [[-4.6, 0.9], [-3.0, 0.5], [-1.6, 0.2]], ch[0].cue, { from: k, to: k + 1 }),
        band(`cn-${k}-sum`, [[-1.6, 0.2], [-0.6, 0.9], [0, 1.75], [0.3, 2.6]], sc[0], { from: k, to: k + 1 }),
        band(`cn-${k}-mate`, [[2.7, -0.7], [1.6, 0.3], [0.9, 1.1]], sc[1], { from: k, to: k + 1 }),
      ];
    }),
  ];
}, (l, end) => {
  const c = V.CHANNELS; const d = V.DESSERT;
  const sh0 = (a) => win(l, a, a + 0.6, 13.4, 13.8); const sh1 = (a) => win(l, a, a + 0.6, 17.8, 18.2); const sh2 = (a) => end(a);
  return [
    lab('he', 'hunger drive', [RES.eat[0], GY + 0.5, RES.eat[2] - 0.9], { tone: 'light', size: 'xs', alpha: end(1.4) }),
    lab('se', 'sex drive', [RES.mate[0], GY + 0.5, RES.mate[2] - 0.9], { tone: 'light', size: 'xs', alpha: end(1.6) }),
    lab('lock', 'the one lock: one behaviour at a time', [2.4, GY + 0.3, LOCK[2]], { tone: 'dim', size: 'xs', alpha: end(2.4) }),
    lab('h0', `${f2(c[0].drive)} · food cue ${f2(c[0].cue)}`, [-3.1, GY + 0.3, 1.65], { tone: 'gold', size: 'sm', alpha: sh0(5.0) }),
    lab('h1', `${f2(c[1].drive)} · no cue`, [2.95, GY + 0.3, 0.35], { tone: 'gold', size: 'sm', alpha: sh0(5.4) }),
    lab('h2', `hierarchy: drives race, ${V.HIER.winner === 'mate' ? 'sex' : 'hunger'} wins; released: ${V.HIER.released ?? 'nothing'}`, [0, GY + 0.3, 3.0], { tone: 'ember', size: 'sm', alpha: sh0(9.4) }),
    lab('t1', `heterarchy: ${f2(c[0].drive)} + ${f2(c[0].cue)} = ${f2(V.HETER.scores[0])} against ${f2(V.HETER.scores[1])}; released: ${V.HETER.released === 'eat' ? 'eating' : V.HETER.released}`, [0, GY + 0.3, 3.0], { tone: 'gold', size: 'sm', alpha: sh1(14.4) }),
    lab('d1', `dessert: ${f2(d[0].drive)} + ${f2(d[0].cue)} = ${f2(V.DESSERT_HETER.scores[0])} against ${f2(V.DESSERT_HETER.scores[1])}; released: ${V.DESSERT_HETER.released === 'eat' ? 'eating' : V.DESSERT_HETER.released}`, [0, GY + 0.3, 3.0], { tone: 'gold', size: 'sm', alpha: sh2(18.6) }),
    lab('fresh', 'a fresh, unhabituated pathway', [-3.4, GY + 0.3, 1.3], { tone: 'light', size: 'xs', alpha: sh2(19.0) }),
    lab('mult', `if they multiply: ${f2(V.MULT.scores[0])} against ${f2(V.MULT.scores[1])}, the same winner; drive 0 × cue 0.9 = ${f2(V.ZERO_DRIVE.scores[0])}`, [0, GY + 0.3, 3.6], { tone: 'dim', size: 'xs', alpha: sh2(22.4) }),
    lab('sat', 'satiety: fast stomach signals, slow metabolic ones; prefrontal plans can brake', [0, GY + 0.6, -3.5], { tone: 'dim', size: 'xs', alpha: win(l, 2.4, 3.0, 8.8, 9.2) }),
  ];
});

// =============================================== inverted U ================================================================
const GX0 = 0.6; const GY0 = -1.45; const GWID = 3.9; const GHT = 2.5;
const mapJ = (J, on) => [GX0 + (J / 2) * GWID, GY0 + (on / 0.7) * GHT, 0.1];
const mapI = (I, on) => [GX0 + (I / 3) * GWID, GY0 + (on / 0.4) * GHT, 0.1];
const arousalOf = (l) => (l < 9.0 ? 0.5 : l < 13.4 ? 0.25 : l < 17.6 ? 1.5 : clamp(((l - 18.2) / 11) * 3, 0, 3));
const HINGE = [-3.9, FLOOR_Y + 0.055, 0.85];
const invertedSet = set('iu', (l) => {
  const I = arousalOf(l); const a = 0.06 + 0.16 * I;
  const top = rotate([0.6, 0, 0], [0, 0, a]);
  const sweep = clamp(((l - 18.2) / 11) * 3, 0, 3);
  return [
    floor('iu-floor'),
    { id: 'iu-organ-chest', kind: 'slab', material: 'stone', channel: 1, tint: '#5a4632', pos: [-3.0, -1.15, 0], size: [2.4, 1.4, 1.0], g: 160, k: 0.5 },
    ...Array.from({ length: 7 }, (_, i) => ({ id: `iu-organ-pipe${i}`, kind: 'bar', material: 'brass', channel: 1, a: [-3.9 + i * 0.3, -0.45, -0.3], b: [-3.9 + i * 0.3, 0.3 + 0.9 * Math.sin((i + 1) * 0.42), -0.3], thick: 0.07, g: 30 })),
    ...Array.from({ length: 7 }, (_, i) => ({ id: `iu-organ-key${i}`, kind: 'slab', material: 'chalk', channel: 3, pos: [-3.75 + i * 0.25, -0.38, 0.45], size: [0.22, 0.06, 0.4], g: 16 })),
    { id: 'iu-bellows-lower', kind: 'slab', material: 'brass', channel: 2, pos: [HINGE[0] + 0.6, HINGE[1], HINGE[2]], size: [1.2, 0.05, 0.6], g: 60 },
    { id: 'iu-bellows-upper', kind: 'slab', material: 'brass', channel: 2, pos: [HINGE[0] + top[0], HINGE[1] + top[1] + 0.03, HINGE[2]], rot: [0, 0, a], size: [1.2, 0.05, 0.6], g: 60 },
    ...afloat([
      { id: 'iu-graph-grid', kind: 'grid', material: 'iron', channel: 1, pos: [0, 0, 0], xs: [0, 1, 2, 3, 4].map((k) => GX0 + (k * GWID) / 4), ys: [0, 1, 2, 3].map((k) => GY0 + (k * GHT) / 3), z: 0, thick: 0.012, g: 160 },
      ...V.IU_LEVELS.map((u, i) => curve(`iu-graph-c${i}`, (J) => V.iuCurve(u.I, J), { x0: 0, x1: 2, map: mapJ, material: ['chalk', 'brass', 'iron'][i], from: 1, to: 2 })),
      curve('iu-graph-u', V.iuAt, { x0: 0, x1: 3, n: 61, map: mapI, material: 'brass', thick: 0.04, from: 2 }),
      { id: 'iu-graph-bead', kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: [mapI(sweep, V.iuAt(sweep))], g: 20, from: 2 },
    ], GRAPH),
    ...afloat(slate('iu-s', [1.6, 2.45, -0.3], [{ text: 'f(w) = [w − Γ]⁺' }, { text: 'ON = A²B[f(I+J) − f(I)] ÷ (A+f(I))(A+f(I+J))', h: 0.17 }], { h: 0.22, from: 0 }), SLATE),
  ];
}, (l, end) => {
  const I = arousalOf(l); const [u25, u50, u100] = V.IU_LEVELS;
  const p = (I0) => mapI(I0, V.iuAt(I0));
  return [
    lab('bel', `bellows: arousal I = ${f2(I)}`, [-1.2, -1.55, 1.0], { tone: 'gold', size: 'sm', alpha: end(1.4) }),
    lab('ax1', 'key force J →', [GX0 + GWID - 0.5, GY0 - 0.3, 0.2], { tone: 'dim', size: 'xs', alpha: win(l, 9.6, 10.2, 17.2, 17.6) }),
    lab('ax2', 'arousal I →', [GX0 + GWID - 0.5, GY0 - 0.3, 0.2], { tone: 'dim', size: 'xs', alpha: end(18.2) }),
    lab('ax3', 'response', [GX0 - 0.6, GY0 + GHT - 0.15, 0.2], { tone: 'dim', size: 'xs', alpha: end(9.8) }),
    lab('c0', `I = ${f2(u25.I)}: silent until J > ${f2(u25.threshold)}, then slope ${f2(u25.slope)}`, [GX0 + 1.9, GY0 + GHT + 0.55, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 9.8, 10.4, 17.2, 17.6) }),
    lab('c2', `I = ${f2(u100.I)}: no threshold, slope only ${f2(u100.slope)}`, [GX0 + 1.9, GY0 + GHT + 0.25, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 17.2, 17.6) }),
    lab('v25', f3(u25.on), [p(u25.I)[0] - 0.5, p(u25.I)[1] + 0.05, 0.3], { tone: 'gold', size: 'sm', alpha: end(18.8) }),
    lab('v50', `${f3(u50.on)} at I = Γ`, [p(u50.I)[0] + 0.3, p(u50.I)[1] + 0.3, 0.3], { tone: 'gold', size: 'sm', alpha: end(19.4) }),
    lab('v100', f3(u100.on), [p(u100.I)[0] + 0.2, p(u100.I)[1] + 0.25, 0.3], { tone: 'gold', size: 'sm', alpha: end(20.0) }),
    lab('wd', 'withdrawn: a threshold after competition', [1.6, 3.3, 0], { tone: 'ember', size: 'xs', alpha: win(l, 5.2, 5.8, 12.6, 13.0) }),
    lab('brk', 'overarousal divides by depleting transmitter', [1.6, 3.3, 0], { tone: 'dim', size: 'xs', alpha: win(l, 14.0, 14.6, 21.8, 22.2) }),
    lab('ends', 'underaroused: hypersensitive', [GX0 + GWID / 2, GY0 + GHT + 0.55, 0.2], { tone: 'light', size: 'xs', alpha: end(23.0) }),
    lab('ends2', 'overaroused: hyposensitive', [GX0 + GWID / 2, GY0 + GHT + 0.2, 0.2], { tone: 'light', size: 'xs', alpha: end(23.0) }),
  ];
});

// =============================================== coda ======================================================================
const codaSet = set('cd', (l) => [
  floor('cd-floor'),
  ...twin('cd', V.DIP_RUN, [DIP_CUM1, DIP_CUM2], clamp(9 + 0.3 * l, 0, 24), { jOn: 0 }),
  { id: 'cd-ground', kind: 'cloud', material: 'salt', body: false, g: 380, k: 1.2, points: cloudOf(figure([-1.0, FLOOR_Y, 1.3], 1.0, 380, 3)) },
  { id: 'cd-figure', kind: 'cloud', material: 'sand', body: false, g: 380, k: 1.2, points: cloudOf(figure([1.0, FLOOR_Y, 1.3], 0.95, 380, 11)) },
], (l, end) => [
  lab('f', 'Figure', [1.0, -0.1, 1.3], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
  lab('g', 'Ground', [-1.0, -0.1, 1.3], { tone: 'light', size: 'xs', alpha: end(1.2) }),
]);

export const SETS = Object.freeze({ 'bell-meal': bellMeal, blocking: blockingSet, relief: reliefSet, cistern: cisternSet, 'twin-cisterns': twinSet, arousal: arousalSet, canals: canalsSet, 'inverted-u': invertedSet, coda: codaSet });
