/**
 * Film rf16 (book cmrbf): its first seven scenes as sets for the shared dive kit (tide, noise, stones, lapse, candles, count,
 * dim). Every wave's crest stands at a quantile of the noise above the tide, so the waves that spill are the computed share;
 * the stones are the seeded staircase run; the flames added in each room are the computed JND; the board's curves are the
 * computed functions. Slates carry the derivations, one line a caption.
 */
import { set, lab, win, floor, TOP, range, plotBoard, curve, baseLine, PB, bP, seaWall, sea, waves, SW, bucket, stones, levelCord, ST,
  room, candle, flame, troughs, RM } from './rf16-kit.js';
import { slate } from './rf07-sets.js';
import { T5, T6 } from './rf16-play.js';
import { above, beatOf, go } from './rf14-sets.js';
import * as V from './rf16-values.js';

const F = V.fmt;
/** Words above the objects (rows 0 and 1). */
export const say = (id, s, k, o = {}) => above(id, s, k, { x: -5.3, y: TOP + 2.15, z: -0.25, ...o });
const M = 40; // waves along the wall
const inv = V.invNormal;
/** The board's x for a stimulus 4 … 16. */
const sx = (x) => (x - 4) / 12;
const psyPts = (o = {}, mu = 10, sd = 2) => range(97).map((i) => { const x = 4 + i / 8; return [sx(x), 1.8 * V.P.psychometric(x, mu, sd, o)]; });
const bead = (id, pts, o = {}) => ({ id, float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: o.material ?? 'gold', channel: 3, points: pts.map(([x, y]) => bP(x, y, 1, 0.05)), radius: o.r ?? 0.04, g: 12 * pts.length });
/** The sea scene at tide x (wall lowered by `drop` world units): wall, basin, waves; returns bodies and the spill count. */
const seaScene = (id, x, l, o = {}) => { const w = waves(`${id}-wv`, x, V.OBS.sd, M, inv, l, { drop: o.drop ?? 0 }); return { bodies: [floor(`${id}-floor`), ...seaWall(`${id}-wall`, { drop: o.drop ?? 0 }), sea(`${id}-sea`, x), ...w.bodies], spilled: w.spilled }; };

