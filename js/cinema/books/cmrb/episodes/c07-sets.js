/**
 * Film c07 (book cmrb): the first four scenes of the main film as sets for the shared dive kit (a scene is a list of pieces
 * at a moment; the kit derives the grains and the solid bodies). Every moving or measured thing comes from ./c07-values.js:
 * the valves open by the half-wave rectified simple cells, the tank fills by the complex cell, the timbers are the computed
 * orientation field over a line end, the seesaws tilt by the two competitive stages of js/core/cmrb/boundary.js endCutLine.
 */
import { set, lab, win } from '../../../episodes/ep01-parts.js';
import { floor, slate, curve, FLOOR_Y } from './c04-parts.js';
import { easel } from './c09-kit.js';
import { chalkBoard, pedestal } from './c03-kit.js';
import * as V from './c07-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_PIPE = 'bent feed pipes curve into the manifold';

const { f2 } = V;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const cloudOf = (fn) => (j, n) => fn(j, n);
const FT = FLOOR_Y + 0.03; // the floor slab's upper face
/** A panel's easel: two posts and a ledge to the floor (c09 kit). */
const stand = (id, pos, size, o = {}) => easel(id, { x: [pos[0] - size[0] / 2, pos[0] + size[0] / 2], y: [pos[1] - size[1] / 2, pos[1] + size[1] / 2], z: pos[2], d: size[2], floorY: FT, ...o });
const hash = (j, s) => { const x = Math.sin(j * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

// =============================================== facades ===================================================================
const FRONT_X = [-3.3, -1.1, 1.1, 3.3]; const FRONT_W = 1.8; const FRONT_H = 2.7; const FY = FLOOR_Y + FRONT_H / 2;
const PAINT = ['#b9826a', '#8aa0b5', '#c6a76a', '#9c7fa0'];
const TOP = FLOOR_Y + FRONT_H;

const facadesSet = set('fa', (l) => {
  const out = [floor('fa-floor', { size: [12, 0.06, 6], tint: '#5a4a3a' })];
  FRONT_X.forEach((x, i) => {
    out.push({ id: `fa-front${i}`, kind: 'slab', material: 'stone', channel: 1, tint: PAINT[i], pos: [x, FY, 0], size: [FRONT_W, FRONT_H, 0.08], g: 140, k: 0.5 });
    out.push({ id: `fa-door${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a2e28', pos: [x, FLOOR_Y + 0.55, 0.07], size: [0.5, 1.1, 0.04], g: 30 });
    out.push({ id: `fa-win${i}`, kind: 'grid', material: 'iron', channel: 1, pos: [x, FLOOR_Y + 1.85, 0.08], xs: [-0.55, -0.15, 0.15, 0.55], ys: [-0.25, 0.25], z: 0, thick: 0.02, g: 40 });
    // the props behind: timber braces and posts (root)
    out.push({ id: `fa-brace${i}`, kind: 'bar', material: 'wood', channel: 2, a: [x, TOP - 0.2, -0.08], b: [x, FLOOR_Y, -1.5], thick: 0.06, g: 40 });
    out.push({ id: `fa-post${i}`, kind: 'bar', material: 'wood', channel: 2, a: [x - 0.7, TOP - 0.1, -0.1], b: [x - 0.7, FLOOR_Y, -0.1], thick: 0.05, g: 30 });
    out.push({ id: `fa-post${i}b`, kind: 'bar', material: 'wood', channel: 2, a: [x + 0.7, TOP - 0.1, -0.1], b: [x + 0.7, FLOOR_Y, -0.1], thick: 0.05, g: 30 });
  });
  // a neon poster on the second front: a red cross inside four black lines, red spread to the circle
  const P = [FRONT_X[1], FLOOR_Y + 1.85, 0.1];
  out.push({ id: 'fa-neon', kind: 'disc', material: 'wax', channel: 3, tint: '#e9a3a3', pos: P, radius: 0.28, thick: 0.02, g: 50 });
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    out.push({ id: `fa-blk${dx}${dy}`, kind: 'bar', material: 'stone', channel: 3, tint: '#1a1a1e', a: [P[0] + dx * 0.28, P[1] + dy * 0.28, 0.12], b: [P[0] + dx * 0.55, P[1] + dy * 0.55, 0.12], thick: 0.025, g: 16 });
    out.push({ id: `fa-red${dx}${dy}`, kind: 'bar', material: 'stone', channel: 3, tint: '#d8312c', a: [P[0], P[1], 0.13], b: [P[0] + dx * 0.28, P[1] + dy * 0.28, 0.13], thick: 0.022, g: 12 });
  }
  // long-range cables tie distant fronts (1 to 3, 2 to 4); sandbags part the neighbours
  out.push({ id: 'fa-cableA', kind: 'tubes', material: 'thread', channel: 2, paths: [[[FRONT_X[0], TOP + 0.05, 0], [0, TOP + 0.1, 0], [FRONT_X[2], TOP + 0.05, 0]]], thick: 0.03, g: 80, from: 1 });
  out.push({ id: 'fa-cableB', kind: 'tubes', material: 'thread', channel: 2, paths: [[[FRONT_X[1], TOP + 0.03, -0.03], [1.1, TOP + 0.42, -0.03], [FRONT_X[3], TOP + 0.03, -0.03]]], thick: 0.03, g: 80, from: 1 });
  for (let i = 0; i < 3; i++) {
    const x = (FRONT_X[i] + FRONT_X[i + 1]) / 2;
    out.push({ id: `fa-bags${i}`, kind: 'cloud', material: 'sand', body: false, g: 160, k: 1, from: 1, points: cloudOf((j) => [x + (hash(j, i) - 0.5) * 0.36, FLOOR_Y + 0.05 + hash(j, i + 7) * 0.32 * (1 - Math.abs(hash(j, i) - 0.5)), 0.25 + (hash(j, i + 3) - 0.5) * 0.3]) });
  }
  // the sign: FACADE spelled out; while the camera walks behind the fronts (it crosses the sign's plane at about 14.2 s and 20.6 s)
  // the words are read from the sign's back face, so they always face the viewer
  out.push(...slate('fa-sign', [0, TOP + 0.95, 0], [{ text: 'FACADE: Form-And-Color-And-DEpth' }], { h: 0.24, from: 1 })
    .map((b) => (b.kind === 'text' && l > 14.2 && l < 20.6 ? { ...b, pos: [b.pos[0], b.pos[1], -b.pos[2]], rot: [0, Math.PI, 0] } : b)));
  // the sign stands on two masts set on the backs of the middle fronts
  for (const x of [FRONT_X[1], FRONT_X[2]]) out.push({ id: `fa-mast${x > 0 ? 'R' : 'L'}`, kind: 'bar', material: 'wood', channel: 1, a: [x, TOP - 0.4, -0.1], b: [x, TOP + 0.95, -0.1], thick: 0.05, g: 20, from: 1 });
  return out;
}, (l, end) => [
  lab('neon', 'red stops at the illusory circle', [FRONT_X[1], FLOOR_Y + 2.55, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
  lab('cond', 'only if black/white contrast > red/white', [FRONT_X[1], FLOOR_Y + 1.2, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.6, 6.2, 8.4, 8.8) }),
  lab('cable', 'cables: long-range cooperation', ([0, TOP + 0.45, 0.2]).map((v, i) => v + [0.8, -0.6, 0][i]), { tone: 'thread', size: 'xs', alpha: win(l, 9.6, 10.2, 17.0, 17.4) }),
  lab('bags', 'sandbags: short-range competition', [-2.2, FLOOR_Y + 0.55, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 10.0, 10.6, 17.0, 17.4) }),
  lab('leak', 'without them, colour leaks from every line end', [0, 2.85, 0], { tone: 'dim', size: 'xs', alpha: win(l, 10.8, 11.4, 12.6, 13.0) }),
  lab('bcs', 'BCS: boundaries, invisible', ([FRONT_X[0], FLOOR_Y + 0.25, -1.2]).map((v, i) => v + [0.4, 0, 0][i]), { tone: 'gold', size: 'sm', alpha: win(l, 13.2, 13.8, 21.0, 21.4) }),
  lab('fcs', 'FCS: filled-in surfaces, seen', [FRONT_X[3], FLOOR_Y + 0.25, 0.3], { tone: 'light', size: 'sm', alpha: win(l, 13.6, 14.2, 21.0, 21.4) }),
  lab('blobs', 'V1: oriented cells in interblobs, colour cells in blobs', [-0.8, 2.85, 0], { tone: 'dim', size: 'xs', alpha: win(l, 14.6, 15.2, 20.8, 21.2) }),
  lab('brk', 'a film set is built to fool; percepts usually fit the world', [0, 2.85, 0], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// =============================================== double filter =============================================================
const VALVE_A = [-0.7, 0.15, 0]; const VALVE_B = [-0.7, -1.05, 0];
const TANK = [1.7, FLOOR_Y + 0.02, 0]; const TANK_W = 1.3; const TANK_H = 1.9;
const G0 = [1.1, 1.05, -0.55]; const GW = 2.6; const GH = 1.5; // the graph: s from -0.6 to 0.6, response 0..0.5
const gmap = (s, y) => [G0[0] + ((s + 0.6) / 1.2) * GW, G0[1] + (y / 0.5) * GH, G0[2]];
/** The edge's net input s at local time: sweeping, then the worked numbers 0.5, -0.5, 0 held for the caption. */
function sAt(l) {
  if (l < 13.4) return V.sweep(0.75 * l);
  if (l < 18.0) { const seq = [[13.4, V.EDGE], [15.0, -V.EDGE], [16.6, 0]]; let s = V.sweep(0.75 * 13.4); for (const [t, v] of seq) s = s + (v - s) * clamp((l - t) / 0.4, 0, 1); return s; }
  return V.sweep(0.75 * (l - 18.0) + Math.PI);
}
const valveGate = (id, c, open, flip) => ({ id, kind: 'bar', material: 'brass', channel: 2, a: [c[0], c[1], c[2] + 0.18], b: [c[0] + flip * 0.3 * Math.cos(open * 1.4), c[1] + 0.3 * Math.sin(open * 1.4), c[2] + 0.18], thick: 0.04, g: 20 });

const doubleSet = set('df', (l) => {
  const s = sAt(l); const on = V.K.simple(s, V.GAMMA); const off = V.K.simple(-s, V.GAMMA); const c = V.K.complex(s, V.GAMMA);
  const level = TANK[1] + 0.15 + clamp(c / 0.5, 0, 1) * (TANK_H - 0.3);
  const ex = clamp(s / 0.6, -1, 1); // the edge plate: dark half slides with the sign
  return [
    floor('df-floor'),
    // the edge: light and dark halves; its polarity flips with the sign of s
    { id: 'df-light', kind: 'slab', material: 'chalk', channel: 1, pos: [-3.3, -0.45, -0.1], size: [1.6, 1.8, 0.06], g: 90 },
    ...stand('df-ez', [-3.3, -0.45, -0.1], [1.6, 1.8, 0.06]),
    // the valves stand on a stone column; the graph is chalked on a board behind the tank
    ...pedestal('df-stand', VALVE_B[0], 0, VALVE_B[1] - 0.32, { radius: 0.12 }),
    ...chalkBoard('df-board', [G0[0] + GW / 2, G0[1] + 0.8, -0.62], [GW + 0.5, 2.0], { chalk: true, from: 1 }),
    { id: 'df-dark', kind: 'slab', material: 'stone', channel: 1, tint: '#1e1e24', pos: [-3.3 + 0.4 * Math.sign(ex || 1), -0.45, -0.04], size: [0.8 * Math.abs(ex) + 0.01, 1.8, 0.04], g: 60 },
    // coloured feeds into one manifold (every colour feeds the same valves)
    { id: 'df-feeds', kind: 'tubes', smooth: SMOOTH_PIPE, material: 'brass', channel: 1, paths: [-0.75, -0.45, -0.15, 0.15].map((y, i) => [[-2.4, y, 0.1 * i - 0.15], [-1.9, y, 0.1 * i - 0.15], [-1.5, -0.45, 0]]), thick: 0.035, g: 90 },
    { id: 'df-mani', kind: 'tubes', material: 'iron', channel: 1, paths: [[[-1.5, VALVE_A[1], 0], [-1.5, VALVE_B[1], 0]], [[-1.5, VALVE_A[1], 0], [VALVE_A[0], VALVE_A[1], 0]], [[-1.5, VALVE_B[1], 0], [VALVE_B[0], VALVE_B[1], 0]]], thick: 0.06, straight: true, g: 80 },
    { id: 'df-va', kind: 'disc', material: 'brass', channel: 1, pos: VALVE_A, radius: 0.32, thick: 0.18, g: 90 },
    { id: 'df-vb', kind: 'disc', material: 'brass', channel: 1, pos: VALVE_B, radius: 0.32, thick: 0.18, g: 90 },
    valveGate('df-ga', VALVE_A, clamp(on / 0.4, 0, 1), 1),
    valveGate('df-gb', VALVE_B, clamp(off / 0.4, 0, 1), 1),
    { id: 'df-outs', kind: 'tubes', material: 'iron', channel: 1, paths: [[[VALVE_A[0] + 0.3, VALVE_A[1], 0], [TANK[0] - 0.2, VALVE_A[1], 0], [TANK[0] - 0.2, TANK[1] + TANK_H + 0.15, 0]], [[VALVE_B[0] + 0.3, VALVE_B[1], 0], [TANK[0] + 0.2, VALVE_B[1], 0.3], [TANK[0] + 0.2, TANK[1] + TANK_H + 0.15, 0]]], thick: 0.06, straight: true, g: 80 },
    { id: 'df-tank', kind: 'slab', material: 'glass', channel: 3, pos: [TANK[0], TANK[1] + TANK_H / 2, TANK[2] + 0.45], size: [TANK_W, TANK_H, 0.04], g: 80, k: 0.4 },
    { id: 'df-back', kind: 'slab', material: 'stone', channel: 1, tint: '#4b4650', pos: [TANK[0], TANK[1] + TANK_H / 2, TANK[2] - 0.45], size: [TANK_W, TANK_H, 0.08], g: 70 },
    { id: 'df-water', kind: 'water', material: 'water', channel: 2, pos: [TANK[0], level, TANK[2]], radius: 0.5, ripples: 2, g: 140 },
    { id: 'df-line', kind: 'bar', material: 'brass', channel: 1, a: [TANK[0] - TANK_W / 2, level, TANK[2] + 0.5], b: [TANK[0] + TANK_W / 2, level, TANK[2] + 0.5], thick: 0.02, g: 24 },
    // the graph: f(s) (simple, one polarity) from shot 1, c(s) (complex, both) from shot 2
    { id: 'df-axes', kind: 'tubes', material: 'iron', channel: 1, paths: [[gmap(-0.6, 0), gmap(0.6, 0)], [gmap(0, 0), gmap(0, 0.55)]], thick: 0.018, straight: true, g: 60, from: 1 },
    curve('df-f', (x) => V.K.simple(x, V.GAMMA), { x0: -0.6, x1: 0.6, n: 41, map: (x, y) => gmap(x, y), material: 'chalk', from: 1, to: 3 }),
    curve('df-c', (x) => V.K.complex(x, V.GAMMA), { x0: -0.6, x1: 0.6, n: 41, map: (x, y) => gmap(x, y), material: 'brass', thick: 0.035, from: 2 }),
    { id: 'df-dot', kind: 'spheres', material: 'gold', channel: 3, radius: 0.06, points: [gmap(s, l < 18 ? on : c)], g: 30, from: 1 },
    ...slate('df-slate', [-3.0, 1.75, -0.3], [
      { text: 's = light(+) − light(−)', from: 0 },
      { text: 'f(s) = max(s − Γ, 0)', from: 1 },
      { text: 'c = f(s) + f(−s)', from: 2 },
      { text: 'c = max(|s| − Γ, 0)', from: 3 },
    ], { h: 0.22 }),
  ];
}, (l, end) => {
  const s = sAt(l); const on = V.K.simple(s, V.GAMMA); const off = V.K.simple(-s, V.GAMMA); const c = V.K.complex(s, V.GAMMA);
  return [
    lab('s', `edge: s = ${f2(s)}`, [-3.3, 0.7, 0.2], { tone: 'light', size: 'sm', alpha: win(l, 1.4, 2.0, 8.4, 8.8) }),
    lab('va', `light→dark cell: ${f2(on)}`, [VALVE_A[0], VALVE_A[1] + 0.55, 0.3], { tone: 'gold', size: 'xs', alpha: end(5.0) }),
    lab('vb', `dark→light cell: ${f2(off)}`, [VALVE_B[0], VALVE_B[1] - 0.55, 0.3], { tone: 'gold', size: 'xs', alpha: end(5.2) }),
    lab('tank', `complex cell: ${f2(c)}`, [TANK[0], TANK[1] + TANK_H + 0.4, 0.4], { tone: 'gold', size: 'sm', alpha: end(18.6) }),
    lab('ax', 's: −0.6 … 0.6', [gmap(0.45, 0)[0], G0[1] - 0.18, 0.1], { tone: 'dim', size: 'xs', alpha: win(l, 9.8, 10.4, 22.6, 23.0) }),
    lab('gam', `valves open only past Γ = ${V.GAMMA}`, [0.9, -2.1, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 17.6, 18.0) }),
    lab('cases', 's ≥ Γ: s − Γ · s ≤ −Γ: −s − Γ · |s| < Γ: 0', [G0[0] + GW / 2, G0[1] - 0.35, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 22.8, 23.4, 26.6, 27.0) }),
    lab('num', `s = ±${V.EDGE}: c = ${f2(V.COMPLEX.dark)} both ways; s = 0.05: ${f2(V.COMPLEX.faint)}`, [G0[0] + GW / 2, G0[1] - 0.35, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 27.0, 27.6, 31.0, 31.4) }),
    lab('dev', 'one sign for every colour change: DeValois\'s complex cells', [G0[0] + GW / 2, G0[1] - 0.35, 0.1], { tone: 'dim', size: 'xs', alpha: end(31.6) }),
    lab('brk', 'no light flows across an edge: the valves add two cells\' signals', [0, 2.85, 0], { tone: 'dim', size: 'xs', alpha: win(l, 5.4, 6.0, 8.6, 9.0) }),
  ];
});

// =============================================== end gaps ==================================================================
const PANEL = { thick: [-1.95, 0.0, 0], thin: [1.95, 0.0, 0] }; const SC = 0.72; const FYC = 0.75;
const toW = (c, x, y, z = 0.08) => [c[0] + x * SC, c[1] + (y - FYC) * SC, c[2] + z];
/**
 * Timbers (rows every 0.5 of the field): at each place one solid timber along the orientation that responds most, its length
 * the computed complex response; the weaker responding orientations at that place are faint short splinters beneath it.
 */
function timbers(field, c) {
  const at = new Map();
  for (const cell of field.cells) {
    if (Math.abs((cell.y * 2) % 1) > 1e-6 || !(cell.c > 0)) continue;
    const key = `${cell.x},${cell.y}`; if (!at.has(key)) at.set(key, []); at.get(key).push(cell);
  }
  const seg = (cell, len, z) => { const th = (cell.k * Math.PI) / field.K; const p = toW(c, cell.x, cell.y, z); return [[p[0] - len * Math.cos(th), p[1] - len * Math.sin(th), p[2]], [p[0] + len * Math.cos(th), p[1] + len * Math.sin(th), p[2]]]; };
  const best = []; const faint = [];
  for (const cells of at.values()) {
    const top = cells.reduce((a, b) => (b.c > a.c ? b : a));
    best.push(seg(top, 0.05 + 0.1 * clamp(top.c / 0.8, 0, 1), 0.12));
    for (const o of cells) if (o !== top) faint.push(seg(o, 0.03 + 0.05 * clamp(o.c / 0.8, 0, 1), 0.09));
  }
  return { best, faint };
}
const THICK_T = timbers(V.thickField(), PANEL.thick);
const THIN_T = timbers(V.thinField(), PANEL.thin);
/** A horizontal cell's two lobes over the line end: two flat panes L long and W wide, one above and one below the end. */
const lobePane = (id, c, sign, tint, o) => ({ id, kind: 'slab', material: 'glass', channel: 3, tint, pos: toW(c, 0, (sign * V.FIELD.W) / 2, 0.17), size: [V.FIELD.L * SC, V.FIELD.W * SC - 0.02, 0.012], g: 60, k: 0.4, ...o });

const endGapsSet = set('eg', (l) => {
  const out = [floor('eg-floor')];
  for (const [k, c] of Object.entries(PANEL)) {
    const w = k === 'thick' ? V.THICK : V.THIN; const sh = k === 'thick' ? {} : { from: 1 };
    out.push({ id: `eg-paper-${k}`, kind: 'slab', material: 'chalk', channel: 1, pos: [c[0], c[1] + 0.12, c[2]], size: [3.55, 3.4, 0.06], g: 120, k: 0.4, ...sh });
    out.push(...stand(`eg-ez${k}`, [c[0], c[1] + 0.12, c[2]], [3.55, 3.4, 0.06], sh));
    out.push({ id: `eg-ink-${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#1c1c22', pos: toW(c, 0, 1.5, 0.05), size: [w * SC, 3.0 * SC, 0.03], g: 60, ...sh });
  }
  out.push({ id: 'eg-timber-thick', kind: 'tubes', material: 'wood', channel: 2, paths: THICK_T.best, thick: 0.03, straight: true, g: 260 });
  out.push({ id: 'eg-splinter-thick', kind: 'tubes', material: 'wood', channel: 1, tint: '#8a7660', paths: THICK_T.faint, thick: 0.009, straight: true, g: 60, alpha: 0.45 });
  out.push({ id: 'eg-timber-thin', kind: 'tubes', material: 'wood', channel: 2, paths: THIN_T.best, thick: 0.03, straight: true, g: 200, from: 1 });
  out.push({ id: 'eg-splinter-thin', kind: 'tubes', material: 'wood', channel: 1, tint: '#8a7660', paths: THIN_T.faint, thick: 0.009, straight: true, g: 60, alpha: 0.45, from: 1 });
  const lobeShow = { from: 1, alpha: win(l, 14.0, 14.8, 22.6, 23.2) };
  out.push(lobePane('eg-lobe-up', PANEL.thin, 1, '#e8c070', lobeShow), lobePane('eg-lobe-dn', PANEL.thin, -1, '#7fa8d8', lobeShow));
  // shot 2: colour spills out of the open end; a stone plug and a serifed letter
  out.push({ id: 'eg-spill', kind: 'cloud', material: 'water', body: false, g: 260, k: 1.1, from: 2, points: cloudOf((j) => { const a = -Math.PI / 2 + (hash(j, 1) - 0.5) * 2.4; const r = 0.05 + 0.6 * hash(j, 2); const p = toW(PANEL.thin, 0, -0.1, 0.14); return [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a) * 0.8, p[2]]; }) });
  out.push({ id: 'eg-plug', kind: 'bar', material: 'stone', channel: 3, tint: '#8b8378', a: toW(PANEL.thin, -0.45, -0.05, 0.24), b: toW(PANEL.thin, 0.45, -0.05, 0.24), thick: 0.05, g: 40, from: 2, alpha: win(l, 26.4, 27.2) });
  out.push(...slate('eg-serif', [0, -1.55, 0.6], [{ text: 'l p', h: 0.55 }], { h: 0.55, font: 'serif', from: 2, w: 1.6 }));
  return out;
}, (l, end) => [
  lab('thick', `thick bar (${V.THICK} wide): a U`, [PANEL.thick[0], 1.95, 0.2], { tone: 'gold', size: 'sm', alpha: Math.max(win(l, 5.2, 5.8, 9.0, 9.4), win(l, 18.8, 19.4, 22.6, 23.0)) }),
  lab('thin', `thin line (${V.THIN} wide): an end gap`, [PANEL.thin[0], 1.95, 0.2], { tone: 'gold', size: 'sm', alpha: end(10.6) }),
  lab('tend', `end cell: max(${V.FIELD.L}/${V.FIELD.L} − ${V.FIELD.Gamma}, 0) = ${f2(V.END_THICK)}`, [PANEL.thick[0], -1.45, 0.3], { tone: 'light', size: 'xs', alpha: Math.max(win(l, 6.4, 7.0, 9.0, 9.4), win(l, 18.8, 19.4, 22.6, 23.0)) }),
  lab('nend', `end cell: max(${V.THIN}/${V.FIELD.L} − ${V.FIELD.Gamma}, 0) = ${f2(V.END_THIN)}`, [PANEL.thin[0], -1.45, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 14.6, 15.2, 22.6, 23.0) }),
  lab('lob', 'a horizontal cell\'s two lobes, 3 long', [PANEL.thin[0], 1.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 15.0, 15.6, 18.4, 18.8) }),
  lab('gw', `gap whenever width < Γ·L = ${f2(V.GAP_WIDTH)}`, [0, 2.3, 0], { tone: 'gold', size: 'sm', alpha: win(l, 19.0, 19.6, 22.6, 23.0) }),
  lab('len', 'timber length = computed complex response', [0, 2.85, 0], { tone: 'dim', size: 'xs', alpha: win(l, 2.0, 2.6, 22.6, 23.0) }),
  lab('spill', 'feature contours spill through the gap', [PANEL.thin[0], -1.45, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 24.0, 24.6, 26.6, 27.0) }),
  lab('plug', 'a later stage must plug it: the end cut', [PANEL.thin[0], -1.45, 0.4], { tone: 'gold', size: 'xs', alpha: end(27.2) }),
  lab('brk', 'no one fits the plug: competition makes it', [0, 2.85, 0], { tone: 'dim', size: 'xs', alpha: end(27.6) }),
]);

// =============================================== end cuts ==================================================================
const N_CUT = V.CUT_LINE_P.n; const Y0 = 1.95; const DY = 0.42; const SX = -0.3; const ARM = 0.7;
const yOf = (i) => Y0 - i * DY;
const END_Y = (yOf(V.CUT_LINE_P.to) + yOf(V.CUT_LINE_P.to + 1)) / 2;
const stage2 = (l) => win(l, 18.6, 19.8);

const endCutsSet = set('ec', (l) => {
  const lineOn = l >= 4.8; const s2 = stage2(l); const cut = V.CUT_LINE;
  const out = [floor('ec-floor'), { id: 'ec-wall', kind: 'slab', material: 'chalk', channel: 1, tint: '#b8b0a2', pos: [0.35, 0.2, -0.6], size: [9.7, 4.6, 0.1], g: 200, k: 0.35 }];
  out.push({ id: 'ec-ink', kind: 'slab', material: 'stone', channel: 1, tint: '#141418', pos: [-2.4, (Y0 + 0.2 + END_Y) / 2, -0.4], size: [0.22, Y0 + 0.2 - END_Y, 0.06], g: 60, from: 1 });
  for (let i = 0; i < N_CUT; i++) {
    const y = yOf(i); const a = s2 * 0.32 * (Math.min(cut.yv[i], 1) - cut.yh[i]);
    const le = [SX - ARM * Math.cos(a), y + ARM * Math.sin(a), 0]; const re = [SX + ARM * Math.cos(a), y - ARM * Math.sin(a), 0];
    out.push({ id: `ec-arm${i}`, kind: 'bar', material: 'iron', channel: 1, a: [SX, y - 0.08, -0.56], b: [SX, y - 0.08, -0.02], thick: 0.035, g: 10 });
    out.push({ id: `ec-pivot${i}`, kind: 'spheres', material: 'stone', channel: 1, radius: 0.07, points: [[SX, y - 0.08, 0]], g: 10 });
    out.push({ id: `ec-plank${i}`, kind: 'bar', material: 'wood', channel: 2, a: le, b: re, thick: 0.045, g: 30 });
    out.push({ id: `ec-vseat${i}`, kind: 'slab', material: 'stone', channel: 2, tint: '#7d8fa6', pos: [le[0], le[1] + 0.06, 0], size: [0.06, 0.16, 0.16], g: 10 });
    out.push({ id: `ec-hseat${i}`, kind: 'slab', material: 'stone', channel: 2, tint: '#c79a5a', pos: [re[0], re[1] + 0.04, 0], size: [0.18, 0.06, 0.16], g: 10 });
    if (cut.yh[i] > 0) out.push({ id: `ec-lamp${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.04 + 0.08 * cut.yh[i], points: [[re[0], re[1] + 0.11 + 0.08 * cut.yh[i], 0]], g: 30, from: 2 });
    if (lineOn && i <= V.CUT_LINE_P.to) out.push({ id: `ec-sand${i}`, kind: 'cloud', material: 'sand', body: false, g: 70, k: 1, from: 1, points: cloudOf((j) => [-1.75 + (hash(j, i) - 0.5) * 0.3, y - 0.12 + hash(j, i + 5) * 0.18, (hash(j, i + 9) - 0.5) * 0.2]) });
  }
  // the inhibition reaches past the end: thin rust links from the last line cells to the next three
  for (let d = 1; d <= 3; d++) out.push({ id: `ec-inh${d}`, kind: 'bar', material: 'rust', channel: 2, a: [-1.75, yOf(V.CUT_LINE_P.to) - 0.05, 0.1], b: [SX - ARM - 0.05, yOf(V.CUT_LINE_P.to + d) + 0.05, 0.1], thick: 0.012, g: 16, from: 1 });
  // the end cut: a short iron bar across the line's end, its ends splayed (orientational fuzziness)
  const ey = yOf(V.CUT_LINE_P.to + 1);
  out.push({ id: 'ec-cut', float: 'the end cut drawn across the end of the ink line: a mark of where the line stops, not a thing', kind: 'tubes', material: 'iron', channel: 3, paths: [[[-2.75, ey + 0.08, -0.3], [-2.6, ey, -0.3], [-2.2, ey, -0.3], [-2.05, ey - 0.08, -0.3]], [[-2.75, ey - 0.08, -0.3], [-2.6, ey, -0.3]], [[-2.2, ey, -0.3], [-2.05, ey + 0.08, -0.3]]], thick: 0.035, g: 60, from: 3 });
  out.push(...slate('ec-slate', [2.75, 1.0, -0.3], [
    { text: 'stage 1: wᵥ = [T + g·c − k·N]⁺', from: 1 },
    { text: 'stage 2: yₕ = [wₕ − wᵥ]⁺', from: 2 },
    { text: `T = 1: wᵥ = 1 − 0.8 = ${f2(V.CUT.wv)}`, from: 2 },
    { text: `yₕ = 1 − ${f2(V.CUT.wv)} = ${f2(V.CUT.yh)}`, from: 2 },
  ], { h: 0.2, from: 1 }).map((p) => (/-l[123]$/.test(p.id) ? { ...p, delay: -0.9 } : p)));
  return out;
}, (l, end) => {
  const cut = V.CUT_LINE; const k = V.CUT_LINE_P.to;
  return [
    lab('seats', 'blue seat: vertical · amber seat: horizontal', [SX + 0.3, Y0 + 0.3, 0.3], { tone: 'light', size: 'xs', alpha: end(1.6) }),
    lab('rest', `no input: tonic balance, outputs ${f2(V.CUT_REST.yv)} and ${f2(V.CUT_REST.yh)}`, [2.75, -0.6, 0], { tone: 'light', size: 'xs', alpha: win(l, 2.0, 2.6, 4.4, 4.8) }),
    lab('line', 'complex input c = 1 along the line', [-2.0, END_Y - 1.5, 0.3], { tone: 'gold', size: 'xs', alpha: end(5.4) }),
    lab('stop', `mid-line yᵥ ${f2(cut.yv[3])} · at the ends ${f2(cut.yv[0])}`, [2.75, -0.6, 0], { tone: 'gold', size: 'xs', alpha: win(l, 9.6, 10.2, 18.0, 18.4) }),
    ...[1, 2, 3].map((d) => lab(`yh${d}`, f2(cut.yh[k + d]), [SX + ARM + 0.55, yOf(k + d) + 0.05, 0.2], { tone: 'gold', size: 'xs', alpha: end(19.8 + 0.2 * d) })),
    lab('cutl', 'end cut: at the first empty place', [-2.4, yOf(k + 1) - 0.35, 0.2], { tone: 'gold', size: 'xs', alpha: end(24.0) }),
    lab('fuzzy', 'splayed ends: a band of near-horizontal orientations', [2.75, -0.6, 0], { tone: 'light', size: 'xs', alpha: win(l, 27.6, 28.2, 31.0, 31.4) }),
    lab('brk', 'cells are graded, not two-position seesaws; the iron bar has no colour', [0, 2.85, 0], { tone: 'dim', size: 'xs', alpha: end(31.4) }),
  ];
});

export const SETS_A = Object.freeze({ facades: facadesSet, 'double-filter': doubleSet, 'end-gaps': endGapsSet, 'end-cuts': endCutsSet });
