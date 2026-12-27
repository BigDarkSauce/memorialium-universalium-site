/**
 * Film rf13 (book cmrbf): its first seven scenes as sets for the shared dive kit (brim, seats, tricks, tray, budget, floor,
 * valves). Every column stands at a computed level (the uncoupled cell, the additive surround, the feedforward time course
 * read from its closed form, the lower-bound network), every seat is filled as the cell's time course says, the board's bars
 * and curves are the computed values, and the slates carry the derivations one line per caption.
 */
import { set, lab, win, floor, txt, TOP, range, clamp01, plotBoard, bars, curve, baseLine, PB, bP, hgTray, underColumn, feedPipe, spout,
  valve, colX, lvY, theatre, TH, restColumn, CT } from './rf13-kit.js';
import { slate, T5 } from './rf07-sets.js';
import { clampT, beatOf, T6 } from './rf12-sets.js';
import { equilibrium } from '../../../../core/cmrb/shunting.js';
import * as V from './rf13-values.js';

const F = V.fmt;
const U = { A: 1, B: 1 };
/** A row of words above the objects (left), row k; high enough to clear the feed pipe. */
export const above = (id, s, k = 0, o = {}) => txt(id, s, [o.x ?? -5.0, (o.y ?? TOP + 3.3) - 0.22 * k, o.z ?? 0.45], { h: o.h ?? 0.13, ink: k ? 'chalk' : 'gold', align: 'left' });
/** A level eased from a to b over 0.8 s after time t0. */
const glide = (l, t0, a, b) => { const u = clampT((l - t0) / 0.8, 0, 1); const e = u * u * (3 - 2 * u); return a + (b - a) * e; };
const glideV = (l, t0, a, b) => a.map((v, i) => glide(l, t0, v, b[i]));
export const FIVE_X = range(5).map((i) => colX(i, 5));
export const THREE_X = range(3).map((i) => colX(i, 3, -3.65, 0.72));
export const TWO_X = [-4.15, -3.15];

