/**
 * Film gf23 (book gebf): its scenes as sets for the shared dive kit. Every cast's place is computed by moving the footprint with the
 * isometries of ./gf23-values.js (wallpaper.js); every pin's landing by gf23-cinema.landing; every ledger strip by the signature's
 * feature prices. The sand is the plane; the plates and walls stand upright.
 */
import { set, lab, win, floor, txt, GROUND, plaque, clamp01, ease, range, lerp, proof, inksFor, SLATE, table, TBL,
  sand, cast, chalkLine, mirror, peg, rule, onSand, RED, MOVED, PLASTER, PL, plate, disc, dial, DIAL, CL, cloth, folded,
  LG, ledgerBoard, ledgerRow, rowY, PW, panel, tiles, outlines, marks } from './gf23-kit.js';
import { T6, T5, T4 } from './gf23-play.js';
import * as V from './gf23-values.js';

const W = V.W; const C = V.C;
const shotAt = (l, times = T6) => Math.max(0, times.filter((t) => l >= t).length - 1);
export const slateAt = (id, lines, l, times, froms, lights) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, times, lights) });
/** A plaque raised on an iron post (its post stands on the floor). */
export const posted = (id, x, words, o) => { const h = o.h ?? 0.15; const H = words.length * h * 1.5 + 0.18; const z = o.z ?? -1.0;
  return [...plaque(id, x, words, { ...o, z, float: 'a plaque fixed to the top of its post' }), { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [x, GROUND, z - 0.06], b: [x, o.y - H / 2 + 0.02, z - 0.06], thick: 0.03, g: 14 }]; };
const ROOM = (id) => [sand(id)];
const shift = (pts, du, dv) => pts.map(([u, v]) => [u + du, v + dv]);
const turnAbout = (deg, c) => W.rotation(deg, c);
const scale = (pts, k) => pts.map(([u, v]) => [u * k, v * k]);

// ================================================ mirrors =====================================================================
/** The first cast: a left foot, heel at (−2.35, −0.9). */
export const P0 = Object.freeze(shift(C.FOOT, -2.35, -0.9));
const lineSeg = ([th, d], t0, t1) => { const p = [-d * Math.sin(th), d * Math.cos(th)]; const e = [Math.cos(th), Math.sin(th)]; return [[p[0] + e[0] * t0, p[1] + e[1] * t0], [p[0] + e[0] * t1, p[1] + e[1] * t1]]; };
const M1 = W.reflection(...V.PAR.a);
export const P_REFL = Object.freeze(C.moved(M1, P0));
export const P_SLID = Object.freeze(C.moved(V.SLIDE, P0));
export const P_TURN = Object.freeze(C.moved(V.TURN, P0));
const THREE = [P0[0], P0[8], P0[5]];
const spots = (id, pts, o = {}) => ({ id: `${id}-spots`, kind: 'spheres', material: 'gold', channel: 3, points: pts.map((p) => onSand(p, 0.06)), radius: 0.045, g: 90, float: 'gold pins pushed into the cast', ...o });
const MIRROR_LINES = ['A: f(A) ≠ A: mirror A ↔ f(A)', 'B: that mirror keeps A fixed', 'C: last, the mirror in AB', 'so f = at most 3 mirrors'];
const mirrorsSet = set('mr', (l) => { const k = shotAt(l);
  const crossOn = k >= 4; const parOn = k >= 2 && k <= 3;
  const [a0, a1] = lineSeg(V.PAR.a, -0.95, 1.0); const [b0, b1] = lineSeg(V.PAR.b, -0.95, 1.0);
  const flick = k === 2 && l < 10.0 ? 0.35 + 0.35 * Math.sin(l * 9) : 0;
  return [
    ...ROOM('mr'), cast('mrp', P0),
    ...(k >= 1 ? [spots('mrp', THREE)] : []),
    ...(parOn ? mirror('mra', a0, a1) : []),
    ...(k === 3 ? [...mirror('mrb', b0, b1), cast('mrs', P_SLID, { tint: MOVED }), ...rule('mrr', [P0[0][0], P0[0][1] - 0.18], [P_SLID[0][0], P_SLID[0][1] - 0.18])] : []),
    ...(k === 2 ? [l < 10.0 ? cast('mri', P_REFL, { material: 'glass', tint: '#bfe0ea', alpha: flick }) : cast('mri', P_REFL, { tint: MOVED })] : []),
    ...(crossOn ? [...mirror('mrc', lineSeg(V.CROSS.a, 0.1, 1.3)[0], lineSeg(V.CROSS.a, 0.1, 1.3)[1]), ...mirror('mrd', lineSeg(V.CROSS.b, 0.28, 1.3)[0], lineSeg(V.CROSS.b, 0.28, 1.3)[1]), cast('mrt', P_TURN, { tint: MOVED })] : []),
    ...slateAt('mr', MIRROR_LINES, l, T6, [5, 5, 5, 5], [5, 5, 5, 5]),
  ];
}, (l) => { const k = shotAt(l); const A = V.PAR.a; const B = V.PAR.b; return [
  lab('p', 'cast of a left foot', onSand([P0[5][0] + 0.75, P0[5][1] - 0.1], 0.1), { tone: 'light', size: 'xs', alpha: k <= 1 ? 1 : 0 }),
  lab('m1', 'mirror 1', onSand([-A[1], 1.15], 0.85), { tone: 'gold', size: 'xs', alpha: k >= 2 && k <= 3 ? 1 : 0 }),
  lab('m2', 'mirror 2', onSand([-B[1], 1.15], 0.85), { tone: 'gold', size: 'xs', alpha: k === 3 ? 1 : 0 }),
  lab('sl', `slide ${V.SLIDE_V[0]}`, onSand([(P0[0][0] + P_SLID[0][0]) / 2, P0[0][1] - 0.45], 0.05), { tone: 'gold', size: 'xs', alpha: k === 3 ? 1 : 0 }),
  lab('tn', `turned ${V.TURN_DEG}°`, onSand([P_TURN[8][0], P_TURN[8][1] - 0.3], 0.1), { tone: 'gold', size: 'xs', alpha: k === 4 ? 1 : 0 }),
  lab('brk', 'an image is not a move of every point', onSand([-0.2, -0.8], 0.3), { tone: 'ember', size: 'xs', alpha: win(l, 8.6, 9.2, 13.0, 13.4) }),
]; });

