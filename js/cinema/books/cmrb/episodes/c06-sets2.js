/**
 * Film c06 (book cmrb): the sets of its last five scenes (ratios-across, mill, neon-probe, rings, coda) for the shared dive
 * kit. The scales tilt by filling.borderRatio as the roof's slope steepens, the mill's four strips are filling.mill's Stimulus,
 * Feature, Boundary and Output for each display, the flashed disk fills by the law's own RK4 run, and the rings' sectors take
 * the filled-in levels of koffkaBenussi and kanizsaMinguzzi (all through ./c06-values.js).
 */
import { cloud, trail } from '../../../episodes/ep01-parts.js';
import { borderRatio } from '../../../../core/cmrb/filling.js';
import { set, lab, win, txt, strip, ticks, ringTiles, clamp01, easel, standSlate, floor, propBalance, propBell, propColumn, FLOOR_TOP } from './c06-kit.js';
import * as V from './c06-values.js';

const { f1, f2, f3, f4, s2, grey, mixHex } = V;

// =============================================== ratios across =============================================================
const GY = -1.7;
const ratioAt = (l) => borderRatio({ ...V.RATIO_P, eps: V.epsAt(l) });

const ratiosAcross = set('ra', (l) => {
  const eps = V.epsAt(l); const r = ratioAt(l); const slope = 0.06 + 0.03 * (eps - 1);
  return [
    floor('ra-floor', { size: [14, 0.06, 6] }),
    // the two fields are stone floors of their own, raised a step on either side of the fence
    { id: 'ra-fl', kind: 'slab', material: 'stone', channel: 1, tint: '#d8cfa8', pos: [-2.2, (FLOOR_TOP + GY + 0.05) / 2 - 0.04, 0], size: [4.3, GY + 0.05 - FLOOR_TOP + 0.08, 2.0], g: 130, k: 0.5 },
    { id: 'ra-fr', kind: 'slab', material: 'stone', channel: 1, tint: '#3e3a35', pos: [2.2, (FLOOR_TOP + GY + 0.05) / 2 - 0.04, 0], size: [4.3, GY + 0.05 - FLOOR_TOP + 0.08, 2.0], g: 130, k: 0.35 },
    { ...cloud('sand', [-2.2, GY + 0.1, 0], [4.0, 0.08, 1.8], { g: 360, k: 0.8 }), id: 'ra-gl' },
    { ...cloud('ash', [2.2, GY + 0.1, 0], [4.0, 0.08, 1.8], { g: 300, k: 0.5, seed: 5 }), id: 'ra-gr' },
    ...[-0.9, -0.5, -0.1, 0.3].map((z, i) => ({ id: `ra-post${i}`, kind: 'bar', material: 'stone', channel: 1, a: [0, GY, z], b: [0, GY + 0.55, z], thick: 0.05, g: 16 })),
    { id: 'ra-rail', kind: 'bar', material: 'stone', channel: 1, a: [0, GY + 0.45, -1.0], b: [0, GY + 0.45, 0.4], thick: 0.04, g: 20 },
    { id: 'ra-roof', kind: 'bar', material: 'iron', channel: 2, a: [-4.4, 0.2 + slope * 4.4, -0.6], b: [4.4, 0.2 - slope * 4.4, -0.6], thick: 0.05, g: 50 },
    // the roof rests on a stone column at each end
    ...[-4.2, 4.2].flatMap((x, i) => propColumn(`ra-col${'LR'[i]}`, { foot: [x, GY + 0.05, -0.6], height: 0.2 - slope * x - 0.07 - (GY + 0.05), radius: 0.1 }).pieces.map((q) => ({ ...q, id: q.id.replace(`ra-col${'LR'[i]}-`, `ra-col${'LR'[i]}`) }))), // one object with the roof: a sloped bar's box would count its own column as a clash
    { ...trail('light', [[-4.3, 0.1 + 0.06 * 4.3, -0.5], [4.3, 0.1 - 0.06 * 4.3, -0.5]], { g: 300, jitter: 0.12 }), id: 'ra-lamps' },
    ...propBalance('ra-bac', { pivot: [0, GY + 0.95, 0.75], arm: 0.6, tilt: 4 * (r.exact - r.limit), floorY: GY + 0.05 }).pieces,
    ...propBalance('ra-bwi', { pivot: [-2.4, GY + 0.95, 0.75], arm: 0.6, tilt: 4 * (eps / V.RATIO_P.I), floorY: GY + 0.05 }).pieces,
    ...standSlate('ra-sl', [0.3, 2.15, -1.3], [
      'within one field:  (R·I)/(R·J) = I/J',
      'across:  [A(I+ε) − B(I−ε)] / [A(I+ε) + B(I−ε)]',
      '= [(A−B)·I + (A+B)·ε] / [(A+B)·I + (A−B)·ε]',
      '→ (A − B)/(A + B)   as  ε/I → 0',
      `0.6·100 + 1·1 = ${f1(V.RATIO_TOP)};  1·100 + 0.6·1 = ${f1(V.RATIO_BOT)};  ${f4(V.RATIO.exact)}`,
      `within, A = B:  2Aε / 2AI = ε/I = ${f4(V.RATIO.within)}`,
    ], { h: 0.18, froms: [1, 2, 3, 4, 5, 6], from: 1, gap: 1.5 }),
  ];
}, (l, end) => {
  const r = ratioAt(l); const eps = V.epsAt(l);
  return [
    lab('A', 'A = 0.8', [-2.2, GY + 0.3, 1.25], { tone: 'light', size: 'sm', alpha: end(1.6) }),
    lab('B', 'B = 0.2', [2.2, GY + 0.3, 1.25], { tone: 'light', size: 'sm', alpha: end(1.8) }),
    lab('I', `light I = 100, slope ε = ${f1(eps)}`, [2.6, 0.75, -0.6], { tone: 'dim', size: 'xs', alpha: end(9.4) }),
    lab('wi', 'a scale inside one field reads only the slope of the light', [-2.4, GY + 1.55, 0.75], { tone: 'ember', size: 'xs', alpha: win(l, 5.0, 5.6, 8.4, 8.8) }),
    lab('ac', `across: ${f4(r.exact)}  (limit ${f4(r.limit)})`, [0.4, GY + 1.6, 0.75], { tone: 'gold', size: 'sm', alpha: end(9.6) }),
    lab('in', `within: ε/I = ${f4(eps / V.RATIO_P.I)}`, [-2.4, GY + 1.6, 0.75], { tone: 'ember', size: 'sm', alpha: end(9.8) }),
    lab('rm1', `Figure 4.4 writes ratio − 1: ${f3(V.RATIO.ratioMinusOne)} against A/B − 1 = ${f3(V.RATIO.ratioLimit - 1)}`, [-1.4, 0.75, -0.6], { tone: 'dim', size: 'xs', alpha: win(l, 18.0, 18.6, 21.2, 21.6) }),
    lab('unc', 'certainty at edges, uncertainty inside: filling-in resolves it', [-1.4, 0.75, -0.6], { tone: 'light', size: 'xs', alpha: end(30.2) }),
  ];
});