// ================================================ brim: one bounded cell, and the additive surround ==================================
const LIFT = 0.55;
const satPts = range(61).map((k) => { const lg = -1 + (4 * k) / 60; const I = 10 ** lg; return [k / 60, 1.7 * (I / (1 + I))]; });
const satX = (I) => (Math.log10(I) + 1) / 4;
const brimSet = set('bm', (l) => {
  const b = beatOf(l, T5);
  if (b <= 2) {
    const k = b === 0 ? 0 : b === 1 ? clampT(Math.floor((l - 4.6) / 1.3), 0, 2) : 2; const t0 = b === 1 ? 4.6 + 1.3 * k : b === 2 ? 8.6 : 0.4;
    const prev = Math.max(0, k - (b === 1 ? 1 : 0)); const lv = [glide(l, t0, b === 1 ? V.ONE.av[prev] : V.ONE.av[k], V.ONE.av[k]), glide(l, t0, b === 1 ? V.ONE.bv[prev] : V.ONE.bv[k], V.ONE.bv[k])];
    const I = [1, 10, 100][k]; const shown = b === 0 ? 1 : b === 1 ? k + 1 : 3;
    return [
      floor('bm-floor'), ...hgTray('bm-t', TWO_X, lv, { lift: LIFT }), ...feedPipe('bm-fp', TWO_X, { lift: LIFT }),
      ...TWO_X.flatMap((x, i) => spout(`bm-s${i}`, x, 0.25 + 0.25 * (k + i * 0.3), lvY(TOP + LIFT, lv[i]), l, { lift: LIFT })),
      ...plotBoard('bm'), baseLine('bm-base'), curve('bm-sat', satPts, { material: 'brass', thick: 0.012 }),
      curve('bm-B', [[0, 1.7], [1, 1.7]], { straight: true, thick: 0.006 }),
      { id: 'bm-beads', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: range(shown).flatMap((q) => [bP(satX([1, 10, 100][q]), 1.7 * V.ONE.av[q], 1, 0.05), bP(satX([2, 20, 200][q]), 1.7 * V.ONE.bv[q], 1, 0.05)]), radius: 0.035, g: 30 },
      above('bm-r0', `inputs ${I} and ${2 * I}`, 0),
      above('bm-r1', `levels ${F(lv[0], 3)} and ${F(lv[1], 3)}`, 1),
      ...brimSlate(l),
    ];
  }
  const ten = l >= 14.6; const v = ten ? V.ADD.v10 : V.ADD.v;
  return [
    floor('bm-floor'), ...hgTray('bm-t', THREE_X, [0, 0, 0], { lift: LIFT }), ...feedPipe('bm-fp', THREE_X, { lift: LIFT }),
    ...THREE_X.flatMap((x, i) => spout(`bm-s${i}`, x, [0.3, 0.6, 0.3][i] * (ten ? 1.6 : 1), lvY(TOP + LIFT, 0), l, { lift: LIFT })),
    ...THREE_X.flatMap((x, i) => underColumn(`bm-u${i}`, x, v[i], 0.22, LIFT)),
    ...plotBoard('bm'), baseLine('bm-base', { base: PB.base + 0.55 }),
    bars('bm-add', v.map((y) => Math.max(-0.5, 0.22 * y)), { base: PB.base + 0.55, material: 'thread', tint: '#c86a4a', thick: 0.05, g: 90 }),
    above('bm-r0', ten ? 'inputs (10, 20, 10)' : 'inputs (1, 2, 1)', 0),
    above('bm-r1', `additive: ${ten ? V.ADD.t : V.ADD.s}`, 1),
    ...brimSlate(l),
  ];
}, (l) => [
  lab('brim', 'the brass ring: the ceiling B', [TWO_X[1] + 0.55, TOP + LIFT + 1.5, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 11.8, 12.2) }),
  lab('under', 'below the tray: amounts no jar can hold', [-3.65, TOP + 0.08, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.2, 16.5) }),
  lab('curve', 'x = I/(1 + I) against log I', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 17.2, 17.8, 20.2, 20.6) }),
]);
const brimSlate = (l) => slate('bm-pf', l, T5, [[0, 'x′ = −Ax + (B − x)I'], [0, 'rest:  x = BI/(A + I)'], [1, 'I = 1, 10, 100'], [1, V.ONE.a.join('   ')], [2, 'I = 2, 20, 200'], [2, V.ONE.b.join('   ')],
  [2, `ratios ${V.ONE.ratio.join(', ')}`], [3, 'xᵢ = (Iᵢ − Σₖ≠ᵢIₖ)/A'], [3, `${V.ADD.s},  ${V.ADD.t}`], [4, 'floor: noise;  ceiling: B']], { h: 0.15 });