// ================================================ glide =======================================================================
/** A left foot walking towards +u: the sole turned a quarter, set left of the walking line v = 0. */
const WALK = W.rotation(-90, [0, 0]);
export const STEP0 = Object.freeze(shift(C.moved(WALK, scale(C.FOOT, 0.75)), -2.9, 0.2));
export const STEPS = Object.freeze(range(6).map((k) => { let I = W.isometry([[1, 0], [0, 1]], [0, 0]); for (let i = 0; i < k; i += 1) I = W.compose(V.GLIDE, I); return C.moved(I, STEP0); }));
const GLIDE_LINES = ['3 mirrors a, b, c: turn b and c', '  together until b ⊥ a', 'a then b: a half turn at S', '  = n then m, with m ∥ c', 'm then c: a slide along n: a glide', 'translation: hand kept, no fixed pt', 'rotation:    hand kept, one point', 'reflection:  hand flips, a line', 'glide:       hand flips, no point'];
const TRI = [[[-1.4, 0.75], [0.2, 0.75]], [[0.25, 0.9], [-0.35, 1.9]], [[-0.55, 1.9], [-1.35, 0.9]]];
const glideSet = set('gl', (l) => { const k = shotAt(l); const n = k === 0 ? 1 + Math.min(5, Math.floor(clamp01((l - 1.2) / 2.6) * 6)) : 6;
  return [
    ...ROOM('gl'), chalkLine('gla', [-3.0, 0], [1.4, 0]),
    ...STEPS.slice(0, n).map((s, i) => cast(`gls${i}`, s, { tint: i % 2 ? MOVED : PLASTER })),
    ...(k === 1 ? TRI.flatMap(([a, b], i) => mirror(`glm${i}`, a, b, { H: 0.6 })) : []),
    ...(k === 4 ? posted('glp', -1.6, ['40 random mirror products:', `${V.TALLY['2 rotation']} pairs: rotations`, `${V.TALLY['3 glide']} triples: glides`, 'a run, not a proof'], { y: GROUND + 1.35, z: -1.85, h: 0.15, inks: ['chalk', 'gold', 'gold', 'chalk'] }) : []),
    ...(k === 5 ? rule('glr', [STEPS[0][0][0], -0.55], [STEPS[2][0][0], -0.55]) : []),
    ...slateAt('gl', GLIDE_LINES, l, T6, [2, 2, 2, 2, 2, 3, 3, 3, 3], [2, 2, 2, 2, 2, 3, 3, 3, 3]),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('ax', 'walking line', onSand([-0.6, 0.6], 0.05), { tone: 'light', size: 'xs', alpha: k === 0 ? 1 : 0 }),
  lab('tr', 'three mirrors, not meeting: a glide', onSand([-0.6, 2.1], 0.6), { tone: 'gold', size: 'xs', alpha: k === 1 ? 1 : 0 }),
  lab('st', `two steps: slide ${V.GLIDE2.v[0]}`, onSand([(STEPS[0][0][0] + STEPS[2][0][0]) / 2, -0.85], 0.05), { tone: 'gold', size: 'xs', alpha: k === 5 ? 1 : 0 }),
]; });