// =============================================== mill ======================================================================
const RX = [-3.9, -1.3, 1.3, 3.9]; const RY = 0.55; const RZ = -0.7; const MW = 2.1; const MH = 1.25;
const NAMES = ['Stimulus', 'Feature', 'Boundary', 'Output']; const FLOOR = -1.92;
const PHASES = ['uniform', 'gradient', 'contrast', 'coce'];
const SC = { stim: 0.8, feat: 11, out: 0.27 };
const flashT = (l) => clamp01((l - 33.2) / 2.4) * 12;

function rooms(kind, k, extra, out = SC.out) {
  const m = V.MILL[kind]; const sp = (x) => [x, RY, RZ + 0.06];
  return [
    ...strip(sp(RX[0]), m.stimulus, { w: MW, h: MH, scale: SC.stim, base: 'foot', board: false, every: 2, from: k, to: k + 1 }),
    ...strip(sp(RX[1]), m.feature, { w: MW, h: MH, scale: SC.feat, board: false, every: 2, from: k, to: k + 1 }),
    ...ticks(sp(RX[2]), m.walls, 120, { w: MW, h: MH, from: k, to: k + 1, mat: 'brass' }),
    ...strip(sp(RX[3]), m.output, { w: MW, h: MH, scale: out, board: false, every: 2, from: k, to: k + 1 }),
    ...(extra ?? []),
  ];
}

