/**
 * Film c16 (book cmrb): its first four scenes as sets for the shared dive kit. The bow's wire is M.difference, its vanes
 * M.cosineRates and M.populationVector; the yoke's sledges move by x_i = d_i (1 - left(t)), left = exp(-S(t)) from
 * M.goIntegral (the toy G = g t, or a constant G), so every sledge covers the same fraction at the same moment.
 */
import * as V from './c16-values.js';
import { floor, strike, FY, ownSet as set, lab, win, clamp01, mix, hash, txt, ease, sh, TIMBER, track, rateVane, arrow, stepOf, circle, easel, rod, FT, slateOn, hanger } from './c16-kit.js';
import { bell } from './c09-kit.js';

const { f1, f2, mn } = V;
const water = (id, pos, radius, o = {}) => ({ id, kind: 'water', material: 'water', channel: 2, pos, radius, ripples: 2, g: 120, ...o });
const river = (id, path, width = 0.55, o = {}) => ({ id, kind: 'band', material: 'glass', channel: 1, tint: '#5fb2e6', path, width, g: 160, k: 1.0, ...o });

// =============================================== delta =====================================================================
const WEDGE = [0, FY, -1.0];
const LP = [-2.9, FY + 0.05, 1.0]; const RP = [2.9, FY + 0.55, 1.0];
const deltaSet = set('dl', (l) => {
  const glow = [RP[0] + 1.0 + 0.5 * Math.sin(0.45 * l), FY + 1.6, RP[2] - 0.6 + 0.3 * Math.cos(0.45 * l)];
  const ang = Math.atan2(glow[1] - RP[1], glow[0] - RP[0]);
  return [
    floor('dl-floor', { size: [12, 0.06, 6.5] }),
    water('dl-src', [0, FY + 0.05, -2.7], 0.7),
    river('dl-in', [[0, FY + 0.04, -2.3], [0, FY + 0.04, -1.25]]),
    { id: 'dl-wedge', kind: 'slab', material: 'stone', channel: 1, tint: '#8d8679', pos: [WEDGE[0], FY + 0.22, WEDGE[2]], rot: [0, Math.PI / 4, 0], size: [0.5, 0.42, 0.5], g: 60 },
    river('dl-l', [[-0.25, FY + 0.04, -0.9], [-1.3, FY + 0.04, -0.3], [-2.4, FY + 0.04, 0.5]]),
    river('dl-r', [[0.25, FY + 0.04, -0.9], [1.3, FY + 0.04, -0.3], [2.4, FY + 0.04, 0.5]]),
    water('dl-pool', LP, 0.85),
    { id: 'dl-silt', kind: 'cloud', material: 'sand', body: false, g: 420, k: 1, points: (j) => { const a = hash(j, 3) * Math.PI * 2; const r = 0.75 * Math.sqrt(hash(j, 5)); return [LP[0] + r * Math.cos(a), FY + 0.07 + 0.02 * hash(j, 7), LP[2] + r * Math.sin(a) * 0.7]; } },
    { id: 'dl-wheel', kind: 'gear', material: 'iron', channel: 2, pos: RP, radius: 0.5, teeth: 12, angle: 1.4 * l, thick: 0.2, g: 200 },
    { id: 'dl-ptr', kind: 'bar', material: 'brass', channel: 3, a: RP, b: [RP[0] + 0.85 * Math.cos(ang), RP[1] + 0.85 * Math.sin(ang), RP[2] + 0.12], thick: 0.035, g: 30 },
    { id: 'dl-glow', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffb04a', radius: 0.1, points: [glow], g: 20 },
    ...rod('dl-glow-stand', [glow[0], glow[1] - 0.1, glow[2]]),
    // the two tablets, carved where each arm ends
    { id: 'dl-tl', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3734', pos: [LP[0], FY + 0.75, LP[2] - 1.15], size: [2.5, 0.8, 0.1], g: 120, k: 0.45 },
    ...easel('dl-tl-ez', { x: [LP[0] - 1.25, LP[0] + 1.25], y: [FY + 0.35, FY + 1.15], z: LP[2] - 1.15, d: 0.1, floorY: FT }),
    txt('dl-tl1', 'ventral: what is it?', [LP[0], FY + 0.9, LP[2] - 1.15 + 0.17], { h: 0.17 }),
    txt('dl-tl2', 'sound → meaning', [LP[0], FY + 0.62, LP[2] - 1.15 + 0.17], { h: 0.17, ink: 'chalk' }),
    { id: 'dl-tr', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3734', pos: [RP[0], FY + 1.6, RP[2] - 1.5], size: [2.5, 0.8, 0.1], g: 120, k: 0.45 },
    ...easel('dl-tr-ez', { x: [RP[0] - 1.25, RP[0] + 1.25], y: [FY + 1.2, FY + 2.0], z: RP[2] - 1.5, d: 0.1, floorY: FT }),
    txt('dl-tr1', 'dorsal: where? how?', [RP[0], FY + 1.75, RP[2] - 1.5 + 0.17], { h: 0.17 }),
    txt('dl-tr2', 'sound → action', [RP[0], FY + 1.47, RP[2] - 1.5 + 0.17], { h: 0.17, ink: 'chalk' }),
    txt('dl-a1', 'A1', [0, FY + 0.75, -2.7], { h: 0.3 }),
    ...slateOn('dl-inv', [0, FY + 1.35, -3.4], ['build: speaker-invariant,', '   rate-invariant meaning', 'keep in parallel: who spoke, how fast'], { h: 0.17, from: 1 }),
  ];
}, (l, end) => [
  lab('v', 'to anterior temporal cortex: identification', [LP[0], FY + 0.25, LP[2] + 1.0], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 12.6, 13.0) }),
  lab('d', 'to posterior parietal cortex: space and action', [RP[0], FY + 0.0, RP[2] + 0.9], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
  lab('brk', 'both arms brim as full as the source: a copy, not a half', [0, FY + 0.1, 1.9], { tone: 'ember', size: 'xs', alpha: win(l, 21.6, 22.2, 27.0, 27.8) }),
  lab('lrn', 'and the word in the silt is learned, not filtered', [0, FY - 0.25, 1.9], { tone: 'ember', size: 'xs', alpha: win(l, 22.4, 23.0, 27.0, 27.8) }),
]);

// =============================================== babble ====================================================================
const SL = [-2.5, 0.35, -0.4]; const SW = 2.6; const SH = 1.6; const EYE = [-2.5, 1.95, 0.2];
const NM = 18;
const mark = (j) => [SL[0] + (hash(j, 41) - 0.5) * (SW - 0.4), SL[1] + (hash(j, 43) - 0.5) * (SH - 0.4), SL[2] + 0.07];
const marksNow = (l) => Math.min(NM, Math.floor(l * 1.1));
const handAt = (l) => {
  if (l >= 17.6) { const tgt = mark(5); const u = ease((l - 18.4) / 1.6); return [mix(mark(11)[0], tgt[0], u), mix(mark(11)[1], tgt[1], u), tgt[2] + 0.08]; }
  const n = marksNow(l); const k = Math.max(0, n - 1); const a = mark(Math.max(0, k - 1)); const b = mark(k); const u = clamp01((l * 1.1) - n + 1);
  return [mix(a[0], b[0], u), mix(a[1], b[1], u), b[2] + 0.08];
};
const BELLS = [1.6, 2.6, 3.6];
const babbleSet = set('bb', (l) => {
  const n = marksNow(l); const grow = 1 + 0.15 * ease((l - 21.6) / 2.0); const hand = handAt(l);
  const pegs = Array.from({ length: n }, (_, j) => [EYE[0] + (mark(j)[0] - SL[0]) * 0.8, EYE[1] - 0.3, EYE[2] - 0.2]);
  const threads = pegs.map((p, j) => { const m = mark(j); return [[SL[0] + (m[0] - SL[0]) * grow, SL[1] + (m[1] - SL[1]) * grow, m[2]], p]; });
  const ring = Math.max(0, Math.min(3, Math.floor((l - 13.2) / 1.3) + 1));
  return [
    floor('bb-floor', { size: [12, 0.06, 5] }),
    { id: 'bb-slate', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4a55', pos: SL, size: [SW * grow, SH * grow, 0.08], g: 200, k: 0.4 },
    ...easel('bb-slate-ez', { x: [SL[0] - (SW * grow) / 2, SL[0] + (SW * grow) / 2], y: [SL[1] - (SH * grow) / 2, SL[1] + (SH * grow) / 2], z: SL[2], d: 0.08, floorY: FT }),
    n > 0 && { id: 'bb-marks', kind: 'tubes', material: 'chalk', channel: 2, paths: Array.from({ length: n }, (_, j) => { const m = mark(j); const p = [SL[0] + (m[0] - SL[0]) * grow, SL[1] + (m[1] - SL[1]) * grow, m[2]]; return [[p[0] - 0.1, p[1] - 0.07, p[2]], [p[0] + 0.1, p[1] + 0.07, p[2]]]; }), thick: 0.03, straight: true, g: 90 },
    { id: 'bb-hand', kind: 'spheres', material: 'gold', channel: 3, radius: 0.09, points: [hand], g: 20 },
    { id: 'bb-eye', kind: 'lens', material: 'glass', channel: 2, pos: EYE, radius: 0.2, thick: 0.12, g: 40 },
    { id: 'bb-gaze', kind: 'tubes', material: 'chalk', channel: 3, paths: [[EYE, hand]], thick: 0.008, straight: true, g: 30 },
    { id: 'bb-frame', kind: 'bar', material: 'wood', channel: 1, a: [EYE[0] - 1.6, EYE[1] - 0.25, EYE[2] - 0.2], b: [EYE[0] + 1.6, EYE[1] - 0.25, EYE[2] - 0.2], thick: 0.04, g: 40 },
    { id: 'bb-frame-stem', kind: 'bar', material: 'wood', channel: 1, a: [EYE[0], EYE[1] - 0.25, EYE[2] - 0.2], b: [EYE[0], EYE[1] - 0.1, EYE[2] - 0.09], thick: 0.03, g: 10 },
    ...[-1.6, 1.6].flatMap((dx, i) => rod(`bb-frame-post${'LR'[i]}`, [EYE[0] + dx, EYE[1] - 0.25, EYE[2] - 0.2], { mat: 'wood' })),
    n > 0 && { id: 'bb-thr', kind: 'tubes', material: 'thread', channel: 2, paths: threads, thick: 0.009, straight: true, g: 120, alpha: 0.6 + 0.4 * clamp01((l - 8.8) / 2) },
    // the gate (a brass latch) that releases the looked-at reach
    { id: 'bb-gate', kind: 'slab', material: 'brass', channel: 3, pos: [SL[0] + SW / 2 + 0.25, SL[1] - 0.3, SL[2] + 0.1], rot: [0, 0, -1.2 * ease((l - 17.8) / 1.0)], size: [0.08, 0.6, 0.08], g: 30, from: 2 },
    ...rod('bb-gate-post', [SL[0] + SW / 2 + 0.25, SL[1] - 0.3, SL[2] + 0.04], { from: 2 }),
    // hearing: three bells and the commands that rang them
    ...BELLS.map((x, i) => bell(`bb-bell${i}`, [x, 1.5, -0.2], 0.25 * Math.sin(3 * l + i) * (i < ring ? 1 : 0.2))),
    ...BELLS.map((x, i) => ({ id: `bb-cmd${i}`, kind: 'spheres', material: 'brass', channel: 3, radius: 0.08, points: [[x, -0.7, 0.2]], g: 16 })),
    ...BELLS.flatMap((x, i) => rod(`bb-cmd${i}-peg`, [x, -0.78, 0.2], { mat: 'brass' })),
    ...[BELLS[0] - 0.7, BELLS[2] + 0.7].flatMap((x, i) => rod(`bb-gallows-post${'LR'[i]}`, [x, 1.91, -0.2], { mat: 'wood' })),
    { id: 'bb-gallows-beam', kind: 'bar', material: 'wood', channel: 1, a: [BELLS[0] - 0.7, 1.875, -0.2], b: [BELLS[2] + 0.7, 1.875, -0.2], thick: 0.035, g: 30 },
    { id: 'bb-cords', kind: 'tubes', material: 'thread', channel: 2, paths: BELLS.map((x) => [[x, -0.62, 0.2], [x, 1.5, -0.2]]), thick: 0.012, straight: true, g: 60, from: 1 },
    txt('bb-t1', 'hand ↔ eye', [SL[0], -1.05, 0.3], { h: 0.2 }),
    txt('bb-t2', 'command → sound', [2.6, -1.05, 0.3], { h: 0.2 }),
  ];
}, (l, end) => [
  lab('st', `babbled reaches: ${marksNow(l)}`, [SL[0], SL[1] + 1.2, 0.4], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
  lab('nm', 'heard babble is normalised before it is mapped', [2.6, 2.3, 0.2], { tone: 'dim', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
  lab('bg', 'basal ganglia open the gate: the reach goes', [SL[0] + 1.6, SL[1] - 1.05, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 17.6, 18.2, 21.0, 21.4) }),
  lab('brk', 'the slate stretches: old threads must re-tighten', [SL[0], SL[1] + 1.2, 0.4], { tone: 'ember', size: 'xs', alpha: end(21.8) }),
  lab('hc', 'sounds come in head coordinates: no slate for the ear', [2.6, 2.3, 0.2], { tone: 'ember', size: 'xs', alpha: end(25.0) }),
]);

// =============================================== bow =======================================================================
const SHO = [-3.9, FY + 0.5, 0.8]; const POST = [2.6, FY, 0.8]; const TIPY = FY + 0.85;
const tipX = (l) => (l < 27.6 ? -2.4 + (l / 27.6) * 2.6 : mix(0.2, POST[0] - 0.12, ease((l - 27.6) / 2.4)));
const VC = [-1.8, 1.05, -1.2]; const VL = 0.75;
const bowSet = set('bw', (l) => {
  const x = tipX(l); const tip = [x, TIPY, POST[2]]; const tgt = [POST[0], TIPY, POST[2]];
  const contact = ease((l - 29.8) / 1.0); const elbow = [mix(SHO[0], x, 0.5), TIPY - 0.35, SHO[2]];
  const sag = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [mix(x, tgt[0] - 0.09, u), TIPY - contact * 0.1 * Math.sin(Math.PI * u), tgt[2]]; });
  const rung = Math.sin(6 * l) * 0.35 * contact;
  return [
    floor('bw-floor', { size: [12, 0.06, 5] }),
    { id: 'bw-post', kind: 'bar', material: 'brass', channel: 1, a: POST, b: [POST[0], FY + 1.6, POST[2]], thick: 0.07, g: 40 },
    { id: 'bw-post-ring', kind: 'disc', material: 'brass', channel: 1, pos: [POST[0], TIPY, POST[2] + 0.05], radius: 0.18, thick: 0.04, g: 30 },
    { id: 'bw-arm1', kind: 'bar', material: 'iron', channel: 1, a: SHO, b: elbow, thick: 0.06, g: 30 },
    { id: 'bw-arm2', kind: 'bar', material: 'iron', channel: 1, a: elbow, b: tip, thick: 0.05, g: 30 },
    { id: 'bw-tip', kind: 'spheres', material: 'gold', channel: 3, radius: 0.08, points: [tip], g: 20 },
    { id: 'bw-wire', kind: 'tubes', material: 'brass', channel: 2, paths: [sag], thick: 0.016, g: 60, alpha: 1 - 0.6 * contact },
    ...rod('bw-stand', [SHO[0], FY + 1.54, SHO[2]]),
    { id: 'bw-copy', kind: 'tubes', material: 'thread', channel: 2, paths: [[[elbow[0], elbow[1] + 0.09, elbow[2]], [SHO[0], FY + 1.55, SHO[2]]]], thick: 0.01, straight: true, g: 30 },
    { id: 'bw-dial', kind: 'disc', material: 'brass', channel: 3, pos: [SHO[0], FY + 1.7, SHO[2]], radius: 0.16, thick: 0.04, g: 30 },
    // the votes: three cells (shot 1), then eight cosine cells (shot 2), and their summed arrow
    ...[0, 120, 240].map((p, i) => rateVane(`bw-vote-v3${i}`, VC, p, VL * [1, 0.5, 0.5][i], { from: 1, to: 2 })),
    arrow('bw-vote-pv3', VC, [VC[0] + VL * V.POP3.x, VC[1] + VL * V.POP3.y, VC[2] + 0.05], { from: 1, to: 2 }),
    ...V.PREFS8.map((p, i) => rateVane(`bw-vote-v8${i}`, VC, p, VL * V.RATES8[i], { from: 2 })),
    arrow('bw-vote-pv8', VC, [VC[0] + 0.5 * VL * V.POP8.x, VC[1] + 0.5 * VL * V.POP8.y, VC[2] + 0.05], { from: 2 }),
    { id: 'bw-vote-hub', kind: 'disc', material: 'iron', channel: 1, pos: [VC[0], VC[1], VC[2] - 0.06], radius: VL + 0.15, thick: 0.03, tint: '#55525e', g: 80, from: 1 },
    ...rod('bw-vote-stand', [VC[0], VC[1] - VL - 0.15, VC[2] - 0.06], { from: 1 }),
    // the What-stream bell, which rings at a match
    bell('bw-bell', [4.1, 1.3, -0.2], rung, { radius: 0.22, depth: 0.3 }),
    ...hanger('bw-bell-hg', [4.1, 1.6, -0.2], { side: -0.6 }),
    ...slateOn('bw-sl', [2.0, 1.25, -1.5], [
      'Dᵢ = Tᵢ − Pᵢ',
      'T = (1, 0.5, 0.2)',
      'P = (0.2, 0.5, 0.7)',
      `D = (${V.BOW_D.map((d) => mn(d, Math.abs(d) < 1e-12 ? 0 : 1)).join(', ')})`,
      'vote: Σ rₖ (cos φₖ, sin φₖ)',
    ], { h: 0.17, from: 0, froms: [0, 0, 0, 0, 1] }),
  ];
}, (l, end) => {
  const x = tipX(l); const D = POST[0] - 0.12 - x;
  return [
    lab('T', 'T: target', [POST[0], FY + 1.85, POST[2]], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
    lab('P', 'P: present position', [x, TIPY - 0.35, POST[2] + 0.3], { tone: 'gold', size: 'xs', alpha: end(1.2) }),
    lab('D', D > 0.05 ? 'D: the wire, the distance left' : 'D = 0', [(x + POST[0]) / 2, TIPY + 0.3, POST[2]], { tone: 'light', size: 'xs', alpha: end(1.6) }),
    lab('ef', 'efference copy: the command reports P', [SHO[0], FY + 2.05, SHO[2]], { tone: 'light', size: 'xs', alpha: win(l, 13.2, 13.8, 17.0, 17.4) }),
    lab('g', 'Georgopoulos: one cell, wide tuning; the population points', [VC[0], VC[1] + 1.15, VC[2]], { tone: 'dim', size: 'xs', alpha: win(l, 17.4, 18.0, 21.0, 21.4) }),
    lab('v3', `vote: (${f2(V.POP3.x)}, ${f2(Math.abs(V.POP3.y))})`, [VC[0], VC[1] - 1.05, VC[2]], { tone: 'gold', size: 'xs', alpha: win(l, 21.6, 22.2, 25.2, 25.6) }),
    lab('v8', `vote: ${f2(V.POP8.angleDeg)}°`, [VC[0], VC[1] - 1.05, VC[2]], { tone: 'gold', size: 'xs', alpha: end(25.8) }),
    lab('brk', 'Where: a match falls silent · What: a match rings', [1.4, FY - 0.25, 1.6], { tone: 'ember', size: 'xs', alpha: end(30.0) }),
  ];
});

// =============================================== yoke ======================================================================
export const YK = Object.freeze({ HOME: 1.7, Z: [-1.0, 0, 1.0], S: 1.5, DRUM: [2.9, FY + 0.5, 0] });
/** Fraction of the way covered, by the scene's pulls (slowed: model time = scene time / slow). */
const PULLS = [
  { at: 0, kind: 'rest' },
  { at: 3.5, kind: 'toy', g: V.YOKE_G, slow: 3 },
  { at: 21.6, kind: 'const', G: 1, slow: 1.4 },
  { at: 25.8, kind: 'toy', g: 4 * V.YOKE_G, slow: 3 },
  { at: 29.8, kind: 'rest' },
  { at: 34.2, kind: 'toy', g: V.YOKE_G, slow: 3 },
];
export function coveredAt(l) {
  const k = stepOf(l, PULLS.map((p) => p.at)); const p = PULLS[k]; const tau = Math.max(0, (l - p.at - 0.5) / (p.slow ?? 1));
  const back = ease((l - p.at) / 0.5);
  const now = p.kind === 'rest' ? 0 : p.kind === 'toy' ? 1 - V.left(p.g, tau) : 1 - V.M.synchrony([1], V.M.goIntegral({ g: p.G, p: 0 }, tau))[0];
  if (k === 0) return 0;
  const before = (() => { const q = PULLS[k - 1]; if (q.kind === 'rest') return 0; const tq = Math.max(0, (p.at - q.at - 0.5) / (q.slow ?? 1)); return q.kind === 'toy' ? 1 - V.left(q.g, tq) : 1 - Math.exp(-q.G * tq); })();
  return l - p.at < 0.5 ? mix(before, 0, back) : now;
}
/** The sledges, tracks, threads, drum, halfway bars and timber yoke for distances d and fraction covered c. */
export function yokePieces(id, d, c, { spin = 0, yokeAlpha = 1, from } = {}) {
  const out = [];
  d.forEach((di, i) => {
    const L = YK.S * di; const x0 = YK.HOME - L;
    out.push(...track(`${id}-t${i}`, x0, YK.Z[i], L, L * c, { pullTo: YK.DRUM[0] - 0.4, from }));
    out.push({ id: `${id}-h${i}`, kind: 'slab', material: 'chalk', channel: 3, pos: [x0 + L / 2, FY + 0.004, YK.Z[i]], size: [0.07, 0.012, 0.6], g: 24, alpha: c >= 0.5 ? 1 : 0.3, ...sh(from) });
  });
  out.push({ id: `${id}-drum`, kind: 'gear', material: 'iron', channel: 1, pos: YK.DRUM, radius: 0.45, teeth: 10, angle: spin, thick: 0.6, rot: [0, Math.PI / 2, 0], g: 160, ...sh(from) });
  out.push({ id: `${id}-yoke`, kind: 'bar', material: 'wood', channel: 1, a: [YK.HOME + 0.45, FY + 0.39, -1.3], b: [YK.HOME + 0.45, FY + 0.39, 1.3], thick: 0.07, g: 40, alpha: yokeAlpha, ...sh(from) });
  [-1.3, 1.3].forEach((z, i) => out.push(...rod(`${id}-yoke-post${'LR'[i]}`, [YK.HOME + 0.45, FY + 0.32, z], { mat: 'wood', alpha: yokeAlpha, from })));
  out.push({ id: `${id}-home`, kind: 'bar', material: 'brass', channel: 1, a: [YK.HOME + 0.2, FY + 0.03, -1.3], b: [YK.HOME + 0.2, FY + 0.03, 1.3], thick: 0.03, g: 20, ...sh(from) });
  return out;
}
export const YL = [0.5, 0.8, -2.7];
/** The derivation slate of the yoke (also drawn in the hold, so its letters stay solid there). */
export const yokeSlate = () => [
  ...slateOn('yk-sl', YL, [
    'dPᵢ/dt = G(t) [Tᵢ − Pᵢ]+',
    'xᵢ = Tᵢ − Pᵢ:   dxᵢ/dt = −G xᵢ',
    'd(ln xᵢ)/dt = −G   (one G for all i)',
    'xᵢ(t) = xᵢ(0) e^(−S(t)),   S = ∫ G',
    `G = 1, t = ln 2:  1 → ${f2(V.SYNC[0])},  3 → ${f2(V.SYNC[1])}`,
    'G → kG:  S → kS,  same points, sooner',
  ], { h: 0.16, from: 0, froms: [0, 1, 2, 3, 5, 6] }),
];
const yokeSet = set('yk', (l) => {
  const c = coveredAt(l); const strikeOn = l >= 34.2;
  return [
    floor('yk-floor', { size: [12, 0.06, 6] }),
    ...yokePieces('yk', V.TRACKS, c, { spin: 3 * c * Math.PI, yokeAlpha: strikeOn ? 0.35 : 1 }),
    strikeOn && { id: 'yk-x', kind: 'bar', material: 'rust', channel: 2, a: [YK.HOME + 0.1, FY + 0.56, -1.3], b: [YK.HOME + 0.8, FY + 0.5, 1.3], thick: 0.035, g: 30, from: 7 },
    ...yokeSlate(),
  ];
}, (l, end) => {
  const c = coveredAt(l); const k = stepOf(l, PULLS.map((p) => p.at)); const p = PULLS[k];
  const gs = p.kind === 'toy' ? `G = ${p.g} t` : p.kind === 'const' ? 'G = 1' : 'G = 0';
  return [
    lab('fr', `${gs} · every sledge has covered ${f2(c)} of its track`, [-1.0, FY + 1.05, 1.5], { tone: 'gold', size: 'sm', alpha: end(1.0) }),
    lab('sl', 'model time slowed for the eye', [YK.DRUM[0], FY + 1.25, 0], { tone: 'dim', size: 'xs', alpha: end(3.6) }),
    lab('pr', 'D primed, G = 0: the will has not opened the gate', [-1.0, FY + 1.4, 1.5], { tone: 'light', size: 'xs', alpha: win(l, 30.0, 30.6, 33.6, 34.0) }),
    lab('brk', 'no rope binds them: the drum speed is a shared signal', [YK.HOME + 0.45, FY + 0.95, 1.3], { tone: 'ember', size: 'xs', alpha: end(34.4) }),
  ];
});

export const SETS_A = Object.freeze({ delta: deltaSet, babble: babbleSet, bow: bowSet, yoke: yokeSet });
export { TIMBER, circle, txt };