// ================================================ matrix ======================================================================
const OFF = [-1.6, 0.1];
const at = (pts) => shift(pts, OFF[0], OFF[1]);
export const Q0 = Object.freeze(shift(C.FOOT, -0.53, -0.82));
export const Q1 = Object.freeze(C.moved(V.HALF_P, Q0)); export const Q2 = Object.freeze(C.moved(V.HALF2, Q0));
export const Q90 = Object.freeze(C.moved(V.R90R90, Q0));
/** The cast between two poses: turning about c by deg·u. */
const turning = (pts, deg, c, u) => C.moved(turnAbout(deg * ease(clamp01(u)), c), pts);
const MATRIX_LINES = ['x ↦ Mx + v,  MᵀM = I', 'det M = 1: turn, slide', 'det M = −1: mirror, glide', '(M,v)∘(N,w) = (MN, Mw + v)', 'half turn at p: x ↦ 2p − x', 'then at q: x ↦ x + 2(q − p)', 'g∘tᵤ∘g⁻¹ = slide by Mu'];
const matrixSet = set('mx', (l) => { const k = shotAt(l);
  // a turning cast: [points at rest, pivot, angle so far (radians)]
  const spin = (deg, u) => (Math.PI / 180) * deg * ease(clamp01(u));
  const a = k === 3 ? (l < 14.4 ? [Q0, [0, 0], spin(180, (l - 12.9) / 1.2)] : [Q1, [1, 0], spin(180, (l - 14.8) / 1.2)]) : null;
  const Q0R = C.moved(W.rotation(90, [0, 0]), Q0);
  const b = k === 4 ? (l < 18.4 ? [Q0, [0, 0], spin(90, (l - 16.9) / 1.2)] : [Q0R, [1, 0], spin(90, (l - 18.6) / 1.2)]) : null;
  const turned = (id, [pts, c, t]) => cast(id, at(pts), { tint: MOVED, pivot: at([c])[0], turn: t });
  return [
    ...ROOM('mx'), peg('mxp', at([[0, 0]])[0]), peg('mxq', at([[1, 0]])[0]), cast('mx0', at(Q0)),
    ...(k === 3 ? [turned('mxa', a), ...(l > 16.0 ? rule('mxr', at([[Q0[0][0], Q0[0][1] - 0.18]])[0], at([[Q2[0][0], Q2[0][1] - 0.18]])[0]) : [])] : []),
    ...(k === 4 ? [turned('mxb', b)] : []),
    ...(k === 5 || (k >= 1 && k <= 2) ? [cast('mx2', at(Q2), { tint: MOVED })] : []),
    ...slateAt('mx', MATRIX_LINES, l, T6, [1, 1, 1, 2, 3, 3, 5], [1, 1, 1, 2, 3, 3, 5]),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('p', 'p', at([[-0.1, 0.25]]).map((p) => onSand(p, 0.35))[0], { tone: 'gold', size: 'xs', alpha: k >= 3 && k <= 4 ? 1 : 0 }),
  lab('q', 'q', at([[1.1, 0.25]]).map((p) => onSand(p, 0.35))[0], { tone: 'gold', size: 'xs', alpha: k >= 3 && k <= 4 ? 1 : 0 }),
  lab('two', `slide ${V.HALF2_V[0]}`, onSand(at([[0.5, -1.15]])[0], 0.05), { tone: 'gold', size: 'xs', alpha: k === 3 ? win(l, 16.0, 16.4) : 0 }),
  lab('nine', `90° then 90°: a ${V.R90R90_DEG}° turn`, onSand(at([[0.5, 1.1]])[0], 0.1), { tone: 'gold', size: 'xs', alpha: k === 4 ? win(l, 19.6, 20.0) : 0 }),
]; });

// ================================================ lattice =====================================================================
const SMALL = scale(C.FOOT, 0.55);
const ROS_C = [-3.0, 0.1];
export const ROSETTE = Object.freeze(range(4).map((i) => C.moved(turnAbout(90 * i, ROS_C), shift(SMALL, ROS_C[0] + 0.12, ROS_C[1] + 0.12))));
export const FRIEZE = Object.freeze(range(5).map((i) => shift(SMALL, -1.4 + 0.6 * i, 1.25)));
export const LA = Object.freeze([0.7, 0]); export const LB = Object.freeze([0.2, 0.7]);
const GRID0 = [0.55, -1.05];
export const WALL = Object.freeze(range(9).map((i) => { const m = i % 3; const n = Math.floor(i / 3); return shift(SMALL, GRID0[0] + m * LA[0] + n * LB[0], GRID0[1] + m * LA[1] + n * LB[1]); }));
const latticeSet = set('lt', (l) => { const k = shotAt(l, T5);
  return [
    ...ROOM('lt'),
    ...ROSETTE.map((s, i) => cast(`ltr${i}`, s)), ...FRIEZE.map((s, i) => cast(`ltf${i}`, s)), ...WALL.map((s, i) => cast(`ltw${i}`, s, { tint: k >= 2 ? MOVED : PLASTER })),
    ...(k >= 2 ? [...rule('lta', [GRID0[0], GRID0[1] - 0.1], [GRID0[0] + LA[0], GRID0[1] - 0.1]), { id: 'ltb-rule', kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[onSand([GRID0[0], GRID0[1] - 0.1], 0.02), onSand([GRID0[0] + LB[0], GRID0[1] - 0.1 + LB[1]], 0.02)]], thick: 0.03, g: 30, float: 'a brass rule lying on the sand' }] : []),
    ...(k === 4 ? range(7).map((i) => chalkLine(`lts${i}`, [-3.7 + 0.12 * i, -1.0], [-3.7 + 0.12 * i, -0.55])) : []),
  ];
}, (l) => { const k = shotAt(l, T5); return [
  lab('r', 'rosette: no slides', onSand([ROS_C[0], ROS_C[1] - 0.7], 0.1), { tone: 'gold', size: 'xs', alpha: k <= 1 ? 1 : 0 }),
  lab('f', 'frieze: slides one way', onSand([-0.2, 1.9], 0.1), { tone: 'gold', size: 'xs', alpha: k <= 1 ? 1 : 0 }),
  lab('w', 'wallpaper: slides two ways', onSand([1.3, -1.35], 0.1), { tone: 'gold', size: 'xs', alpha: k <= 1 ? 1 : 0 }),
  lab('a', 'a', onSand([GRID0[0] + LA[0] / 2, GRID0[1] - 0.3], 0.1), { tone: 'gold', size: 'xs', alpha: k >= 2 && k <= 3 ? 1 : 0 }),
  lab('b', 'b', onSand([GRID0[0] - 0.05, GRID0[1] + 0.35], 0.1), { tone: 'gold', size: 'xs', alpha: k >= 2 && k <= 3 ? 1 : 0 }),
  lab('s', 'stripes: any slide along them', onSand([-3.4, -1.1], 0.05), { tone: 'ember', size: 'xs', alpha: k === 4 ? 1 : 0 }),
]; });

