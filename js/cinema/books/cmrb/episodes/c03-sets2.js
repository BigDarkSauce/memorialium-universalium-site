/**
 * The sets of film c03's last four scenes (window, gardens, primacy, coda) for the shared dive kit. Numbers come from
 * js/core/cmrb/shunting.js (the shift curve and Weber shift, Fig. 2.25), gate.js (the photoreceptor's transmitter gate, ch02.Q.3),
 * signal.js (recurrent runs and the quenching threshold, Fig. 1.7-1.9) and c03-readout.js (the rehearsal wave, ch01.E.3).
 */
import { shiftCurve, weberShift, equilibrium } from '../../../../core/cmrb/shunting.js';
import { steady, outputAt } from '../../../../core/cmrb/gate.js';
import { recurrent, recurrentAt, power, sigmoid, survivorLevel } from '../../../../core/cmrb/signal.js';
import { readout, performedBy } from '../../../../core/cmrb/c03-readout.js';
import { set, lab, win, f, txt, standSlate as slate, column, jar, curve, clamp01, floor, chalkBoard, pedestal, mercuryJar, FLOOR_TOP } from './c03-kit.js';
import { cistern } from './c04-parts.js';
import { P, THETA } from './c03-sets.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_LEAF = 'a leaf curves from its stem';

// ---- window: the shift property on a log ruler -----------------------------------------------------------------------------
export const KX = (K) => -3.9 + (K + 2.3) * 0.85;
const CY = (x) => -1.25 + 2.4 * x;
export const J1 = 1; export const J2 = 9;
/** The surround of the window scene at scene time l: 1, then up to 9. */
export const surroundAt = (l) => J1 + (J2 - J1) * win(l, 8.4, 11.0);
/** How far (in ln I) the curve has slid at surround J: S = ln((A + J)/(A + J1)). */
export const slideOf = (J) => weberShift({ A: P.A, J1, J2: J }).shift;
const KS = Array.from({ length: 49 }, (_, k) => -2.3 + (7.6 * k) / 48);
/** The response curve at surround J1, as drawn (the moving curve is this one, slid by slideOf(J)). */
export const CURVE_J1 = Object.freeze(KS.map((K) => [KX(K), CY(shiftCurve(K, J1, P)), 0]));
const DECADES = [0.1, 1, 10, 100, 1000];
/** The photoreceptor's step (ours: gate A = B = 1): background 10, then 20 at τ = 0.1. */
export const PHOTO = Object.freeze({ bg: 10, step: 20, at: 0.1, p: { A: 1, B: 1 } });
export const photoOut = (tau) => (tau < PHOTO.at ? steady(PHOTO.bg, PHOTO.p).T : outputAt(tau - PHOTO.at, PHOTO.step, steady(PHOTO.bg, PHOTO.p).y, PHOTO.p));
const TAU_END = 0.6; const PX = (tau) => -2.2 + tau * 7.5; const PY = (o) => -1.0 + 1.3 * o;
const TRACE = (() => {
  const pts = Array.from({ length: 61 }, (_, k) => { const tau = (TAU_END * k) / 60; return [PX(tau), PY(photoOut(tau)), 0]; });
  const at = pts.findIndex((p) => p[0] >= PX(PHOTO.at)); // the step is a jump: draw it as a vertical riser
  return Object.freeze([...pts.slice(0, at), [PX(PHOTO.at), PY(photoOut(0)), 0], [PX(PHOTO.at), PY(photoOut(PHOTO.at)), 0], ...pts.slice(at)]);
})();
const photoTau = (l) => clamp01((l - 24.6) / 6) * TAU_END;