/** The mill's rooms without their strips (also drawn by the hold, js/cinema/books/cmrb/episodes/c06-hold.js). */
export function millBase(ang) {
  return [
    { id: 'ml-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b28', pos: [0, -1.95, 0], size: [12, 0.06, 3], g: 140, k: 0.35 },
    // four room walls standing on the floor; each carries its board, the strips drawn just in front of the board's face
    ...RX.map((x, i) => ({ id: `ml-wall${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a3633', pos: [x, (FLOOR + 1.7) / 2, RZ - 0.05], size: [2.45, 1.7 - FLOOR, 0.1], g: 120, k: 0.45 })),
    ...RX.map((x, i) => ({ id: `ml-board${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#1f1d22', pos: [x, RY, RZ + 0.09], size: [MW + 0.25, MH + 0.15, 0.1], g: 60, k: 0.4 })),
    ...RX.map((x, i) => ({ id: `ml-n${i}`, ...txt(NAMES[i], [x, 1.55, RZ + 0.15], { h: 0.24, font: 'serif' }) })),
    { id: 'ml-belt', kind: 'bar', material: 'iron', channel: 2, a: [-5.4, -1.15, 0.4], b: [5.2, -1.15, 0.4], thick: 0.05, g: 60 },
    ...[-2.6, 0, 2.6, 5.0].map((x, i) => ({ id: `ml-trestle${i}`, kind: 'bar', material: 'iron', channel: 2, a: [x, FLOOR, 0.4], b: [x, -1.175, 0.4], thick: 0.04, g: 12 })),
    { id: 'ml-post', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [-5.7, (FLOOR - 0.9) / 2, 0.2], size: [0.22, -0.9 - FLOOR, 0.1], g: 30, k: 0.4 },
    { id: 'ml-wheel', kind: 'disc', material: 'stone', channel: 1, tint: '#8a8178', pos: [-5.7, -0.9, 0.4], radius: 0.75, thick: 0.18, g: 160 },
    ...[0, 1, 2].map((k) => { const a = ang + (k * Math.PI) / 3; return { id: `ml-spoke${k}`, kind: 'bar', material: 'stone', channel: 1, tint: '#4a4540', a: [-5.7 - 0.7 * Math.cos(a), -0.9 - 0.7 * Math.sin(a), 0.52], b: [-5.7 + 0.7 * Math.cos(a), -0.9 + 0.7 * Math.sin(a), 0.52], thick: 0.06, g: 20 }; }),
  ];
}

const millSet = set('ml', (l) => {
  const ang = 0.6 * l; const ft = flashT(l); const prof = V.FLASH.at(ft);
  const dbl = V.DOUBLE; const sq = (x) => [x, RY, RZ + 0.08];
  return [
    ...millBase(ang),
    ...rooms('uniform', 0), ...rooms('gradient', 1, [{ ...trail('light', [[-5.0, 1.75, 0.2], [5.0, 2.65, 0.2]], { g: 320, jitter: 0.1, from: 1, to: 2 }), id: 'ml-lamp' }]),
    ...rooms('contrast', 2), ...rooms('coce', 3, [
      ...strip(sq(RX[0]), dbl.stimulus, { w: MW, h: MH, scale: SC.stim, base: 'foot', board: false, every: 2, from: 3, ink: 'chalk', thick: 0.02 }),
      ...strip(sq(RX[1]), dbl.feature, { w: MW, h: MH, scale: SC.feat, board: false, every: 2, from: 3, ink: 'chalk', thick: 0.02 }),
      ...strip(sq(RX[3]), dbl.output, { w: MW, h: MH, scale: 1.6, board: false, every: 2, from: 3, ink: 'chalk', thick: 0.02 }),
    ], 1.6),
    ...rooms('coce', 4, [], 1.6),
    // filling caught on the fly: the flashed disk's profile, and the mask ring's walls when they close
    { id: 'ml-fboard', kind: 'slab', material: 'stone', channel: 1, tint: '#1f1d22', pos: [0, -1.55, 0.74], size: [4.4, 0.75, 0.06], g: 70, from: 4 },
    { id: 'ml-front', kind: 'tubes', material: 'brass', channel: 2, paths: [prof.map((v, i) => [-2.0 + (4.0 * i) / (prof.length - 1), -1.86 + Math.min(0.6, v * 0.75), 0.8])], thick: 0.03, g: 120, from: 4 },
    ...(ft >= V.FLASH.mask ? [14, 44].map((k, i) => ({ id: `ml-mask${i}`, kind: 'bar', material: 'brass', channel: 2, a: [-2.0 + (4.0 * (k + 0.5)) / 59, -1.9, 0.82], b: [-2.0 + (4.0 * (k + 0.5)) / 59, -1.25, 0.82], thick: 0.02, g: 12, from: 4 })) : []),
  ];
}, (l, end) => {
  const phase = l < 13.2 ? 0 : l < 21.6 ? 1 : l < 25.6 ? 2 : 3;
  const [u0, u1] = V.BARS.uniform; const [g0, g1] = V.BARS.gradient; const [c0, c1] = V.BARS.contrast;
  return [
    lab('disp', ['two bars, even light', 'the same bars under a sloping lamp', 'equal bars on a darkening ground', 'the cusp (brass) and a double step (chalk)'][phase], [0, 2.25, RZ], { tone: 'light', size: 'sm', alpha: end(1.4) }),
    lab('u', `bars fill to ${f3(u0)} and ${f3(u1)}`, [RX[3], -0.35, RZ], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 13.0, 13.4) }),
    lab('g', `bars: ${f3(g0)} and ${f3(g1)} (even light ${f3(u0)})`, [RX[3], -0.35, RZ], { tone: 'gold', size: 'xs', alpha: win(l, 15.2, 15.8, 21.2, 21.6) }),
    lab('ends', 'the strip\'s far ends drift with the lamp: read the bars', [RX[2], -0.75, RZ], { tone: 'dim', size: 'xs', alpha: win(l, 17.8, 18.4, 21.2, 21.6) }),
    lab('c', `left bar ${f3(c0)}, right bar ${f3(c1)}: contrast`, [RX[3], -0.35, RZ], { tone: 'gold', size: 'xs', alpha: win(l, 22.4, 23.0, 25.2, 25.6) }),
    lab('dbl', `cusp ${f3(V.MILL.coce.compartments[0].mean)} | +${f3(V.MILL.coce.compartments[1].mean)}; double step ${f3(V.DOUBLE.compartments[0].mean)} | +${f3(V.DOUBLE.compartments[1].mean)}`, [RX[2], -0.35, RZ], { tone: 'gold', size: 'xs', alpha: win(l, 26.6, 27.2, 32.4, 32.8) }),
    lab('rs', 'Ratliff and Sirovich: filters alone; then same Feature could not look different', [0, -0.75, RZ], { tone: 'dim', size: 'xs', alpha: win(l, 29.4, 30.0, 32.4, 32.8) }),
    lab('fl', `flashed disk; the mask closes at model time ${V.FLASH.mask}: the centre stays dark`, [0, -0.95, 0.8], { tone: 'light', size: 'xs', alpha: end(33.2) }),
  ];
});

// =============================================== neon probe ================================================================
const DOOR = [0, 0.1, -0.4];
const neonProbe = set('np', (l) => {
  const latch = win(l, 5.0, 6.6); const knot = win(l, 7.0, 8.6); const seal = win(l, 9.2, 10.8);
  const open = win(l, 11.0, 12.8); const ring = l > 13.2 ? 0.25 * Math.sin(7 * (l - 13.2)) * Math.exp(-0.25 * (l - 13.2)) : 0;
  const prof = V.FLASH.at(clamp01((l - 21.8) / 2.6) * 12);
  return [
    { id: 'np-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b28', pos: [0, -1.7, 0], size: [10, 0.44, 3.2], g: 120, k: 0.35 },
    { id: 'np-door', kind: 'slab', material: 'stone', channel: 1, tint: '#7a7068', pos: [DOOR[0] - 0.9 + 0.9 * Math.cos(1.1 * open), DOOR[1], DOOR[2] + 0.9 * Math.sin(1.1 * open)], rot: [0, -1.1 * open, 0], size: [1.8, 2.8, 0.18], g: 220, k: 0.55 },
    // the door frame runs up past the head to a lintel that carries the bell
    ...[[-1.0, -1.45, -1.0, 3.0], [1.0, -1.45, 1.0, 3.0], [-1.0, 1.6, 1.0, 1.6], [-1.0, 3.0, 1.0, 3.0]].map(([x0, y0, x1, y1], i) => ({ id: `np-frame${i}`, kind: 'bar', material: 'stone', channel: 1, a: [x0, y0, DOOR[2]], b: [x1, y1, DOOR[2]], thick: 0.1, g: 40 })),
    { id: 'np-latch', kind: 'bar', material: 'stone', channel: 1, tint: '#a69f95', a: [-0.7 + 1.1 * latch, 0.75, DOOR[2] + 0.2], b: [0.9 + 1.1 * latch, 0.75, DOOR[2] + 0.2], thick: 0.09, g: 40, alpha: 1 - win(l, 6.8, 7.8) },
    { id: 'np-knot', kind: 'tubes', material: 'thread', channel: 2, paths: [[[-0.6, 0.15, DOOR[2] + 0.16], [-0.2, 0.35, DOOR[2] + 0.19], [0.2, -0.05, DOOR[2] + 0.19], [0.6, 0.15, DOOR[2] + 0.16]]], thick: 0.03, g: 60, alpha: 1 - knot },
    { id: 'np-seal', kind: 'water', material: 'water', channel: 2, pos: [0, -0.6, DOOR[2] + 0.35], radius: 0.28, ripples: 1, g: 60, alpha: 1 - seal },
    ...propBell('np-bell', { top: [0, 2.9, DOOR[2]], height: 0.7, swing: ring, frame: false }).pieces,
    { ...cloud('light', [0, 0.1, -1.6], [1.6, 2.6, 0.4], { g: 300, k: 0.9, from: 3 }), id: 'np-beyond' },
    { id: 'np-sboard', kind: 'slab', material: 'stone', channel: 1, tint: '#1f1d22', pos: [3.3, -0.6, 0.24], size: [2.6, 0.8, 0.06], g: 60, from: 4 },
    ...easel('np-ez', { x: [2.0, 4.6], y: [-1.0, -0.2], z: 0.24, d: 0.06, floorY: -1.48, from: 4 }),
    { id: 'np-front', kind: 'tubes', material: 'brass', channel: 2, paths: [prof.map((v, i) => [2.1 + (2.4 * i) / (prof.length - 1), -0.92 + Math.min(0.6, v * 0.75), 0.3])], thick: 0.025, g: 90, from: 4 },
  ];
}, (l, end) => [
  lab('l1', 'stone latch: end gaps → end cuts', [-2.6, 0.75, 0], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 12.6, 13.0) }),
  lab('l2', 'thread knot: fuzzy groupings → one', [-2.6, 0.15, 0], { tone: 'thread', size: 'xs', alpha: win(l, 6.8, 7.4, 12.6, 13.0) }),
  lab('l3', 'water seal: discounting → filling-in', [-2.6, -0.6, 0], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
  lab('res', 'surface-shroud resonance: V4 with parietal cortex', [0, 3.35, 0], { tone: 'gold', size: 'sm', alpha: win(l, 13.4, 14.0, 20.8, 21.2) }),
  lab('both', 'boundaries join too: recognized, never seen', [2.9, 1.6, 0], { tone: 'dim', size: 'xs', alpha: win(l, 15.0, 15.6, 20.8, 21.2) }),
  lab('den', 'Dennett (1991): the brain only ignores the gap', [0, 3.35, 0], { tone: 'ember', size: 'xs', alpha: end(21.6) }),
  lab('sp', 'spreading with a speed, stopped by a mask; recorded in cortex', [3.3, 0.0, 0.2], { tone: 'light', size: 'xs', alpha: end(22.4) }),
]);

// =============================================== rings =====================================================================
const RY0 = -1.5; const KB = [-2.3, RY0, 0.3]; const KM = [2.3, RY0, 0.3];
const ringsSet = set('rg', (l) => {
  const split = win(l, 4.8, 6.4); const S = V.KB_SPLIT; const W = V.KB_WHOLE_MEAN;
  const lvL = W + (S.leftMean - W) * split; const lvR = W + (S.rightMean - W) * split;
  // the bright annulus's tint: a baseline of 2 [ours, a picture] plus the filled-in rise of each sector
  const km = win(l, 17.4, 19.2); const smallT = grey(2 + V.KM.largeMean + (V.KM.smallMean - V.KM.largeMean) * km, 0, 8); const largeT = grey(2 + V.KM.largeMean, 0, 8);
  const base = grey(2, 0, 8);
  return [
    floor('rg-floor', { size: [14, 0.06, 8] }),
    // each display is a tray of stone standing on the floor: the light and dark grounds are its two halves
    { id: 'rg-bgL', kind: 'slab', material: 'stone', channel: 1, tint: grey(0.8, 0, 1), pos: [KB[0] - 0.85, (FLOOR_TOP + RY0 + 0.03) / 2 - 0.04, KB[2]], size: [1.7, RY0 + 0.03 - FLOOR_TOP + 0.08, 3.0], g: 120, k: 0.6 },
    { id: 'rg-bgR', kind: 'slab', material: 'stone', channel: 1, tint: grey(0.2, 0, 1), pos: [KB[0] + 0.85, (FLOOR_TOP + RY0 + 0.03) / 2 - 0.04, KB[2]], size: [1.7, RY0 + 0.03 - FLOOR_TOP + 0.08, 3.0], g: 120, k: 0.4 },
    { id: 'rg-baseM', kind: 'slab', material: 'stone', channel: 1, tint: '#1c1b1b', pos: [KM[0], (FLOOR_TOP + RY0) / 2 - 0.04, KM[2]], size: [3.2, RY0 - FLOOR_TOP + 0.08, 3.2], g: 120, k: 0.35, from: 2 },
    ...ringTiles('rg-kbL', [KB[0], RY0 + 0.06, KB[2]], 0.95, Math.PI / 2, 3 * Math.PI / 2, { m: 16, width: 0.32, tint: grey(lvL, -6, 10), channel: 3 }),
    ...ringTiles('rg-kbR', [KB[0], RY0 + 0.06, KB[2]], 0.95, -Math.PI / 2, Math.PI / 2, { m: 16, width: 0.32, tint: grey(lvR, -6, 10), channel: 3 }),
    ...[-1, 1].map((s) => ({ id: `rg-line${s}`, kind: 'bar', material: 'iron', channel: 2, a: [KB[0], RY0 + 0.1, KB[2] + s * 0.75], b: [KB[0], RY0 + 0.1, KB[2] + s * 1.15], thick: 0.025, g: 50, from: 1 })),
    { ...cloud('light', [KB[0], RY0 + 0.25, KB[2]], [2.2, 0.3, 2.2], { g: 260, k: 0.6, to: 1 }), id: 'rg-glow' },
    // Kanizsa-Minguzzi: dark disk, bright annulus cut by two radial lines into a quarter and three quarters, dark outer ring
    { id: 'rg-disk', kind: 'disc', material: 'stone', channel: 1, tint: '#141414', pos: [KM[0], RY0 + 0.03, KM[2]], rot: [-Math.PI / 2, 0, 0], radius: 0.5, thick: 0.05, g: 80, from: 2 },
    ...ringTiles('rg-kmS', [KM[0], RY0 + 0.06, KM[2]], 0.82, 0, Math.PI / 2, { m: 6, width: 0.6, tint: l < 17.4 ? base : smallT, channel: 3, from: 2, g: 14 }),
    ...ringTiles('rg-kmL', [KM[0], RY0 + 0.06, KM[2]], 0.82, Math.PI / 2, 2 * Math.PI, { m: 18, width: 0.6, tint: l < 17.4 ? base : largeT, channel: 3, from: 2, g: 14 }),
    ...ringTiles('rg-out', [KM[0], RY0 + 0.05, KM[2]], 1.35, 0, 2 * Math.PI, { m: 28, width: 0.36, tint: '#151515', mat: 'stone', from: 2 }),
    ...[0, Math.PI / 2].map((a, i) => ({ id: `rg-rad${i}`, kind: 'bar', material: 'stone', channel: 1, tint: '#141414', a: [KM[0] + 0.5 * Math.cos(a), RY0 + 0.1, KM[2] + 0.5 * Math.sin(a)], b: [KM[0] + 1.15 * Math.cos(a), RY0 + 0.1, KM[2] + 1.15 * Math.sin(a)], thick: 0.04, g: 20, from: 2 })),
    ...[0, Math.PI / 2].map((a, i) => ({ ...trail('salt', [[KM[0] + 0.82 * Math.cos(a), RY0 + 1.2, KM[2] + 0.82 * Math.sin(a)], [KM[0] + 0.82 * Math.cos(a), RY0 + 0.15, KM[2] + 0.82 * Math.sin(a)]], { g: 140, jitter: 0.14, from: 3 }), id: `rg-salt${i}` })),
  ];
}, (l, end) => [
  lab('kb', 'Koffka-Benussi', [KB[0], RY0 + 0.3, KB[2] - 1.75], { tone: 'gold', size: 'sm', alpha: end(1.4) }),
  lab('one', `one level: ${f2(V.KB_WHOLE_MEAN)}`, [KB[0], RY0 + 0.3, KB[2] + 1.75], { tone: 'light', size: 'xs', alpha: win(l, 2.2, 2.8, 4.8, 5.2) }),
  lab('two', `${f2(V.KB_SPLIT.leftMean)} | ${s2(V.KB_SPLIT.rightMean)}`, [KB[0], RY0 + 0.3, KB[2] + 1.75], { tone: 'gold', size: 'sm', alpha: end(7.0) }),
  lab('why', 'the light ground inhibits its half\'s contours more', [KB[0], RY0 + 0.3, KB[2] + 2.2], { tone: 'dim', size: 'xs', alpha: win(l, 9.4, 10.0, 24.8, 25.2) }),
  lab('km', 'Kanizsa-Minguzzi', [KM[0], RY0 + 0.3, KM[2] - 1.75], { tone: 'gold', size: 'sm', alpha: end(14.4) }),
  lab('pinch', 'each line: a wall and a source, F/2 to each side', [KM[0], RY0 + 0.3, KM[2] + 1.75], { tone: 'light', size: 'xs', alpha: win(l, 17.8, 18.4, 21.0, 21.4) }),
  lab('rise', `small sector ${f3(V.KM_RISE.small)}·F, large ${f3(V.KM_RISE.large)}·F, difference ${f3(V.KM_RISE.diff)}·F`, [KM[0], RY0 + 0.3, KM[2] + 1.75], { tone: 'gold', size: 'xs', alpha: end(21.8) }),
  lab('sim', `filled in: ${f3(V.KM.smallMean)} against ${f3(V.KM.largeMean)}, ratio 3`, [KM[0], RY0 + 0.3, KM[2] + 2.2], { tone: 'light', size: 'xs', alpha: end(22.4) }),
]);

// =============================================== coda ======================================================================
const codaSet = set('cd', (l) => [
  { id: 'cd-floor', kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b28', pos: [0, -1.76, 0], size: [9, 0.32, 3], g: 140, k: 0.35 },
  { id: 'cd-tank', kind: 'water', material: 'water', channel: 2, tint: mixHex('#62bcdc', '#b9b9b9', win(l, 2, 6)), pos: [0, -1.45, 0.2], radius: 1.4, ripples: 1, g: 260 },
  ...[0, 1, 2, 3].map((k) => { const a = (k * Math.PI) / 2 + Math.PI / 4; const b = a + Math.PI / 2; return { id: `cd-wall${k}`, kind: 'bar', material: 'stone', channel: 1, a: [1.6 * Math.cos(a), -1.48, 0.2 + 1.6 * Math.sin(a)], b: [1.6 * Math.cos(b), -1.48, 0.2 + 1.6 * Math.sin(b)], thick: 0.24, g: 40 }; }),
  { id: 'cd-fig', ...cloud('sand', [-2.6, -0.6, 0.6], [0.5, 1.8, 0.4], { g: 380, k: 1.1 }) },
  { id: 'cd-gnd', ...cloud('salt', [2.6, -0.6, 0.6], [0.5, 1.8, 0.4], { g: 380, k: 1.1, seed: 9 }) },
  { id: 'cd-next', ...txt('episode 7', [0, 1.4, -0.2], { h: 0.5, font: 'serif' }) },
], (l, end) => [
  lab('f', 'Figure', [-2.6, 0.6, 0.6], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
  lab('g', 'Ground', [2.6, 0.6, 0.6], { tone: 'light', size: 'xs', alpha: end(1.2) }),
]);

export const SETS2 = Object.freeze({ 'ratios-across': ratiosAcross, mill: millSet, 'neon-probe': neonProbe, rings: ringsSet, coda: codaSet });