// ================================================ pins ========================================================================
export const BASES = Object.freeze([V.SQUARE, V.HEX]);
const PLATE_PINS = BASES.map((b) => C.pinsOf(b, 3.2));
export const DISC_PINS = Object.freeze(BASES.map((b) => C.pinsOf(b, PL.R)));
/** The two plates and their discs, the turn of order n at u (0..1 of the way), resting once u = 1; the dial at its trace. */
export function plates(id, n, u, o = {}) {
  const a = ((2 * Math.PI) / n) * ease(clamp01(u)); const rest = u >= 1;
  return [
    ...BASES.flatMap((b, i) => [...plate(`${id}${i}`, PL.xs[i], PLATE_PINS[i], o), ...disc(`${id}${i}d`, PL.xs[i], DISC_PINS[i], a, rest ? C.landing(n, b, PL.R).on : null, o)]),
    ...dial(`${id}k`, (PL.xs[0] + PL.xs[1]) / 2, rest ? W.traceOf(n) : 2 + (W.traceOf(n) - 2) * ease(clamp01(u)), o),
  ];
}
/** The turn shown at local time l from a schedule [[t, n]...] (each turn takes 1.2 s from rest at 0). */
export function turnAt(sched, l) {
  let cur = { n: sched[0][1], u: 0 };
  for (const [t, n] of sched) { if (l < t) break; cur = { n, u: (l - t) / 1.2 }; }
  return cur;
}
export const PIN_SCHED = Object.freeze([[0.9, 4], [2.6, 6], [5.0, 4], [9.0, 3], [13.0, 5], [16.6, 3], [17.3, 4], [18.0, 5], [18.7, 6], [19.4, 7], [20.9, 8]].map((x) => Object.freeze(x)));
const PIN_LINES = ['a turn in the basis a, b:', `  square, n = 4: (${V.M4[0].join(' ')} | ${V.M4[1].join(' ')})`, `  hexagonal, n = 3: (${V.M3H[0].join(' ')} | ${V.M3H[1].join(' ')})`, 'trace(P⁻¹AP) = trace(A)', 'square axes: trace = 2cos θ', '2cos θ in {−2, −1, 0, 1, 2}', 'so n = 1, 2, 3, 4, 6'];
/** Five kites round a point, a small mosaic at the edge (the break). */
const KITE = [[0, 0], [C.PHI * Math.cos(Math.PI / 5), C.PHI * Math.sin(Math.PI / 5)], [C.PHI, 0], [C.PHI * Math.cos(Math.PI / 5), -C.PHI * Math.sin(Math.PI / 5)]];
export const KITES = Object.freeze(range(5).map((i) => { const t = (2 * Math.PI * i) / 5 + Math.PI / 2; return KITE.map(([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]); }));
export function sun(id, c, s, o = {}) {
  const tints = ['#c09060', '#7a5236', '#c09060', '#7a5236', '#a8784c'];
  return [
    { id: `${id}-bed`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [c[0], c[1], c[2] - 0.05], size: [s * 3.6, s * 3.6, 0.06], g: 40, float: o.float ?? 'a mosaic bed on its stand', ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) },
    ...KITES.map((k, i) => ({ id: `${id}-k${i}`, kind: 'extrude', material: 'stone', channel: 2, tint: tints[i], pos: [c[0], c[1], c[2] - 0.02 + 0.05], outline: C.ccw(k.map(([x, y]) => [x * s * 0.92, y * s * 0.92])), depth: 0.03, bevel: 0.005, g: 20, ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) })),
  ];
}
const MOS = [-4.1, GROUND + 0.4, 1.0];
const pinsSet = set('pn', (l) => { const k = shotAt(l); const t = turnAt(PIN_SCHED, l);
  return [
    floor('pn-floor'), ...plates('pnp', t.n, t.u),
    ...(k === 5 ? [...sun('pnm', MOS, 0.16), { id: 'pnm-post', kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [MOS[0], GROUND, MOS[2] - 0.1], b: [MOS[0], MOS[1] - 0.29, MOS[2] - 0.1], thick: 0.04, g: 14 }] : []),
    ...slateAt('pn', PIN_LINES, l, T6, [1, 1, 1, 2, 3, 3, 4], [1, 1, 1, 2, 3, 3, 4]),
  ];
}, (l) => { const t = turnAt(PIN_SCHED, l); const k = shotAt(l); const xm = (PL.xs[0] + PL.xs[1]) / 2; return [
  lab('sq', 'square pins', [PL.xs[0], PL.y + PL.W / 2 + 0.2, PL.z], { tone: 'light', size: 'xs' }),
  lab('hx', 'hexagonal pins', [PL.xs[1], PL.y + PL.W / 2 + 0.2, PL.z], { tone: 'light', size: 'xs' }),
  lab('n', `n = ${t.n}: trace ${V.TRACE_TEXT[t.n - 1]}`, [xm, DIAL.y + DIAL.r + 0.25, DIAL.z], { tone: 'gold', size: 'xs' }),
  lab('brk', 'no slides: no theorem', [MOS[0] + 0.2, MOS[1] + 0.45, MOS[2] + 0.2], { tone: 'ember', size: 'xs', alpha: k === 5 ? 1 : 0 }),
]; });