const WB = { pos: [0, -0.2, -0.1], size: [8.6, 3.1] }; // the chalk board the plot is drawn on (face at z -0.06)
const window = set('wn', (l) => {
  const J = surroundAt(l); const S = slideOf(J) * 0.85;
  const k10 = Math.log((P.A + J) / 9); const k90 = Math.log(9 * (P.A + J));
  const x0 = KX(k10); const x1 = KX(k90); const y0 = -1.32; const y1 = 1.25;
  return [
    floor('wn'), ...chalkBoard('wn-board', WB.pos, WB.size),
    { id: 'wn-ruler', kind: 'slab', material: 'brass', channel: 1, pos: [0, -1.55, -0.01], size: [8.2, 0.16, 0.1], to: 3, g: 240, k: 0.5 },
    ...DECADES.map((d, k) => ({ id: `wn-ruler-tick${k}`, kind: 'bar', material: 'iron', channel: 1, a: [KX(Math.log(d)), -1.47, 0.03], b: [KX(Math.log(d)), -1.3, 0.03], thick: 0.02, to: 3, g: 12 })),
    { id: 'wn-j1', ...curve(CURVE_J1, { mat: 'chalk', thick: 0.02, channel: 1, to: 3, g: 140 }) },
    { id: 'wn-curve', ...curve(CURVE_J1, { mat: 'brass', thick: 0.035, pos: [S, 0, 0.02], to: 3, g: 200 }) },
    { id: 'wn-win-l', kind: 'bar', material: 'glass', channel: 2, a: [x0, y0, 0.03], b: [x0, y1, 0.03], thick: 0.025, to: 3, g: 30 },
    { id: 'wn-win-r', kind: 'bar', material: 'glass', channel: 2, a: [x1, y0, 0.03], b: [x1, y1, 0.03], thick: 0.025, to: 3, g: 30 },
    { id: 'wn-win-t', kind: 'bar', material: 'glass', channel: 2, a: [x0, y1, 0.03], b: [x1, y1, 0.03], thick: 0.025, to: 3, g: 30 },
    { id: 'wn-half', kind: 'spheres', material: 'gold', channel: 2, radius: 0.07, points: [[KX(Math.log(P.A + J)), CY(0.5), 0.04]], to: 3, g: 40 },
    ...slate('wn-eq', [-0.4, 2.35, -0.8], ['x = B·exp(K) / (A + exp(K) + J),   K = ln Iᵢ', 'x(K + S, J₂) = x(K, J₁)  ⇒  S = ln((A + J₂)/(A + J₁))'], { h: 0.21, froms: [0, 1], to: 3, w: 7.2 }),
    { id: 'wn-shrunk-curve', ...curve(CURVE_J1.map(([x, y]) => [x + slideOf(J2) * 0.85, -1.25 + 0.2 * (y + 1.25), 0.03]), { mat: 'iron', tint: '#b8592e', thick: 0.02, channel: 1, from: 2, to: 3, g: 100 }) },
    { id: 'wn-shrunk-xa', kind: 'bar', material: 'rust', channel: 1, a: [0.6, -1.25, 0.13], b: [2.2, -0.75, 0.13], thick: 0.03, from: 2, to: 3, g: 30 },
    { id: 'wn-shrunk-xb', kind: 'bar', material: 'rust', channel: 1, a: [0.6, -0.75, 0.17], b: [2.2, -1.25, 0.17], thick: 0.03, from: 2, to: 3, g: 30 },
    // the photoreceptor, drawn on the same board
    { id: 'wn-lens', kind: 'lens', material: 'glass', channel: 2, pos: [-3.4, 0.2, 0.04], radius: 0.55, thick: 0.12, tint: l > 24.6 + PHOTO.at * 12 ? '#7f9aa3' : '#cdeef6', from: 3, g: 160 },
    { id: 'wn-trace', ...curve(TRACE, { mat: 'chalk', thick: 0.025, channel: 1, from: 3, g: 220 }), pos: [0, 0, 0.0] },
    { id: 'wn-axis', kind: 'bar', material: 'iron', channel: 1, a: [PX(0), -1.05, 0], b: [PX(TAU_END), -1.05, 0], thick: 0.015, from: 3, g: 40 },
    { id: 'wn-dot', kind: 'spheres', material: 'gold', channel: 2, radius: 0.08, points: [[PX(photoTau(l)), PY(photoOut(photoTau(l))), 0.04]], from: 3, g: 40 },
    ...slate('wn-gate', [0.6, 2.2, -0.8], ['gate: dy/dt = A(B − y) − I·y', 'steady y = AB/(A + I),  output I·y'], { h: 0.22, from: 3 }),
  ];
}, (l, end) => {
  const J = surroundAt(l); const S = slideOf(J); const sh = weberShift({ A: P.A, J1, J2 });
  const tau = photoTau(l); const bg = steady(PHOTO.bg, PHOTO.p);
  const shift = (a) => (l < 23.0 ? end(a) * (1 - win(l, 22.6, 23.2)) : 0);
  const early = (a) => (l < 19.2 ? end(a) * (1 - win(l, 18.6, 19.2)) : 0);
  return [
    ...DECADES.map((d) => lab(`dec${d}`, `I = ${d}`, [KX(Math.log(d)), -1.92, 0.3], { tone: 'dim', size: 'xs', alpha: shift(1.6) })),
    lab('J', `surround J = ${f(J, 1)}   ·   slide S = ${f(S)}`, [-1.6, 1.7, 0], { tone: 'gold', size: 'sm', alpha: shift(1.4) }),
    lab('j1', `J = ${J1}`, [KX(1.2), CY(0.62), 0], { tone: 'dim', size: 'xs', alpha: l > 9 ? shift(9) : 0 }),
    lab('ln5', `ln 5 = ${f(sh.shift)}: five times the input for the same response`, [-1.9, 0.95, 0.3], { tone: 'gold', size: 'xs', alpha: early(12.6) }),
    lab('half', `half maximum at eᴷ = A + J = ${f(P.A + J, 1)}`, [KX(Math.log(P.A + J)) + 1.6, CY(0.5), 0.2], { tone: 'light', size: 'xs', alpha: early(16.0) }),
    lab('book', `the book writes x(K + S, J₁) = x(K, J₂), so S = ${f(sh.bookShift)}: the same slide`, [0, -2.25, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 13.0, 13.6, 18.6, 19.2) }),
    lab('comp', 'compression would shrink the curve: Werblin saw no such curves', [-1.9, 0.95, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 20.4, 21.0, 22.8, 23.4) }),
    lab('wer', 'mudpuppy retina: receptors excite bipolar and horizontal cells; horizontal cells inhibit receptors', [0, -2.25, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 20.0, 20.6, 22.8, 23.4) }),
    lab('ph', `output ${f(photoOut(tau))}  (background ${f(bg.T)}, at the step ${f(PHOTO.step * bg.y)}, settled ${f(steady(PHOTO.step, PHOTO.p).T)})`, [0.2, -1.55, 0.3], { tone: 'gold', size: 'xs', alpha: end(25.0) }),
    lab('lens', 'a photoreceptor divides by recent light', [-3.4, 0.95, 0.3], { tone: 'light', size: 'xs', alpha: end(24.4) }),
    lab('wid', 'the window\'s width is computed, not assumed: 10% to 90% spans ln 81', [-0.4, -2.6, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 12.6, 13.0) }),
  ];
});