// ================================================ seats: finite sites ==================================================================
const seatFill = (l) => {
  if (l < 12.8) { const t = Math.max(0, (l - 1.2) * 0.45); return { x: 0.5 * (1 - Math.exp(-2 * t)), I: 1 }; }
  const x12 = 0.5 * (1 - Math.exp(-2 * (12.8 - 1.2) * 0.45)); const t = (l - 12.8) * 0.45; return { x: 0.75 + (x12 - 0.75) * Math.exp(-4 * t), I: 3 };
};
const seatsSet = set('se', (l) => {
  const m = seatFill(l);
  return [
    floor('se-floor'), ...theatre('se-th', m.x, [{ x: -4.55, crowd: 2 }]),
    above('se-r0', `input I = ${m.I}`, 0, { y: TOP + 2.3, x: -4.6 }),
    above('se-r1', `seats filled ${Math.round(20 * m.x)} of 20 (x = ${F(m.x, 2)})`, 1, { y: TOP + 2.3, x: -4.6 }),
    ...slate('se-pf', l, T5, [[0, 'B sites:  x excited,  B − x free'], [1, 'filling:  I(B − x)'], [2, 'emptying:  Ax'], [2, 'x′ = −Ax + (B − x)I'], [3, 'θᵢ = Iᵢ / ΣIₖ,   Σθᵢ = 1'], [3, 'Iᵢ = θᵢ I'], [4, 'light × reflectance:'], [4, 'the ratios are kept']], { h: 0.16 }),
  ];
}, (l) => [
  lab('door', 'people pick seats and come in bunches; sites fill only as free ones allow', [TH.XC, TOP + 0.05, 1.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
]);

// ================================================ tricks: gain control and logarithms ==================================================
const tricksSet = set('tk', (l) => {
  const b = beatOf(l, T5); const adapt = clampT((l - 1.6) / 2.4, 0, 1);
  const lv = [0.333 + (0.5 - 0.333) * adapt, 0.667 + (0.5 - 0.667) * adapt];
  return [
    floor('tk-floor'), ...hgTray('tk-t', TWO_X, lv), ...feedPipe('tk-fp', TWO_X),
    ...TWO_X.flatMap((x, i) => spout(`tk-s${i}`, x, 0.3 + 0.3 * i, lvY(TOP, lv[i]), l)),
    ...plotBoard('tk'), baseLine('tk-base'),
    ...(b >= 2 ? [bars('tk-log', (b >= 3 ? V.LOG.bv : V.LOG.av).map((y) => 1.1 * y), { thick: 0.08 })] : []),
    ...(b >= 3 ? [curve('tk-c', [[0, 1.1], [1, 1.1]], { straight: true, thick: 0.007 })] : []),
    above('tk-r0', b <= 1 ? 'inputs 1 and 2, each cell adapted' : b === 2 ? 'log of (1, 2, 1)' : 'log of (10, 20, 10)', 0),
    above('tk-r1', b <= 1 ? `both read ${F(lv[0], 2)} and ${F(lv[1], 2)}` : `${(b >= 3 ? V.LOG.b : V.LOG.a).join(', ')}`, 1),
    ...slate('tk-pf', l, T5, [[0, 'each cell: Iᵢ ÷ its own average'], [1, 'both read 1: the ratio is lost'], [2, 'log Iᵢ − log Iₖ = log(Iᵢ/Iₖ)'], [2, `log: ${V.LOG.a.join(', ')}`], [3, 'log cIᵢ = log c + log Iᵢ'],
      [3, `tenfold: ${V.LOG.b.join(', ')}`], [4, 'lightness constancy, Weber'], [4, 'division in many brain areas']], { h: 0.16 }),
  ];
}, (l) => [
  lab('gain', 'each cell divides by its own past input: our toy', [-3.65, TOP + 0.08, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 7.6, 8.0) }),
  lab('one', 'the chalk line: log 10 = 1, added to every cell', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 16.2, 16.5) }),
]);

// ================================================ tray: the shunting equilibrium ======================================================
const DOORS = (n, k) => [{ x: -4.55, crowd: n }, { x: -1.45, crowd: k }]; // queues kept short so a phone frames them whole
const traySet = set('ty', (l) => {
  const b = beatOf(l, T6);
  if (b <= 2) {
    const t = Math.max(0, (l - 1.0) * 0.25); const x = V.F.feedAt([1, 2, 1], U, t).x[1];
    return [
      floor('ty-floor'), ...theatre('ty-th', x, DOORS(2, 2)),
      above('ty-r0', 'cell 2: own input 2, others 1 + 1', 0, { y: TOP + 2.3 }),
      above('ty-r1', `seats filled ${Math.round(20 * x)} of 20  (x = ${F(x, 2)})`, 1, { y: TOP + 2.3 }),
      ...traySlate(l),
    ];
  }
  const ten = l >= 19.0; const I = ten ? [10, 20, 10] : [1, 2, 1]; const t = ten ? (l - 19.0) * 0.05 : (l - 12.8) * 0.6; const fx = V.F.feedAt(I, U, t).x;
  const theta = equilibrium(I, U).theta;
  return [
    floor('ty-floor'), ...hgTray('ty-t', THREE_X, fx), ...feedPipe('ty-fp', THREE_X),
    ...THREE_X.flatMap((x, i) => spout(`ty-s${i}`, x, (ten ? 0.55 : 0.25) * I[i] / I[1] + 0.1, lvY(TOP, fx[i]), l)),
    ...plotBoard('ty'), baseLine('ty-base'),
    bars('ty-x', fx.map((v) => 1.7 * v), { thick: 0.09 }),
    ...(b >= 5 ? [bars('ty-th', theta.map((v) => 1.7 * v), { material: 'thread', tint: '#e0b04a', thick: 0.03, g: 40 })] : []),
    curve('ty-B', [[0, 1.7], [1, 1.7]], { straight: true, thick: 0.006 }),
    above('ty-r0', `inputs (${I.join(', ')})`, 0),
    above('ty-r1', `levels (${fx.map((v) => F(v, ten ? 4 : 2)).join(', ')})`, 1),
    ...traySlate(l),
  ];
}, (l) => [
  lab('own', 'door one: its own input', [-4.55, TOP + 1.15, 0.7], { tone: 'light', size: 'xs', alpha: win(l, 4.6, 5.2, 7.8, 8.2) }),
  lab('others', 'door two: all the others', [-1.45, TOP + 1.15, 0.7], { tone: 'light', size: 'xs', alpha: win(l, 4.6, 5.2, 7.8, 8.2) }),
  lab('weight', 'gravity seems to share it; the model shares by inhibition', [-3.65, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.4, 20.7) }),
  lab('gold', 'gold threads: the shares θ, the same at both scales', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 21.4, 22.0, 24.0, 24.4) }),
]);
const traySlate = (l) => slate('ty-pf', l, T6, [[0, 'xᵢ′ = −Axᵢ + (B − xᵢ)Iᵢ − xᵢΣₖ≠ᵢIₖ'], [1, 'on-centre:  (B − xᵢ)Iᵢ'], [1, 'off-surround:  −xᵢΣₖ≠ᵢIₖ'], [2, '0 = −Axᵢ + BIᵢ − xᵢIᵢ − xᵢΣₖ≠ᵢIₖ'], [2, 'xᵢ(A + Iᵢ + Σₖ≠ᵢIₖ) = BIᵢ'],
  [3, 'Iᵢ + Σₖ≠ᵢIₖ = I'], [3, 'xᵢ = BIᵢ/(A + I) = θᵢ·BI/(A + I)'], [4, FF0.s], [4, FF0.t], [5, `θ = (${FF0.theta.join(', ')}) at both`]], { h: 0.14 });