// ================================================ shortest ====================================================================
const HX = PL.xs[0];
const onPlate = ([u, v]) => [HX + u * PL.sc, PL.y + v * PL.sc, PL.z + 0.04 + 0.05 + 0.17];
const bar = (id, a, b, tint, o = {}) => ({ id: `${id}-bar`, kind: 'tubes', material: 'brass', channel: 3, tint, straight: true, paths: [[onPlate(a), onPlate(b)]], thick: 0.035, g: 70, float: 'a rod laid across the plate', ...o });
const rot = (p, n, k = 1) => { const t = (2 * Math.PI * k) / n; return [p[0] * Math.cos(t) - p[1] * Math.sin(t), p[0] * Math.sin(t) + p[1] * Math.cos(t)]; };
const V0 = [2, 0];
/** Three regular pentagons round a point, from the angle 18°: each a turn of 108° on, the last gap 36°. */
export const PENTS = Object.freeze(range(3).map((k) => { const a0 = ((18 + 108 * k) * Math.PI) / 180; const pts = [[0, 0]]; let p = [0, 0]; for (let j = 0; j < 4; j += 1) { const a = a0 + (j * 72 * Math.PI) / 180; p = [p[0] + Math.cos(a), p[1] + Math.sin(a)]; pts.push(p); } return pts; }));
const PX = -1.2; const PS = 0.5;
const SHORT_LINES = ['v: a shortest step, v ≠ 0', 'Rv and R²v are steps too', '|v − Rv| = 2|v| sin(π/n)', `n = 8: ${V.SHRINK8}|v| < |v|`, `n = 5: |v + R²v| = ${V.SHRINK5}|v|`, 'shorter than shortest: no'];
const shortestSet = set('sh', (l) => { const k = shotAt(l, T5); const n = k <= 1 ? 8 : 5;
  const w = k <= 1 ? rot(V0, n) : rot(V0, n, 2); const d = k <= 1 ? [V0[0] - w[0], V0[1] - w[1]] : [V0[0] + w[0], V0[1] + w[1]];
  return [
    floor('sh-floor'), ...plate('shp', HX, PLATE_PINS[1]),
    ...(k <= 2 ? [bar('shv', [0, 0], V0, '#f0d080'), bar('shw', [0, 0], w, RED), ...(k >= 1 ? [bar('shd', [0, 0], d, '#e0b04a', { thick: 0.05 })] : [])] : []),
    ...(k >= 3 ? [...panel('shq', PX), ...PENTS.map((p, i) => ({ id: `shq-p${i}`, kind: 'extrude', material: 'stone', channel: 2, tint: ['#b8a890', '#a89878', '#c8b898'][i], pos: [PX, PW.y, PW.z + 0.03 + 0.05 + 0.01], outline: C.ccw(p.map(([x, y]) => [x * PS, y * PS])), depth: 0.03, bevel: 0.006, g: 30 })),
      { id: 'shq-gap', kind: 'tubes', material: 'iron', channel: 3, tint: RED, straight: true, paths: [[[PX + PS * Math.cos(Math.PI * 342 / 180), PW.y + PS * Math.sin(Math.PI * 342 / 180), PW.z + 0.17], [PX, PW.y, PW.z + 0.17], [PX + PS * Math.cos(Math.PI * 18 / 180), PW.y + PS * Math.sin(Math.PI * 18 / 180), PW.z + 0.17]]], thick: 0.02, g: 80, float: 'the gap marked on the panel' }] : []),
    ...slateAt('sh', SHORT_LINES, l, T5, [1, 1, 1, 1, 2, 2], [1, 1, 1, 1, 2, 2]),
  ];
}, (l) => { const k = shotAt(l, T5); const n = k <= 1 ? 8 : 5; return [
  lab('v', 'v', [onPlate([1.0, -0.35])[0], onPlate([1.0, -0.35])[1], PL.z + 0.3], { tone: 'gold', size: 'xs', alpha: k <= 2 ? 1 : 0 }),
  lab('n', `n = ${n}: ${k <= 1 ? `v − Rv = ${V.SHRINK8}|v|` : `v + R²v = ${V.SHRINK5}|v|`}`, [HX, PL.y + PL.W / 2 + 0.2, PL.z], { tone: 'gold', size: 'xs', alpha: k >= 1 && k <= 2 ? 1 : 0 }),
  lab('gap', `${V.PENT_GAP}° left over`, [PX + 0.55, PW.y - 0.25, PW.z + 0.2], { tone: 'ember', size: 'xs', alpha: k >= 3 ? 1 : 0 }),
]; });