// ---- gardens: four signal functions -----------------------------------------------------------------------------------------
export const X0 = Object.freeze([0.30, 0.25, 0.20, 0.05, 0.02]);
export const GP = Object.freeze({ A: 0.1, B: 1, dt: 0.01, T: 400 });
const BEDS_1 = [{ name: 'linear', f: power(1), tag: 'democracy' }, { name: 'slower than linear', f: power(0.5), tag: 'socialism' }, { name: 'faster than linear', f: power(2), tag: 'totalitarianism' }, { name: 'sigmoid, K = 0.2', f: sigmoid(0.2), tag: '' }];
const BEDS_2 = [0.1, 0.2, 0.3, 0.5].map((K) => ({ name: `sigmoid, K = ${K}`, f: sigmoid(K), tag: '' }));
export const runOf = (bed) => recurrent(X0, bed.f, GP);
export const BEDS = Object.freeze({ first: BEDS_1, second: BEDS_2 });
/** How many plants of a bed survive (above 0.001) once its run has come to rest. */
export const survivorsOf = (bed) => runOf(bed).x.filter((v) => v > 1e-3).length;
const BX = [-3.45, -1.15, 1.15, 3.45];
const GY = -1.7; const GH = 2.4;
const cube = (u) => GP.T * clamp01(u) ** 3;
/** Which beds grow at scene time l, and to what model time (a time-lapse, cubic so the fast start is seen). */
export function gardenState(l) {
  if (l < 24.2) return { beds: BEDS_1, tau: l < 4.2 ? 0 : cube((l - 4.2) / 12), reset: 1 };
  if (l < 36.2) return { beds: BEDS_2, tau: l < 24.6 ? 0 : cube((l - 24.6) / 3.4), reset: 1 };
  return { beds: BEDS_2, tau: 0, reset: 1 - win(l, 36.4, 37.4, 38.2, 39.4) };
}
export const heightsAt = (l) => { const s = gardenState(l); return s.beds.map((b) => recurrentAt(runOf(b), s.tau).map((v) => v * s.reset)); };
const plantX = (b, j) => BX[b] + (j - 2) * 0.34;
const valveCurve = (fn) => Array.from({ length: 21 }, (_, k) => { const w = k / 20; return [w * 0.6 - 0.3, (fn(w) / Math.max(fn(1), 1e-9)) * 0.6 - 0.3, 0]; });
const LEAF = [[[-0.02, 0, 0], [-0.14, 0.08, 0], [-0.2, 0.02, 0]], [[0.02, 0, 0], [0.14, 0.1, 0], [0.2, 0.04, 0]]];

