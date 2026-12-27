/**
 * Film rf13 (book cmrbf): its last seven scenes as sets for the shared dive kit (shapes, settle, threshold, drain, tie, choose,
 * coda), and the hold "Tune the choice". Every column stands where a computed recurrent run (signal.recurrent, RK4,
 * A = 0.1, B = 1) puts it, read by time; every plug rises with its column; the balance tips as far as the nudged run's
 * difference; the hold's columns are the run at the dialled K, computed when the dial first stops there.
 */
import { set, lab, win, floor, txt, TOP, range, clamp01, plotBoard, bars, curve, baseLine, PB, bP, hgTray, feedPipe, valve, lvY, drainLine,
  balance, mercuryColumn, CT} from './rf13-kit.js';
import { createDialHold } from '../../../dial-hold.js';
import { slate, T5 } from './rf07-sets.js';
import { clampT, beatOf, T6 } from './rf12-sets.js';
import { above, FIVE_X, TWO_X } from './rf13-sets.js';
import * as V from './rf13-values.js';

const F = V.fmt;
const sig = (K) => (w) => (w > 0 ? (w * w) / (K * K + w * w) : 0);
const FN = { quick: (w) => Math.sqrt(Math.max(0, w)), linear: (w) => Math.max(0, w), equal: (w) => Math.max(0, w) ** 2 };
/** Five columns with their valves at levels x (0..1 of B): each plug lifted by its column, each nozzle pouring f(x). */
const fiveValves = (id, x, kind, f, l) => [
  ...hgTray(`${id}-t`, FIVE_X, x), ...feedPipe(`${id}-fp`, FIVE_X),
  ...FIVE_X.flatMap((cx, i) => valve(`${id}-v${i}`, cx, kind, x[i] / 0.9, f(x[i]) / Math.max(1e-6, f(0.9)), lvY(TOP, x[i]), l)),
];
/** A run read at model time t. */
const runAt = (run, t) => V.recurrentAt(run, t);
const fPts = (f, s = 1.6) => range(41).map((k) => { const w = k / 40; return [w, s * f(w)]; });

