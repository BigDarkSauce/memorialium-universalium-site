/**
 * Film rf01 (book cmrbf): its first seven scenes as sets for the shared dive kit (canals, compose, reading, stones, halves,
 * race, logs). Every canal follows a computed map (./rf01-values.js ALL_MAPS), every tub's number is a computed value,
 * every heap's height a computed exponential, every chalk point on a graph a value of the computed curve.
 */
import { set, lab, win, ease, floor, txt, proof, inksFor, plate, basin, tub, canal, drops, runPath, stone, heap, groundChain, graph, jarRow, litAt, range, TOP, STONE_TOP } from './rf01-kit.js';
import * as V from './rf01-values.js';

const SLATE = [3.5, -0.35, -0.2];
const F = V.fmt;

// ================================================ canals =================================================================
const INX = -5.0; const INZ = [-1.1, 0, 1.1]; const TRX = -0.6; const TRZ = [-0.65, 0.65]; const BIG = { r: 0.48, H: 0.4 }; const TUB = { r: 0.42, H: 0.55 };
const NAMES = ['a', 'b', 'c'];
/** The map shown at moment l: map 1 (a → 0, b → 0, c → 1, two canals sharing a trough) until 12.8, then all 8 in turn. */
const mapAt = (l) => (l < 12.8 ? V.ALL_MAPS[4] : V.ALL_MAPS[Math.floor((l - 12.8) / 0.5) % V.MAPS.total]);
const DEF = ['f: A → B, one output each', 'domain  A = {a, b, c}', 'range: the troughs reached', `maps 3 → 2:  2·2·2 = ${V.MAPS.total}`, `one-to-one:  ${V.MAPS.oneToOne} of ${V.MAPS.total}`, `onto:  ${V.MAPS.onto} of ${V.MAPS.total}`];
const canals = set('cn', (l) => {
  const m = mapAt(l); const fork = win(l, 8.9, 9.6, 12.4, 12.8);
  return [
    floor('cn-floor'),
    ...INZ.flatMap((z, i) => basin(`cn-in${i}`, INX, z, BIG)),
    ...INZ.map((z, i) => txt(`cn-n${i}`, NAMES[i], [INX - 0.78, TOP + 0.3, z], { h: 0.28, ink: 'gold' })),
    ...TRZ.flatMap((z, j) => tub(`cn-tr${j}`, TRX, z, { ...TUB, level: 0.35 + 0.25 * m.filter((x) => x === j).length })),
    ...TRZ.map((z, j) => txt(`cn-t${j}`, String(j), [TRX + 0.72, TOP + 0.35, z], { h: 0.28, ink: 'gold' })),
    ...INZ.map((z, i) => canal(`cn-c${i}`, [INX + 0.5, z], [TRX - 0.44, TRZ[m[i]]])),
    ...INZ.map((z, i) => drops(`cn-d${i}`, runPath(INX, z, TRX, TRZ[m[i]], 0.4, 0.55), l, { n: 8, r: 0.055 })),
    // the forked canal of c, refused: its second branch silts up with sand and is struck through in rust
    canal('cn-fork', [INX + 0.5, INZ[2]], [TRX - 0.44, TRZ[0]], { from: 1, to: 2, alpha: fork }),
    heap('cn-silt', (INX + TRX) / 2, TOP + 0.05, 0.16, { r: 0.3, z: (INZ[2] + TRZ[0]) / 2, from: 1, to: 2 }),
    { id: 'cn-x0', kind: 'bar', material: 'rust', channel: 2, a: [(INX + TRX) / 2 - 0.3, TOP + 0.35, (INZ[2] + TRZ[0]) / 2], b: [(INX + TRX) / 2 + 0.3, TOP + 0.05, (INZ[2] + TRZ[0]) / 2], thick: 0.03, g: 30, from: 1, to: 2, alpha: fork, float: 'a struck mark over the refused fork' },
    ...proof('cn-pf', SLATE, DEF, { froms: [0, 0, 0, 2, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8], [0, 1, 1, 3, 3, 3]) }),
  ];
}, (l, end) => [
  lab('fork', 'refused: one inlet, two outputs', [(INX + TRX) / 2, 0.0, 0.8], { tone: 'ember', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
  lab('cycle', 'all 8 maps, one after another', [(INX + TRX) / 2, 0.2, -0.9], { tone: 'gold', size: 'xs', alpha: end(13.2) }),
]);

// ================================================ compose ================================================================
const RX = [-5.2, -3.0, -0.8]; const RZ = [-0.85, 0.85]; const BB = { r: 0.45, H: 0.38 }; const TT = { r: 0.38, H: 0.5 };
const COMP = ['(f∘g)(x) = f(g(x)): g first', 'f(x) = x²,   g(x) = x + 1', `(f∘g)(2) = f(${V.MID.fg}) = ${V.FG2}`, `(g∘f)(2) = g(${V.MID.gf}) = ${V.GF2}`, `x = −4 … 5: differ ${V.DIFFER} times`, 'f(x) = 2x + 1', 'f⁻¹(y) = (y − 1)/2', `f⁻¹(7) = ${V.INV.at7}: minus 1, halve`];
function chainRow(id, z, vals, o) {
  return [
    ...basin(`${id}-b`, RX[0], z, { ...BB, ...o }),
    ...tub(`${id}-t1`, RX[1], z, { ...TT, level: 0.5, ...o }), ...tub(`${id}-t2`, RX[2], z, { ...TT, level: 0.6, ...o }),
    canal(`${id}-c1`, [RX[0] + 0.47, z], [RX[1] - 0.4, z], o), canal(`${id}-c2`, [RX[1] + 0.4, z], [RX[2] - 0.4, z], o),
    ...vals.map((v, i) => txt(`${id}-v${i}`, String(v), [RX[i] - 0.05, TOP + 0.9, z], { h: 0.3, ink: i === 2 ? 'gold' : 'chalk', ...o })),
  ];
}
const compose = set('co', (l) => [
  floor('co-floor'),
  ...chainRow('co-fg', RZ[0], [2, V.MID.fg, V.FG2], { from: 1, to: 4 }),
  ...chainRow('co-gf', RZ[1], [2, V.MID.gf, V.GF2], { from: 2, to: 4 }),
  drops('co-dfg', [...runPath(RX[0], RZ[0], RX[1], RZ[0]), ...runPath(RX[1], RZ[0], RX[2], RZ[0], 0.42)], l, { n: 10, speed: 0.22, from: 1, to: 4 }),
  drops('co-dgf', [...runPath(RX[0], RZ[1], RX[1], RZ[1]), ...runPath(RX[1], RZ[1], RX[2], RZ[1], 0.42)], l, { n: 10, speed: 0.22, from: 2, to: 4 }),
  // the break: 2 and −2 both square to 4; run backwards, the water in tub 4 cannot choose its canal
  ...basin('co-p', RX[0], -0.7, { from: 4 }), ...basin('co-m', RX[0], 0.7, { from: 4 }), ...tub('co-four', RX[2] - 0.4, 0, { level: 0.6, from: 4 }),
  canal('co-cp', [RX[0] + 0.38, -0.7], [RX[2] - 0.74, 0], { from: 4 }), canal('co-cm', [RX[0] + 0.38, 0.7], [RX[2] - 0.74, 0], { from: 4 }),
  ...[['2', -0.7], ['−2', 0.7]].map(([s, z], i) => txt(`co-pm${i}`, s, [RX[0] - 0.62, TOP + 0.25, z], { h: 0.24, ink: 'gold', from: 4 })),
  txt('co-4', '4', [RX[2] + 0.22, TOP + 0.3, 0], { h: 0.24, ink: 'gold', from: 4 }),
  drops('co-back', [[RX[2] - 0.4, TOP + 0.42, 0], [RX[2] - 0.85, TOP + 0.06, 0], [(RX[0] + RX[2]) / 2 - 0.1, TOP + 0.06, 0]], l, { n: 5, speed: -0.3, from: 4 }),
  { id: 'co-xa', kind: 'bar', material: 'rust', channel: 2, a: [(RX[0] + RX[2]) / 2 - 0.35, TOP + 0.4, 0], b: [(RX[0] + RX[2]) / 2 + 0.25, TOP + 0.04, 0], thick: 0.03, g: 30, from: 4, float: 'a struck mark where the water cannot choose' },
  { id: 'co-xb', kind: 'bar', material: 'rust', channel: 2, a: [(RX[0] + RX[2]) / 2 - 0.35, TOP + 0.04, 0], b: [(RX[0] + RX[2]) / 2 + 0.25, TOP + 0.4, 0], thick: 0.03, g: 30, from: 4, float: 'a struck mark where the water cannot choose' },
  ...proof('co-pf', SLATE, COMP, { h: 0.16, froms: [0, 0, 1, 2, 2, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.6], [0, 0, 1, 2, 2, 3, 3, 3]) }),
], (l, end) => [
  lab('fg', 'g then f', [RX[1], 0.1, RZ[0]], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 16.0, 16.4) }),
  lab('gf', 'f then g', [RX[1], -0.75, RZ[1] + 0.4], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 16.0, 16.4) }),
  lab('back', '4 came from 2 or from −2?', [(RX[0] + RX[2]) / 2, 0.1, 0], { tone: 'ember', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ reading ================================================================
const Iat = (l) => 9 * ease((l - 1.0) / 9.5);
const SAT = ['x = B I/(A + I),   A = B = 1', 'I = 0:   x = 0', `slope at 0:  B/A = ${V.SAT_SLOPE}`, 'I = 0.1, 1, 9, 99:', V.SAT_PTS.map((p) => p.v).join('  '), 'ceiling B, never reached'];
const reading = set('rd', (l) => {
  const I = Iat(l); const x = V.sat(I); const JH = 1.7;
  const gr = graph('rd-gr', [-1.35, -0.55, -0.2], [2.4, 1.6], [0, 10], [0, 1.1], [{ fn: V.sat, upto: Math.max(0.05, I) }, { fn: () => 1 }], { dots: V.SAT_PTS.filter((p) => p.I <= I && p.I < 10).map((p) => ({ x: p.I, y: V.sat(p.I) })) });
  return [
    floor('rd-floor'),
    ...jarRow('rd-jar', -4.0, TOP, 0, [x], { H: JH, r: 0.38 }),
    txt('rd-B', 'B', [-3.38, TOP + 0.06 + JH * 0.8, 0.1], { h: 0.24, ink: 'gold' }),
    ...gr.pieces,
    txt('rd-ax', 'I →', [-0.25, -1.48, 0.05], { h: 0.14 }),
    ...proof('rd-pf', SLATE, SAT, { alphas: [1, 1, 1, win(l, 4.1, 4.5), win(l, 4.1, 4.5), win(l, 8.3, 8.7)], inks: inksFor(l, [0.4, 4.4, 8.6], [0, 0, 0, 1, 1, 2]) }),
  ];
}, (l, end) => [
  lab('rim', 'brass ring: the ceiling B', [-3.1, 0.25, 0.4], { tone: 'gold', size: 'xs', alpha: end(9.0) }),
]);

// ================================================ stones =================================================================
const SX4 = [-5.1, -3.65, -2.2, -0.75]; const HSC = 0.62;
const EXPO = ['paid n times at rate 1/n:', '(1 + 1/n)ⁿ', `n = 2:  ${V.E_TWICE}`, `n → ∞:  e = ${V.E_LIMIT}`, 'eᵃ⁺ᵇ = eᵃ·eᵇ,   (eᵃ)ᵇ = eᵃᵇ', 'a fixed factor q each step:', 'x(t) = x(0) qᵗ = x(0) eᵏᵗ'];
const stones = set('st', (l) => [
  floor('st-floor'),
  ...SX4.map((x, i) => stone(`st-s${i}`, x, 0, { s: 1.4 })),
  ...SX4.map((x, i) => heap(`st-h${i}`, x, STONE_TOP, V.E_VALS[i] * HSC * ease((l - 1.0 - i * 0.9) / 1.6 + 0.001), { r: 0.36, g: 600 })),
  ...SX4.flatMap((x, i) => plate(`st-p${i}`, x, [`n = ${V.E_N[i]}`, V.E_SHOW[i]], { z: 0.62, h: 0.18, inks: ['chalk', 'gold'] })),
  ...[-5.85, -0.05].map((x, k) => ({ id: `st-mark-post${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, TOP, -0.35], b: [x, STONE_TOP + 2.7183 * HSC + 0.05, -0.35], thick: 0.035, g: 20, from: 1 })),
  { id: 'st-mark-rod', kind: 'bar', material: 'brass', channel: 1, a: [-5.85, STONE_TOP + Number(V.E_LIMIT) * HSC, -0.35], b: [-0.05, STONE_TOP + Number(V.E_LIMIT) * HSC, -0.35], thick: 0.018, g: 30, from: 1 },
  txt('st-e', `e = ${V.E_LIMIT}`, [-0.75, STONE_TOP + Number(V.E_LIMIT) * HSC + 0.3, -0.3], { h: 0.2, ink: 'gold', from: 1 }),
  ...proof('st-pf', SLATE, EXPO, { froms: [0, 0, 0, 1, 2, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8], [0, 0, 1, 2, 3, 3, 3]) }),
], (l, end) => [
  lab('heaps', 'heap height: (1 + 1/n)ⁿ', [-3.35, 0.9, 0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 8.2, 8.6) }),
]);

// ================================================ halves =================================================================
const SX5 = [-5.3, -4.1, -2.9, -1.7, -0.5];
const HALVES = ['x(t) = x(0) e^(−0.1 t)', 'half left: e^(−0.1 T) = 1/2', 'logs: −0.1 T = −ln 2', `T = ln 2 / 0.1 = ${V.HALF_SHOW} s`, 'x(0) cancelled: any start'];
const halves = set('ha', (l) => [
  floor('ha-floor'),
  ...SX5.map((x, i) => stone(`ha-s${i}`, x, 0, { s: 1.15 })),
  ...SX5.map((x, i) => heap(`ha-h${i}`, x, STONE_TOP, V.LEFT[i] * 1.7 * ease((l - 0.8 - i * 0.6) / 1.4 + 0.001), { r: 0.26 + 0.08 * V.LEFT[i], g: 500 })),
  ...SX5.flatMap((x, i) => plate(`ha-p${i}`, x, [`${F(V.HALF * i, 2)} s`], { z: 0.6, h: 0.18, inks: [i === 1 ? 'gold' : 'chalk'] })),
  ...proof('ha-pf', SLATE, HALVES, { froms: [0, 1, 2, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6], [0, 1, 2, 2, 3]) }),
], (l, end) => [
  lab('each', 'each heap: half the last', [-3.2, 1.0, 0], { tone: 'light', size: 'xs', alpha: end(1.6) }),
]);

// ================================================ race ===================================================================
const RXS = V.RACE_T.map((_, i) => -5.45 + i * 0.72); const LS = 0.12; const ZE = -0.42; const ZP = 0.42;
const xAtT = (t) => RXS[0] + ((t - V.RACE_T[0]) / (V.RACE_T[1] - V.RACE_T[0])) * (RXS[1] - RXS[0]);
const RACE = ['eᵗ > t⁵  ⇔  t > 5 ln t', 'h(t) = t − 5 ln t', `h(5) = ${V.minus(V.DIPMIN)}, its minimum`, `crossings:  ${V.CROSS4.join(',  ')}`, `e¹⁰ = ${V.E10} < 10⁵`];
const race = set('ra', (l) => {
  const grow = (i) => ease((l - 0.8 - i * 0.35) / 1.2 + 0.001);
  return [
    floor('ra-floor'),
    ...RXS.flatMap((x, i) => [stone(`ra-se${i}`, x, ZE, { s: 0.85 }), stone(`ra-sp${i}`, x, ZP, { s: 0.85 })]),
    ...V.RACE.flatMap((r, i) => [heap(`ra-he${i}`, RXS[i], STONE_TOP, r.exp * LS * grow(i), { r: 0.23, z: ZE }), heap(`ra-hp${i}`, RXS[i], STONE_TOP, r.pow * LS * grow(i), { r: 0.23, z: ZP })]),
    ...V.RACE.map((r, i) => txt(`ra-t${i}`, String(r.t), [RXS[i], TOP + 0.12, ZP + 0.48], { h: 0.16, ink: r.ahead ? 'gold' : 'chalk' })),
    txt('ra-le', 'eᵗ', [RXS[0] - 0.55, TOP + 0.3, ZE], { h: 0.22, ink: 'gold' }), txt('ra-lp', 't⁵', [RXS[0] - 0.55, TOP + 0.3, ZP], { h: 0.22 }),
    { id: 'ra-post', kind: 'bar', material: 'brass', channel: 1, a: [xAtT(V.CROSS[1]), TOP, 0], b: [xAtT(V.CROSS[1]), TOP + 1.95, 0], thick: 0.025, g: 30, from: 2 },
    txt('ra-cross', V.CROSS_SHOW[1], [xAtT(V.CROSS[1]), TOP + 2.15, 0], { h: 0.18, ink: 'gold', from: 2 }),
    ...proof('ra-pf', SLATE, RACE, { froms: [0, 1, 1, 2, 0], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6], [0, 1, 1, 2, 3]) }),
  ];
}, (l, end) => [
  lab('log', 'log scale: height = ln(value)', [-3.2, 1.4, 0], { tone: 'dim', size: 'xs', alpha: end(1.6) }),
  lab('crumble', 'no real heap stands that tall', [-2.7, 0.7, ZE], { tone: 'ember', size: 'xs', alpha: end(13.0) }),
]);

// ================================================ logs ===================================================================
const LX = [-5.3, -4.1, -2.9, -1.7, -0.5];
const LOGS = ['ln y = x   ⇔   eˣ = y', 'u = ln a,   v = ln b', 'eᵘ = a,   eᵛ = b', 'eᵘ⁺ᵛ = eᵘ eᵛ = ab', 'ln(ab) = u + v = ln a + ln b', `ln 2 = ${V.LN2} per doubling`];
const logs = set('lg', (l) => [
  floor('lg-floor'),
  ...LX.map((x, i) => stone(`lg-s${i}`, x, 0, { s: 1.15 })),
  ...V.LOG_STEPS.map((s, i) => heap(`lg-h${i}`, LX[i], STONE_TOP, s.y * 0.12, { r: 0.2 + 0.035 * i, g: 300 + 60 * i })),
  ...V.LOG_STEPS.map((s, i) => txt(`lg-y${i}`, `${s.y}`, [LX[i], STONE_TOP + s.y * 0.12 + 0.3, 0], { h: 0.22 })),
  ...V.LOG_STEPS.flatMap((s, i) => plate(`lg-p${i}`, LX[i], [s.ln], { z: 0.75, h: 0.18, inks: [i && litAt(l, [12.6]) === 0 ? 'gold' : 'chalk'] })),
  groundChain('lg', LX[0], LX[0] + (LX[4] - LX[0]) * ease((l - 12.8) / 2), 1.2, { from: 3 }),
  ...proof('lg-pf', SLATE, LOGS, { froms: [0, 1, 1, 2, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6], [0, 1, 1, 2, 2, 3]) }),
], (l, end) => [
  lab('link', 'one stride per doubling', [-2.9, -0.2, 0.6], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
]);

export const SETS1 = { canals, compose, reading, stones, halves, race, logs };
export { range };