const SOIL_TOP = GY - 0.11; // the beds' soil: every stem rises from it
const CIS = { x: 0, base: 0.55, z: -1.35, w: 1.5, h: 0.9, d: 1.0 }; // the shared cistern, raised on a stone column
const gardens = set('gd', (l) => {
  const hs = heightsAt(l); const out = [
    floor('gd'),
    ...pedestal('gd-cis-col', CIS.x, CIS.z, CIS.base, { radius: 0.32 }),
    ...cistern('gd-cis', [CIS.x, CIS.base, CIS.z], 0.7, { w: CIS.w, h: CIS.h, d: CIS.d }),
  ];
  BX.forEach((x, b) => {
    const pipe = [[CIS.x + (x < 0 ? -1 : 1) * (CIS.w / 2 + 0.09), CIS.base + 0.3, CIS.z + 0.2 * (Math.abs(x) > 2 ? 1 : -1)], [x, CIS.base + 0.3, -0.55], [x, 0.66, -0.55]];
    out.push({ id: `gd-bed${b}-wall`, kind: 'slab', material: 'stone', channel: 1, pos: [x, (GY + 0.05 + FLOOR_TOP) / 2, 0.5], size: [2.0, GY + 0.05 - FLOOR_TOP, 0.1], g: 60, k: 0.45 });
    out.push({ id: `gd-bed${b}-soil`, kind: 'slab', material: 'stone', channel: 1, tint: '#6b5442', pos: [x, (SOIL_TOP + FLOOR_TOP) / 2, -0.005], size: [2.0, SOIL_TOP - FLOOR_TOP, 0.9], g: 60, k: 0.4 });
    out.push({ id: `gd-v${b}-pipe`, kind: 'tubes', straight: true, material: 'iron', channel: 1, paths: [pipe], thick: 0.025, g: 50 });
    out.push({ id: `gd-v${b}-plate`, kind: 'slab', material: 'iron', channel: 1, pos: [x, 0.25, -0.58], size: [0.75, 0.75, 0.05], g: 50 });
    out.push({ id: `gd-v${b}-f1`, ...curve(valveCurve(BEDS_1[b].f), { mat: 'brass', thick: 0.025, pos: [x, 0.25, -0.53], to: 2, g: 60 }) });
    out.push({ id: `gd-v${b}-f2`, ...curve(valveCurve(BEDS_2[b].f), { mat: 'brass', thick: 0.025, pos: [x, 0.25, -0.53], from: 2, g: 60 }) });
    for (let j = 0; j < 5; j += 1) {
      const top = GY + 0.04 + GH * hs[b][j]; const px = plantX(b, j);
      out.push({ id: `gd-p${b}${j}-stem`, kind: 'bar', material: 'root', channel: 1, a: [px, SOIL_TOP, 0], b: [px, Math.max(top, SOIL_TOP + 0.03), 0], thick: 0.028, g: 24 });
      out.push({ id: `gd-p${b}${j}-leaf`, kind: 'tubes', smooth: SMOOTH_LEAF, material: 'leaf', channel: 2, paths: LEAF, pos: [px, Math.max(top, SOIL_TOP + 0.03), 0.02], thick: 0.03, g: 24 });
    }
  });
  const prof = (beds, from, to, delay, k) => beds.map((bed, b) => ({ id: `gd-prof${k}${b}`, kind: 'band', material: 'brass', channel: 2, width: 0.05, float: 'the stored pattern drawn as a line over its bed, not an object', path: runOf(bed).x.map((v, j) => [plantX(b, j), GY + 0.04 + GH * v + 0.08, 0.25]), from, to, delay, g: 60 }));
  out.push(...prof(BEDS_1, 1, 2, 0.3, 1), ...prof(BEDS_2, 2, 3, 3.6, 2));
  return out;
}, (l, end) => {
  const s = gardenState(l); const out = [];
  const done = l >= (s.beds === BEDS_1 ? 16.4 : 28.2) && l < 36.2;
  s.beds.forEach((bed, b) => {
    const r = runOf(bed); const alive = survivorsOf(bed);
    out.push(lab(`n${b}`, bed.name, [BX[b], -2.25 - 0.45 * (b % 2), 0.5], { tone: 'gold', size: 'xs', alpha: end(1.6) }));
    if (bed.tag) out.push(lab(`t${b}`, `"${bed.tag}"`, [BX[b] + 0.62, -0.35, -0.55], { tone: 'dim', size: 'xs', alpha: 0.5 * win(l, 13, 14, 23.4, 24) }));
    const say = bed.name === 'linear' ? `kept: ${r.x.map((v) => f(v)).join(' ')}` : alive === 1 ? `one survives: ${f(r.x[0])}` : `${alive} survive at ${f(Math.max(...r.x))}`;
    out.push(lab(`v${b}`, say, [BX[b], 0.95 + 0.35 * (b % 2), 0.2], { tone: 'light', size: 'xs', alpha: done ? 1 : 0 }));
  });
  const q = survivorLevel(1, { A: GP.A, B: GP.B, K: 0.2 });
  out.push(lab('q', `quenching threshold, one cell, K = 0.2: below ${f(q.threshold, 4)} quenched, stored at ${f(q.stored)}`, [0, 2.45, 0], { tone: 'gold', size: 'xs', alpha: win(l, 20.6, 21.2, 27.8, 28.2) }));
  out.push(lab('tot', `linear: total settles at B − A = ${f(runOf(BEDS_1[0]).total)}, the ratios exactly kept`, [0, 2.45, 0], { tone: 'light', size: 'xs', alpha: win(l, 8.6, 9.2, 15.8, 16.2) }));
  out.push(lab('rich', 'advantaged populations draw activity from the rest (Gibson and Radner, 1937)', [0, 2.45, 0], { tone: 'light', size: 'xs', alpha: win(l, 28.6, 29.2, 31.8, 32.2) }));
  out.push(lab('cyc', 'without one shared level, competition can cycle: see the dive on markets', [0, 2.45, 0], { tone: 'ember', size: 'xs', alpha: win(l, 32.6, 33.2, 35.8, 36.2) }));
  out.push(lab('reset', 'short-term memory resets; a garden cannot', [0, 2.45, 0], { tone: 'light', size: 'xs', alpha: win(l, 36.6, 37.2, 39.8, 40.2) }));
  out.push(lab('abc', 'one cistern, one level c(x) shared by every bed', [CIS.x, CIS.base + CIS.h + 0.3, CIS.z], { tone: 'gold', size: 'sm', alpha: end(40.6) }));
  return out;
});