// ================================================ fold ========================================================================
const L_MARK = [[0.3, 0.18], [0.3, 0.55], [0.62, 0.55], [0.62, 0.42]];
export const CLOTH_MARKS = Object.freeze([[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => L_MARK.map(([u, v]) => [a * u, b * v])));
const Y0 = TBL.top + 0.05;
export const foldAt = (l) => ({ f1: ease(clamp01((l - 5.0) / 2.2)), f2: ease(clamp01((l - 9.0) / 2.2)) });
const quarter = () => { const y = Y0 + 0.07; const x0 = CL.x - CL.W / 2; const x1 = CL.x; const z0 = CL.z - CL.D / 2; const z1 = CL.z; return { y, c: [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]] }; };
const FOLD_LINES = ['signature, read left to right:', 'o  a handle (torus)     2', '*  a hem (mirror)       1', 'x  a crosscap (glide)   1', 'n before *: cone point', 'n after *: corner, 180°/n', 'this cloth: *2222'];
const foldSet = set('fd', (l) => { const k = shotAt(l); const { f1, f2 } = foldAt(l); const Q = quarter(); const done = f2 >= 0.999 && k >= 3;
  return [
    floor('fd-floor'), ...table('fdt', { at: { w: 4.0 } }), ...cloth('fdc', Y0, f1, f2, CLOTH_MARKS),
    ...(done ? [{ id: 'fdh-hems', kind: 'tubes', material: 'brass', channel: 3, tint: '#f0d080', straight: true, paths: [[...Q.c, Q.c[0]]], thick: 0.022, g: 90, float: 'hems stitched round the folded cloth' },
      ...Q.c.map((p, i) => ({ id: `fdh-c${i}`, kind: 'disc', material: 'gold', channel: 3, pos: [p[0], p[1] + 0.02, p[2]], rot: [-Math.PI / 2, 0, 0], radius: 0.07, thick: 0.02, g: 12, float: 'a coin laid on the folded cloth' }))] : []),
    ...slateAt('fd', FOLD_LINES, l, T6, [2, 2, 2, 2, 3, 3, 4], [2, 2, 2, 2, 3, 3, 4]),
  ];
}, (l) => { const k = shotAt(l); const Q = quarter(); return [
  lab('m', 'mirror: fold here', [CL.x, Y0 + 0.4, CL.z - CL.D / 2 - 0.1], { tone: 'gold', size: 'xs', alpha: k === 1 ? 1 : 0 }),
  lab('c', 'corner: two mirrors at 90°', [Q.c[1][0], Q.y + 0.4, Q.c[1][2]], { tone: 'gold', size: 'xs', alpha: k === 2 ? win(l, 11.2, 11.6) : 0 }),
  lab('s', '*2222: four corners of order 2', [CL.x - CL.W / 4, Q.y + 0.55, CL.z - CL.D / 4], { tone: 'gold', size: 'xs', alpha: k >= 3 ? 1 : 0 }),
  lab('brk', 'flat cloth folds on mirrors only, never to a cone', [CL.x, Y0 + 0.9, CL.z - 1.0], { tone: 'ember', size: 'xs', alpha: k === 5 ? 1 : 0 }),
]; });

// ================================================ budget and solve ============================================================
export const ROWS = Object.freeze(['*2222', '632', '2*22', V.SPHERE.sig, V.HYPER.sig]);
const fillAt = (l, t0) => clamp01((l - t0 - 0.6) / 2.0);
const BUDGET_T = [0.4, 4.4, 8.4, null, 16.4, 20.4];
const SEVENTEEN = ['o  xx  *x  **  2222  22x  22*', '2*22  *2222  333  3*3  *333', '442  4*2  *442  632  *632', `domain: o ≤ 1, x ≤ 2, * ≤ 2,`, '≤ 4 cone points, ≤ 4 corners,', `orders 2-12: ${V.SEARCHED} priced`];
const budgetSet = set('bg', (l) => { const k = shotAt(l);
  return [
    floor('bg-floor'), ...ledgerBoard('bgl', ROWS.length),
    ...ROWS.flatMap((s, i) => { const t0 = BUDGET_T[i < 3 ? i : i + 1]; if (l < t0) return []; return ledgerRow(`bgr${i}`, i, ROWS.length, s, V.features(s), V.COST(s), fillAt(l, t0)); }),
    ...slateAt('bg', SEVENTEEN, l, T6, [3, 3, 3, 3, 3, 3], [3, 3, 3, 4, 4, 4]),
  ];
}, (l) => { const k = shotAt(l); const x0 = LG.x + LG.rail0; return [
  lab('two', 'the rail: two coins', [x0 + LG.coin, rowY(0, ROWS.length) + 0.4, LG.z + 0.2], { tone: 'light', size: 'xs', alpha: k <= 1 ? 1 : 0 }),
  lab('sp', `${V.SPHERE.geo}: |G| = ${V.SPHERE.order}`, [LG.x + LG.W / 2 + 0.6, rowY(3, ROWS.length), LG.z + 0.2], { tone: 'gold', size: 'xs', alpha: k >= 4 ? 1 : 0 }),
  lab('brk', 'hyperbolic, not plane: the price is curvature, not money', [LG.x, LG.y + 1.4, LG.z + 0.2], { tone: 'ember', size: 'xs', alpha: k === 5 ? win(l, 21.8, 22.2) : 0 }),
]; });
export const SOLVE_ROWS = Object.freeze(['2222', '333', '442', '632', '*632']);
const SOLVE_T = [4.4, 8.4, 8.6, 8.8, 16.4];
const SOLVE_LINES = ['Σ (1 − 1/nᵢ) = 2, nᵢ ≥ 2', 'term: ≥ ½ and < 1', 'two: < 2;  five: ≥ 5/2', '4 terms: 2, 2, 2, 2', 'three: Σ 1/nᵢ = 1', `  → ${V.THREE_GYR.map((x) => x.join('')).reverse().join(', ')}`, `orders found: ${V.ORDERS_FOUND.join(' ')}`];
const solveSet = set('sv', (l) => [
  floor('sv-floor'), ...ledgerBoard('svl', SOLVE_ROWS.length),
  ...SOLVE_ROWS.flatMap((s, i) => (l < SOLVE_T[i] ? [] : ledgerRow(`svr${i}`, i, SOLVE_ROWS.length, s, V.features(s), V.COST(s), fillAt(l, SOLVE_T[i])))),
  ...slateAt('sv', SOLVE_LINES, l, T5, [0, 1, 1, 1, 2, 2, 3], [0, 1, 1, 1, 2, 2, 3]),
]);