const FF0 = V.FF;

// ================================================ budget: normalisation and the rate =================================================
const budgetSet = set('bu', (l) => {
  const b = beatOf(l, T6); let fx; let I; let say;
  if (b <= 1) { const k = b === 0 ? 0 : clampT(Math.floor((l - 4.6) / 1.3), 0, 2); I = [[1, 2, 1], [10, 20, 10], [100, 200, 100]][k]; fx = equilibrium(I, U).x; say = `inputs total ${4 * 10 ** k}`; }
  else if (b === 2) { I = l < 9.2 ? [1, 2, 1] : [3, 2, 1]; fx = glideV(l, 9.2, V.FF.x1, l < 9.2 ? V.FF.x1 : V.FF.xr); say = l < 9.2 ? 'inputs (1, 2, 1)' : 'input 1 raised to 3'; }
  else if (b <= 4) { I = [1, 2, 1]; const t = Math.max(0, ((l - 12.8) % 4.2) * 0.45); fx = V.F.feedAt(I, U, t).x; say = `from rest, t = ${F(t, 2)}`; }
  else { I = [0.01, 0.02, 0.01]; fx = equilibrium(I, U).x; say = 'inputs (0.01, 0.02, 0.01)'; }
  const tot = fx.reduce((a, v) => a + v, 0); const xs = [...THREE_X.map((x) => x - 0.25), -2.35];
  const approach = (rate) => range(41).map((k) => { const t = (1.5 * k) / 40; return [k / 40, 1.7 * (1 - Math.exp(-rate * t))]; });
  return [
    floor('bu-floor'), ...hgTray('bu-t', xs, [...fx, tot]), ...feedPipe('bu-fp', xs.slice(0, 3)),
    ...xs.slice(0, 3).flatMap((x, i) => spout(`bu-s${i}`, x, 0.2 + 0.15 * Math.min(4, Math.log10(1 + 10 * I[i])), lvY(TOP, fx[i]), l)),
    ...plotBoard('bu'), baseLine('bu-base'), curve('bu-B', [[0, 1.7], [1, 1.7]], { straight: true, thick: 0.006 }),
    ...(b <= 2 ? [bars('bu-x', [...fx, tot].map((v) => 1.7 * v), { thick: 0.08 })] : []),
    ...(b === 3 || b === 4 ? [curve('bu-r5', approach(5), { material: 'brass', thick: 0.012 }), curve('bu-r41', approach(41), { material: 'thread', tint: '#e0b04a', thick: 0.01 }),
      curve('bu-band', [[0, 1.7 * 0.99], [1, 1.7 * 0.99]], { straight: true, thick: 0.005 }),
      { id: 'bu-bead', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [bP(Number(V.FF.meas) / 1.5, 1.7 * 0.99, 1, 0.05)], radius: 0.035, g: 14 }] : []),
    ...(b >= 5 ? [bars('bu-w', fx.map((v) => 1.7 * v), { thick: 0.08 })] : []),
    above('bu-r0', say, 0),
    above('bu-r1', `total ${F(tot, 4)}  (the wide column)`, 1),
    ...slate('bu-pf', l, T6, [[0, 'Σxᵢ = BI/(A + I) < B'], [1, 'I = 4, 40, 400:'], [1, `${V.FF.tot1b},  ${V.FF.tot10},  ${V.FF.tot100}`], [2, 'xₖ = BIₖ/(A + I):  I up, xₖ down'], [2, `(3, 2, 1) → ${V.FF.raised}`], [3, 'xᵢ′ = −(A + I)xᵢ + BIᵢ'],
      [4, `rates ${V.FF.rate1}, ${V.FF.rate10};  ln 100/5 = ${V.FF.pred}`], [4, `RK4 run:  ${V.FF.meas}`], [5, 'I ≪ A:  xᵢ ≈ BIᵢ/A']], { h: 0.15 }),
  ];
}, (l) => [
  lab('total', 'the wide column holds the total', [-2.35, TOP + 0.05, 0.85], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 7.6, 8.0) }),
  lab('curves', 'brass: rate 5;  gold: rate 41;  chalk: within 1%', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 20.2, 20.6) }),
]);