// ---- primacy: springs under one sheet, and the rehearsal wave -------------------------------------------------------------
export const GRADIENT = Object.freeze([0.5, 0.4, 0.3, 0.2]);
export const RECALL = Object.freeze({ threshold: 0.6, rate: 1 });
const SX = [-1.8, -0.6, 0.6, 1.8]; const SY = -1.6;
const hx = (x) => SY + 0.4 + 3.0 * x;
const WAVE_START = 16.4; const WAVE_RATE = 0.08;
/** The rehearsal wave at scene time l (model units; the plate stops just above the floor of the springs). */
export const waveAt = (l) => Math.min(0.58, Math.max(0, (l - WAVE_START) * WAVE_RATE));
const ITEM_T = [4.2, 5.4, 6.6, 7.8];
/** Stored activity of each spring at scene time l: items arrive one by one, and a performed item clicks down. */
export function springAt(l) {
  const { times } = readout(GRADIENT, RECALL);
  return GRADIENT.map((x, i) => {
    const arrive = clamp01((l - ITEM_T[i]) / 0.6);
    const tCross = WAVE_START + times[i] / WAVE_RATE; const click = clamp01((l - tCross) / 0.3);
    return x * arrive * (1 - click);
  });
}

const primacy = set('pr', (l) => {
  const xs = springAt(l); const w = waveAt(l);
  const out = [
    floor('pr'),
    { id: 'pr-base', kind: 'slab', material: 'stone', channel: 1, pos: [0, (SY + FLOOR_TOP) / 2, 0], size: [5.0, SY - FLOOR_TOP, 1.0], g: 160, k: 0.45 },
    { id: 'pr-guide-l', kind: 'bar', material: 'iron', channel: 1, a: [-2.5, SY, -0.3], b: [-2.5, 1.9, -0.3], thick: 0.05, g: 40 },
    { id: 'pr-guide-r', kind: 'bar', material: 'iron', channel: 1, a: [2.5, SY, -0.3], b: [2.5, 1.9, -0.3], thick: 0.05, g: 40 },
  ];
  xs.forEach((x, i) => {
    out.push({ id: `pr-s${i}-rod`, kind: 'bar', material: 'iron', channel: 1, a: [SX[i], SY, 0], b: [SX[i], hx(x), 0], thick: 0.07, g: 40 });
    out.push({ id: `pr-s${i}-cap`, kind: 'spheres', material: 'brass', channel: 2, radius: 0.12, points: [[SX[i], hx(x) + 0.09, 0]], g: 30 });
    // the item's weight sits on its spring from the moment it arrives (its shot)
    out.push({ id: `pr-s${i}-item`, kind: 'spheres', material: 'stone', channel: 2, radius: 0.14, points: [[SX[i], hx(x) + 0.33, 0]], from: i + 1, g: 30 });
  });
  for (let k = 0; k < 5; k += 1) {
    const hs = GRADIENT.map((x, i) => (i < k ? x : 0));
    out.push({ id: `pr-sheet${k}`, kind: 'band', material: 'wax', channel: 1, width: 0.7, path: [[-2.47, hx(0) + 0.2, -0.3], ...hs.map((x, i) => [SX[i], hx(x) + 0.47, 0]), [2.47, hx(0) + 0.2, -0.3]], from: k, to: k + 1, g: 160 });
  }
  out.push({ id: 'pr-plate', kind: 'slab', material: 'brass', channel: 3, pos: [0, hx(RECALL.threshold - w) + 0.53, -0.3], size: [4.9, 0.08, 0.6], from: 5, g: 140 });
  return out;
}, (l, end) => {
  const xs = springAt(l); const w = waveAt(l);
  const { done } = performedBy(GRADIENT, w / RECALL.rate, RECALL);
  return [
    ...xs.map((x, i) => lab(`x${i}`, `item ${i + 1}: ${f(x, 2)}`, [SX[i], SY - 0.45 - 0.35 * (i % 2), 0.6], { tone: 'gold', size: 'xs', alpha: end(ITEM_T[i] + 0.4) })),
    lab('sheet', 'one sheet: each spring pushes itself up, the sheet presses all down', [0, 2.3, 0], { tone: 'light', size: 'xs', alpha: win(l, 8.0, 8.6, 11.0, 11.4) }),
    lab('add', 'with additive cells the springs would run away or flatten', [0, 2.3, 0], { tone: 'dim', size: 'xs', alpha: win(l, 11.6, 12.2, 14.2, 14.8) }),
    lab('wave', `rehearsal wave w = ${f(w, 2)}, threshold ${f(RECALL.threshold, 1)}`, [0, 2.0, 0], { tone: 'gold', size: 'sm', alpha: end(15.4) }),
    lab('done', done.length ? `performed: ${done.map((i) => i + 1).join(' → ')}` : 'performed: none yet', [0, 1.45, 0], { tone: 'light', size: 'sm', alpha: end(16.6) }),
    lab('inv', 'had item 2 been stored above item 1, it would come first: an inversion', [0, -2.85, 0.6], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
  ];
});

// ---- coda ---------------------------------------------------------------------------------------------------------------
const coda = set('cd', () => {
  const eq = equilibrium(THETA.map((t) => t * 100), P); const xs = [-1.2, 0, 1.2]; const pts = [];
  eq.x.forEach((v, i) => pts.push(...column(xs[i], -1.6, v * 2.6, 0, 9, 0.1)));
  return [
    { kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.78, 0], size: [3.6, 0.32, 0.9], g: 160, k: 0.45 },
    ...xs.map((x) => jar(x, -1.6, 2.6, 0)),
    { kind: 'spheres', material: 'mercury', channel: 2, radius: 0.1, points: pts, g: 300 },
    txt('xᵢ = θᵢ · B·I / (A + I)', [0, 1.6, 0.2], { h: 0.3 }),
  ];
});

export const SETS_B = { window, gardens, primacy, coda };
