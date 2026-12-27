/**
 * Film c06 (book cmrb): the sets of its first four scenes (dikes, coce, illuminant, good-competition) for the shared dive kit.
 * Every level, tint, tilt and height is drawn from ./c06-values.js (js/core/cmrb filling, shunting, c06-surface): the ponds'
 * tints by Yarbus's filled-in levels, the tanks' glass by the mill's compartments, the balances by the lantern's readings,
 * the sand columns by the shunting equilibrium. Labels print the same numbers.
 */
import { cloud, trail } from '../../../episodes/ep01-parts.js';
import { set, lab, win, txt, strip, ticks, ringPoints, boxCloud, clamp01, easel, standSlate, floor, propBalance, propLantern, FLOOR_TOP } from './c06-kit.js';
import * as V from './c06-values.js';

const { f2, f3, s2, grey, mixHex } = V;
const RED = '#d4483a';
const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const tween = (a, b, u) => a + (b - a) * clamp01(u);

// =============================================== dikes =====================================================================
const FY = -1.6; const SQ = [-1.9, 1.9]; const SIDE = 2.0; const PZ = 0.5;
const STRIP_D = [0, -0.25, -3.3]; const SW = 6.0; const SH = 1.3; const YS = 0.055;
const PANEL = [4.75, FY, -0.4];

function square(cx, tint, k) {
  const h = SIDE / 2; const y = FY + 0.14;
  const c = [[[-h, -h], [h, -h]], [[h, -h], [h, h]], [[h, h], [-h, h]], [[-h, h], [-h, -h]]];
  return c.map(([a, b], i) => ({ id: `dk-w${k}${i}`, kind: 'bar', material: 'stone', channel: 1, tint, a: [cx + a[0], y, PZ + a[1]], b: [cx + b[0], y, PZ + b[1]], thick: 0.1, g: 50, to: 1 }));
}

