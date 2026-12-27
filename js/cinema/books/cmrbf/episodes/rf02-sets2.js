/**
 * Film rf02 (book cmrbf): its last six scenes as sets for the shared dive kit (gate, fermat, bend, dunes, window, coda). The
 * graph's tangent has the computed slope, every water column stands at the gate's computed store and every gear turns at
 * its computed output, every dune is the computed function, the straight-edge lies at the computed slope, the beads stand
 * where the computed bend changes sign, and the two dunes' crest is found on a grid.
 */
import { set, lab, win, ease, floor, txt, graph, jarRow, TOP, flank, duneOf, stake, rope, straightEdge, marble } from './rf02-kit.js';
import { slate } from './rf02-sets.js';
import { twoBumps } from '../../../../core/cmrbf/rf01-film.js';
import * as V from './rf02-values.js';

const T5 = [0.4, 4.4, 8.4, 12.6, 16.8]; const T3 = [0.4, 4.4, 8.6];

// ================================================ gate ===================================================================
const COLX = [-5.0, -4.0, -3.0]; const GEAR_Y = TOP + 1.75; const JH = 1.1;
const gateSet = set('gt', (l) => {
  const gr = graph('gt-gr', [-0.3, -0.55, -0.2], [2.0, 1.4], [0, 4], [0, 1.05], [{ fn: V.sat }, { fn: (x) => 0.5 + 0.25 * (x - 1), upto: l >= 4.4 ? 3 : 0 }], { dots: [{ x: 1, y: 0.5 }] });
  return [
    floor('gt-floor'),
    ...gr.pieces,
    txt('gt-ax', 'I →', [0.85, -1.42, 0.05], { h: 0.17 }),
    { id: 'gt-wall-board', kind: 'slab', material: 'wood', channel: 1, pos: [-4.0, TOP + 1.1, -0.45], size: [3.2, 2.2, 0.08], g: 120, from: 2 },
    ...[-5.4, -2.6].map((x, k) => ({ id: `gt-wall-foot${k}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, TOP + 0.04, -0.45], size: [0.16, 0.08, 0.5], g: 20, from: 2 })),
    ...V.GATE.flatMap((g, i) => [
      ...jarRow(`gt-c${i}`, COLX[i], TOP, 0, [g.y], { H: JH, r: 0.2, from: 2 }),
      { id: `gt-c${i}axle`, kind: 'bar', material: 'brass', channel: 1, a: [COLX[i], GEAR_Y, -0.41], b: [COLX[i], GEAR_Y, -0.2], thick: 0.03, g: 10, from: 2 },
      { id: `gt-c${i}gear`, kind: 'gear', material: 'brass', channel: 2, pos: [COLX[i], GEAR_Y, -0.24], radius: 0.3, teeth: 9, angle: -1.6 * g.T * Math.max(0, l - 9.6), thick: 0.06, g: 90, from: 2 },
      txt(`gt-s${i}`, `S = ${g.S}`, [COLX[i], TOP + 2.35, -0.2], { h: 0.2, ink: 'gold', from: 2 }),
      txt(`gt-y${i}`, V.GATE_Y[i], [COLX[i], TOP + 0.06 + JH * 0.8 * g.y + 0.22, 0.25], { h: 0.16, ink: 'chalk', from: 3 }),
    ]),
    ...slate('gt-pf', l, T5, [[0, 'x* = B I/(A + I)'], [0, "x*′ = (B(A+I) − B I)/(A+I)²"], [0, '    = A B/(A + I)²'], [1, `I = 1: ${V.SAT_D1};  q(0.001) ${V.SAT_Q1}`], [2, 'at rest: 0 = A(B − y) − S y'], [2, 'y* = AB/(A + S),  T* = S y*'], [3, `y*: ${V.GATE_Y.join(' ')}`], [3, `T*: ${V.GATE_T.join(' ')}`], [4, `dT*/dS = A²B/(A + S)² > 0`], [4, `       ${V.GATE_DT.join(' ')}`]], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('store', 'water: the store y*', [-4.0, -1.9, 1.1], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 16.4, 16.8) }),
  lab('out', 'gear speed: the output T*', [-4.0, 0.95, 0.2], { tone: 'gold', size: 'xs', alpha: end(13.2) }),
]);

// ================================================ fermat: the dune x³ − 3x ================================================
const cub = (x) => (x <= 2.15 ? V.cubic(x) + 2.6 : (V.cubic(2.15) + 2.6) * Math.max(0, 1 - (x - 2.15) / 0.3));
const MF = flank({ x0: -2.05, x1: 2.45, sy: 0.32 });
const fermatSet = set('fe', (l) => {
  const c = stake('fe-c', MF.X(-1), MF.Y(cub(-1)), { up: 0.3 }); const r = stake('fe-r', MF.X(-0.55), MF.Y(cub(-0.55)), { up: 0.3, from: 1 }); const lf = stake('fe-l', MF.X(-1.45), MF.Y(cub(-1.45)), { up: 0.3, from: 2 });
  return [
    floor('fe-floor'),
    duneOf('fe-dune', cub, MF),
    marble('fe-top', MF.X(-1), MF.Y(cub(-1)), { z: -0.2 }),
    marble('fe-low', MF.X(1), MF.Y(cub(1))),
    ...c.pieces, ...r.pieces, ...lf.pieces,
    rope('fe-r', c.top, r.top, { from: 1 }), rope('fe-l', lf.top, c.top, { from: 2 }),
    txt('fe-qr', 'q ≤ 0', [r.top[0] + 0.15, r.top[1] + 0.3, 0.3], { h: 0.18, ink: 'gold', align: 'left', from: 1 }),
    txt('fe-ql', 'q ≥ 0', [lf.top[0] - 0.15, lf.top[1] + 0.3, 0.3], { h: 0.18, ink: 'gold', align: 'right', from: 2 }),
    straightEdge('fe-lvl', MF.X(-1), MF.Y(cub(-1)) + 0.02, 0, 0.75, { from: 2, z: 0.35 }),
    { id: 'fe-end', kind: 'spheres', material: 'gold', channel: 2, points: [[MF.X(2.15), MF.Y(cub(2.15)) + 0.09, 0.1]], radius: 0.09, g: 30, float: 'a bead on the highest sand', from: 3 },
    ...slate('fe-pf', l, T5, [[0, 'interior extreme, f′ exists'], [0, '      ⇒  f′(c) = 0'], [1, 'crest: f(c + h) ≤ f(c)'], [1, 'h > 0:  q ≤ 0,  so f′(c) ≤ 0'], [2, 'h < 0:  q ≥ 0,  so f′(c) ≥ 0'], [2, 'f′(c) = 0'], [3, 'an end needs only one side'], [4, `x³ at 0: f′ = ${V.X3.slope}, f″ = ${V.X3.bend}`], [4, 'no extreme: f < 0, then > 0']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('hollow', 'the marble rests in the hollow', [MF.X(1), -1.25, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 4.0, 4.4) }),
  lab('end', 'highest sand: the end, not level', [MF.X(2.0) - 0.4, 0.45, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 16.8) }),
]);

// ================================================ bend: the Gaussian dune ===================================================
const gd = (x) => V.gauss(x) * 1.0;
const MG = flank({ x0: -3, x1: 3, sy: 1.55 });
const xEdge = (l) => (l < 4.4 ? -2.4 + 4.8 * ease((l - 1.0) / 3.0) : l < 12.6 ? 0 : -2.4 + 4.8 * ease((l - 12.8) / 3.4));
const bendSet = set('bd', (l) => {
  const x = xEdge(l); const k = Math.tan(Math.atan((V.gaussSlope(x) * MG.sy) / MG.sx));
  return [
    floor('bd-floor'),
    duneOf('bd-dune', gd, MG),
    straightEdge('bd-tan', MG.X(x), MG.Y(gd(x)) + 0.07, k, 0.8, { z: 0.35, why: 'a straight-edge laid on the sand' }),
    marble('bd-top', MG.X(0), MG.Y(gd(0)), { from: 1 }),
    { id: 'bd-infl', kind: 'spheres', material: 'glass', channel: 2, tint: '#9fd8ff', points: [-1, 1].map((u) => [MG.X(u), MG.Y(gd(u)) + 0.06, 0.35]), radius: 0.07, g: 24, float: 'beads marking the bends on the sand', from: 4 },
    txt('bd-sig', '−σ          σ', [MG.X(0), TOP + 0.12, 0.65], { h: 0.18, ink: 'gold', from: 4 }),
    ...slate('bd-pf', l, T5, [[0, 'f″ = (f′)′: how fast f′ turns'], [1, "f′ = 0, f″ < 0:  a crest"], [1, "f′ = 0, f″ > 0:  a hollow"], [2, `g = w/(K² + w²), K = 0.2`], [2, `g″(K) = −1/(2K³) = ${V.G2K_RULE}`], [2, `second difference: ${V.G2K}`], [3, 'G″ = ((x² − σ²)/σ⁴) G'], [3, `x = 0, 0.5: ${V.G2[0]}, ${V.G2[1]}`], [3, `x = 1, 1.5: ${V.G2[2]}, ${V.G2[3]}`], [4, 'inflection at ±σ']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('turn', 'the straight-edge turns: that rate is f″', [MG.X(0), 0.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 4.0, 4.4) }),
  lab('steep', 'steepest at ±σ', [MG.X(1.3), -0.3, 0.4], { tone: 'gold', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ dunes: one crest or two ===================================================
const aAt = (l) => 0.4 + 0.1 * ease((l - 9.2) / 0.8) + 0.25 * ease((l - 10.8) / 1.0);
const MD = flank({ x0: -1.75, x1: 1.75, sy: 0.75 });
const crest = (a) => { let best = 0; let top = -1; for (let x = 0; x <= 1.5; x += 0.002) { const v = twoBumps(x, 2 * a, 0.5); if (v > top) { top = v; best = x; } } return best; };
const dunesSet = set('du', (l) => {
  const a = aAt(l); const f = (x) => twoBumps(x, 2 * a, 0.5); const c = crest(a); const two = c > 0.01;
  return [
    floor('du-floor'),
    duneOf('du-dune', f, MD, { g: 1600 }),
    marble('du-m', MD.X(0), MD.Y(f(0))),
    ...(two ? [{ id: 'du-crests', kind: 'spheres', material: 'gold', channel: 2, points: [-c, c].map((x) => [MD.X(x), MD.Y(f(x)) + 0.07, 0.35]), radius: 0.07, g: 24, float: 'beads on the two crests' }] : []),
    txt('du-a', `a = ${V.fmt(a, 2)}`, [MD.X(0), TOP + 0.12, 0.7], { h: 0.2, ink: 'gold', from: 2 }),
    ...slate('du-pf', l, T5, [[0, 'F(x) = G(x + a) + G(x − a)'], [0, "F′(0) = 0 by symmetry"], [1, 'F″(0) = 2e^(−a²/2σ²)(a² − σ²)/σ⁴'], [2, `a = 0.4:   ${V.MID[0]}`], [2, `a = 0.5:   ${V.MID[1]}`], [2, `a = 0.75:  ${V.MID[2]}`], [3, 'one crest  ⇔  a ≤ σ'], [4, 'marble: a minimum'], [4, 'the theorem: the crest']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('hollow', 'the marble in the hollow is a minimum', [MD.X(0), -0.55, 0.5], { tone: 'ember', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ window and coda ========================================================
const SX = [-2.8, -1.4, 0, 1.4, 2.8]; const BASE = TOP + 0.01;
const WORDS = ['chords', 'rules', 'extremes', 'rates', 'tangents'];
function shelfSet(id) {
  return set(id, () => {
    const mini = (k, f, s = 0.45) => flank({ x0: -1, x1: 1, X0: SX[k] - s, X1: SX[k] + s, sy: 0.5 });
    const m0 = mini(0); const p0 = (x) => 0.2 + 0.5 * (x + 1) ** 2 / 4; const a = stake(`${id}-sa`, m0.X(-0.3), m0.Y(p0(-0.3)), { up: 0.3 }); const b = stake(`${id}-sb`, m0.X(0.5), m0.Y(p0(0.5)), { up: 0.3 });
    const m2 = mini(2); const p2 = (x) => 0.15 + 0.6 * Math.exp(-4 * x * x);
    const m4 = mini(4); const p4 = (x) => 0.1 + 0.8 * (1 - Math.exp(-(x + 1)));
    return [
      floor(`${id}-floor`),
      duneOf(`${id}-d0`, p0, m0, { g: 500, d: 0.4 }), ...a.pieces, ...b.pieces, rope(`${id}-r0`, a.top, b.top),
      { id: `${id}-g-stand`, kind: 'bar', material: 'wood', channel: 1, a: [SX[1], BASE, -0.2], b: [SX[1], BASE + 0.62, -0.2], thick: 0.05, g: 20 },
      { id: `${id}-g-axle`, kind: 'bar', material: 'brass', channel: 1, a: [SX[1], BASE + 0.55, -0.2], b: [SX[1], BASE + 0.55, 0.02], thick: 0.025, g: 8 },
      { id: `${id}-g-gear`, kind: 'gear', material: 'brass', channel: 2, pos: [SX[1], BASE + 0.55, 0], radius: 0.3, teeth: 9, angle: 0.3, thick: 0.06, g: 90 },
      duneOf(`${id}-d2`, p2, m2, { g: 500, d: 0.4 }), marble(`${id}-m`, SX[2], m2.Y(p2(0))),
      { id: `${id}-cis-tank`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8378', pos: [SX[3], BASE, 0], profile: [[0, 0], [0.34, 0], [0.34, 0.5], [0.3, 0.5], [0.3, 0.05], [0, 0.05]], g: 60 },
      { id: `${id}-cis-water`, kind: 'water', material: 'water', channel: 2, pos: [SX[3], BASE + 0.35, 0], radius: 0.28, ripples: 1, g: 40 },
      duneOf(`${id}-d4`, p4, m4, { g: 500, d: 0.4 }), straightEdge(`${id}-t`, SX[4], m4.Y(p4(0)) + 0.06, Math.tan(Math.atan((0.8 * Math.exp(-1) * 0.5) / (0.9 / 2))), 0.42, { z: 0.25 }),
      ...WORDS.map((w, i) => txt(`${id}-w${i}`, w, [SX[i], TOP + 0.08, 0.75 + (i % 2) * 0.3], { h: 0.19, ink: i === 0 ? 'gold' : 'chalk' })),
    ];
  });
}
const windowSet = shelfSet('wd'); const codaSet = shelfSet('cd2');
void T3;

export const SETS2 = { gate: gateSet, fermat: fermatSet, bend: bendSet, dunes: dunesSet, window: windowSet, coda: codaSet };