// ================================================ tide: the psychometric function ===================================================
const tideX = (l) => { const b = beatOf(l, T6); if (b <= 1) return 6 + 8 * go(l, 0.8, 6.2); if (b === 3) return [8, 10, 12, 14][Math.min(3, Math.floor((l - T6[3]) / 0.85))]; return b === 2 ? 14 - 4 * go(l, T6[2], 1.0) : 10; };
const tideSet = set('td', (l) => {
  const b = beatOf(l, T6); const x = tideX(l); const s = seaScene('td', x, l);
  return [
    ...s.bodies,
    ...plotBoard('td'), baseLine('td-base'), curve('td-psy', psyPts(), { material: 'thread', tint: '#e0b04a', thick: 0.012, g: 90 }),
    bead('td-at', [[sx(x), 1.8 * (s.spilled / M)]]),
    ...(b >= 4 ? [curve('td-half', [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.005 })] : []),
    say('td-r0', `tide ${F(x, 1)}: ${s.spilled} of ${M} waves spill`, 0),
    say('td-r1', b >= 5 ? `slope at 10: ${V.TIDE.slope} a unit` : 'the wall\'s crest stands at 10', 1),
    ...slate('td-pf', l, T6, [[2, 'response = x + noise, noise ~ N(0, 2²)'], [2, 'P(yes) = Φ((x − 10)/2)'], [3, `Φ(−1), Φ(0) = ${V.TIDE.ps[0]}, ${V.TIDE.ps[1]}`], [3, `Φ(1), Φ(2) = ${V.TIDE.ps[2]}, ${V.TIDE.ps[3]}`], [4, 'threshold: P(yes) = ½ at x = 10'],
      [5, `slope φ(0)/σ = 0.3989/2 = ${V.TIDE.slope}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('waves', 'each wave stands at a quantile of the noise', [SW.x, TOP + 0.05, 1.25], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('spill', 'drops on the quay: the waves that spilled', [SW.x, TOP + 0.05, 1.25], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 17.0, 17.3) }),
  lab('curve', 'gold thread: Φ((x − 10)/2); bead: the counted share', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
]);

// ================================================ noise: the criterion and the forced choice ======================================
const noiseSet = set('nz', (l) => {
  const b = beatOf(l, T5); const lower = b >= 2; const s = seaScene('nz', 10, l, { drop: lower ? SW.s * (10 - V.NOISE.lax) : 0 });
  return [
    ...s.bodies,
    ...plotBoard('nz'), baseLine('nz-base'), curve('nz-psy', psyPts(), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b === 2 ? [curve('nz-lax', psyPts({}, V.NOISE.lax), { material: 'chalk', thick: 0.01 })] : []),
    ...(b >= 3 ? [curve('nz-afc', psyPts({ guess: 0.5 }), { material: 'brass', thick: 0.012 }), curve('nz-75', [[0, 1.35], [1, 1.35]], { straight: true, thick: 0.005 })] : []),
    say('nz-r0', lower ? `wall at 9: ${s.spilled} of ${M} spill at tide 10` : `wall at 10: ${s.spilled} of ${M} spill at tide 10`, 0),
    say('nz-r1', b >= 3 ? 'brass: two intervals, from ½ to 1' : 'the waves never change, only the wall', 1),
    ...slate('nz-pf', l, T5, [[0, 'R = x + σZ,   Z ~ N(0, 1)'], [1, 'P(R > μ) = P(Z > (μ − x)/σ)'], [1, '         = Φ((x − μ)/σ)'], [2, `μ = 9:  Φ(0.5) = ${V.NOISE.laxP}`], [3, 'P(correct) = Φ(d′/√2), from ½'],
      [4, `z(0.75) = ${V.NOISE.z75}`], [4, `d′ = √2 × ${V.NOISE.z75} = ${V.NOISE.d75}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('wall', 'the wall lowered: a laxer criterion', [SW.x, TOP + 0.05, 1.25], { tone: 'gold', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
  lab('afc', 'brass: forced choice; chalk line: 75 percent', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 17.0, 17.3) }),
]);

// ================================================ stones: the staircase =============================================================
const N = V.STAIR.shown; const LV = V.RUN.levels.slice(0, N + 1);
const WET = range(N).map((t) => LV[t + 1] > LV[t]);
const REVS = V.RUN.reversals.filter((t) => t < N);
const stair = range(201).map((i) => { const v = 6 + (14 * i) / 200; return [(v - 6) / 14, 1.8 * V.cdfNormal(v, 10, 2)]; });
const lv = (p) => 10 + 2 * inv(p);
const stonesSet = set('sn', (l) => {
  const b = beatOf(l, T6); const n = b <= 1 ? Math.max(2, Math.round(2 + (N - 2) * go(l, 0.6, 6.0))) : N;
  return [
    floor('sn-floor'), ...stones('sn-st', LV, WET, REVS, n, n - 1),
    ...(b >= 5 ? levelCord('sn-cord', V.RUN.reversalMean, N) : []),
    ...plotBoard('sn'), baseLine('sn-base'), curve('sn-p', stair, { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 2 ? [curve('sn-707', [[0, 1.8 * 0.7071], [1, 1.8 * 0.7071]], { straight: true, thick: 0.005 }), bead('sn-x', [[(lv(0.7071) - 6) / 14, 1.8 * 0.7071]])] : []),
    ...(b >= 4 ? [curve('sn-794', [[0, 1.8 * 0.7937], [1, 1.8 * 0.7937]], { straight: true, material: 'brass', thick: 0.006 })] : []),
    say('sn-r0', `trial ${n}: level ${F(LV[n - 1], 1)}`, 0, { y: TOP + 2.3 }),
    say('sn-r1', b >= 5 ? `last eight reversals: ${V.STAIR.revMean}` : `${WET.slice(0, n).filter(Boolean).length} wet stones, ${n - WET.slice(0, n).filter(Boolean).length} dry`, 1, { y: TOP + 2.3 }),
    ...slate('sn-pf', l, T6, [[1, 'P(down) = p²,  P(up) = 1 − p²'], [2, 'stable when p² = 1 − p²'], [2, `p² = ½,  p = ${V.STAIR.target2}`], [3, `exact chain, step 0.2: ${V.STAIR.at02}`], [3, `step 0.05: ${V.STAIR.at005}`],
      [4, `p³ = ½:  ${V.STAIR.target3};  chain ${V.STAIR.three}`], [5, `mean of 8 reversals: ${V.STAIR.revMean}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('wet', 'dark stones: wrong answers; pale: right', [-3.5, TOP + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('rings', 'gold rings: reversals; cord: their mean', [-3.5, TOP + 0.05, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 20.6, 20.9) }),
  lab('lines', 'chalk: 0.7071 (two down); brass: 0.7937 (three)', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 17.0, 17.3) }),
]);

// ================================================ lapse: a bucket over the wall ======================================================
const lapseSet = set('lp', (l) => {
  const b = beatOf(l, T5); const s = seaScene('lp', b === 0 ? 6 : 10, l); const pour = b === 0 ? go(l, 0.8, 1.2) : 0;
  return [
    ...s.bodies, ...(b === 0 ? bucket('lp-bk', pour) : []),
    ...plotBoard('lp'), baseLine('lp-base'),
    curve('lp-true', psyPts(V.LAPSING), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 1 && b <= 2 ? [curve('lp-top', [[0, 1.8 * 0.99], [1, 1.8 * 0.99]], { straight: true, thick: 0.005 })] : []),
    ...(b === 2 ? [curve('lp-fit', psyPts({}, V.LAPSE.fitMu * 1, V.LAPSE.fitSdV), { material: 'brass', thick: 0.012 })] : []),
    ...(b >= 3 ? [curve('lp-steep', psyPts({}, 10, 1), { material: 'brass', thick: 0.01 })] : []),
    say('lp-r0', b === 0 ? 'a bucket: water over, tide or no tide' : b === 2 ? `brass: lapse-free fit, σ = ${V.LAPSE.fitSd}` : b >= 3 ? 'gold: σ 2;  brass: σ 1; both at 10' : `top: ${V.LAPSE.topYN}`, 0),
    say('lp-r1', b === 2 ? `the slope looks ${V.LAPSE.under} percent shallower` : '2 percent of trials at random', 1),
    ...slate('lp-pf', l, T5, [[1, 'P = 0.01 + 0.98 Φ((x − 10)/2)'], [1, `top: 0.01 + 0.98 = ${V.LAPSE.topYN}`], [1, `two intervals: 0.5 + 0.49 = ${V.LAPSE.top2}`], [2, 'least squares, x = 4 … 16'], [2, `fitted σ = ${V.LAPSE.fitSd} (our fit)`], [4, 'repeat the test: the same 10']], { h: 0.15 }),
  ];
}, (l) => [
  lab('bucket', 'a lapse: water over the wall at any tide', [SW.x, TOP + 0.05, 1.25], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
]);

// ================================================ the candle rooms ===================================================================
/** The three rooms: ten wax candles on brass candlesticks; 100 and 1000 wicks on trough candles. added: [a, b, c] gold flames. */
const CANDLE_XS = range(10).map((k) => [RM.xs[0] - 0.4 + 0.2 * (k % 5), k < 5 ? -0.12 : 0.14]);
function rooms(id, added = [0, 0, 0], o = {}) {
  const tB = troughs(`${id}-b`, RM.xs[1], 100, 5); const tC = troughs(`${id}-c`, RM.xs[2], 1000, 10);
  const lit = o.flicker ?? 1;
  const wax = CANDLE_XS.map(([x, z], k) => candle(`${id}-a${k}`, x, z, lit).slice(0, 2)).flat();
  const tipsA = CANDLE_XS.map(([x, z]) => [x, TOP + 0.06 + 0.16 + 0.22 + 0.02, z]);
  return [
    ...RM.xs.flatMap((x, k) => room(`${id}-r${k}`, x)),
    ...wax, flame(`${id}-fa`, tipsA, lit, { per: 9 }),
    ...tB.bodies, flame(`${id}-fb`, tB.tips, 0.8, { per: 5 }), ...tC.bodies, flame(`${id}-fc`, tC.tips, 0.6, { per: 2, k: 1.1 }),
    ...(added[0] ? [flame(`${id}-ga`, [[RM.xs[0] + 0.45, TOP + 0.2, 0.2]], 0.45, { tone: 'gold', per: 6 })] : []),
    ...(added[1] ? [flame(`${id}-gb`, [[RM.xs[1] - 0.2, TOP + 0.2, 0.22], [RM.xs[1] + 0.2, TOP + 0.2, 0.22]], 0.9, { tone: 'gold', per: 8 })] : []),
    ...(added[2] ? [flame(`${id}-gc`, range(20).map((k) => [RM.xs[2] - 0.45 + 0.0475 * k, TOP + 0.2, 0.22]), 0.6, { tone: 'gold', per: 4 })] : []),
  ];
}
const LOGX = (I) => (Math.log10(I) - 0.8) / 2.4; // board: log10 I from 0.8 to 3.2
const candlesSet = set('cn', (l) => {
  const b = beatOf(l, T6);
  return [
    floor('cn-floor'), ...rooms('cn', b >= 3 ? [1, 1, 1] : [0, 0, 0]),
    ...plotBoard('cn'), baseLine('cn-base'),
    ...(b >= 3 && b <= 3 ? [curve('cn-line', [[LOGX(8), 0.3], [LOGX(1500), 0.3 + 1.4 * (Math.log10(1500 / 8) / 2.4)]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.01 }),
      bead('cn-pts', V.CANDLES.rooms.map((I) => [LOGX(I), 0.3 + 1.4 * (Math.log10(I / 8) / 2.4)]))] : []),
    ...(b >= 4 ? [curve('cn-axis', [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.006 }),
      curve('cn-ticks', [10, 11, 100, 101, 110].map((I) => [[LOGX(I), 0.82], [LOGX(I), 0.98]]), { straight: true, thick: 0.005 }),
      curve('cn-gapA', [[LOGX(10), 1.1], [LOGX(11), 1.1]], { straight: true, material: 'brass', thick: 0.02 }), curve('cn-gapB', [[LOGX(100), 1.1], [LOGX(110), 1.1]], { straight: true, material: 'brass', thick: 0.02 }),
      ...(b >= 5 ? [curve('cn-gapC', [[LOGX(100), 0.65], [LOGX(101), 0.65]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.02 })] : [])] : []),
    say('cn-r0', b >= 3 ? `added: ${V.CANDLES.jnd.map((s) => F(Number(s), 1)).join(', ')} candles` : '10, 100 and 1000 candles', 0),
    say('cn-r1', b >= 4 ? 'tens scale: equal gaps' : 'k = 0.02 in every room', 1),
    ...slate('cn-pf', l, T6, [[1, 'ΔI = k I'], [2, 'k = ΔI / I = 0.02'], [3, `0.02 × 10 = ${V.CANDLES.jnd[0]}`], [3, `0.02 × 1000 = ${V.CANDLES.jnd[2]}`], [4, `ln 1.1 / ln 1.02 = ${V.CANDLES.tenth}`], [5, `ln 1.01 / ln 1.02 = ${V.CANDLES.small}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('gold', 'gold flames: the added light that is just noticed', [-3.75, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
  lab('stub', 'a fifth of a flame: a low-trimmed wick', [-5.0, TOP + 1.45, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
  lab('gaps', 'brass: 10 to 11 and 100 to 110; gold: 100 to 101', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 20.6, 20.9) }),
]);

// ================================================ count: JNDs from 1 to 1000 =========================================================
/** The whole JND steps of fraction k from 1 to 1000 on a tens scale across, steps up (1.8 at `top` steps). */
const stepPath = (k, n, top) => { const pts = [[0, 0]]; let I = 1; for (let s = 1; s <= n; s += 1) { I *= 1 + k; const x1 = Math.min(1, Math.log10(I) / 3); pts.push([x1, 1.8 * ((s - 1) / top)], [x1, 1.8 * (s / top)]); } return pts; };
const countSet = set('ct', (l) => {
  const b = beatOf(l, T5);
  return [
    floor('ct-floor'), ...rooms('ct'),
    ...plotBoard('ct'), baseLine('ct-base'),
    curve('ct-k01', stepPath(0.1, V.COUNT.w01, Number(V.COUNT.n002)), { straight: true, material: 'brass', thick: 0.01 }),
    ...(b >= 2 ? [curve('ct-k002', range(61).map((i) => [i / 60, (1.8 * Math.log(10 ** ((3 * i) / 60))) / Math.log1p(0.02) / Number(V.COUNT.n002)]), { material: 'thread', tint: '#e0b04a', thick: 0.012 })] : []),
    say('ct-r0', b >= 2 ? `k 0.1: ${V.COUNT.n01};  k 0.02: ${V.COUNT.n002}` : 'each step: the light × (1 + k)', 0),
    say('ct-r1', b >= 4 ? 'steps counted up: a logarithm' : b >= 2 ? 'brass: k = 0.1;  gold: k = 0.02' : 'brass: the 72 steps of k = 0.1', 1),
    ...slate('ct-pf', l, T5, [[0, 'I₁ = I₀(1 + k),  I₂ = I₀(1 + k)²'], [1, 'Iₙ = I₀(1 + k)ⁿ'], [1, 'n = ln(I/I₀) / ln(1 + k)'], [2, `ln 1000 / ln 1.1 = ${V.COUNT.n01}`], [2, `ln 1000 / ln 1.02 = ${V.COUNT.n002}`],
      [3, `ln 1000 / 0.1 = ${V.COUNT.a01}`], [4, 'S = n ∝ ln(I/I₀)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('steps', 'brass stairs: whole JNDs on a tens scale of light', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
]);

// ================================================ dim: where Weber fails ===============================================================
const fracPts = (f) => range(61).map((i) => { const lg = 3 * i / 60; const I = 10 ** lg; return [i / 60, Math.min(1.8, 1.8 * (f(I) / 0.25))]; });
const dimSet = set('dm', (l) => {
  const b = beatOf(l, T6); const flick = 0.75 + 0.25 * Math.sin(l * 7.3) * Math.sin(l * 3.1);
  return [
    floor('dm-floor'), ...rooms('dm', [0, 0, 0], { flicker: b >= 4 ? flick : 1 }),
    ...plotBoard('dm'), baseLine('dm-base'),
    ...(b >= 3 ? [curve('dm-k', [[0, 1.8 * (0.02 / 0.25)], [1, 1.8 * (0.02 / 0.25)]], { straight: true, thick: 0.005 }), curve('dm-patch', fracPts((I) => V.P.jnd(I, V.K, V.DARK) / I), { material: 'thread', tint: '#e0b04a', thick: 0.012 })] : []),
    ...(b >= 4 ? [curve('dm-rose', fracPts((I) => 0.2 / Math.sqrt(I)), { material: 'brass', thick: 0.01 })] : []),
    say('dm-r0', b >= 4 ? 'the dim room flickers: photon noise' : 'the dimmest room: one candle', 0),
    say('dm-r1', b >= 3 ? 'ΔI/I from 1 to 1000 (tens scale)' : `dark light I₀ = ${V.DARK} (our example)`, 1),
    ...slate('dm-pf', l, T6, [[1, 'ΔI = k (I + I₀)'], [2, `I = 0:  0.02 × 5 = ${V.DIM.jnd[0]}`], [2, `I = 1000:  ${V.DIM.jnd[4]}`], [3, `ΔI/I:  ${V.DIM.frac[0]} … ${V.DIM.frac[3]}`], [4, `ΔI = 0.2√I:  ΔI/I = 0.2/√I`], [5, 'I/(1 + I):  slope 1/(1 + I)²'], [5, `change: ${V.DIM.cellS}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('patch', 'gold: the dark-light patch; brass: the square root; chalk: k', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 17.0, 17.3) }),
]);

export const SETS1 = { tide: tideSet, noise: noiseSet, stones: stonesSet, lapse: lapseSet, candles: candlesSet, count: countSet, dim: dimSet };
export { rooms, seaScene };
void ST;