const dikes = set('dk', (l) => {
  const lift = win(l, 13.2, 14.8);
  const pondTint = (lv) => (lv > 0 ? mixHex(RED, '#ff9e8c', lift * Math.min(1, lv / 6.2)) : mixHex(RED, '#4a0f0b', lift * Math.min(1, -lv / 6.2)));
  const mixU = win(l, 22.4, 25.0);
  return [
    floor('dk-floor', { size: [14, 0.06, 10] }),
    // the red meadow lies on a low stone dais; the side room has its own
    { id: 'dk-dais', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3633', pos: [0, (FLOOR_TOP + FY - 0.04) / 2 - 0.04, PZ], size: [7.6, FY - FLOOR_TOP + 0.04, 3.8], g: 120, k: 0.35 },
    { id: 'dk-meadow', kind: 'slab', material: 'chalk', channel: 2, tint: RED, pos: [0, FY - 0.02, PZ], size: [7.4, 0.04, 3.6], g: 420, k: 0.8 },
    ...square(SQ[0], '#1c1a19', 0), ...square(SQ[1], '#ece8e0', 1),
    { id: 'dk-rb', kind: 'slab', material: 'stone', channel: 1, tint: '#1c1a19', pos: [SQ[0], FY + 0.06, PZ], size: [SIDE, 0.04, SIDE], g: 120, k: 0.4, to: 1 },
    { id: 'dk-rw', kind: 'slab', material: 'stone', channel: 1, tint: '#ece8e0', pos: [SQ[1], FY + 0.06, PZ], size: [SIDE, 0.04, SIDE], g: 120, k: 0.6, to: 1 },
    { id: 'dk-p0', kind: 'disc', material: 'stone', channel: 2, tint: pondTint(V.YARBUS.after.diskBlack), pos: [SQ[0], FY + 0.11, PZ], rot: [-Math.PI / 2, 0, 0], radius: 0.44, thick: 0.03, g: 90 },
    { id: 'dk-p1', kind: 'disc', material: 'stone', channel: 2, tint: pondTint(V.YARBUS.after.diskWhite), pos: [SQ[1], FY + 0.11, PZ], rot: [-Math.PI / 2, 0, 0], radius: 0.44, thick: 0.03, g: 90 },
    { id: 'dk-w0', kind: 'water', material: 'water', channel: 2, tint: '#f06a5a', pos: [SQ[0], FY + 0.14, PZ], radius: 0.4, ripples: 1, g: 40, alpha: 0.35 },
    { id: 'dk-w1', kind: 'water', material: 'water', channel: 2, tint: '#f06a5a', pos: [SQ[1], FY + 0.14, PZ], radius: 0.4, ripples: 1, g: 40, alpha: 0.35 },
    { id: 'dk-r0', kind: 'spheres', material: 'stone', channel: 3, radius: 0.07, points: ringPoints([SQ[0], FY + 0.15, PZ], 0.5, 18), g: 110 },
    { id: 'dk-r1', kind: 'spheres', material: 'stone', channel: 3, radius: 0.07, points: ringPoints([SQ[1], FY + 0.15, PZ], 0.5, 18), g: 110 },
    // the strip chart of filled-in level along a line through both ponds: before, then after the fading
    { id: 'dk-board', kind: 'slab', material: 'stone', channel: 1, tint: '#262429', pos: [STRIP_D[0], STRIP_D[1], STRIP_D[2] + 0.01], size: [SW + 0.3, SH + 0.2, 0.1], g: 140, k: 0.4 },
    ...easel('dk-ez', { x: [-SW / 2 - 0.15, SW / 2 + 0.15], y: [STRIP_D[1] - SH / 2 - 0.1, STRIP_D[1] + SH / 2 + 0.1], z: STRIP_D[2] + 0.01, d: 0.1 }),
    // one chart: its ticks and profiles are marks on the same board (they cross at the edges by design)
    ...[...strip(STRIP_D, V.YARBUS.profileBefore, { w: SW, h: SH, scale: YS, board: false, to: 2 }),
      ...strip(STRIP_D, V.YARBUS.profileAfter, { w: SW, h: SH, scale: YS, board: false, from: 2, ink: 'chalk' }),
      ...ticks(STRIP_D, [11, 35, 59, 83], 96, { w: SW, h: SH, to: 1 }),
      ...ticks(STRIP_D, [19, 27, 67, 75], 96, { w: SW, h: SH })].map((q, i) => ({ ...q, id: `dk-mark${i}` })),
    // the side room: equiluminant red and green, the central boundary failing, both filled with one mixture inside the frame
    { id: 'dk-side', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3633', pos: [PANEL[0], (FLOOR_TOP + FY) / 2 - 0.04, PANEL[2]], size: [1.9, FY - FLOOR_TOP + 0.04, 1.7], g: 60, k: 0.35, from: 3 },
    { id: 'dk-red', kind: 'slab', material: 'chalk', channel: 1, tint: mixHex('#e04a3a', '#e8d040', mixU), pos: [PANEL[0] - 0.42, FY + 0.02, PANEL[2]], size: [0.84, 0.04, 1.3], g: 70, from: 3 },
    { id: 'dk-green', kind: 'slab', material: 'chalk', channel: 1, tint: mixHex('#4cc055', '#e8d040', mixU), pos: [PANEL[0] + 0.42, FY + 0.02, PANEL[2]], size: [0.84, 0.04, 1.3], g: 70, from: 3 },
    { id: 'dk-mid', kind: 'bar', material: 'iron', channel: 2, a: [PANEL[0], FY + 0.08, PANEL[2] - 0.65], b: [PANEL[0], FY + 0.08, PANEL[2] + 0.65], thick: 0.02, g: 20, from: 3, alpha: 1 - mixU },
    ...[[-0.9, -0.72, 0.9, -0.72], [-0.9, 0.72, 0.9, 0.72], [-0.9, -0.72, -0.9, 0.72], [0.9, -0.72, 0.9, 0.72]].map(([x0, z0, x1, z1], i) => ({ id: `dk-fr${i}`, kind: 'bar', material: 'iron', channel: 2, a: [PANEL[0] + x0, FY + 0.08, PANEL[2] + z0], b: [PANEL[0] + x1, FY + 0.08, PANEL[2] + z1], thick: 0.05, g: 24, from: 3 })),
  ];
}, (l, end) => {
  const Y = V.YARBUS;
  return [
    lab('blk', 'black', [SQ[0], FY + 0.3, PZ + 1.35], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 5.0, 5.6) }),
    lab('wht', 'white', [SQ[1], FY + 0.3, PZ + 1.35], { tone: 'light', size: 'xs', alpha: win(l, 1.8, 2.4, 5.0, 5.6) }),
    lab('same', 'both disks: the same red as the field', [0, FY + 0.3, PZ + 1.35], { tone: 'dim', size: 'xs', alpha: win(l, 2.4, 3.0, 8.6, 9.0) }),
    lab('fade', 'stabilized edges fade: the square walls sink', [0, FY + 0.3, PZ + 1.35], { tone: 'gold', size: 'xs', alpha: win(l, 5.4, 6.0, 12.6, 13.0) }),
    lab('rim', 'round rims stand: barriers', [SQ[0], FY + 0.3, PZ - 0.85], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 16.6, 17.0) }),
    lab('d0', `disk once in black: ${s2(Y.after.diskBlack)}, lighter`, [SQ[0], FY + 0.3, PZ + 1.0], { tone: 'gold', size: 'sm', alpha: end(14.4) }),
    lab('d1', `disk once in white: ${s2(Y.after.diskWhite)}, darker`, [SQ[1], FY + 0.3, PZ + 1.0], { tone: 'gold', size: 'sm', alpha: end(14.8) }),
    lab('bg', `the field: one level, ${s2(Y.after.bg)}`, [0, FY + 0.3, PZ + 1.35], { tone: 'light', size: 'xs', alpha: end(15.4) }),
    lab('sb', `before: black ${s2(Y.before.rectBlack)}, white ${s2(Y.before.rectWhite)}`, [STRIP_D[0] - 1.4, STRIP_D[1] - 0.95, STRIP_D[2]], { tone: 'dim', size: 'xs', alpha: win(l, 3.4, 4.0, 13.0, 13.4) }),
    lab('sa', 'after: the disks unchanged, the rest one level', [STRIP_D[0], STRIP_D[1] - 0.95, STRIP_D[2]], { tone: 'light', size: 'xs', alpha: end(14.0) }),
    lab('inv', 'contrast computed first, filled in later', [0, FY + 0.3, PZ + 1.35], { tone: 'gold', size: 'sm', alpha: win(l, 17.6, 18.2, 21.2, 21.6) }),
    lab('rg', 'equiluminant red and green', [PANEL[0], FY + 0.3, PANEL[2] - 1.0], { tone: 'light', size: 'xs', alpha: end(22.2) }),
    lab('gen', 'the frame still generates: one mixture fills it', [PANEL[0], FY + 0.3, PANEL[2] + 1.05], { tone: 'gold', size: 'xs', alpha: end(24.2) }),
    lab('riv', 'rivalry: boundaries compete (Chapter 11)', [0, FY + 0.3, PZ + 1.35], { tone: 'dim', size: 'xs', alpha: end(25.8) }),
  ];
});

