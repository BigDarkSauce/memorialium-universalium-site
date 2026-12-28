/**
 * Station c02's main film on the shared kit (js/cinema/dive-kit.js): each scene is a list of pieces at a moment; the kit
 * derives the grains of every shot and the solid bodies that stand where those grains settled. Every value shown is
 * computed here from js/core/cmrb (shunting, learn, gate) and js/core/cmrb/c02-memory.js, the same functions c02-rigor.js
 * proves. Dives reuse SETS by scene id.
 */
import { makeDive } from '../../../dive-kit.js';
import { equilibrium, extremes, rampInput } from '../../../../core/cmrb/shunting.js';
import { hovland } from '../../../../core/cmrb/learn.js';
import { illuminant, serialTrace, sampleSeries, predictors } from '../../../../core/cmrb/c02-memory.js';
import { machRamp, HOVLAND } from './c02-rigor.js';
import { PLAY, CREDIT, INDEX } from './c02-play.js';
import { HOLD } from './c02-hold.js';
import { win, lab, set, cloud, trail, flame, f2, txt, slate, column, bell, line, plot } from './c02-kit.js';
import { easel } from './c09-kit.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_THREAD = 'threads drawn between bells sag';

const F = -1.9;
const floor = (w = 12, d = 4, tint = '#2e2a26') => ({ id: 'c02-floor', kind: 'slab', material: 'stone', channel: 1, tint, pos: [0, F - 0.02, 0], size: [w, 0.06, d], g: 220, k: 0.35 });

// ---- computed ------------------------------------------------------------------------------------------------------------
export const MACH_X = machRamp(64, 24, 16, 1, 3);
export const MACH_LUM = rampInput(64, 24, 16, 1, 3);
export const MACH_E = extremes(MACH_X);
export const CLOTH_R = [0.2, 0.5, 0.8];
export const NOON = illuminant(CLOTH_R, 100); export const DUSK = illuminant(CLOTH_R, 10);
export const SERIAL = serialTrace({ w: 1 });
export const HOV = HOVLAND.map(([w, W]) => ({ w, W, ...hovland({ w, W }) }));
export const PRED = predictors(6, 3);
export const DOUBLE = [equilibrium([0.5, 0.5], { A: 1, B: 1 }).x[0], equilibrium([1, 1], { A: 1, B: 1 }).x[0]];

// ---- delta -----------------------------------------------------------------------------------------------------------------
const FORK = [0, F + 0.04, -0.6];
const LEFT = [[0, F + 0.04, -0.6], [-1.2, F + 0.04, 0.2], [-2.6, F + 0.04, 0.9], [-3.6, F + 0.04, 1.5]];
const RIGHT = [[0, F + 0.04, -0.6], [1.3, F + 0.04, 0.3], [2.7, F + 0.04, 1.0], [3.5, F + 0.04, 1.5]];
const UP = [[0.2, F + 0.04, -3.4], [0.1, F + 0.04, -2.0], FORK];
const off = (pts, d) => pts.map(([x, y, z], i) => { const j = Math.min(i, pts.length - 2); const dx = pts[j + 1][0] - pts[j][0]; const dz = pts[j + 1][2] - pts[j][2]; const m = Math.hypot(dx, dz) || 1; return [x - (dz / m) * d, y + 0.05, z + (dx / m) * d]; });
const boatAt = (l) => { // the Helmholtz boat: downstream, across into the marsh, back to the stone channel
  const u = win(l, 1.0, 5.0); const v = win(l, 5.4, 8.6); const w = win(l, 9.0, 12.6);
  const a = [0.15, F + 0.12, -3.0]; const b = [0, F + 0.12, -0.7]; const c = [2.0, F + 0.12, 0.65]; const d = [-2.2, F + 0.12, 0.7];
  const p = a.map((x, i) => x + (b[i] - x) * u); const q = p.map((x, i) => x + (c[i] - x) * v * (1 - w)); return q.map((x, i) => x + (d[i] - b[i]) * w * 1);
};
const TOOLS = [['algebra · 1905', [-0.6, -1.22, 0.05]], ['Riemann · 1915', [-2.2, -1.22, 0.75]], ['matrices · 1925', [-3.8, -1.22, 1.35]]];
const WALLX = (i) => -3.3 + i * 0.105; // 64 cells across the painted wall
const shade = (v) => { const c = Math.round(40 + 70 * (v - 1)); const h = c.toString(16).padStart(2, '0'); return `#${h}${h}${h}`; };