// ================================================ identify ====================================================================
const GOLD_STONE = '#c9b48a'; const DARK = '#2a2622'; const LIGHT = '#d8d0c0';
export const CHESS_RECTS = Object.freeze(range(16).map((i) => { const c = i % 4; const r = Math.floor(i / 4); return [-0.75 + 0.5 * c, -0.75 + 0.5 * r, 0.48, 0.48, (c + r) % 2 ? LIGHT : DARK]; }));
const HEXR = 0.32;
const hexAt = ([cx, cy]) => range(6).map((j) => [cx + HEXR * Math.cos((Math.PI * j) / 3), cy + HEXR * Math.sin((Math.PI * j) / 3)]);
export const HEX_CENTRES = Object.freeze((() => { const out = []; for (let i = -3; i <= 3; i += 1) for (let j = -4; j <= 4; j += 1) { const c = [1.5 * HEXR * i, Math.sqrt(3) * HEXR * (j + (i % 2 ? 0.5 : 0))]; if (Math.abs(c[0]) + HEXR <= 1.0 && Math.abs(c[1]) + HEXR * 0.87 <= 1.0) out.push(c); } return out; })());
/** Running-bond brick in panel units: courses 0.4 high, bricks 0.8 long, every other course moved half a brick; clipped to the panel. */
export const BRICKS = Object.freeze((() => { const out = []; for (let k = 0; k < 5; k += 1) { const y0 = -1 + 0.4 * k; const off = (k % 2) * 0.4; for (let j = -2; j <= 2; j += 1) { const x0 = -1 - off + 0.8 * j; const a = Math.max(-1, x0 + 0.02); const b = Math.min(1, x0 + 0.78); if (b - a > 0.05) out.push([(a + b) / 2, y0 + 0.2, b - a, 0.36, ['#8a4a32', '#7a4030', '#93533a'][(j + k + 6) % 3]]); } } return out; })());
/** The mortar of the brick wall: the courses' lines and each course's joints, one body (panel units). */
const mortar = (id, x) => { const P = ([u, v]) => [x + (u * PW.s) / 2, PW.y + (v * PW.s) / 2, PW.z + 0.03 + 0.05 + 0.12];
  const lines = [...range(4).map((k) => [[-1, -0.6 + 0.4 * k], [1, -0.6 + 0.4 * k]]), ...BRICKS.flatMap(([cx, cy, w]) => [cx - w / 2, cx + w / 2].filter((e) => Math.abs(e) < 0.99).map((e) => [[e, cy - 0.2], [e, cy + 0.2]]))];
  return { id: `${id}-mortar`, kind: 'tubes', material: 'chalk', channel: 2, tint: '#b8aa98', straight: true, paths: lines.map(([a, b]) => [P(a), P(b)]), thick: 0.022, g: 120, float: 'mortar between the bricks' }; };
