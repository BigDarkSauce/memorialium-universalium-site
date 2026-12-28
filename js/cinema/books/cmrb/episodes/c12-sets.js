/**
 * Film c12 (book cmrb): its first four scenes as sets for the shared dive kit. Every height, angle and position is computed
 * in ./c12-values.js: the dipole gauges are motion.transparencyDipole, the keyhole and the pole are motion.normalComponent
 * and motion.barberpole, the G-wave preview is gwave.peak on the toy weights, the square's glide is the same summit.
 */
import * as V from './c12-values.js';
import { floor, slateUp as slate, FY, FT, ownSet as set, lab, win, clamp01, mix, hash, gauge, dune, ridge, gw, needle, arrow, arrows, ember, field, dial, txt, rod, easel, shelf, plinth } from './c12-kit.js';

const { f1, f2, f3, ms } = V;
const W = V.W;

// =============================================== two rivers ================================================================
const UP = 0.55; const LO = -0.85; const X0 = -2.6; const X1 = 3.0; const SLUICE = 0.2;
/** Moving pebbles along a channel at height y (flow speed u), as one spheres body. */
const flow = (id, y, l, { n = 14, u = 0.8, mat = 'stone', tint = '#d9c49a', r = 0.06, from, to, alpha } = {}) => ({
  id, kind: 'spheres', material: mat, channel: 2, tint, radius: r, g: 60, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}),
  points: Array.from({ length: n }, (_, i) => { const s = ((i / n + (l * u) / (X1 - X0)) % 1); return [X0 + s * (X1 - X0), y + 0.06 + 0.04 * Math.sin(i * 2.1), 0.15 * Math.sin(i * 1.7)]; }),
});
const riversSet = set('tr', (l) => {
  const open = clamp01((l - 16.8) / 1.0); const cold = win(l, 20.4, 21.2, 23.6, 24.4);
  const on = l < 28.6; const dip = V.MAE;
  const onV = on ? dip.on : dip.reboundOn; const offV = on ? dip.off : dip.reboundOff;
  return [
    floor('tr-floor', { size: [12, 0.06, 5] }),
    // the glacier stands on the floor; both channels run out of its side and rest on a trestle leg at their far end
    { id: 'tr-glacier', kind: 'slab', material: 'ice', channel: 1, pos: [-3.6, FT + 1.3, 0], size: [1.4, 2.6, 1.2], g: 260, k: 0.6 },
    { id: 'tr-clear', kind: 'slab', material: 'glass', channel: 1, pos: [0.05, UP, 0], size: [5.9, 0.12, 0.8], g: 160, k: 0.4 },
    { id: 'tr-silt', kind: 'slab', material: 'stone', channel: 1, tint: '#6d5f4c', pos: [0.05, LO, 0], size: [5.9, 0.12, 0.8], g: 160, k: 0.4 },
    ...rod('tr-legU', [2.8, UP - 0.06, -0.44]), ...rod('tr-legL', [2.8, LO - 0.06, 0]),
    // the sluice's two iron rails between the channels, in front of them
    ...[-1, 1].map((s) => ({ id: `tr-rail${s < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, a: [SLUICE + s * 0.28, LO + 0.06, 0.42], b: [SLUICE + s * 0.28, UP - 0.06, 0.42], thick: 0.025, g: 20, from: 1 })),
    flow('tr-grains', LO, l),
    // two lamp reflections in the clear channel drift together until aligned (depth read)
    { id: 'tr-lamps', kind: 'spheres', material: 'gold', channel: 2, tint: '#ffd27a', radius: 0.08, g: 30, points: [[-1.4 + 0.6 * clamp01(l / 10), UP + 0.12, 0], [0.4 - 0.6 * clamp01(l / 10), UP + 0.12, 0.2]] },
    // the sluice: a gate between the channels that lifts open
    { id: 'tr-gate', kind: 'slab', material: 'iron', channel: 1, pos: [SLUICE, (UP + LO) / 2 + 0.55 * open, 0.42], size: [0.5, 1.0, 0.06], g: 80, from: 1 },
    { id: 'tr-thread', kind: 'tubes', material: 'thread', channel: 2, paths: [[[SLUICE - 0.15, UP - 0.06, 0.1], [SLUICE + 0.1, (UP + LO) / 2, 0.1], [SLUICE + 0.5, LO + 0.08, 0.1]]], thick: 0.025, g: 60, from: 1, alpha: Math.max(0.05, open * (1 - cold)) },
    { id: 'tr-plug', kind: 'slab', material: 'ice', channel: 3, pos: [SLUICE, (UP + LO) / 2, 0.62], size: [0.7, 1.2, 0.2], g: 80, from: 1, alpha: Math.max(0.02, cold) },
    // gauges at the right, on a shelf of two ledges: direction arrows lying on each ledge and a depth needle standing on it
    ...shelf('tr-shelf', { x: [3.15, 4.6], ys: [UP, LO], z: 0.3, top: UP + 0.5, floorY: FT }),
    ...arrow('tr-dirU', [3.6, UP + 0.06, 0.3], 0, 0.45, { mat: 'brass', alpha: 0.35 }),
    ...arrow('tr-dirU2', [3.6, UP + 0.06, 0.3], 180, 0.45, { mat: 'brass', alpha: 0.35 }),
    ...arrow('tr-dirL', [3.4, LO + 0.06, 0.3], 0, 0.6, { mat: 'gold' }),
    gauge('tr-depU', [4.35, UP + 0.045, 0.3], 0.5, { mat: 'gold', thick: 0.04 }),
    gauge('tr-depL', [4.35, LO + 0.005 + 0.04 + 0.12 * (1 - open * (1 - cold)), 0.3], 0.5, { mat: (open * (1 - cold) > 0.5) ? 'gold' : 'rust', thick: 0.04 + 0.12 * (1 - open * (1 - cold)) }),
    // the opponent pair: ON and OFF columns of our dipole, input on then off
    gauge('tr-on', [-1.4, FY, 1.1], onV, { scale: 1.2, mat: 'gold', thick: 0.1, from: 2 }),
    gauge('tr-off', [-0.9, FY, 1.1], offV, { scale: 1.2, mat: 'iron', thick: 0.1, from: 2 }),
    ...slate('tr-slate', [0.3, 1.75, -0.8], [
      { text: 'form: depth fine, direction coarse', from: 0 },
      { text: 'motion: direction fine, depth coarse', from: 0 },
      { text: 'V2 → MT: depth enters the motion stream', from: 1 },
      { text: 'z = A / (A + B S)   (habituative gate)', from: 2 },
      { text: `on ${f2(dip.on)} − off ${f2(dip.off)} = ${f2(dip.net)};  rebound ${f2(dip.rebound)}`, from: 2 },
    ], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('v1', 'V1', [-3.6, 1.45, 0.6], { tone: 'gold', size: 'sm', alpha: win(l, 1.0, 1.6, 4.6, 5.2) }),
  lab('form', 'form stream (V1 → V2 → V4): orientation, depth', [-1.0, UP + 0.3, 0.5], { tone: 'light', size: 'xs', alpha: end(4.6) }),
  lab('mot', 'motion stream (V1 → MT → MST): direction', [-1.0, LO - 0.4, 0.5], { tone: 'light', size: 'xs', alpha: end(8.6) }),
  lab('cool', 'Ponce, Lomber and Born 2008: cooling V2', [SLUICE + 1.6, -0.15, 0.9], { tone: 'ember', size: 'xs', alpha: win(l, 20.6, 21.2, 23.8, 24.4) }),
  lab('g', 'direction · depth', [3.9, UP + 0.95, 0.3], { tone: 'dim', size: 'xs', alpha: win(l, 12.6, 13.2, 16.4, 17.0) }),
  lab('on', on(l), [-1.15, FY + 1.25, 1.1], { tone: 'gold', size: 'xs', alpha: end(24.8) }),
  lab('brk', 'real streams also feed back; this river runs one way only', [3.5, -1.5, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 12.6, 13.2, 16.0, 16.4) }),
]);
function on(l) { return l < 28.6 ? `input on: ON ${f2(V.MAE.on)} · OFF ${f2(V.MAE.off)}` : `input off: ON ${f2(V.MAE.reboundOn)} · OFF ${f2(V.MAE.reboundOff)}: rebound`; }

// =============================================== barber pole ===============================================================
const KEY = [-3.0, 0.75, 0]; const KR = 0.8; const INSET = [-3.0, -1.05, 0.05];
/** The dark board behind the keyhole and its velocity-space drawing, on an easel. */
const KB = { x: [-4.1, -1.85], y: [-1.6, 1.75], z: -0.05 };
const POLE = { cx: 2.9, cy: 0.1, w: 0.9, h: 2.7 };
/** Segments of the lines y - x = c (45°) clipped to a disc of radius R about o, shifted along the normal by s. */
function keyLines(o, R, s) {
  const out = [];
  for (let k = -3; k <= 3; k += 1) {
    const c = k * 0.3 + (s % 0.3); // distance along the normal (0.707, -0.707) direction, in steps of 0.3
    const half = Math.sqrt(Math.max(0, R * R - c * c)); if (half < 0.05) continue;
    const n = [0.7071, -0.7071]; const t = [0.7071, 0.7071];
    out.push([[o[0] + n[0] * c - t[0] * half, o[1] + n[1] * c - t[1] * half, o[2] + 0.05], [o[0] + n[0] * c + t[0] * half, o[1] + n[1] * c + t[1] * half, o[2] + 0.05]]);
  }
  return out;
}
/** Lines at 45° inside the pole rectangle, moving along their normal (down-right) by s: clipped segments and their ends. */
function poleLines(s) {
  const { cx, cy, w, h } = POLE; const segs = [];
  for (let k = -12; k <= 12; k += 1) {
    const c = k * 0.32 - (s % 0.32); // line: y - cy = (x - cx) + c
    const xa = Math.max(cx - w / 2, cx - h / 2 - c); const xb = Math.min(cx + w / 2, cx + h / 2 - c);
    if (xb - xa < 0.02) continue;
    segs.push([[xa, cy + (xa - cx) + c, 0.05], [xb, cy + (xb - cx) + c, 0.05]]);
  }
  return segs;
}
const poleSet = set('bp', (l) => {
  const s = 0.35 * l; const cap = clamp01((l - 22.0) / 6); const segs = poleLines(s);
  const pull = Math.floor(Math.max(0, l - 1.0) / 3) % 3; const vs = [[1, 0], [0, 1], [0.5, 0.5]]; const v = vs[pull];
  const tips = segs.flatMap(([a, b]) => [a, b]).filter((p) => Math.abs(Math.abs(p[0] - POLE.cx) - POLE.w / 2) < 1e-6);
  const mids = segs.map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.12]);
  const turned = (p) => { const d = Math.min(Math.abs(p[1] - (POLE.cy + POLE.h / 2)), Math.abs(p[1] - (POLE.cy - POLE.h / 2))); return clamp01(cap * 2.2 - d / (POLE.h / 2)); };
  return [
    floor('bp-floor', { size: [12, 0.06, 5] }),
    // the keyhole: a brass ring over sliding wax lines; the inset shows the constraint line and the pulled velocity; both on one board
    { id: 'bp-board-face', kind: 'slab', material: 'stone', channel: 1, tint: '#1f1d22', pos: [(KB.x[0] + KB.x[1]) / 2, (KB.y[0] + KB.y[1]) / 2, KB.z], size: [KB.x[1] - KB.x[0], KB.y[1] - KB.y[0], 0.04], g: 160, k: 0.4 },
    ...easel('bp-board-ez', { x: KB.x, y: KB.y, z: KB.z, d: 0.04, floorY: FT }),
    { id: 'bp-ring', kind: 'tubes', material: 'brass', channel: 1, paths: [Array.from({ length: 41 }, (_, i) => [KEY[0] + KR * Math.cos((i / 40) * 2 * Math.PI), KEY[1] + KR * Math.sin((i / 40) * 2 * Math.PI), KEY[2] + 0.06])], thick: 0.05, g: 120 },
    ...keyLines(KEY, KR - 0.04, s * 0.7071).map((p, i) => ({ id: `bp-kl${i}`, kind: 'bar', material: 'wax', channel: 2, tint: '#c9a46a', a: p[0], b: p[1], thick: 0.03, g: 30 })),
    { id: 'bp-cl', kind: 'bar', material: 'brass', channel: 3, a: [INSET[0] + 0.7 * 1.35, INSET[1] - 0.1 - 0.7 * 0.35, INSET[2] - 0.05], b: [INSET[0] - 0.7 * 0.35, INSET[1] - 0.1 + 0.7 * 1.35, INSET[2] - 0.05], thick: 0.02, g: 40 },
    ...arrow('bp-v', [INSET[0], INSET[1] - 0.1, INSET[2]], (Math.atan2(v[1], v[0]) * 180) / Math.PI, 0.7 * Math.hypot(...v), { mat: 'gold' }),
    ...arrow('bp-vn', [INSET[0], INSET[1] - 0.1, INSET[2] + 0.06], 45, 0.7 * V.LINE45.speed, { mat: 'iron', tint: '#9bb0c8', from: 1 }),
    // the pole: a dark frame, wax stripes, gold glints at the long sides' ends, arrows turning from the normal to the long axis
    { id: 'bp-back', kind: 'slab', material: 'stone', channel: 1, tint: '#26232a', pos: [POLE.cx, POLE.cy, -0.08], size: [POLE.w + 0.1, POLE.h + 0.1, 0.06], g: 120, k: 0.4 },
    ...easel('bp-back-ez', { x: [POLE.cx - POLE.w / 2 - 0.05, POLE.cx + POLE.w / 2 + 0.05], y: [POLE.cy - POLE.h / 2 - 0.05, POLE.cy + POLE.h / 2 + 0.05], z: -0.08, d: 0.06, floorY: FT }),
    ...segs.map((p, i) => ({ id: `bp-s${i}`, kind: 'bar', material: 'wax', channel: 2, tint: i % 2 ? '#d8d0c4' : '#b8433a', a: p[0], b: p[1], thick: 0.045, g: 24 })),
    { id: 'bp-glint', kind: 'spheres', material: 'gold', channel: 3, radius: 0.05, points: tips.length ? tips.map((p) => [p[0], p[1], 0.1]) : [[POLE.cx, POLE.cy, 0.1]], g: 40, from: 2 },
    ...arrows('bp-ar', mids.map((p) => ({ p, deg: mix(315, 270, turned(p)), len: 0.28 })), { mat: 'chalk', from: 2 }),
    ...slate('bp-slate', [-0.1, 1.85, -0.8], [
      { text: 'measured:  (v · n) n', from: 0 },
      { text: `v = (1, 0), n = (0.71, 0.71):  v · n = ${f3(V.LINE45.speed)}`, from: 0 },
      { text: 'constraint line:  u · n = v · n', from: 1 },
      { text: `terminators: sides ${f2(V.POLE_VOTE.vertical)}, top+bottom ${f2(V.POLE_VOTE.horizontal)}`, from: 2 },
    ], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('kh', 'the keyhole: pulled right, up, or diagonally, it looks the same', ([KEY[0], KEY[1] + 1.1, 0.2]).map((v, i) => v + [0, -0.3, 0][i]), { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 12.6, 13.0) }),
  lab('vs', 'velocity space', [INSET[0] + 0.3, INSET[1] - 0.45, 0.3], { tone: 'dim', size: 'xs', alpha: Math.max(win(l, 1.6, 2.2, 4.8, 5.4), win(l, 13.4, 14.0, 17.4, 18.0)) }),
  lab('nn', 'all tips lie on the constraint line', [INSET[0] + 0.4, INSET[1] + 0.95, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 17.4, 18.0) }),
  lab('hist', 'Guilford 1929, Wallach 1935; named by Marr and Ullman 1981', [1.6, 0.95, -0.4], { tone: 'dim', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
  lab('dir', 'percept: along the long axis', [POLE.cx + 1.25, POLE.cy, 0.3], { tone: 'gold', size: 'xs', alpha: end(29.4) }),
  lab('brk', 'capture is selective and takes time: the middle turns last', [POLE.cx, POLE.cy - 1.75, 0.6], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

// =============================================== regimes ===================================================================
const E1 = [-1.6, FY + 0.12, 0]; const E2 = [1.6, FY + 0.12, 0]; const S_W = 1.6 / 1.0; // 1 unit of w = 1.6 world units (L = 2 world → our K = 1 ... see preview)
const REG = ['together', 'phi', 'beta', 'succession'];
/** The glow of each ember at local time l under regime k (cycle of 1.6 s). */
function glows(l, k) {
  const ph = (l % 1.6) / 1.6;
  if (k === 0) return [ph < 0.5 ? 1 : 0, ph < 0.5 ? 1 : 0];
  const isi = [0, 0.08, 0.16, 0.4][k];
  return [ph < 0.3 ? 1 : 0, ph >= 0.3 + isi && ph < 0.6 + isi ? 1 : 0];
}
/** The toy G-wave summit (w in 0..L) at a looping model time. */
const previewL = 1.5; const previewK = 1; const PX = -1.2; const PS = 1.6;
function preview(l) {
  const tm = 0.22 * (((l - 30.0) / 3.2) % 1); const { x0, xL } = W.toyWeights(Math.max(1e-4, tm), V.TAU);
  return { tm, x0, xL, w: W.peak(previewL, previewK, xL / x0).w };
}
const regSet = set('rg', (l) => {
  const k = l < 8.8 ? 2 : l < 17.2 ? Math.min(3, Math.floor((l - 8.8) / 2.1)) : 2; const g = glows(l, k);
  const ph = (l % 1.6) / 1.6; const isi = [0, 0.08, 0.16, 0.4][k]; const u = clamp01((ph - 0.3) / Math.max(0.05, isi + 0.15));
  const bead = k === 2 && ph >= 0.3 && ph < 0.6 + isi; const pv = preview(l); const show = l >= 30.0;
  return [
    floor('rg-floor', { size: [12, 0.06, 5] }),
    field('rg-ash', [0, FY + 0.04, 0], 7, 2.6, { g: 900 }),
    ember('rg-e1', E1, { g: 160 }), ember('rg-e2', E2, { g: 160 }),
    { id: 'rg-g1', kind: 'spheres', material: 'gold', channel: 2, tint: '#ff8a3a', radius: 0.16, g: 40, points: [E1], alpha: Math.max(0.05, g[0]), to: 2 },
    { id: 'rg-g2', kind: 'spheres', material: 'gold', channel: 2, tint: '#ff8a3a', radius: 0.16, g: 40, points: [E2], alpha: Math.max(0.05, g[1]), to: 2 },
    { id: 'rg-bead', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffb04a', radius: 0.1, g: 30, points: [[mix(E1[0], E2[0], u), E1[1] + 0.18, 0]], alpha: bead ? 1 : 0.02, to: 2, float: 'the bead of glow is a percept: nothing travels between the embers' },
    // the cold probe: an iron rod between the embers that never warms
    { id: 'rg-probe', kind: 'bar', material: 'iron', channel: 1, a: [0, FY + 0.05, -0.4], b: [0, FY + 0.9, -0.4], thick: 0.025, g: 30, to: 2 },
    ...dial('rg-dial', [0, FY + 1.6, -0.9], -0.9 + 0.6 * k, { r: 0.36 }),
    ...rod('rg-dial-post', [0, FY + 1.6 - 0.36, -0.9]),
    // the variants as a column of short rows
    ...slate('rg-var-slate', [3.9, 0.4, -0.7], [
      { text: 'ISI: flash 1 off → flash 2 on', from: 0 },
      { text: 'delta: brighter 2nd, motion 2 → 1', from: 1 },
      { text: 'gamma: grows at onset, shrinks off', from: 1 },
      { text: 'split: one flash, two ways', from: 1 },
      { text: 'colour: red → green, switch midway', from: 1 },
    ], { h: 0.15, to: 2 }),
    // the G-wave preview: two dunes at the embers, the ridge, a needle at its summit
    dune('rg-d0', PX, 0.9, previewK, { s: PS, y0: FY + 0.05, z: -0.3, g: 600, from: 2 }),
    dune('rg-dL', PX + previewL * PS, 0.9, previewK, { s: PS, y0: FY + 0.05, z: -0.3, g: 600, from: 2 }),
    { ...ridge('rg-ridge', gw(pv.x0, pv.xL, previewL, previewK), { w0: -1.6, w1: previewL + 1.6, x0: PX, s: PS, y0: FY + 0.05, scale: 1.1, z: 0.2, from: 2, alpha: show ? 1 : 0 }), float: 'the brass profile of the two dunes\' sum, drawn in front of them' },
    ...needle('rg-ndl', PX + pv.w * PS, { x0: PX - 1.6, x1: PX + (previewL + 1.6) * PS, z: 0.55, from: 2 }),
    ...slate('rg-gw-slate', [3.9, 0.6, -0.7], [
      { text: 'G = x0 g(w) + xL g(w − L)', from: 2 },
      { text: `x0 = xL  ⇒  summit at L/2,  t = ${ms(V.T_HALF)} ms`, from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => {
  const k = l < 8.8 ? 2 : l < 17.2 ? Math.min(3, Math.floor((l - 8.8) / 2.1)) : 2; const pv = preview(l);
  return [
    lab('reg', `regime: ${REG[k]}`, [0, FY + 2.15, -0.9], { tone: 'gold', size: 'sm', alpha: win(l, 9.0, 9.6, 16.8, 17.2) }),
    lab('cold', 'probe between the embers: cold throughout', [0, FY + 1.05, -0.4], { tone: 'dim', size: 'xs', alpha: win(l, 1.0, 1.6, 8.4, 8.8) }),
    lab('esp', 'motion ESP: it seems to leave before flash 2 has lit', [0, 1.5, 0], { tone: 'ember', size: 'xs', alpha: win(l, 25.8, 26.4, 29.4, 29.8) }),
    lab('pv', `model t = ${ms(pv.tm, 0)} ms · summit w = ${f2(pv.w)} of L = ${f1(previewL)}`, [PX + 1.2, FY + 2.25, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 30.4, 31.0, 36.0, 36.6) }),
    lab('brk', 'nothing travels: the motion exists only in the network', [0, 1.5, 0], { tone: 'dim', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
  ];
});

// =============================================== formotion =================================================================
const F1 = [-3.3, 1.0, 0]; const F2 = [-1.2, 1.0, 0]; const SQ = 0.5; // the square's half side in frame space
const CH = { x0: -0.6, x1: 3.6, y: FY + 0.04 }; const V2 = [1.5, 1.1, -0.2]; const PIPE = [V2[0] + 0.5, V2[2]];
/** A square outline of chalk bars, half side r, centred on c. */
const square = (id, c, r, { alpha, from, to, mat = 'chalk', thick = 0.03, float } = {}) => {
  const p = [[-r, -r], [r, -r], [r, r], [-r, r], [-r, -r]].map(([x, y]) => [c[0] + x, c[1] + y, c[2] + 0.08]);
  return p.slice(0, 4).map((a, i) => ({ id: `${id}-e${i}`, kind: 'bar', material: mat, channel: 3, a, b: p[i + 1], thick, g: 30, ...(float ? { float } : {}), ...(alpha !== undefined ? { alpha } : {}), ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) }));
};
/** The eight ink lines that end on the square's sides (frame two), short iron strokes tinted black. */
function inkLines(c, r) {
  const out = []; const d = 0.32;
  for (const [sx, sy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) for (const o of [-0.22, 0.22]) {
    const a = sx ? [c[0] + sx * r, c[1] + o, c[2]] : [c[0] + o, c[1] + sy * r, c[2]];
    const b = sx ? [a[0] + sx * d, a[1], c[2]] : [a[0], a[1] + sy * d, c[2]];
    out.push([a, b]);
  }
  return out;
}
const glideAt = (l) => { const tm = 0.2 * ((Math.max(0, l - 13.4) / 2.4) % 1); const { x0, xL } = W.toyWeights(Math.max(1e-4, tm), V.TAU); return W.peak(V.SQUARE_SHIFT, 1, xL / x0).w / V.SQUARE_SHIFT; };
const formSet = set('fm', (l) => {
  const alt = Math.floor(l / 1.1) % 2; const both = l >= 4.6 && l < 8.8; const g = glideAt(l);
  return [
    floor('fm-floor', { size: [12, 0.06, 5] }),
    { id: 'fm-p1', kind: 'slab', material: 'stone', channel: 1, tint: '#d8d2c4', pos: [F1[0], F1[1], -0.06], size: [1.7, 1.7, 0.05], g: 120, k: 0.5 },
    { id: 'fm-p2', kind: 'slab', material: 'stone', channel: 1, tint: '#d8d2c4', pos: [F2[0], F2[1], -0.06], size: [1.7, 1.7, 0.05], g: 120, k: 0.5 },
    ...[F1, F2].flatMap((F, i) => easel(`fm-p${i + 1}-ez`, { x: [F[0] - 0.85, F[0] + 0.85], y: [F[1] - 0.85, F[1] + 0.85], z: -0.06, d: 0.05, floorY: FT })),
    ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => ({ id: `fm-disc${i}`, kind: 'disc', material: 'iron', channel: 2, tint: '#0e0d10', pos: [F1[0] + sx * SQ, F1[1] + sy * SQ, 0], radius: 0.24, thick: 0.04, g: 50, alpha: both || alt === 0 ? 1 : 0.15 })),
    ...inkLines(F2, SQ).map(([a, b], i) => ({ id: `fm-ink${i}`, kind: 'bar', material: 'iron', channel: 2, tint: '#141216', a, b, thick: 0.03, g: 16, alpha: both || alt === 1 ? 1 : 0.15 })),
    ...square('fm-sq1', F1, SQ, { alpha: both || alt === 0 ? 0.7 : 0.05 }),
    ...square('fm-sq2', F2, SQ, { alpha: both || alt === 1 ? 0.7 : 0.05 }),
    // failed matches: rust strokes from discs to lines
    ...[0, 1, 2].map((i) => ({ id: `fm-x${i}`, kind: 'bar', material: 'rust', channel: 2, a: [F1[0] + SQ, F1[1] - 0.4 + 0.4 * i, 0.03], b: [F2[0] - SQ - 0.3, F2[1] - 0.3 + 0.3 * i, 0.03], thick: 0.015, g: 16, alpha: Math.min(1, win(l, 4.8, 5.4, 8.4, 8.8) + 0.02) })),
    // the workshop (V2), the glass pipe, the water channel (MT) where one square glides
    // V2's workshop on a stone pier in the MT pool; a glass pipe runs from its floor down into the water
    { id: 'fm-v2', kind: 'slab', material: 'stone', channel: 1, tint: '#5a5248', pos: V2, size: [1.6, 0.8, 0.6], g: 120, from: 1 },
    ...plinth('fm-v2-pier', V2[0] - 0.3, V2[2], V2[1] - 0.4, { floorY: FT, from: 1 }),
    { id: 'fm-pipe', kind: 'bar', material: 'glass', channel: 3, a: [PIPE[0], FT, PIPE[1]], b: [PIPE[0], V2[1] - 0.4, PIPE[1]], thick: 0.08, g: 60, from: 1 },
    { id: 'fm-pulse', kind: 'spheres', material: 'glass', channel: 3, radius: 0.05, points: [0, 1, 2].map((i) => [PIPE[0], 0.6 - (((l * 0.8 + i / 3) % 1) * 2.2), PIPE[1]]), g: 20, from: 1 },
    { id: 'fm-mt', kind: 'water', material: 'water', channel: 2, pos: [(CH.x0 + CH.x1) / 2, CH.y, 0], radius: 1.6, ripples: 2, g: 200, from: 1 },
    ...square('fm-glide', [mix(CH.x0 + 0.8, CH.x1 - 0.8, g), CH.y + 0.45, 0.3], 0.35, { from: 1, thick: 0.04, float: 'the gliding square is the percept, drawn at the depth it is seen over the water' }),
    ...slate('fm-slate', [-2.2, -0.75, 0.6], [
      { text: `elements shared by the frames: ${V.SHARED_ELEMENTS}`, from: 0 },
      { text: 'matched: the completed boundary', from: 0 },
      { text: 'V2 completes → MT moves → MST tracks', from: 1 },
      { text: `shift ${f1(V.SQUARE_SHIFT)} K < 2K: one summit glides`, from: 2 },
    ], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('f1', 'frame 1: stone discs', [F1[0], F1[1] + 1.05, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 13.6, 14.2) }),
  lab('f2', 'frame 2: ink lines', [F2[0], F2[1] + 1.05, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 13.6, 14.2) }),
  lab('v2', 'V2: completes boundaries', [V2[0], V2[1] + 0.6, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
  lab('mt', 'MT: long-range motion', [(CH.x0 + CH.x1) / 2 + 0.6, CH.y + 1.05, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 13.8, 14.4, 20.8, 21.4) }),
  lab('who', 'Ramachandran, Rao and Vidyasagar 1973', [-2.2, 2.6, 0], { tone: 'dim', size: 'xs', alpha: win(l, 1.2, 1.8, 8.4, 8.8) }),
  lab('brk', 'signals cross between the streams, never shapes', [PIPE[0] + 1.3, -0.25, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
  lab('col', 'colour switching: the where stream carries the path, the what stream the colour', [0.6, 2.25, 0], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
]);

export const SETS_A = Object.freeze({ 'two-rivers': riversSet, 'barber-pole': poleSet, regimes: regSet, formotion: formSet });
export { E1, E2, PX, PS, previewL, previewK, hash, txt, S_W };
