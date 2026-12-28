/**
 * Film rf23 (book cmrbf): its last six scenes as sets for the shared dive kit (logpolar, needles, complex, columns, layers, coda).
 * The slate's points and their images on the sheet stand where (ln r, θ) puts them, each tube's wax stands at the computed tuning
 * or rectified response of the needle above it, the panel's needles point at half the angle round their pinwheel, and the mill's
 * floors are the six layers.
 */
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, txt, HS, sheetFrame, sheetX, inkwell, FD, fieldPt, fieldSlate, inkArrow, NT, tileX, tileWall, needleTile, tube, barTile, edgeTile, HC, hypercolumn, prefAt, ML, mill, millNumbers, stones, pump, waterworks } from './rf23-kit.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf23-play.js';
import { beatOf } from './rf14-sets.js';
import { say, sayH, gold, boardLab, objLab } from './rf23-sets.js';
import * as V from './rf23-values.js';

/** The slate stands a little left of rf22's, its right edge inside the closer frame. */
const SL = [3.0, -0.35, -0.2];

const fmt = V.fmt; const C = V.C; const Bd = V.Bd;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));

// ================================================ logpolar: (ln r, θ) ================================================================
/** The sheet's scale for the pure map: ln r from ln 0.5 to ln 8 across, θ from −π to π up. */
export const LR = Object.freeze({ lo: Math.log(0.5), hi: Math.log(8) });
export const sheetPt = (rho, theta) => [sheetX((rho - LR.lo) / (LR.hi - LR.lo)), HS.SY0 + HS.SH * (0.5 + theta / (2 * Math.PI)), HS.SZ + 0.09];
/** The point the logpolar scene moves at moment l: (2, 0), then (4, 0), then turned to (0, 2); its image by heading.logPolar. */
export function lpAt(l) {
  const b = beatOf(l, T5);
  if (b === 1) { const u = cl((l - T5[1] - 0.8) / 1.2, 0, 1); const r = 2 * 2 ** u; return { x: r, y: 0 }; }
  if (b === 2) { const u = cl((l - T5[2] - 0.8) / 1.2, 0, 1); const a = (u * Math.PI) / 2; return { x: 2 * Math.cos(a), y: 2 * Math.sin(a) }; }
  return { x: 2, y: 0 };
}
const lineAt = (id, rho, tint) => { const [x] = sheetPt(rho, 0); return { id, kind: 'tubes', material: 'thread', channel: 3, tint, straight: true, thick: 0.01, g: 30, paths: [[[x, HS.SY0 + 0.05, HS.SZ + 0.08], [x, HS.SY0 + HS.SH - 0.05, HS.SZ + 0.08]]], float: 'ink drawn on the rubber' }; };
const RTINT = ['#e0b04a', '#d8633a', '#5fa8d8', '#86b86f'];
const logpolarSet = set('lp', (l) => {
  const b = beatOf(l, T5); const p = lpAt(l); const w = V.H.logPolar(p.x, p.y); const flowOn = b === 3;
  const arrows = flowOn ? [[2, 0], [0, 2], [-3, 1], [1, -3], [-2, -2]].flatMap(([x, y], k) => {
    const d = V.H.toCortex([x, y], [0.5 * x, 0.5 * y]); const lp = V.H.logPolar(x, y); const s0 = sheetPt(lp.rho, lp.theta);
    return [inkArrow(`lp-fa${k}`, fieldPt(x, y), fieldPt(1.25 * x, 1.25 * y)), inkArrow(`lp-sa${k}`, s0, sheetPt(lp.rho + 0.45 * d[0] / 0.5, lp.theta + 0.45 * d[1] / 0.5))];
  }) : [];
  return [
    floor('lp-floor'), ...fieldSlate('lp-fd', [1, 2, 4]), ...sheetFrame('lp-sf'), ...[1, 2, 4, 8].map((r, k) => lineAt(`lp-l${k}`, Math.log(r), RTINT[k])),
    { id: 'lp-th', kind: 'tubes', material: 'root', channel: 3, tint: '#2a2440', straight: true, thick: 0.007, g: 40, paths: [-Math.PI / 2, 0, Math.PI / 2].map((t) => [sheetPt(LR.lo, t), sheetPt(LR.hi, t)]), float: 'ink drawn on the rubber' },
    ...inkwell('lp-iw', HS.SX0 + HS.SL + 0.05, 0.55),
    { id: 'lp-pt', kind: 'spheres', material: 'gold', channel: 3, points: [fieldPt(p.x, p.y), sheetPt(w.rho, w.theta)], radius: 0.045, g: 40, float: 'gilt pins on the slate and the sheet' },
    ...(b >= 1 && b <= 2 ? [{ id: 'lp-was', kind: 'spheres', material: 'glass', channel: 3, tint: '#7fb0e0', points: [fieldPt(2, 0), sheetPt(Math.log(2), 0)], radius: 0.035, g: 30, float: 'glass pins where the gilt ones began' }] : []),
    ...arrows,
    ...plotBoard('lp'), baseLine('lp-base'),
    curve('lp-ln', range(61).map((i) => { const r = 0.2 + (7.8 * i) / 60; return [r / 8.2, 1.0 + 0.4 * Math.log(r)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    gold('lp-lnp', [1, 2, 4, 8].map((r) => bP(r / 8.2, 1.0 + 0.4 * Math.log(r), 1, 0.05)), { r: 0.04 }),
    say('lp-r0', flowOn ? `expansion: ${V.LOGP.flow[0]} everywhere` : `point (${fmt(p.x, 2)}, ${fmt(p.y, 2)}) → (${fmt(w.rho, 3)}, ${fmt(w.theta, 3)})`, 0),
    say('lp-r1', b === 4 ? `r = 0.1: ${V.LOGP.near[0]};  0.01: ${V.LOGP.near[1]};  0: none` : b === 1 ? `shift ln 2 = ${V.LOGP.ln2}` : b === 2 ? `shift θ by π/2 = ${V.LOGP.half}` : 'rings 1, 2, 4, 8: equal steps', 1),
    ...slate('lp-pf', l, T5, [[0, 'z = r e^(iθ)  ↦  (ln r, θ)'], [1, 'ln(kr) = ln k + ln r'], [2, 'θ + φ: a shift up by φ'], [3, 'd(ln z)/dt = (dz/dt)/z = k'], [4, 'ln 0 = −∞: no image'], [4, 'ours: 6 ln(1 + E/0.75), 0 at E = 0']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('ln', 'gold: ln r for r from 0.2 to 8', l, 1.0, 17.0),
  objLab('fd', 'the field: rings at 1, 2, 4', [FD.X, TOP + 0.05, 0.75], l, 1.0, 6.8),
  objLab('hole', 'the eyelet: r = 0 has no place on the sheet', [FD.X, TOP + 0.05, 0.75], l, 14.4, 17.0, 'gold'),
]);

// ================================================ needles: orientation tuning ========================================================
export const PREFS = Object.freeze(range(NT.N).map((i) => (i * Math.PI) / NT.N)); // 0°, 22.5°, …, 157.5°
/** cosᵏ tuning (our model), k even: the response of a needle at pref to a bar at angle a. */
export const tuneOf = (a, pref, k) => Math.cos(a - pref) ** k;
/** The bar's angle and the exponent at moment l. */
export function barAt(l) {
  const b = beatOf(l, T5);
  if (b <= 1) return { a: cl((l - 0.8) / 6, 0, 1) * (Math.PI / 8), k: 8 };
  if (b === 2) return { a: Math.PI / 8, k: 8 };
  if (b === 3) { const u = l - T5[3]; return { a: Math.PI / 8, k: u < 0.9 ? 2 : u < 1.8 ? 4 : u < 2.7 ? 8 : 16 }; }
  return { a: Math.PI / 8, k: 8 };
}
const TX = (d) => 0.04 + (d + 90) / 190; const TY = (v) => 0.2 + 1.6 * v;
const needlesSet = set('nd', (l) => {
  const b = beatOf(l, T5); const s = barAt(l); const R = PREFS.map((p) => tuneOf(s.a, p, s.k));
  return [
    floor('nd-floor'), ...tileWall('nd-tw', NT.SX - 0.3, tileX(NT.N - 1) + 0.3), ...barTile('nd-bar', NT.SX, s.a),
    ...PREFS.flatMap((p, i) => [...needleTile(`nd-t${i}`, tileX(i), p), ...tube(`nd-u${i}`, tileX(i), R[i])]),
    ...plotBoard('nd'), baseLine('nd-base'),
    curve('nd-c', range(73).map((i) => { const d = -90 + (180 * i) / 72; return [TX(d), TY(Math.cos((d * Math.PI) / 180) ** s.k)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 2 ? [curve('nd-h', [[TX(-C.tuningHalfWidth(s.k)), TY(0.5)], [TX(C.tuningHalfWidth(s.k)), TY(0.5)]], { straight: true, material: 'chalk', thick: 0.008 })] : []),
    gold('nd-p', PREFS.map((p) => { let d = ((s.a - p) * 180) / Math.PI; d = ((d + 90) % 180 + 180) % 180 - 90; return bP(TX(d), TY(tuneOf(s.a, p, s.k)), 1, 0.05); }), { r: 0.035 }),
    say('nd-r0', `bar ${fmt((s.a * 180) / Math.PI, 1)}°, k = ${s.k}: half width ${fmt(C.tuningHalfWidth(s.k), 1)}°`, 0),
    say('nd-r1', b === 3 ? `cells to cover 180°: ${V.F.coverCells(s.k).cells}` : `at 22.5°: ${fmt(R[1], 3)};  at 112.5°: ${fmt(R[5], 3)}`, 1),
    ...slate('nd-pf', l, T5, [[0, 'a bar at one angle drives the cell'], [1, 'R(θ) = cosᵏ θ,  k even'], [2, 'cosᵏ h = 1/2  →  h = arccos 2^(−1/k)'], [2, `h: ${V.TUNE.h.join(', ')}°`], [3, `180/2h: ${V.TUNE.exact.join(', ')}`], [3, `→ ${V.TUNE.cells.join(', ')} cells`], [4, 'the swing is our picture of firing']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('c', 'gold: cosᵏ, −90 to 90°; dots: the needles', l, 1.0, 17.0),
  objLab('b', 'the bar of light', [NT.SX, TOP + 0.05, 0.6], l, 1.0, 6.8, 'gold'),
  objLab('t', 'wax: each needle\'s response', [tileX(4), TOP + 0.05, 0.6], l, 4.4, 13.6),
]);

// ================================================ complex: polarity ==================================================================
/** The edge's sign at moment l: +1 (light left) or −1 (reversed); it flips in each caption from the second on. */
export const edgeAt = (l) => { const b = beatOf(l, T5); if (b === 0) return 1; const u = l - T5[b]; return u < 1.7 ? 1 : -1; };
const complexSet = set('cx', (l) => {
  const b = beatOf(l, T5); const s = edgeAt(l); const sp = Bd.simple(s, V.GAMMA); const sm = Bd.simple(-s, V.GAMMA); const c = Bd.complex(s, V.GAMMA);
  const showC = b >= 2; const X = [tileX(1), tileX(3), tileX(5)];
  return [
    floor('cx-floor'), ...tileWall('cx-tw', NT.SX - 0.3, tileX(6) + 0.3), ...edgeTile('cx-edge', NT.SX, s < 0),
    ...needleTile('cx-p', X[0], Math.PI / 2, { painted: true }), ...tube('cx-up', X[0], sp),
    ...needleTile('cx-m', X[1], -Math.PI / 2, { painted: true }), ...tube('cx-um', X[1], sm),
    ...(showC ? [...needleTile('cx-c', X[2], Math.PI / 2), ...tube('cx-uc', X[2], c, { tint: '#f3d27a' })] : []),
    ...plotBoard('cx'), baseLine('cx-base'),
    curve('cx-s', range(41).map((i) => { const x = -2 + (4 * i) / 40; return [0.04 + (x + 2) / 4.2, 0.3 + 0.5 * Bd.simple(x, V.GAMMA)]; }), { material: 'chalk', thick: 0.008 }),
    ...(showC ? [curve('cx-c', range(41).map((i) => { const x = -2 + (4 * i) / 40; return [0.04 + (x + 2) / 4.2, 0.3 + 0.5 * Bd.complex(x, V.GAMMA)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 })] : []),
    gold('cx-now', [bP(0.04 + (s + 2) / 4.2, 0.3 + 0.5 * (showC ? c : sp), 1, 0.06)], { r: 0.045 }),
    say('cx-r0', `s = ${s > 0 ? '+1' : '−1'}: s⁺ ${fmt(sp, 2)}, s⁻ ${fmt(sm, 2)}${showC ? `, sum ${fmt(c, 2)}` : ''}`, 0),
    say('cx-r1', b >= 3 ? 'the sum is the same for both edges' : 'one painted needle fills, one empties', 1),
    ...slate('cx-pf', l, T5, [[0, 's⁺ = max(s − Γ, 0),  Γ = 0.1'], [1, `s = 1: ${V.POL.on};  s = −1: ${V.POL.off}`], [2, 'c = max(s − Γ, 0) + max(−s − Γ, 0)'], [3, 's > Γ: s − Γ;  s < −Γ: −s − Γ;  else 0'], [3, `c = max(|s| − Γ, 0):  c(±1) = ${V.POL.cPos}`], [4, 'the sign is gone: blind to polarity']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('s', 'chalk: s⁺ against s, −2 to 2; gold: the sum', l, 1.0, 17.0),
  objLab('e', 'the edge, light and dark, flipping', [NT.SX, TOP + 0.05, 0.6], l, 4.4, 10.2),
  objLab('c', 'the third tube: both painted needles added', [tileX(5), TOP + 0.05, 0.6], l, 7.8, 17.0, 'gold'),
]);

// ================================================ columns: hypercolumns ==============================================================
const columnsSet = set('co', (l) => {
  const b = beatOf(l, T5);
  return [
    floor('co-floor'), ...hypercolumn('co-hc'),
    ...plotBoard('co'), baseLine('co-base'),
    ...(b >= 4 ? [bars('co-deg', V.HYPER.deg.map((d) => 0.26 * Number(d)), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' })]
      : [curve('co-pref', range(81).map((i) => { const u = (2 * i) / 80; return [0.04 + u / 2.1, 1.0 + ((prefAt(u, 0.75) * 180) / Math.PI) / 120]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 })]),
    say('co-r0', b >= 4 ? `1 mm: about ${V.HYPER.deg.join(', ')}°` : b === 2 ? 'amber stripe: left eye; blue: right eye' : 'needles: the preferred angle', 0),
    say('co-r1', b >= 3 ? 'the panel: two millimetres square' : b === 1 ? 'gilt pins: two pinwheel centres' : 'one place, every angle within reach', 1),
    ...slate('co-pf', l, T5, [[0, 'a column: one angle, top to bottom'], [1, 'pinwheel: angle = half the turn'], [2, 'monkey: stripes ~0.5 mm each'], [3, 'hypercolumn ≈ 1 mm: all, both eyes'], [4, 'local: 1 mm ÷ M(E)'], [4, `integral: ${V.HYPER.out.join(', ')}°`]], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('a', 'gold: preferred angle along one line, ±90°', l, 1.0, 13.6),
  boardLab('d', 'gold bars: degrees of field in 1 mm at 0, 10, 40°', l, 14.4, 17.0),
  objLab('p', 'the panel: two millimetres of cortex', [HC.X, TOP + 0.05, 0.6], l, 1.0, 10.2),
]);

// ================================================ layers: the bridge =================================================================
const layersSet = set('ly', (l) => {
  const b = beatOf(l, T5); const lit = [4, 6, 4, 4, 4][b]; const x = V.F.millSpeed(b >= 2 ? 1 : 0, b >= 1);
  return [
    floor('ly-floor'), ...mill('ly-ml'), ...millNumbers('ly-n', lit), ...stones('ly-st', l, x, b >= 2 ? 1 : 0, [{ v: x }]), ...pump('ly-pm', l, b >= 1 ? 1 : 0),
    ...plotBoard('ly'), baseLine('ly-base'),
    bars('ly-x', [V.F.millSpeed(0, true), V.F.millSpeed(1, false), V.F.millSpeed(1, true)].map((v) => 2.4 * v), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' }),
    say('ly-r0', b >= 1 ? `pump alone: ${V.PRIME.x[0]};  grain alone: ${V.PRIME.driven}` : 'grain arrives on the fourth floor', 0),
    say('ly-r1', b >= 3 ? 'sieves next: fields that grow' : 'the pump wets and drains the stones', 1),
    ...slate('ly-pf', l, T5, [[0, 'layers 1 to 6: input at 4 (and 6)'], [1, '6 → 4: on-centre ≈ off-surround'], [2, 'alone: primes, cannot fire'], [3, 'fields widen, paths return'], [4, 'two dives']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('x', 'gold bars: pump alone, grain alone, both (our cell)', l, 4.4, 17.0),
  objLab('m', 'the mill: six floors, six layers', [ML.X, TOP + 0.05, 0.6], l, 1.0, 6.8),
]);

// ================================================ coda =================================================================================
const codaSet = set('cd', (l) => [floor('cd-floor'), ...waterworks('cd-w', l, { streams: 1, feedback: 1 }), sayH('cd-r0', 'maps by geometry, in layers', 0, { h: 0.27, x: -4.9 })]);

export const SETS2 = { logpolar: logpolarSet, needles: needlesSet, complex: complexSet, columns: columnsSet, layers: layersSet, coda: codaSet };
void T4; void T6; void win; void txt;