/** Mirrors and centres on each wall (panel units), as the captions say. */
export const MARKS = Object.freeze({
  chess: { rods: [[[-0.25, -1], [-0.25, 1]], [[-1, 0.25], [1, 0.25]], [[-1, -1], [1, 1]], [[-1, 1], [1, -1]]], on: [[-0.25, 0.25], [0.25, 0.25], [-0.25, -0.25], [0, 0], [0.5, 0.5], [-0.5, 0.5]], off: [] },
  honey: { rods: [[[-1, 0], [1, 0]], [[0, -1], [0, 1]]], on: [[0, 0], [HEXR, 0], [-HEXR, 0], [0, Math.sqrt(3) * HEXR / 2]], off: [] },
  brick: { rods: [[[-0.2, -1], [-0.2, 1]], [[0.2, -1], [0.2, 1]], [[-1, 0], [1, 0]]], on: [[-0.2, 0], [0.2, 0]], off: [[0, 0.2], [0, -0.2]] },
});
const identifySet = set('id', (l) => { const k = shotAt(l); const [xc, xh, xb] = PW.xs;
  return [
    floor('id-floor'), ...panel('idc', xc), ...panel('idh', xh), ...panel('idb', xb),
    ...tiles('idcl', xc, [[0, 0, 1.98, 1.98, LIGHT]], { dz: -0.015 }), ...tiles('idc', xc, CHESS_RECTS.filter((r) => r[4] === DARK), { dz: 0.02 }), outlines('idh', xh, HEX_CENTRES.map(hexAt)),
    ...tiles('idb', xb, [[0, 0, 1.98, 1.98, '#8a4a32']]), mortar('idb', xb),
    ...(k >= 1 ? marks('idcm', xc, MARKS.chess.rods, MARKS.chess.on, MARKS.chess.off) : []),
    ...(k >= 2 ? marks('idhm', xh, MARKS.honey.rods, MARKS.honey.on, MARKS.honey.off) : []),
    ...(k >= 3 ? marks('idbm', xb, MARKS.brick.rods, MARKS.brick.on, MARKS.brick.off) : []),
    ...slateAt('id', ['1. the smallest turn: 1 2 3 4 6', '2. mirrors? in how many ways', '3. centres off every mirror?', '4. glides off every mirror?'], l, T6, [0, 0, 0, 0], [0, 0, 0, 0]),
  ];
}, (l) => { const k = shotAt(l); const [xc, xh, xb] = PW.xs; const y = PW.y + PW.s / 2 + 0.22; return [
  lab('c', `chessboard: ${V.CHESS}`, [xc, y, PW.z], { tone: k === 1 ? 'gold' : 'light', size: 'xs' }),
  lab('h', `honeycomb: ${V.HONEY}`, [xh, y, PW.z], { tone: k === 2 ? 'gold' : 'light', size: 'xs' }),
  lab('b', k >= 4 ? `brick: ${V.BRICK}` : 'running-bond brick', [xb, y, PW.z], { tone: k >= 3 && k <= 4 ? 'gold' : 'light', size: 'xs' }),
  lab('key', 'gold: on a mirror · red: off every mirror', [xh, PW.y + PW.s / 2 + 0.55, PW.z], { tone: 'light', size: 'xs', alpha: k >= 1 ? 1 : 0 }),
]; });

// ================================================ return ======================================================================
export const FG_C = Object.freeze([-2.5, GROUND + 1.35, -0.2]); export const FG_S = 1.3;
const fgPoly = (pts) => pts.map(([x, y]) => [(x - 0.5) * FG_S, (y - 0.5) * FG_S]);
export function figureGround(id, turn, o = {}) {
  const [x, y, z] = FG_C; const s = (o.alpha !== undefined ? { alpha: o.alpha } : {});
  return [
    { id: `${id}-frame`, kind: 'slab', material: 'stone', channel: 1, tint: '#34312e', pos: [x, y, z - 0.06], size: [FG_S + 0.24, FG_S + 0.24, 0.06], g: 40, ...s },
    { id: `${id}-foot`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, (GROUND + y - FG_S / 2 - 0.12) / 2, z - 0.06], size: [0.5, y - FG_S / 2 - 0.12 - GROUND, 0.3], g: 30, ...s },
    { id: `${id}-ground`, kind: 'extrude', material: 'wax', channel: 2, tint: '#e8dcc0', pos: [x, y, z - 0.02 + 0.05], outline: C.ccw(fgPoly(V.FG_SHAPES.ground)), depth: 0.03, bevel: 0, g: 60, ...s },
    { id: `${id}-figure`, kind: 'extrude', material: 'wax', channel: 2, tint: '#8a4a26', pos: [x, y, z - 0.02 + 0.05 + 0.04 + 0.12 * Math.sin(Math.PI * clamp01(turn))], rot: [0, 0, Math.PI * ease(clamp01(turn))], outline: C.ccw(fgPoly(V.FG_SHAPES.figure)), depth: 0.03, bevel: 0, g: 60, float: 'the figure lifted and turned over its ground', ...s },
  ];
}
const returnSet = set('rt', (l) => { const k = shotAt(l, T4);
  return [floor('rt-floor'), ...figureGround('rtf', k === 0 ? (l - 1.6) / 1.6 : k === 1 ? 1 : 0),
    ...(k === 1 ? [...sun('rtm', [0.0, GROUND + 1.1, -0.2], 0.3), { id: 'rtm-post', kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [0, GROUND, -0.3], b: [0, GROUND + 1.1 - 0.55, -0.3], thick: 0.04, g: 14 }] : [])];
}, (l) => { const k = shotAt(l, T4); return [
  lab('fg', 'Figure and Ground', [FG_C[0], FG_C[1] + FG_S / 2 + 0.3, FG_C[2]], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2) }),
  lab('our', 'our tile, not Escher\'s', [FG_C[0], FG_C[1] + FG_S / 2 + 0.65, FG_C[2]], { tone: 'ember', size: 'xs', alpha: k === 0 ? 1 : 0 }),
]; });

export const SETS1 = { mirrors: mirrorsSet, glide: glideSet, matrix: matrixSet, lattice: latticeSet, pins: pinsSet, shortest: shortestSet, fold: foldSet, budget: budgetSet, solve: solveSet, identify: identifySet, return: returnSet };