// =============================================== coce ======================================================================
const TY = -1.4; const TW = 2.6; const TD = 1.9; const TX = [-1.4, 1.4];
const STRIP_C = [0, 0.75, -2.0]; const CW = 5.6; const CH = 1.2;
const rimDown = (l) => win(l, 25.8, 27.6);

const coce = set('cc', (l) => {
  const fill = win(l, 13.2, 15.0); const open = rimDown(l);
  const [lo, hi] = V.COCE_FRAMED.compartments.map((c) => c.mean);
  const tileTint = (m, warm) => mixHex('#8a8a8a', warm ? '#ffb347' : '#5aa0ff', fill * (1 - open) * Math.min(1, Math.abs(m) / 0.19));
  const rimY = TY + 0.3 - 0.45 * open; const PIER = TY - 0.04; const rimTop = Math.max(PIER + 0.03, rimY + 0.06);
  const R = [[-TW * 2 / 2 - 0.2, TW + 0.2], [-TD / 2 - 0.15, TD / 2 + 0.15]];
  const out = [
    { id: 'cc-lake', kind: 'water', material: 'water', channel: 2, pos: [0, TY - 0.08, 0], radius: 4.4, ripples: 1, g: 360, k: 0.7 },
    floor('cc-floor', { size: [14, 0.06, 9] }),
    // the two tanks stand on a stone pier that rises out of the lake
    { id: 'cc-pier', kind: 'slab', material: 'stone', channel: 1, tint: '#4a443e', pos: [0, (FLOOR_TOP + PIER) / 2 - 0.04, 0], size: [2 * TW + 0.8, PIER - FLOOR_TOP + 0.08, TD + 0.8], g: 140, k: 0.35 },
    { id: 'cc-base', kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [0, TY, 0], size: [2 * TW + 0.2, 0.08, TD + 0.2], g: 120, k: 0.4 },
    { id: 'cc-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#8a827a', pos: [0, TY + 0.25, 0], size: [0.1, 0.5, TD], g: 60 },
    { id: 'cc-tL', kind: 'slab', material: 'glass', channel: 3, tint: tileTint(lo, false), pos: [TX[0], TY + 0.12, 0], size: [TW - 0.1, 0.06, TD - 0.1], g: 120, k: 0.6 },
    { id: 'cc-tR', kind: 'slab', material: 'glass', channel: 3, tint: tileTint(hi, true), pos: [TX[1], TY + 0.12, 0], size: [TW - 0.1, 0.06, TD - 0.1], g: 120, k: 0.6 },
    { id: 'cc-cold', kind: 'spheres', material: 'glass', channel: 3, tint: '#5aa0ff', radius: 0.07, points: [-0.6, -0.2, 0.2, 0.6].map((z) => [-0.12, TY + 0.22, z]), g: 30 },
    { id: 'cc-warm', kind: 'spheres', material: 'glass', channel: 3, tint: '#ffb347', radius: 0.07, points: [-0.6, -0.2, 0.2, 0.6].map((z) => [0.12, TY + 0.22, z]), g: 30 },
    // the black frame: four low walls standing on the pier, sinking into it when the rim is lowered
    ...[[R[0][0], R[1][0], R[0][1], R[1][0]], [R[0][0], R[1][1], R[0][1], R[1][1]], [R[0][0], R[1][0], R[0][0], R[1][1]], [R[0][1], R[1][0], R[0][1], R[1][1]]].map(([x0, z0, x1, z1], i) => ({ id: `cc-rim${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#151515', pos: [(x0 + x1) / 2, (PIER + rimTop) / 2, (z0 + z1) / 2], size: [Math.abs(x1 - x0) + 0.12, rimTop - PIER, Math.abs(z1 - z0) + 0.12], g: 40, to: 4 })),
    { id: 'cc-board', kind: 'slab', material: 'stone', channel: 1, tint: '#262429', pos: [STRIP_C[0], STRIP_C[1], STRIP_C[2] + 0.01], size: [CW + 0.3, CH + 0.2, 0.1], g: 140, k: 0.4 },
    ...easel('cc-ez', { x: [-CW / 2 - 0.15, CW / 2 + 0.15], y: [STRIP_C[1] - CH / 2 - 0.1, STRIP_C[1] + CH / 2 + 0.1], z: STRIP_C[2] + 0.01, d: 0.1 }),
    ...strip(STRIP_C, V.COCE_STIM.map((v) => v - 0.5), { w: CW, h: CH, scale: 3.0, board: false, to: 1 }),
    ...strip(STRIP_C, V.COCE_FRAMED.feature, { w: CW, h: CH, scale: 13, board: false, from: 1, to: 2, ink: 'chalk' }),
    ...strip(STRIP_C, V.COCE_FRAMED.output, { w: CW, h: CH, scale: 2.2, board: false, from: 2, to: 4 }),
    ...strip(STRIP_C, V.COCE_OPEN.output, { w: CW, h: CH, scale: 2.2, board: false, from: 4, ink: 'chalk' }),
    ...ticks(STRIP_C, [59], 120, { w: CW, h: CH }),
    ...standSlate('cc-sl', [0, 2.35, -2.3], [
      'dSᵢ/dt = −D·Sᵢ + Σⱼ Pᵢⱼ·(Sⱼ − Sᵢ) + Xᵢ',
      'sealed: Σᵢ Σⱼ Pᵢⱼ·(Sⱼ − Sᵢ) = 0',
      '0 = −D·ΣS + ΣX   ⇒   mean S = ΣX / (D·N)',
      `+5/10 = ${s2(V.COCE_TOY.closed.raised)}   −5/10 = ${s2(V.COCE_TOY.closed.dipped)}   (5 − 5)/100 = ${f2(V.COCE_TOY.joined)}`,
    ], { h: 0.17, froms: [2, 2, 3, 3], from: 2, gap: 1.55 }),
  ];
  return out;
}, (l, end) => {
  const [lo, hi] = V.COCE_FRAMED.compartments.map((c) => c.mean);
  const stage = l < 9 ? 'luminance: L0 with a mirror cusp' : l < 13.2 ? 'feature contours: −f beside +f' : l < 25.8 ? 'filled in, framed: two flat levels' : 'filled in, open: one level';
  return [
    lab('stage', stage, [STRIP_C[0], STRIP_C[1] - 0.82, STRIP_C[2]], { tone: 'light', size: 'xs', alpha: end(2.0) }),
    lab('cold', 'cold spring: −f', [-0.9, TY + 0.6, TD / 2 + 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 25.4, 25.8) }),
    lab('warm', 'warm spring: +f', [0.9, TY + 0.6, TD / 2 + 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.8, 10.4, 25.4, 25.8) }),
    lab('lv0', `left tank: ${f3(lo)}`, [TX[0], TY + 0.5, -0.2], { tone: 'light', size: 'xs', alpha: win(l, 14.6, 15.2, 25.6, 26.0) }),
    lab('lv1', `right tank: +${f3(hi)}`, [TX[1], TY + 0.5, -0.2], { tone: 'gold', size: 'xs', alpha: win(l, 14.8, 15.4, 25.6, 26.0) }),
    lab('rim', 'the black frame closes both tanks', [0, TY + 0.55, TD / 2 + 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
    lab('open', `rim lowered: one lake, mean ${f3(V.COCE_OPEN.compartments[0].mean)}`, [0, TY + 0.55, TD / 2 + 0.6], { tone: 'gold', size: 'sm', alpha: end(27.6) }),
    lab('webs', 'small boundary webs on the cusps keep a little shading', [0, TY - 0.1, TD / 2 + 1.1], { tone: 'dim', size: 'xs', alpha: end(28.2) }),
  ];
});

// =============================================== illuminant ================================================================
const IY = -1.5; const TRAY = { left: '#e2c66a', right: '#8a2f2c' }; const TRAY_TOP = IY + 0.07;
const CARD = [3.6, 0.6, -1.7]; const MAST = [0, 3.0, -1.6]; const PIV = [0, 2.9, -0.6];
const swingOn = (l) => l >= 15 && l < 21.6;

const illuminant = set('il', (l) => {
  const xl = swingOn(l) ? V.lanternX(l) : 0;
  const cart = win(l, 21.6, 23.0) * (1 - win(l, 25.6, 27.4));
  const ac = V.acrossAt(xl); const wi = V.withinAt(xl);
  const tilt = (r, ref) => 3 * (r - ref);
  const disk = l >= 9 && l < 17.4;
  const dl = l < 13 ? 1 : 2; const both = l < 13 ? 1 + 99 * win(l, 10.0, 12.0) : 1;
  return [
    floor('il-floor', { size: [14, 0.06, 9] }),
    { id: 'il-dais', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3633', pos: [0, (FLOOR_TOP + IY - 0.07) / 2 - 0.04, 0], size: [8.4, IY - 0.07 - FLOOR_TOP + 0.08, 2.4], g: 120, k: 0.35 },
    { id: 'il-tl', kind: 'slab', material: 'stone', channel: 1, tint: mixHex(TRAY.left, '#1d1d1d', cart), pos: [-2.1, IY, 0], size: [4.0, 0.14, 2.2], g: 140, k: 0.5 },
    { id: 'il-tr', kind: 'slab', material: 'stone', channel: 1, tint: mixHex(TRAY.right, '#1d1d1d', cart), pos: [2.1, IY, 0], size: [4.0, 0.14, 2.2], g: 140, k: 0.5 },
    { ...cloud('sand', [-2.1, IY + 0.12, 0], [3.7, 0.06, 1.9], { g: 420, k: 0.7, to: 3 }), id: 'il-sl' },
    { ...cloud('sand', [2.1, IY + 0.12, 0], [3.7, 0.06, 1.9], { g: 300, k: 0.45, to: 3, seed: 7 }), id: 'il-sr' },
    { ...cloud('sand', [-2.1, IY + 0.12, 0], [3.7, 0.06, 1.9], { g: 420, k: 0.7, from: 4 }), id: 'il-sl2' },
    { ...cloud('sand', [2.1, IY + 0.12, 0], [3.7, 0.06, 1.9], { g: 300, k: 0.45, from: 4, seed: 7 }), id: 'il-sr2' },
    // the rims the discounting keeps: coloured glass edging along each tray's border
    ...[[-4.1, -0.1, TRAY.left, 'L'], [0.1, 4.1, TRAY.right, 'R']].flatMap(([x0, x1, c, k]) => [[x0, -1.1, x1, -1.1], [x0, 1.1, x1, 1.1], [x0, -1.1, x0, 1.1], [x1, -1.1, x1, 1.1]].map(([a0, z0, a1, z1], i) => ({ id: `il-rim${k}${i}`, kind: 'bar', material: 'glass', channel: 3, tint: c, a: [a0, IY + 0.12, z0], b: [a1, IY + 0.12, z1], thick: 0.06, g: 30, from: 3 }))),
    // the lantern on its arm, and the light it pours
    { id: 'il-mast', kind: 'bar', material: 'iron', channel: 2, a: [MAST[0], FLOOR_TOP, MAST[2]], b: MAST, thick: 0.06, g: 40 },
    { id: 'il-boom', kind: 'bar', material: 'iron', channel: 2, a: [MAST[0], PIV[1] + 0.05, MAST[2]], b: [PIV[0], PIV[1] + 0.05, PIV[2] + 0.05], thick: 0.05, g: 24 },
    { id: 'il-arm', kind: 'bar', material: 'iron', channel: 2, a: PIV, b: [xl, 1.63, -0.2], thick: 0.04, g: 100 },
    ...propLantern('il-lamp', { foot: [xl, 1.6 - 0.55, -0.2], height: 0.55 }).pieces,
    { ...cloud('light', [0, 0.0, 0], [6.5, 2.6, 2.0], { g: 520, k: 0.55, to: 3 }), id: 'il-light' },
    // two balances: across the border at x = 0, within the left tray at x = -2
    ...propBalance('il-bac', { pivot: [0, IY + 1.15, 0.7], arm: 0.9, tilt: tilt(ac.reading, ac.limit), floorY: TRAY_TOP, from: 1, to: 3 }).pieces,
    ...propBalance('il-bwi', { pivot: [-2.0, IY + 1.15, 0.7], arm: 0.9, tilt: tilt(wi.reading, 0), floorY: TRAY_TOP, from: 1, to: 3 }).pieces,
    // the disk-annulus card under two lights
    ...(disk ? [
      { id: 'il-ann', kind: 'disc', material: 'stone', channel: 1, tint: grey(0.4 * Math.log10(both * 10), 0, 1.5), pos: CARD, radius: 0.7, thick: 0.06, g: 90, from: 1, to: 2 },
      { id: 'il-disk', kind: 'disc', material: 'stone', channel: 1, tint: grey(0.5 * dl * Math.log10(both * 10), 0, 1.5), pos: [CARD[0], CARD[1], CARD[2] + 0.06], radius: 0.32, thick: 0.06, g: 60, from: 1, to: 2 },
      ...easel('il-ezc', { x: [CARD[0] - 0.7, CARD[0] + 0.7], y: [CARD[1] - 0.7, CARD[1] + 0.7], z: CARD[2], d: 0.06, from: 1, to: 2 }),
    ] : []),
    // anchoring: a broad bright patch is white, a narrow brighter one glows
    { id: 'il-broad', kind: 'slab', material: 'chalk', channel: 1, pos: [-1.2, 1.1, -1.6], size: [1.6, 0.6, 0.06], g: 80, from: 5 },
    ...easel('il-ezb', { x: [-2.0, -0.4], y: [0.8, 1.4], z: -1.6, d: 0.06, from: 5 }),
    { id: 'il-narrow', kind: 'slab', material: 'glass', channel: 3, tint: '#fff6d8', pos: [1.4, 1.1, -1.6], size: [0.2, 0.6, 0.06], g: 40, from: 5 },
    ...easel('il-ezn', { x: [1.25, 1.55], y: [0.8, 1.4], z: -1.6, d: 0.06, from: 5 }),
    { ...cloud('light', [1.4, 1.1, -1.5], [0.6, 0.9, 0.2], { g: 160, k: 1.3, from: 5 }), id: 'il-glow' },
  ];
}, (l, end) => {
  const xl = swingOn(l) ? V.lanternX(l) : 0; const ac = V.acrossAt(xl); const wi = V.withinAt(xl);
  return [
    lab('ri', 'reflected light = R · I', [0, 2.3, -0.4], { tone: 'gold', size: 'sm', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
    lab('dk1', `disk and ring ×100: share ${f3(V.SHARE.base)} → ${f3(V.SHARE.both)}`, [CARD[0], 1.6, CARD[2]], { tone: 'gold', size: 'xs', alpha: win(l, 10.0, 10.6, 12.8, 13.2) }),
    lab('dk2', `disk alone ×2: share ${f3(V.SHARE.base)} → ${f3(V.SHARE.disk)}`, [CARD[0], 1.6, CARD[2]], { tone: 'ember', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
    lab('mill', `the mill's disk: ${f3(V.DISK.one.level)}, ×100 ${f3(V.DISK.hundred.level)}, disk lit ${f3(V.DISK.lit.level)}`, [CARD[0] - 0.2, -0.35, CARD[2]], { tone: 'light', size: 'xs', alpha: win(l, 13.8, 14.4, 17.0, 17.4) }),
    lab('ac', `across: ${f3(ac.reading)} (limit ${f3(ac.limit)})`, [0.2, IY + 1.75, 0.7], { tone: 'gold', size: 'sm', alpha: win(l, 18.6, 19.2, 21.2, 21.6) }),
    lab('wi', `within: ${s2(wi.reading)}`, [-2.0, IY + 1.75, 0.7], { tone: 'ember', size: 'sm', alpha: win(l, 18.8, 19.4, 21.2, 21.6) }),
    lab('land', 'Land\'s Mondrians: interiors attenuated, borders kept', [0, IY - 0.2, 1.5], { tone: 'dim', size: 'xs', alpha: win(l, 19.6, 20.2, 24.8, 25.2) }),
    lab('cart', 'the cartoon: feature contours only', [0, 2.3, -0.4], { tone: 'light', size: 'sm', alpha: win(l, 22.4, 23.0, 25.2, 25.6) }),
    lab('evo', 'so boundaries evolved no later than discounting', [0, IY - 0.2, 1.5], { tone: 'dim', size: 'xs', alpha: win(l, 26.0, 26.6, 28.6, 29.0) }),
    lab('refill', 'filled in: colour from the rims, light removed', [0, 2.3, -0.4], { tone: 'gold', size: 'sm', alpha: win(l, 26.4, 27.0, 28.6, 29.0) }),
    lab('wb', `broad: white, ${f2(V.GLOW.broad)}`, [-1.2, 1.65, -1.6], { tone: 'light', size: 'xs', alpha: end(30.2) }),
    lab('wn', `narrow: ${f2(V.GLOW.narrow)} × white, it glows`, [1.4, 1.65, -1.6], { tone: 'gold', size: 'xs', alpha: end(30.4) }),
  ];
});

// =============================================== good competition ==========================================================
const VX = [-3.6, -2.7, -1.8]; const VY = -1.6; const VH = 2.2; const VW = 0.6;
const stateAt = (l) => {
  if (l < 21.6) return V.LOW.x.map((x) => x * win(l, 1.6, 4.6));
  if (l < 25.8) return V.LOW.x.map((x, i) => tween(x, V.HIGH.x[i], (l - 21.6) / 1.6));
  return V.HIGH.x.map((x, i) => tween(x, V.BARE_HIGH[i], (l - 25.8) / 1.6));
};

const goodCompetition = set('gc', (l) => {
  const x = stateAt(l); const tot = x.reduce((a, b) => a + b, 0); const off = win(l, 25.8, 27.0);
  const lidY = VY + VH + 0.12 - 0.22 * tot + 0.5 * off;
  return [
    floor('gc-floor', { size: [14, 0.06, 6] }),
    // the vessels stand on a stone bench; the lid's beam rests on two iron posts standing on it
    { id: 'gc-bench', kind: 'slab', material: 'stone', channel: 1, tint: '#3a3633', pos: [-2.7, (FLOOR_TOP + VY - 0.01) / 2 - 0.04, 0], size: [3.9, VY - 0.01 - FLOOR_TOP + 0.08, 1.6], g: 120, k: 0.35 },
    ...[VX[0] - 0.6, VX[2] + 0.6].map((px, i) => ({ id: `gc-post${'LR'[i]}`, kind: 'bar', material: 'iron', channel: 2, a: [px, VY - 0.01, 0], b: [px, 3.0, 0], thick: 0.06, g: 30 })),
    ...VX.map((vx, i) => ({ id: `gc-jar${i}`, kind: 'slab', material: 'glass', channel: 3, pos: [vx, VY + VH / 2, 0], size: [VW, VH, VW], g: 80, k: 0.5 })),
    ...VX.map((vx, i) => ({ id: `gc-col${i}`, kind: 'slab', material: 'chalk', channel: 1, tint: '#e9c58f', pos: [vx, VY + Math.max(0.02, x[i] * VH) / 2, 0], size: [VW - 0.08, Math.max(0.02, x[i] * VH), VW - 0.08], g: 60 })),
    { id: 'gc-lid', kind: 'slab', material: 'brass', channel: 2, pos: [VX[1], lidY, 0], size: [2.6, 0.1, 0.9], g: 90, alpha: 1 - off },
    ...[-1, 1].map((s) => ({ id: `gc-spring${s < 0 ? 'L' : 'R'}`, kind: 'tubes', material: 'brass', channel: 2, paths: [Array.from({ length: 9 }, (_, k) => [VX[1] + s * 0.9 + (k % 2 ? 0.08 : -0.08), lidY + 0.05 + ((2.9 - lidY) * k) / 8, 0])], thick: 0.02, g: 40, alpha: 1 - off })),
    { id: 'gc-beam', kind: 'bar', material: 'iron', channel: 2, a: [VX[0] - 0.6, 2.95, 0], b: [VX[2] + 0.6, 2.95, 0], thick: 0.05, g: 40 },
    ...standSlate('gc-sl', [2.6, 0.75, -0.2], [
      'dxᵢ/dt = −A·xᵢ + (B − xᵢ)·Iᵢ − xᵢ·Σₖ≠ᵢ Iₖ',
      '0 = −A·xᵢ + B·Iᵢ − xᵢ·I',
      'xᵢ·(A + I) = B·Iᵢ',
      'xᵢ = B·θᵢ · I/(A + I)',
      'Σ xᵢ = B·I/(A + I)  <  B',
      'no lid:  xᵢ = B·Iᵢ/(A + Iᵢ)  →  B',
      'B·ΣC = D·ΣE  ⇒  uniform light → 0',
    ], { h: 0.19, froms: [1, 2, 2, 2, 2, 4, 5], from: 1, gap: 1.55 }),
    // the sand streams follow the slate: their grain count changes at the third shot, and present pieces after them would be reshuffled
    ...VX.map((vx, i) => ({ ...trail('sand', [[vx, 2.6, 0.05], [vx, VY + VH + 0.2, 0.05]], { g: [70, 140, 70][i], jitter: 0.08, to: 3 }), id: `gc-st${i}` })),
    ...VX.map((vx, i) => ({ ...trail('sand', [[vx, 2.6, 0.05], [vx, VY + VH + 0.2, 0.05]], { g: [180, 360, 180][i], jitter: 0.16, from: 3 }), id: `gc-sx${i}` })),
    ...strip([2.6, -1.25, 0.05], V.STEP_OUT, { w: 2.6, h: 0.6, scale: 3.5, from: 5 }),
    ...easel('gc-ezs', { x: [1.15, 4.05], y: [-1.65, -0.85], z: 0.05, d: 0.1, from: 5 }),
  ];
}, (l, end) => {
  const x = stateAt(l); const big = l >= 21.6;
  return [
    ...VX.map((vx, i) => lab(`x${i}`, f3(x[i]), [vx, VY + VH + 0.45, 0.3], { tone: 'gold', size: 'sm', alpha: end(4.0) })),
    ...VX.map((vx, i) => lab(`in${i}`, `I = ${big ? 100 * V.IN[i] : V.IN[i]}`, [vx, VY - 0.35, 0.4], { tone: 'light', size: 'xs', alpha: end(2.4) })),
    lab('noise', 'too little: lost in noise', [VX[1], 0.2, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 4.8, 5.4, 6.6, 7.0) }),
    lab('sat', 'too much: every site open', [VX[1], 0.2, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 7.0, 7.4, 8.6, 9.0) }),
    lab('th', `θ = ${V.LOW.theta.map(f2).join(', ')}`, [2.6, -1.2, 0], { tone: 'light', size: 'sm', alpha: win(l, 13.6, 14.2, 25.4, 25.8) }),
    lab('tot', `total ${f3(x.reduce((a, b) => a + b, 0))} < B = 1`, [VX[1] + 0.5, 3.2, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 25.4, 25.8) }),
    lab('brim', 'no lid: every vessel near the brim, pattern lost', [VX[1], 3.2, 0.5], { tone: 'ember', size: 'xs', alpha: end(26.8) }),
    lab('uni', `uniform input: largest |x| ${f3(Math.max(...V.UNIFORM_OUT.map(Math.abs)))}; a step: −f beside +f`, [2.6, -1.8, 0], { tone: 'light', size: 'xs', alpha: end(30.0) }),
  ];
});

export const SETS1 = Object.freeze({ dikes, coce, illuminant, 'good-competition': goodCompetition });