const delta = set('dl', (l) => {
  const out = [floor(12, 5.6)];
  out.push(trail('water', UP, { g: 500, k: 1.0, to: 1, jitter: 0.22 }), trail('water', LEFT, { g: 600, k: 1.0, to: 1, jitter: 0.2 }), trail('water', RIGHT, { g: 600, k: 0.9, to: 1, jitter: 0.3 }));
  out.push({ kind: 'water', material: 'water', channel: 2, pos: [-3.9, F + 0.03, 1.75], radius: 0.7, g: 200, to: 1, ripple: [-3.9, 1.75, 2, 0.4] });
  out.push({ kind: 'water', material: 'water', channel: 2, pos: [3.8, F + 0.03, 1.75], radius: 0.75, g: 200, to: 1 });
  out.push({ kind: 'tubes', material: 'chalk', channel: 1, tint: '#8f877c', paths: [off(LEFT, 0.28), off(LEFT, -0.28)], thick: 0.07, g: 240, to: 1 });
  out.push({ kind: 'tubes', material: 'leaf', channel: 1, paths: Array.from({ length: 22 }, (_, k) => { const x = 0.9 + (k % 11) * 0.28; const z = 0.0 + Math.floor(k / 11) * 0.9 + (k % 3) * 0.12; return [[x, F + 0.03, z], [x + 0.04, F + 0.35 + (k % 4) * 0.08, z]]; }), thick: 0.02, g: 200, to: 1 });
  out.push({ kind: 'spheres', material: 'brass', channel: 2, radius: 0.1, points: [boatAt(l)], g: 40, to: 1 });
  TOOLS.forEach(([t, p], i) => { // a sign on a post planted on the bank: the tool that physics took
    const a = win(l, 4.8 + i * 1.3, 5.6 + i * 1.3); const sp = slate([p[0], p[1] + 0.25, p[2]], [t], { h: 0.13, pad: 0.24, to: 1, alpha: a, g: 60 });
    out.push({ ...sp[0], id: `dl-sign${i}-board` }, ...sp.slice(1).map((q, k) => ({ ...q, id: `dl-sign${i}-w${k}` })), { id: `dl-sign${i}-post`, kind: 'bar', material: 'wood', channel: 1, a: [p[0], F + 0.02, p[2] - 0.09], b: [p[0], p[1] + 0.25, p[2] - 0.09], thick: 0.04, g: 20, to: 1, alpha: a });
  });
  // the painted wall: the ramp of greys (cells drawn as thin stone slabs), its computed response above it
  for (let i = 0; i < 64; i += 4) out.push({ kind: 'slab', material: 'stone', channel: 1, tint: shade(MACH_LUM[i + 2]), pos: [WALLX(i + 1.5), (F + 0.01 - 0.1) / 2, -0.2], size: [0.42, -0.1 - F - 0.01, 0.06], g: 30, k: 0.6, from: 1, id: `dl-wall${i / 4}` });
  out.push({ ...line(plot(MACH_LUM, { x0: WALLX(0), x1: WALLX(63), y0: -1.6, scale: 0.6, z: -0.13 }), { mat: 'chalk', from: 1, g: 160 }), id: 'dl-ramp', float: 'the light\'s profile drawn on the painted wall' });
  out.push({ ...line(plot(MACH_X, { x0: WALLX(0), x1: WALLX(63), y0: 1.25, scale: 30, z: 0 }), { mat: 'thread', thick: 0.04, from: 1, g: 260 }), id: 'dl-resp', float: 'a plotted response, drawn above the wall it answers' });
  out.push({ ...line([[WALLX(0), 1.25, -0.02], [WALLX(63), 1.25, -0.02]], { mat: 'chalk', thick: 0.012, tint: '#6d675f', from: 1, g: 60 }), id: 'dl-zero', float: 'the zero line of the plotted response' });
  return out;
}, (l, end) => [
  lab('src', 'one natural philosophy', [0.2, -0.95, -3.4], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 13.2, 14) }),
  lab('phys', 'physics: banks of ready maths', [-2.6, -0.3, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 4.6, 5.2, 13.2, 14) }),
  lab('psy', 'psychology: a marsh of data', [2.4, -0.9, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10, 13.2, 14) }),
  lab('boat', 'Helmholtz', boatAt(l).map((x, i) => x + [0, 0.3, 0][i]), { tone: 'dim', size: 'xs', alpha: win(l, 1.4, 2.0, 12.6, 13.2) }),
  lab('ramp', 'the light: a smooth ramp', [WALLX(6), 0.2, 0.3], { tone: 'light', size: 'xs', alpha: end(16.4) }),
  lab('resp', 'our network\'s response', [WALLX(12), 1.6, 0], { tone: 'gold', size: 'xs', alpha: end(17.4) }),
  lab('dark', `dark band ${f2(MACH_E.min, 3).replace(/^-/, '\u2212')}`, [WALLX(MACH_E.argmin) + 1.2, 1.25 + MACH_E.min * 30 - 0.15, 0.1], { tone: 'light', size: 'xs', alpha: end(19.4) }),
  lab('bright', `bright band +${f2(MACH_E.max, 3)}`, [WALLX(MACH_E.argmax), 1.25 + MACH_E.max * 30 + 0.3, 0.1], { tone: 'gold', size: 'xs', alpha: end(19.8) }),
]);