// ================================================ shapes: three valves ===========================================================
const shapeState = (l) => {
  const b = beatOf(l, T6);
  if (b === 0) return { kind: 'linear', f: FN.linear, x: V.X0.slice(), say: 'the start, before any valve acts' };
  if (b <= 2) { const t = 60 * clampT((l - 4.8) / 3.2, 0, 1) ** 2; return { kind: 'linear', f: FN.linear, x: runAt(V.RUN.lin, t), say: 'straight valve: f = w' }; }
  if (b === 3) { const t = 60 * clampT((l - 12.9) / 3.2, 0, 1) ** 2; return { kind: 'quick', f: FN.quick, x: runAt(V.RUN.slow, t), say: 'quick-opening valve: f = √w' }; }
  const t = 80 * clampT((l - 17.1) / 3.3, 0, 1) ** 2; return { kind: 'equal', f: FN.equal, x: runAt(V.RUN.fast, t), say: 'contoured plug: f = w²' };
};
const shapesSet = set('sh', (l) => {
  const b = beatOf(l, T6); const m = shapeState(l);
  return [
    floor('sh-floor'), ...fiveValves('sh', m.x, m.kind, m.f, l),
    ...(b === 2 ? [drainLine('sh-noise', FIVE_X[4], TOP, m.x[4], { tint: '#d04030', thick: 0.016 })] : []),
    ...plotBoard('sh'), baseLine('sh-base'),
    ...['linear', 'quick', 'equal'].map((k) => curve(`sh-f${k}`, fPts(FN[k]), k === m.kind ? { material: 'brass', thick: 0.013 } : { thick: 0.006 })),
    above('sh-r0', m.say, 0),
    above('sh-r1', `(${m.x.map((v) => F(v, 3)).join(', ')})`, 1),
    ...slate('sh-pf', l, T6, [[0, 'x(0) = (0.30, 0.25, 0.20, 0.05, 0.02)'], [1, 'f = w:  g constant'], [1, V.REC.lin], [1, `total ${V.REC.linTot} = B − A`], [2, 'noise kept like signal'], [3, `f = √w:  g falls;  all ${V.REC.slow}`],
      [4, `f = w²:  g rises;  winner ${V.REC.fast}`], [5, 'the plug\'s shape is the curve']], { h: 0.15 }),
  ];
}, (l) => [
  lab('noise', 'red chalk: a speck of noise, kept as faithfully as the signal', [FIVE_X[4], TOP + 0.05, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
  lab('plugs', 'plugs: disc, quick-opening; cone, straight; contoured, like equal-percentage', [-3.65, TOP + 2.45, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 21.4, 22.0, 24.0, 24.4) }),
]);

// ================================================ settle: why the runs end ========================================================
const NL = 160; // the log scale's depth (powers of ten)
const logPts = (i, tEnd) => { const { times, frames, n } = V.RUN.fast; const out = []; const step = Math.max(1, Math.floor(times.length / 80)); for (let k = 0; k < times.length && times[k] <= tEnd; k += step) out.push([times[k] / 400, 1.8 * (1 + Math.log10(Math.max(1e-160, frames[k * n + i])) / NL)]); return out.length > 1 ? out : [[0, 1.8], [0.001, 1.8]]; };
const settleSet = set('sl', (l) => {
  const b = beatOf(l, T5); const t = b <= 1 ? 0 : b === 2 ? 60 * clampT((l - 8.6) / 3.4, 0, 1) ** 2 : 60 + 340 * clampT((l - 12.8) / 3.6, 0, 1);
  const x = runAt(V.RUN.fast, t);
  return [
    floor('sl-floor'), ...fiveValves('sl', x, 'equal', FN.equal, l),
    ...plotBoard('sl'), baseLine('sl-base'),
    ...(b >= 2 ? range(5).map((i) => curve(`sl-log${i}`, logPts(i, t), i === 0 ? { material: 'brass', thick: 0.012 } : { thick: 0.006 })) : []),
    above('sl-r0', `t = ${F(t, 0)}`, 0),
    above('sl-r1', b >= 3 ? `losers near ${V.powTen(Math.max(...Array.from(x).slice(1)))}` : 'f = w², the Cohen-Grossberg form', 1),
    ...slate('sl-pf', l, T5, [[0, 'xᵢ′ = xᵢ[Bg(xᵢ) − A − Σₖf(xₖ)]'], [1, 'aᵢ = xᵢ,  bᵢ = Bg(xᵢ) − A'], [1, 'cᵢₖ = cₖᵢ = 1,  dₖ = f'], [2, 'V′ = −Σaᵢf′(xᵢ)[bᵢ − Σₖcᵢₖfₖ]² ≤ 0'], [3, `losers ≈ ${V.TAIL.exp} by t = 400`], [3, `rate A + f(x₁) = ${V.TAIL.rate}`], [4, 'a 0 stays 0:  xₖ′ = xₖ(…)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('log', 'log scale, down to 10⁻¹⁶⁰: losers fall in straight lines', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 13.2, 13.8, 16.2, 16.5) }),
]);

// ================================================ threshold: the sigmoid valve ====================================================
const thrState = (l) => {
  const b = beatOf(l, T6);
  if (b <= 1) return { K: 0.2, x: V.X0.slice() };
  if (b <= 3) return { K: 0.2, x: runAt(V.SIG.k2, 80 * clampT((l - 8.7) / 3.4, 0, 1) ** 2) };
  return { K: 0.5, x: runAt(V.SIG.k5, 80 * clampT((l - 17.0) / 3.4, 0, 1) ** 2) };
};
const threshSet = set('tr', (l) => {
  const b = beatOf(l, T6); const m = thrState(l); const f = sig(m.K);
  const gp = range(41).map((k) => { const w = 0.01 + (0.6 * k) / 40; return [w / 0.62, 0.55 * V.F.gOf(0.2, w)]; });
  return [
    floor('tr-floor'), ...fiveValves('tr', m.x, 'sigmoid', f, l),
    ...(b >= 2 && b <= 3 ? [drainLine('tr-level', FIVE_X[0], TOP, Number(V.SIGV.three4))] : []),
    ...plotBoard('tr'), baseLine('tr-base'),
    ...(b === 1 ? [curve('tr-g', gp, { material: 'brass', thick: 0.012 }), { id: 'tr-gb', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [0.1, 0.2, 0.3].map((w) => bP(w / 0.62, 0.55 * V.F.gOf(0.2, w), 1, 0.05)), radius: 0.035, g: 14 }] : []),
    ...(b !== 1 ? [curve('tr-f', fPts(f), { material: 'brass', thick: 0.012 })] : []),
    above('tr-r0', `sigmoid valve, K = ${F(m.K, 1)}`, 0),
    above('tr-r1', `(${m.x.map((v) => F(v, 3)).join(', ')})`, 1),
    ...slate('tr-pf', l, T6, [[0, 'f = w²/(K² + w²)'], [1, 'g = w/(K² + w²)'], [1, 'g′ = (K² − w²)/(K² + w²)²'], [1, `K = 0.2:  ${V.SIG.g.join(', ')}`], [2, `K = 0.2:  three at ${V.SIGV.three}`], [3, '(A + 3)x² − Bx + AK² = 0'], [3, `x = ${V.SIGV.three4}`],
      [4, `K = 0.5:  one at ${V.SIGV.one}`], [5, `three at ${V.SIGV.k53}:  eigenvalue ${V.SIGV.k53e}`], [5, 'unstable: no basin']], { h: 0.15 }),
  ];
}, (l) => [
  lab('g', 'g at w = 0.1, 0.2, 0.3: rising, then falling past K', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 7.8, 8.2) }),
  lab('common', 'chalk ring: the common stored level', [FIVE_X[0], TOP + 0.05, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 16.2, 16.5) }),
]);

// ================================================ drain: the quenching threshold ===================================================
const TH1 = V.QUENCH.tv[0];
const ONE = Object.freeze({ lo: V.recurrent([0.9 * TH1], V.sigmoid(0.2), V.P), hi: V.recurrent([1.1 * TH1], V.sigmoid(0.2), V.P) });
const LX = (x) => (Math.log10(x) + 4) / 4; // log scale 10⁻⁴ … 1 across the board
const growth = range(81).map((k) => { const x = 10 ** (-4 + (4 * k) / 80); const f = sig(0.2)(x); const r = (-0.1 * x + (1 - x) * f) / x; return [LX(x), 0.9 + 0.5 * Math.max(-1.5, Math.min(1.5, r))]; });
const drainSet = set('dr', (l) => {
  const b = beatOf(l, T6); const t = b === 0 ? 0 : 400 * clampT((l - 4.7) / 3.4, 0, 1) ** 3;
  const lv = [runAt(ONE.lo, t)[0], runAt(ONE.hi, t)[0]];
  return [
    floor('dr-floor'), ...hgTray('dr-t', TWO_X, lv), ...feedPipe('dr-fp', TWO_X),
    ...TWO_X.flatMap((x, i) => valve(`dr-v${i}`, x, 'sigmoid', lv[i] / 0.9, sig(0.2)(lv[i]) / sig(0.2)(0.9), lvY(TOP, lv[i]), l)),
    ...TWO_X.map((x, i) => drainLine(`dr-line${i}`, x, TOP, TH1)),
    ...plotBoard('dr'),
    ...(b === 2 ? [baseLine('dr-zero', { base: PB.base + 0.9 }), curve('dr-g', growth, { material: 'brass', thick: 0.012 }),
      { id: 'dr-pts', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [bP(LX(TH1), 0.9, 1, 0.05), bP(LX(V.QUENCH.sv[0]), 0.9, 1, 0.05)], radius: 0.04, g: 14 }] : [baseLine('dr-base')]),
    ...(b === 3 || b === 4 ? [bars('dr-m', V.QUENCH.sv.map((v) => 1.8 * v), { thick: 0.1 })] : []),
    ...(b >= 5 ? [bars('dr-k', V.SWEEP.map((c) => 0.34 * c), { thick: 0.1 })] : []),
    above('dr-r0', b <= 1 ? `started at 0.9 and 1.1 × ${V.QUENCH.t1}` : b === 2 ? 'per-unit growth x′/x, log x' : b >= 5 ? 'survivors for K = 0.05 … 0.5' : 'stored levels, m = 1 … 4', 0),
    above('dr-r1', `levels ${F(lv[0], 3)} and ${F(lv[1], 3)}`, 1),
    ...slate('dr-pf', l, T6, [[0, 'one cell:  Ax = (B − x)f(x)'], [0, '(A + 1)x² − Bx + AK² = 0'], [1, `roots ${V.QUENCH.t1} and ${V.QUENCH.stored[0]}`], [2, 'below: down;  between: up'], [2, 'a saddle, an unstable rest'], [3, `m = 1 … 4:  ${V.QUENCH.stored.join(', ')}`],
      [3, `≈ B/(A + m):  ${V.QUENCH.rough.join(', ')}`], [4, `thresholds ${V.QUENCH.th[0]} … ${V.QUENCH.th[3]}`], [4, 'small x:  f ≈ x²/K²,  x ≈ AK²/B'], [5, `K ${V.SWEEP_K.join(', ')}`], [5, `kept ${V.SWEEP.join(', ')}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('glass', 'chalk drawn on the glass; the real threshold lives in the dynamics', [-3.65, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 1.4, 2.0, 3.9, 4.3) }),
  lab('start', 'two starts too close to see apart', [-3.65, TOP + 0.05, 0.95], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 7.9, 8.3) }),
  lab('zero', 'chalk: zero growth; gold: threshold and stored level', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ tie: a balance tipped by a grain ===================================================
const TIE_X = [-5.0, -4.4]; const PIV = [-3.0, TOP + 1.2, 0.3];
const tieSet = set('ti', (l) => {
  const b = beatOf(l, T5);
  const t = b <= 1 ? 60 * clampT((l - 1.0) / 6.5, 0, 1) ** 2 : 0;
  const x = b <= 1 ? runAt(V.TIE.run, t) : runAt(V.TIE.nrun, 200 * clampT((l - 9.8) / 3.0, 0, 1) ** 2.5);
  const tilt = b <= 1 ? 0 : -0.32 * clampT((x[1] - x[0]) / 0.887, 0, 1);
  const bal = balance('ti-bal', { pivot: PIV, arm: 0.62, tilt, floorY: TOP });
  const dropY = b === 2 && l < 9.8 ? bal.at.right[1] + 0.7 * (1 - clampT((l - 8.8) / 1.0, 0, 1) ** 2) : bal.at.right[1];
  const grain = b >= 2 ? [{ id: 'ti-grain', float: 'a grain of sand falling onto the pan', kind: 'cloud', material: 'sand', body: false, g: 12, k: 1.2, points: (j) => [bal.at.right[0] + 0.012 * ((j % 4) - 1.5), dropY + 0.02 + 0.012 * Math.floor(j / 4), PIV[2]] }] : [];
  return [
    floor('ti-floor'),
    { id: 'ti-tray', kind: 'slab', material: 'brass', channel: 1, pos: [-4.7, TOP + 0.02, CT.z], size: [1.2, 0.04, 0.6], g: 40 },
    ...TIE_X.flatMap((cx, i) => mercuryColumn(`ti-j${i}`, [cx, TOP + 0.04, CT.z], x[i], { r: CT.r })),
    ...bal.pieces, ...grain,
    above('ti-r0', b <= 1 ? 'equal starts, 0.2 and 0.2' : 'starts 0.2 and 0.2001', 0, { y: TOP + 2.3 }),
    above('ti-r1', `levels ${F(x[0], 4)} and ${F(x[1], 4)}`, 1, { y: TOP + 2.3 }),
    ...slate('ti-pf', l, T5, [[0, 'x₁ = x₂: the same equation'], [1, '0.1x = x²(1 − 2x)'], [1, '2x² − x + 0.1 = 0'], [1, `x = (1 + √0.2)/4 = ${V.TIE.level}`], [2, `(0.2, 0.2001) → ${V.TIE.nudged}`], [3, 'difference grows:  g′ > 0'], [4, 'noise picks;  attention tilts']], { h: 0.16 }),
  ];
}, (l) => [
  lab('perch', 'a balance would come level again; the tie, once tipped, never returns', [-3.6, TOP + 0.05, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.2, 16.5) }),
]);

// ================================================ choose: the hold =================================================================
export const START = Object.freeze({ K: 0.05 });
export const DIALS = Object.freeze([Object.freeze({ id: 'K', label: 'the sigmoid\'s K', min: 0.05, max: 0.6, step: 0.05 })]);
const readK = (s) => { const d = DIALS[0]; return Math.min(d.max, Math.max(d.min, Math.round((s.K ?? START.K) * 20) / 20)); };
export const readings = (state) => V.holdAt(readK(state));
/** What the viewer has done so far (pure: the next record from the last and the new state). */
export function advance(seen, state) {
  const m = readings(state); const s = { three: false, one: false, ...seen };
  if (m.count === 3) s.three = true;
  if (s.three && m.count === 1) s.one = true;
  return s;
}
/** The goal: store exactly three populations, then exactly one. */
export function judge(state, seen = {}) {
  const m = readings(state); const s = advance(seen, state);
  if (!s.three) return { won: false, say: `K = ${F(m.K, 2)}: ${m.count} stored. Find a K that stores exactly three.` };
  if (!s.one) return { won: false, say: `K = ${F(m.K, 2)}: ${m.count} stored${m.count === 3 ? `, each at ${F(m.level, 3)}` : ''}. Now store exactly one.` };
  return { won: true, say: `Done: three stored, then one at ${F(m.level, 3)} (K = ${F(m.K, 2)}).` };
}
export const readout = (state) => { const m = readings(state); return `K = ${F(m.K, 2)}: ${m.count} stored at ${F(m.level, 3)}${m.threshold !== null ? `, threshold ${F(m.threshold, 4)}` : ''}.`; };
/** The dial panel; it carries what the viewer has done. */
export function createHold(host, opts) {
  let seen = {};
  const panel = createDialHold(host, { ...opts, hold: { ...opts.hold, judge: (s) => { seen = advance(seen, s); return judge(s, seen); }, readout } });
  const open = panel.open; return { ...panel, open() { seen = {}; open(); } };
}
/** The parts the dial moves: the five columns and their valves, the drain lines, the board's bars. */
export function holdLayout(state, prev, mix = 1, time = 0) {
  const m = readings(state); const p = prev ? readings(prev) : m; const u = clamp01(mix);
  const x = m.x.map((v, i) => p.x[i] + (v - p.x[i]) * u);
  return [
    floor('ch-floor'), ...fiveValves('ch', x, 'sigmoid', sig(m.K), time),
    ...(m.threshold !== null ? FIVE_X.map((cx, i) => drainLine(`ch-line${i}`, cx, TOP, m.threshold)) : []),
    ...plotBoard('ch'), baseLine('ch-base'), bars('ch-x', x.map((v) => 1.8 * v), { thick: 0.1 }),
    above('ch-t0', `K = ${F(m.K, 2)}`, 0),
    above('ch-t1', `${m.count} stored at ${F(m.level, 3)}`, 1),
  ];
}
const chooseSet = set('ch', (l) => holdLayout(START, null, 1, l));

// ================================================ coda ===============================================================================
const codaSet = set('cd', (l) => [
  floor('cd-floor'), ...fiveValves('cd', V.SIG.k2.x, 'sigmoid', sig(0.2), l),
  above('cd-r0', 'a shared tray; a valve that chooses', 0),
]);
void txt; void T6;

export const SETS2 = { shapes: shapesSet, settle: settleSet, threshold: threshSet, drain: drainSet, tie: tieSet, choose: chooseSet, coda: codaSet };
export { fiveValves, sig, FN, runAt };