// ================================================ floor: the lower bound −C ===========================================================
const LOW_X = range(3).map((i) => colX(i, 3, -3.65, 0.7));
const lowTray = (id, vs) => [
  { id: `${id}-tray`, kind: 'slab', material: 'brass', channel: 1, pos: [-3.65, TOP + 0.02, CT.z], size: [2.0, 0.04, 0.5], g: 50 },
  ...vs.flatMap((v, i) => restColumn(`${id}-j${i}`, [LOW_X[i], TOP + 0.04, CT.z], v, { r: 0.11 })),
];
const floorSet = set('fl', (l) => {
  const b = beatOf(l, T6);
  const vs = b <= 2 ? equilibrium([1, 2, 1], U).x : b === 3 ? V.LOW.uv : V.LOW.pv;
  const shown = b <= 2 ? 'C = 0: (1, 2, 1) → (0.2, 0.4, 0.2)' : b === 3 ? `uniform (5, 5, 5) → ${V.LOW.u}` : `(1, 2, 1) → ${V.LOW.p}`;
  const theta = [0.25, 0.5, 0.25]; const lim = 1 / 3;
  return [
    floor('fl-floor'), ...lowTray('fl-t', vs.map((v) => 3 * v)),
    ...plotBoard('fl'), baseLine('fl-base', b >= 5 ? { base: PB.base + 0.9 } : {}),
    ...(b === 2 || b === 3 || b === 4 ? [bars('fl-th', (b === 3 ? [1 / 3, 1 / 3, 1 / 3] : theta).map((v) => 3 * v), { thick: 0.08 }), curve('fl-lim', [[0, 3 * lim], [1, 3 * lim]], { straight: true, thick: 0.008 })] : []),
    ...(b >= 5 ? [curve('fl-edge', V.MACH.x.map((v, i) => [(i + 0.5) / 40, 4.5 * v]), { material: 'brass', thick: 0.012, base: PB.base + 0.9 })] : []),
    above('fl-r0', b >= 5 ? 'a step edge, 1 to 3: our toy' : shown, 0, { y: TOP + 2.3 }),
    above('fl-r1', b >= 5 ? `dip ${V.MACH.dip}, peak ${V.MACH.peak}` : b >= 2 ? `share threshold C/(B + C) = ${V.LOW.level}` : 'brass ring: rest, zero', 1, { y: TOP + 2.3 }),
    ...slate('fl-pf', l, T6, [[0, '... − (xᵢ + C)Σₖ≠ᵢIₖ'], [1, 'xᵢ(A + I) = (B + C)Iᵢ − CI'], [1, 'xᵢ = I(B+C)[θᵢ − C/(B+C)]/(A+I)'], [2, 'active iff θᵢ > C/(B + C)'], [3, '1/n = C/(B + C)  ⇔  B/C = n − 1'], [3, `(5, 5, 5) → ${V.LOW.u}`],
      [4, `(1, 2, 1) → ${V.LOW.p}`], [4, `B = C = 1:  uniform → ${V.LOW.b}`], [5, `edge: ${V.MACH.dim}, ${V.MACH.dip} | ${V.MACH.peak}, ${V.MACH.bright}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('rest', 'below the brass ring: below zero, down to −C', [-3.65, TOP + 0.05, 0.85], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
  lab('mach', 'a dip before the edge, a peak after: Mach bands', [PB.x0 + 1.0, TOP + 2.48, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 21.4, 22.0, 24.0, 24.4) }),
]);

// ================================================ valves: the recurrent network ======================================================
const fW2 = (w) => w * w;
const valvesSet = set('va', (l) => {
  const b = beatOf(l, T6); const xs = V.X0;
  const gPts = (g, s) => range(41).map((k) => { const w = 0.05 + (0.95 * k) / 40; return [k / 40, s * g(w)]; });
  return [
    floor('va-floor'), ...hgTray('va-t', FIVE_X, xs), ...feedPipe('va-fp', FIVE_X),
    ...FIVE_X.flatMap((x, i) => valve(`va-v${i}`, x, 'equal', xs[i] / 0.3, fW2(xs[i]) / 0.09, lvY(TOP, xs[i]), l)),
    ...plotBoard('va'), baseLine('va-base', { base: PB.base + 0.8 }),
    ...(b === 4 ? [bars('va-d', V.DRIFT.map((s) => 10 * Number(s.replace('−', '-'))), { base: PB.base + 0.8, thick: 0.08 })] : []),
    ...(b >= 5 ? [curve('va-g1', gPts(() => 1, 0.7), { straight: false, thick: 0.008, base: PB.base + 0.2 }), curve('va-g2', gPts((w) => 1 / Math.sqrt(w), 0.35), { material: 'thread', tint: '#e0b04a', thick: 0.01, base: PB.base + 0.2 }),
      curve('va-g3', gPts((w) => w, 1.4), { material: 'brass', thick: 0.012, base: PB.base + 0.2 })] : []),
    above('va-r0', b >= 5 ? 'g: chalk flat, gold falls, brass rises' : b === 4 ? `drifts ${V.DRIFT.join(', ')} (bars × 10)` : 'f = w²: each column feeds itself', 0),
    above('va-r1', 'start (0.30, 0.25, 0.20, 0.05, 0.02)', 1),
    ...slate('va-pf', l, T6, [[0, 'input → own signal f(xᵢ)'], [1, 'xᵢ′ = −Axᵢ + (B − xᵢ)f(xᵢ)'], [1, '        − xᵢΣₖ≠ᵢf(xₖ)'], [2, 'S = Σf(xₖ):  xᵢ′ = −Axᵢ + Bf(xᵢ) − xᵢS'], [2, 'x′ = −Ax + BS − xS'], [2, 'Xᵢ′ = (xᵢ′ − Xᵢx′)/x'],
      [3, 'Xᵢ′ = B[f(xᵢ) − XᵢS]/x'], [3, 'Xᵢ′ = BXᵢΣₖXₖ[g(xᵢ) − g(xₖ)]'], [4, `0.6 × 0.4 × 0.1 = ${V.DRIFT[0]}`], [5, 'the sign of g(xᵢ) − g(xₖ) decides']], { h: 0.14 }),
  ];
}, (l) => [
  lab('float', 'a float on the mercury lifts the plug: the column drives its own valve', [-3.65, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 4.0, 4.4) }),
]);

export const SETS1 = { brim: brimSet, seats: seatsSet, tricks: tricksSet, tray: traySet, budget: budgetSet, floor: floorSet, valves: valvesSet };
export { glide, glideV };