// ---- three-ns ----------------------------------------------------------------------------------------------------------------
const CX = [-3.0, -1.8, -0.6]; const CLOTH_TINT = ['#8a3a30', '#d4584a', '#ffb0a0'];
const dim = (hex, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
const lightAt = (l) => 100 + (10 - 100) * win(l, 11.0, 15.0);
const threeNs = set('tn', (l) => {
  const L = lightAt(l); const now = illuminant(CLOTH_R, L); const sun = win(l, 11.0, 15.0);
  const out = [floor(12, 4)];
  out.push({ kind: 'bar', material: 'brass', channel: 1, a: [-3.8, 2.2, 0], b: [0.2, 2.2, 0], thick: 0.06, g: 60 });
  out.push({ kind: 'bar', material: 'brass', channel: 1, a: [-3.8, 2.3, 0], b: [-3.8, F, 0], thick: 0.06, g: 40 }, { kind: 'bar', material: 'brass', channel: 1, a: [0.2, 2.3, 0], b: [0.2, F, 0], thick: 0.06, g: 40 });
  out.push({ kind: 'tubes', material: 'thread', channel: 1, paths: Array.from({ length: 14 }, (_, k) => [[-3.7 + k * 0.28, 2.15, -0.12], [-3.7 + k * 0.28, F + 0.3, -0.12]]), thick: 0.008, g: 160 });
  CX.forEach((x, i) => out.push({ kind: 'band', material: 'thread', channel: 2, tint: dim(CLOTH_TINT[i], 0.45 + 0.55 * (L - 10) / 90), path: [[x, 2.1, 0.05], [x, -0.9, 0.05]], width: 0.9, g: 150 }));
  out.push({ id: 'tn-sun', float: 'the sun in the sky', kind: 'disc', material: 'gold', channel: 2, tint: sun > 0.5 ? '#ff9a4a' : '#ffd36b', pos: [-0.6 + 3.2 * sun, 3.3 - 1.4 * sun, -1.4], radius: 0.34, thick: 0.08, g: 80 });
  now.lum.forEach((v, i) => out.push(column(1.4 + i * 0.42, F, v * 0.03, 0, { mat: 'iron', tint: CLOTH_TINT[i], g: 50 })));
  now.ratio.forEach((v, i) => out.push(column(3.2 + i * 0.42, F, v * 1.5, 0, { mat: 'brass', g: 50 })));
  out.push(...slate([2.4, 2.6, -0.6], ['nonlocal · nonlinear · nonstationary'], { id: 'tn-ns', h: 0.22, font: 'serif', from: 1 }));
  return out;
}, (l, end) => {
  const L = lightAt(l); const now = illuminant(CLOTH_R, L);
  return [
    lab('light', `light ${Math.round(L)}`, [-0.6 + 3.2 * win(l, 11, 15) - 0.8, 3.3 - 1.4 * win(l, 11, 15), -1.4], { tone: 'gold', size: 'xs', alpha: end(1.2) }),
    lab('lum', `sent: ${now.lum.map((v) => f2(v, 1)).join(' · ')}`, [1.82, 0.95, 0.2], { tone: 'light', size: 'xs', alpha: end(8.6) }),
    lab('rat', `÷ mean: ${now.ratio.map((v) => f2(v, 1)).join(' · ')}`, [3.62, 0.95, 0.2], { tone: 'gold', size: 'xs', alpha: end(17.2) }),
    lab('newton', 'white: every wavelength, point by point', [-1.6, 2.75, 0], { tone: 'dim', size: 'xs', alpha: win(l, 0.8, 1.4, 8.2, 8.8) }),
  ];
});

// ---- arrow-of-time -------------------------------------------------------------------------------------------------------------
const SIM0 = 2.0; const SLOW = 3; // film seconds before the model starts, and how much slower than model time
/** Model time: slowed 3x through the list, then a fast-forward over [21, 22] to the 42 s at which the traces have settled. */
const END_T = SERIAL.t.at(-1);
const simT = (l) => { const slow = Math.max(0, (Math.min(l, 21) - SIM0) / SLOW); return slow + (END_T - (21 - SIM0) / SLOW) * win(l, 21, 22); };
const PRINT = [[-2.6, F + 0.02, 0.6], [-0.6, F + 0.02, 0.1], [1.4, F + 0.02, 0.6]];
const xAt = (l, i) => sampleSeries(SERIAL, (s) => SERIAL.x[s][i], simT(l));
const zAt = (l, j, k) => sampleSeries(SERIAL, (s) => SERIAL.z[s][j][k], simT(l));
const SOLE = Array.from({ length: 28 }, (_, k) => { const a = (k / 28) * 2 * Math.PI; const y = 0.46 * Math.sin(a); const w = 0.2 * (1 - 0.3 * Math.exp(-(((y + 0.05) / 0.16) ** 2))) * (y > 0 ? 1.15 : 0.95); return [w * Math.cos(a), y]; });
const foot = (c, i) => ({ id: `ar-print${'ABC'[i]}`, kind: 'extrude', material: 'stone', channel: 1, tint: '#2b241c', pos: [c[0], F + 0.005, c[2]], rot: [-Math.PI / 2, 0, 0], outline: SOLE, depth: 0.045, bevel: 0.01, g: 40 });
const GAUGE = [3.1, 3.8];
const arrow = set('ar', (l) => {
  const out = [floor(12, 4, '#3a3127'), cloud('sand', [0, F + 0.02, 0.4], [9, 0.04, 2.6], { g: 900, k: 0.7 })];
  PRINT.forEach((p, i) => {
    out.push(foot(p, i));
    const x = xAt(l, i);
    out.push(column(p[0], F + 0.05, x * 3.2, p[2], { mat: 'glass', thick: 0.14, g: 40, alpha: 0.35 + 0.65 * Math.min(1, x * 1.3 + (l > SIM0 + i * SLOW ? 0.2 : 0)) }));
    out.push({ kind: 'water', material: 'water', channel: 2, pos: [p[0], F + 0.055, p[2]], radius: 0.24, g: 30, alpha: 1 - Math.min(1, x * 1.4) });
  });
  out.push({ ...line([[PRINT[1][0] + 0.2, F + 0.3, 0.2], [PRINT[2][0] - 0.2, F + 0.3, 0.5]], { mat: 'thread', tint: '#ffd36b', g: 80 }), float: 'the trace from print B to print C drawn as a thread: a link, not a thing' });
  out.push({ ...line([[PRINT[1][0] - 0.2, F + 0.22, 0.2], [PRINT[0][0] + 0.2, F + 0.22, 0.5]], { mat: 'thread', tint: '#7fe0cf', g: 80 }), float: 'the trace from print B to print A drawn as a thread: a link, not a thing' });
  out.push(column(GAUGE[0], F, zAt(l, 1, 2) * 12, 0, { mat: 'brass', thick: 0.16, g: 50 }), column(GAUGE[1], F, zAt(l, 1, 0) * 12, 0, { mat: 'iron', thick: 0.16, g: 50 }));
  out.push(...slate([3.45, 0.85, -0.6], ['dz/dt = M·x(B)·(x(C) − z)'], { id: 'ar-law', h: 0.16, pad: 0.3, g: 80 }));
  return out;
}, (l, end) => [
  ...['A', 'B', 'C'].map((n, i) => lab(`p${n}`, n, [PRINT[i][0], F + 0.2 + xAt(l, i) * 3.2 + 0.25, PRINT[i][2]], { tone: 'gold', size: 'lg', alpha: end(1.6) })),
  lab('zbc', `B→C ${f2(zAt(l, 1, 2), 3)}`, [GAUGE[0] - 0.2, F + zAt(l, 1, 2) * 12 + 0.35, 0.3], { tone: 'gold', size: 'xs', alpha: end(9.4) }),
  lab('zba', `B→A ${f2(zAt(l, 1, 0), 3)}`, [GAUGE[1] + 0.3, F + zAt(l, 1, 0) * 12 + 0.35, 0.3], { tone: 'light', size: 'xs', alpha: end(9.4) }),
  lab('t', `model time ${f2(simT(l), 1)} s${l > 21 && l < 22 ? ' · fast-forward' : ''}`, [-2.6, 1.6, 0], { tone: 'dim', size: 'xs', alpha: end(2.2) }),
  lab('glass', 'glass: the print\'s depth, x(t)', [-2.6, 1.0, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 3, 3.6, 12, 12.6) }),
]);

// ---- bow ---------------------------------------------------------------------------------------------------------------------------
const BX = (i) => -4.4 + i * 0.68; const BY = 1.9;
const PIV = BY + 0.5; const ROD = 0.5;
const bellAt = (a, i) => [BX(i) + ROD * Math.sin(a), PIV - ROD * Math.cos(a), 0];
const strike = (l, i) => { const t0 = 1.0 + i * 0.6; const u = l - t0; return u > 0 ? 0.35 * Math.exp(-1.6 * u) * Math.sin(7 * u) : 0; };
const SL = { x0: 1.6, x1: 4.6, y0: -1.4, scale: 0.5 }; const E0 = 4;
const CURVE_TINT = ['#ff7438', '#ffd36b', '#7fe0cf', '#cdeef6'];
const bow = set('bw', (l) => {
  const out = [floor(12, 4), { id: 'bw-frame-beam', kind: 'bar', material: 'iron', channel: 1, a: [BX(0) - 0.4, PIV, 0], b: [BX(7) + 0.4, PIV, 0], thick: 0.05, g: 60 }];
  [BX(0) - 0.4, BX(7) + 0.4].forEach((x, k) => out.push({ id: `bw-frame-post${'LR'[k]}`, kind: 'bar', material: 'iron', channel: 1, a: [x, F + 0.02, 0], b: [x, PIV + 0.04, 0], thick: 0.06, g: 40 }, { id: `bw-frame-foot${'LR'[k]}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, F + 0.04, 0], size: [0.14, 0.05, 0.6], g: 14 }));
  for (let i = 0; i < 8; i += 1) { const a = strike(l, i); const c = bellAt(a, i); out.push({ ...bell(c, a), id: `bw-bell${i}-cup` }, { id: `bw-bell${i}-rod`, kind: 'bar', material: 'iron', channel: 1, a: [BX(i), PIV - 0.07, 0], b: [c[0] - 0.02 * Math.sin(a), c[1] + 0.02, 0], thick: 0.02, g: 10 }); }
  out.push(cloud('light', [BX(3.5), BY - 0.2, 0], [5.2, 0.9, 0.6], { g: 300, k: 0.8, to: 1 }));
  out.push({ id: 'bw-chart-slate', kind: 'slab', material: 'stone', channel: 1, tint: '#22252a', pos: [3.1, -0.3, -0.15], size: [3.8, 2.8, 0.1], g: 160, from: 1 }, ...easel('bw-chart-ez', { x: [1.2, 5.0], y: [-1.7, 1.1], z: -0.15, d: 0.1, floorY: F + 0.01, from: 1 }));
  HOV.forEach((h, c) => out.push(line(plot(h.errors.map((e) => e - E0), SL).map(([x, y]) => [x, y - 0.15, -0.04]), { mat: 'chalk', tint: CURVE_TINT[c], thick: 0.03, from: 1, alpha: win(l, 11 + c * 1.4, 12 + c * 1.4), g: 90 })));
  out.push(line([[SL.x0, SL.y0 - 0.2, -0.05], [SL.x1 + 0.1, SL.y0 - 0.2, -0.05]], { mat: 'chalk', thick: 0.012, from: 1, g: 40 }));
  out.push({ id: 'bw-tangle', float: 'threads drawn between rival bells: a picture of learned confusion', kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 2, paths: [2, 3, 4].map((i) => [[BX(i - 1), BY - 0.45, 0.1], [BX(i), BY - 0.7, 0.2], [BX(i + 1), BY - 0.45, 0.1]]), thick: 0.015, from: 1, alpha: win(l, 23.4, 24.4), g: 80 });
  return out;
}, (l, end) => [
  ...HOV.map((h, c) => lab(`h${c}`, `w ${h.w} s, W ${h.W} s: ${f2(h.total, 1)}`, [3.9, 2.2 - c * 0.28, 0], { tone: c < 2 ? 'gold' : 'light', size: 'xs', alpha: end(11.5 + c * 1.4) })),
  lab('ax', 'errors by position 2 to 8, from 4 up (our toy)', [3.1, -1.85, 0.1], { tone: 'dim', size: 'xs', alpha: end(10.6) }),
  lab('mid', 'middle bells: rivals on both sides', [BX(3.5), BY + 0.95, 0], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 9.2, 9.8) }),
  lab('tang', 'learned confusion, not sound', [BX(3), BY - 1.15, 0.2], { tone: 'ember', size: 'xs', alpha: end(24.6) }),
]);

// ---- chunks ---------------------------------------------------------------------------------------------------------------------------
const DOM = Array.from({ length: 12 }, (_, i) => { const a = i * 0.42; return [-3.8 + i * 0.36, F + 0.25, 0.9 - 0.6 * Math.sin(a)]; });
const topple = (l, i) => -1.2 * win(l, 2.0 + i * 0.25, 2.5 + i * 0.25);
const chunks = set('ch', (l) => {
  const out = [floor(12, 4)];
  DOM.forEach((p, i) => out.push({ kind: 'slab', material: 'chalk', channel: 2, tint: '#efe6d2', pos: [p[0], p[1] + (topple(l, i) < -0.2 ? -0.08 : 0), p[2]], size: [0.1, 0.5, 0.26], rot: [0, 0, topple(l, i)], g: 30, to: 1 }));
  for (let k = 0; k < 4; k += 1) { const a = DOM[k * 3]; const b = DOM[k * 3 + 2]; out.push({ kind: 'slab', material: 'chalk', channel: 2, tint: '#f4ead2', pos: [(a[0] + b[0]) / 2, F + 0.18, (a[2] + b[2]) / 2], size: [0.82, 0.36, 0.3], g: 60, from: 1 }); }
  [[1.4, 0.9], [2.3, 0.3], [3.2, 0.9]].forEach(([x, z]) => out.push({ kind: 'slab', material: 'chalk', channel: 2, tint: '#d9cfba', pos: [x, F + 0.2, z], size: [0.5, 0.4, 0.22], g: 40 }));
  out.push(...slate([0, 1.6, -0.6], ['A B A C', 'after A: B, or C?'], { id: 'ch-abac', h: 0.24, from: 1 }));
  return out;
}, (l, end) => [
  lab('chain', 'a chain learned in order', [-1.8, -0.9, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 9.0, 9.6) }),
  lab('pairs', 'pairs in shuffled order', [2.3, -0.9, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 9.0, 9.6) }),
  lab('runs', 'runs fused into chunks', [-1.8, -0.9, 1.2], { tone: 'gold', size: 'xs', alpha: win(l, 11.2, 11.8, 13.8, 14.4) }),
  lab('count', `${PRED.lists} lists · chaining fails ${PRED.chainFails} · chunks fail ${PRED.chunkFails}`, [0, 0.55, -0.4], { tone: 'gold', size: 'sm', alpha: end(19.2) }),
]);

// ---- two-traces --------------------------------------------------------------------------------------------------------------------------
const LAMP = [[-2.4, 0.2, 0], [0, 0.2, 0], [2.4, 0.2, 0]];
const glowTint = (x) => { const v = Math.min(1, x * 1.25); const r = Math.round(60 + 195 * v); const g = Math.round(50 + 160 * v); const b = Math.round(40 + 60 * v); return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`; };
const TT = (l) => Math.max(0, (l - 1) / SLOW);
const xT = (l, i) => sampleSeries(SERIAL, (s) => SERIAL.x[s][i], TT(l));
const zT = (l, j, k) => sampleSeries(SERIAL, (s) => SERIAL.z[s][j][k], TT(l));
const twoTraces = set('tt', (l) => {
  const out = [floor(12, 4)];
  LAMP.forEach((p, i) => {
    out.push({ kind: 'bar', material: 'iron', channel: 1, a: [p[0], F, p[2]], b: [p[0], p[1] - 0.3, p[2]], thick: 0.04, g: 30, to: 1 });
    out.push({ kind: 'spheres', material: 'glass', channel: 2, tint: glowTint(2.2 * xT(l, i)), radius: 0.3, points: [p], g: 60, to: 1 });
    out.push(flame([p[0], p[1] - 0.12, p[2]], { g: 120, h: 0.3, w: 0.08, to: 1 }));
  });
  // a directed thread from one lamp's glass to the next one's, its head bent back at the receiving lamp
  const thread = (id, x0, x1, y, tint) => { const s = Math.sign(x1 - x0); return { ...line([[x0 + s * 0.22, y, 0], [x1 - s * 0.22, y, 0], [x1 - s * 0.42, y + (y > 0.2 ? 0.13 : -0.13), 0]], { mat: 'thread', tint, to: 1, g: 70 }), straight: true, id }; };
  out.push(thread('tt-ab', -2.4, 0, 0.38, '#ffd36b'), thread('tt-ba', 0, -2.4, 0.02, '#7fe0cf'), thread('tt-bc', 0, 2.4, 0.38, '#ffd36b'), thread('tt-cb', 2.4, 0, 0.02, '#7fe0cf'));
  out.push(...slate([0, 1.95, -0.3], ['dzⱼₖ/dt = M xⱼ (xₖ − zⱼₖ)'], { id: 'tt-law', h: 0.18, pad: 0.3, to: 1, g: 90 }));
  out.push(...slate([0, 0.5, -0.2], ['HM · operated 1952 · reported 1957', 'short-term memory: held, until distracted', 'new lasting memories: none', 'new skills: learned, not remembered'], { id: 'tt-hm', h: 0.24, font: 'serif', from: 1, alphas: [undefined, win(l, 17.8, 19), win(l, 22, 23), win(l, 23.4, 24.4)] }));
  return out;
}, (l, end) => [
  lab('ab', `z(A→B) ${f2(zT(l, 0, 1), 3)}`, [-1.2, 0.75, 0], { tone: 'gold', size: 'xs', alpha: win(l, 9, 9.6, 16.8, 17.4) }),
  lab('ba', `z(B→A) ${f2(zT(l, 1, 0), 3)}`, [-1.2, -0.35, 0], { tone: 'light', size: 'xs', alpha: win(l, 9, 9.6, 16.8, 17.4) }),
  lab('bc', `z(B→C) ${f2(zT(l, 1, 2), 3)}`, [1.2, 0.75, 0], { tone: 'gold', size: 'xs', alpha: win(l, 9, 9.6, 16.8, 17.4) }),
  lab('cb', `z(C→B) ${f2(zT(l, 2, 1), 3)}`, [1.2, -0.35, 0], { tone: 'light', size: 'xs', alpha: win(l, 9, 9.6, 16.8, 17.4) }),
  ...['A', 'B', 'C'].map((n, i) => lab(`l${n}`, n, [LAMP[i][0], LAMP[i][1] + 0.55, 0], { tone: 'gold', size: 'sm', alpha: win(l, 1, 1.6, 16.8, 17.4) })),
  lab('thin', 'above its target, a trace thins', [0, -1.2, 0.2], { tone: 'ember', size: 'xs', alpha: end(26.6) }),
]);

// ---- three-clocks -------------------------------------------------------------------------------------------------------------------------
const GEARS = [{ x: -3.3, r: 0.55, w: 3.0, n: 'STM · ms' }, { x: -1.9, r: 0.75, w: 0.6, n: 'MTM · 0.1 s' }, { x: -0.2, r: 0.95, w: 0.06, n: 'LTM · for life' }];
const gateY = (l) => -0.9 + 0.5 * win(l, 4.6, 6.0) - 0.5 * win(l, 7.6, 9.0);
const threeClocks = set('tc', (l) => {
  const out = [floor(12, 4)];
  GEARS.forEach((g, i) => out.push({ id: `tc-gear${i}-wheel`, kind: 'gear', material: 'brass', channel: 2, pos: [g.x, -0.2, 0], radius: g.r, teeth: Math.round(g.r * 14), angle: g.w * l, g: 160 },
    { id: `tc-gear${i}-axle`, kind: 'bar', material: 'iron', channel: 1, a: [g.x, -0.2, -0.32], b: [g.x, -0.2, 0.16], thick: 0.06, g: 12 },
    { id: `tc-gear${i}-post`, kind: 'bar', material: 'iron', channel: 1, a: [g.x, F + 0.02, -0.32], b: [g.x, -0.17, -0.32], thick: 0.07, g: 20 }));
  out.push({ kind: 'grid', material: 'iron', channel: 1, pos: [2.6, gateY(l), 0.2], xs: [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9], ys: [-0.7, -0.35, 0, 0.35, 0.7], z: 0, thick: 0.04, g: 200 });
  out.push({ kind: 'bar', material: 'iron', channel: 1, a: [1.6, F, 0.2], b: [1.6, 0.4, 0.2], thick: 0.05, g: 30 }, { kind: 'bar', material: 'iron', channel: 1, a: [3.6, F, 0.2], b: [3.6, 0.4, 0.2], thick: 0.05, g: 30 });
  out.push(...slate([0.4, 2.15, -0.5], ['dx/dt = −Ax + (B − Cx)[Σ f·y·z + I]', '         − (Ex + F)[Σ g·Y·Z + J]'], { id: 'tc-law', h: 0.2, pad: 0.4, g: 160 }));
  return out;
}, (l, end) => [
  ...GEARS.map((g, i) => lab(`g${i}`, g.n, [g.x, -0.2 - g.r - 0.35, 0.2], { tone: 'gold', size: 'xs', alpha: Math.max(win(l, 9.8 + i * 0.5, 10.4 + i * 0.5, 14.0, 14.6), win(l, 19.2, 19.8, 23.0, 23.6)) })),
  lab('gate', `input × gate: doubled inputs give ${f2(DOUBLE[0])} → ${f2(DOUBLE[1])}`, [2.6, 1.0, 0.3], { tone: 'light', size: 'xs', alpha: end(5.2) }),
  lab('prod', 'each product is a gate', [0.4, 1.3, 0], { tone: 'gold', size: 'xs', alpha: end(14.4) }),
]);

// ---- coda ------------------------------------------------------------------------------------------------------------------------------------
const coda = set('cd', (l) => [
  floor(12, 4),
  ...slate([0, 1.4, 0], ['STM   dx/dt = −Ax + (B − Cx)E − (Ex + F)J'], { id: 'cd-stm', h: 0.2, pad: 0.4, w: 5.4, alpha: win(l, 0.4, 2) }),
  ...slate([0, 0.5, 0], ['MTM   dy/dt = H(K − y) − L·f·y'], { id: 'cd-mtm', h: 0.2, pad: 0.4, w: 5.4, alpha: win(l, 0.9, 2.5) }),
  ...slate([0, -0.4, 0], ['LTM   dz/dt = M·f·(h − z)'], { id: 'cd-ltm', h: 0.2, pad: 0.4, w: 5.4, alpha: win(l, 1.4, 3) }),
  cloud('salt', [-2.4, -1.4, 0.8], [0.5, 0.9, 0.3], { g: 260, k: 1.1 }),
  cloud('sand', [2.4, -1.4, 0.8], [0.5, 0.9, 0.3], { g: 260, k: 1.1, seed: 9 }),
], (l, end) => [
  lab('f', 'Figure', [-2.4, -0.75, 0.8], { tone: 'light', size: 'xs', alpha: end(5) }),
  lab('g', 'Ground', [2.4, -0.75, 0.8], { tone: 'gold', size: 'xs', alpha: end(8.4) }),
]);

export const SETS = { delta, 'three-ns': threeNs, 'arrow-of-time': arrow, bow, chunks, 'two-traces': twoTraces, 'three-clocks': threeClocks, coda };

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
