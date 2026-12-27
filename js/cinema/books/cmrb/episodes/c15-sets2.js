/**
 * Film c15 (book cmrb): the sets of its last four scenes (chalk-line, merge-or-not, rivalry, coda). The chalk marks are the
 * boundaries stereo.js davinci computes for our Nakayama-Shimojo geometry, the heaps the two-Gaussian sums of gauss.js, the
 * fires and gauges the traces of our rivalry toy (c15-depth.js rivalryTrace, which agrees with stereo.js rivalryRun).
 */
import { ownSet as set, lab, win, ease, clamp01, txt, floor, FLOOR_Y, strike, trail, cloud, lanternOn, shelf, chalkMark, heap, funnel, funnelUp, gauge, plotFn, hearth, slateOn, woodShelf, block, rod, FT } from './c15-kit.js';
import { NAKAYAMA_SHIMOJO, sizeDisparity, rivalryGate } from '../../../../core/cmrb/stereo.js';
import { traceAt } from '../../../../core/cmrb/c15-depth.js';
import * as V from './c15-values.js';

const { f2, f3, sgn } = V;
const eq = (a, b) => Math.abs(a - b) < 1e-9;

// =============================================== chalk-line =================================================================
const PLANES = [-2, -1, 0, 1, 2];
export const PY = (d) => -1.25 + 0.62 * (d + 2); export const PX = (x) => 0.8 * (x - 2); const PZ = 0;
const boundaryAt = (r, d, x) => r.boundaries.find((b) => eq(b.d, d) && eq(b.x, x));
/**
 * The wooden rack the five glass shelves lie on: a ledge under each (its upper face at the glass's lower face). With `pivot`
 * the fixation plane has no ledge: its glass rests on a narrow stone block standing on the shelf below, so it can tilt about
 * its middle (the Gillam display).
 */
export function rack(p, { z = PZ, pivot = false, from } = {}) {
  const ys = PLANES.filter((d) => !(pivot && d === 0)).map((d) => PY(d) - 0.02);
  const out = woodShelf(`${p}-rack`, { x: [-3.4, 3.4], ys, z, d: 0.9, top: PY(2) + 0.3, floorY: FT, from });
  const lo = PY(-1) + 0.02; const hi = PY(0) - 0.02;
  if (pivot) out.push({ id: `${p}-pivot`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a423a', pos: [0, (lo + hi) / 2, z], size: [0.2, hi - lo, 0.14], g: 30, ...(from !== undefined ? { from } : {}) });
  return out;
}
/** The pieces of one reading of the display r (davinci) on the five shelves, staged by shots (see the scene's beats). */
export function chalkPieces(p, r, display, { stage = 6, z = PZ } = {}) {
  const out = [...rack(p, { z })];
  PLANES.forEach((d) => {
    out.push(shelf(`${p}-sh${d}`, [0, PY(d), z], 6.6, 0.9));
    const at = (x, side, i, from) => {
      const b = boundaryAt(r, d, x); const kept = b ? b.kept : true;
      const mono = !b?.binocular; const green = side === 'R' && eq(display.right.edges[i]?.x, 3.5) && kept;
      const tint = b?.binocular && stage >= 3 ? '#e2584a' : green && stage >= 5 ? '#7fe08a' : undefined;
      if (stage >= 4 && !kept) return null;
      return chalkMark(`${p}-${side}${i}d${d}`, [PX(x), PY(d) + 0.02, z], { ...(tint ? { tint } : {}), from: stage >= 4 ? undefined : from, h: mono ? 0.42 : 0.52 });
    };
    display.left.edges.forEach((e, i) => out.push(at(e.x - d / 2, 'L', i, 1)));
    display.right.edges.forEach((e, i) => out.push(at(e.x + d / 2, 'R', i, 2)));
  });
  if (stage >= 5) r.closed.forEach((c, k) => out.push({ id: `${p}-cl${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#7a6a58', pos: [PX((c.from + c.to) / 2), PY(c.d) + 0.16, z - 0.32], size: [0.8 * (c.to - c.from), 0.3, 0.08], g: 120 }));
  return out.filter(Boolean);
}
const chalkLine = set('cl', (l) => {
  const stage = l < 4.8 ? 1 : l < 9.4 ? 1 : l < 13.8 ? 2 : l < 18.2 ? 3 : l < 22.6 ? 4 : l < 27.0 ? 5 : 6;
  const out = [floor('cl-floor'), ...lanternOn('cl-L', [-0.7, FLOOR_Y, 2.0], { h: 0.4 }), ...lanternOn('cl-R', [0.7, FLOOR_Y, 2.0], { h: 0.4 })];
  out.push(...chalkPieces('cl', V.NS, NAKAYAMA_SHIMOJO, { stage }));
  // the rays: a left-eye edge's copies lie on the line x = x_L − d/2 across the plates
  NAKAYAMA_SHIMOJO.left.edges.forEach((e, i) => out.push({ ...trail('chalk', PLANES.map((d) => [PX(e.x - d / 2), PY(d) + 0.25, PZ + 0.08]), { g: 120, jitter: 0.04, from: 1, to: 4 }), id: `cl-rayL${i}` }));
  NAKAYAMA_SHIMOJO.right.edges.forEach((e, i) => out.push({ ...trail('light', PLANES.map((d) => [PX(e.x + d / 2), PY(d) + 0.25, PZ + 0.08]), { g: 90, jitter: 0.04, from: 2, to: 4 }), id: `cl-rayR${i}` }));
  PLANES.forEach((d) => out.push({ ...txt(V.PLANE_NAMES[d], [-3.5, PY(d) + 0.12, 0.3], { h: 0.16, ink: 'gold', font: 'serif', align: 'right' }), id: `cl-n${d}` }));
  out.push(...slateOn('cl-sl', [2.4, 2.45, -0.6], ['left eye: thick bar [0, 4]', 'right eye: thick [−1, 3], thin [3.5, 5]'], { h: 0.15, w: 4.0 }));
  return out;
}, (l, end) => [
  lab('mono', 'left-eye chalk: on every plate, marching one way', [-1.6, PY(2) + 0.75, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 12.8, 13.2) }),
  lab('three', 'red: binocular + two copies = strength 3', [0, PY(2) + 0.75, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('wipe', 'V2 layer 2/3: weaker copies on a stronger line are wiped', [0, PY(2) + 0.75, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 18.4, 19.0, 22.0, 22.4) }),
  lab('green', 'green: the thin bar\'s left edge, seen by one eye, survives on every plate', [0.9, PY(2) + 0.75, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
  lab('two', 'closed: near (both red) and far (green + red); V4 fills only these', [0, PY(-2) - 0.45, 0.6], { tone: 'gold', size: 'xs', alpha: end(27.2) }),
  lab('brk', 'the analogy breaks: a green copy helps only where it closes an outline; light does not stop at plates', [0, FLOOR_Y - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: end(29.0) }),
]);

// =============================================== merge-or-not ===============================================================
const U = 0.55; const HH = 0.75; const BASE = FLOOR_Y + 0.32; const CX = [-2.7, 2.7]; const SIG = [1, 0.5];
/** D of the large-scale pair: 1.5, opened to 2.6 and back during shot 4 (the split at D = 2σ). */
export const dLarge = (l) => 1.5 + 1.1 * win(l, 18.4, 21.0, 22.4, 24.0);
/** An iron rail just behind the funnels' rims, between two posts on the table 1.75 each side of c. */
function gantry(p, c, z0, { from } = {}) {
  const y = BASE + 1.75; const z = z0 - 0.27; const xs = [c - 1.75, c + 1.75]; const f = from !== undefined ? { from } : {};
  return [
    { id: `${p}-rail`, kind: 'bar', material: 'iron', channel: 1, a: [xs[0], y, z], b: [xs[1], y, z], thick: 0.03, g: 40, ...f },
    ...xs.map((x, i) => ({ id: `${p}-post${'LR'[i]}`, kind: 'bar', material: 'iron', channel: 1, a: [x, BASE - 0.01, z], b: [x, y + 0.03, z], thick: 0.035, g: 30, ...f })),
  ];
}
/** A pair of funnels and the heap they build, centred at world x c, for separation D and width sigma. */
export function pilePair(p, c, D, sigma, { z = 0, from, marker = 'stone' } = {}) {
  const prof = V.profileAt(D, sigma); const r = sizeDisparity({ D, sigma });
  return [
    heap(`${p}-heap`, (x) => prof((x - c) / U) / 1.5, c - 2.8 * U, c + 2.8 * U, BASE, HH * 1.5, z, { g: 900, from }),
    ...funnelUp(`${p}-fL`, [c - (D / 2) * U, BASE + 1.75, z], { from }), ...funnelUp(`${p}-fR`, [c + (D / 2) * U, BASE + 1.75, z], { from }),
    // the funnels are clipped by their rims to an iron rail behind them, on two posts on the table; they slide as D changes
    ...gantry(`${p}-gantry`, c, z, { from }),
    { ...plotFn(`${p}-cv`, (x) => prof(x), { o: [c - 2.8 * U, BASE, z + 0.45], w: 5.6 * U, h: HH, xr: [-2.8, 2.8], yr: [0, 1], from }), float: 'the plotted profile of the two heaps, drawn in front of the sand' },
    ...r.peaks.map((x, k) => ({ id: `${p}-mk${k}`, kind: 'slab', material: marker, channel: 2, pos: [c + x * U, BASE + HH * prof(x) + 0.12, z + 0.45], size: [0.12, 0.2, 0.12], g: 20, float: 'a marker on a summit of the plotted profile', ...(from !== undefined ? { from } : {}) })),
  ];
}
const mergeOrNot = set('mn', (l) => {
  const out = [floor('mn-floor'), { id: 'mn-table', kind: 'slab', material: 'stone', channel: 1, tint: '#3a332c', pos: [0, FLOOR_Y + 0.16, 0], size: [10.6, 0.3, 1.8], g: 160, k: 0.4 }];
  for (let k = 0; k < 16; k += 1) out.push({ id: `mn-st${k}`, kind: 'slab', material: 'stone', channel: 1, tint: k % 2 ? '#5a5048' : '#25211d', pos: [-5 + 0.66 * k + 0.33, BASE - 0.005, 0.7], size: [0.62, 0.02, 0.4], g: 12 });
  out.push(...pilePair('mnL', CX[0], dLarge(l), SIG[0]));
  out.push(...pilePair('mnR', CX[1], 1.5, SIG[1], { marker: 'glass' }));
  out.push({ ...txt('large scale, σ = 1', [CX[0] - 0.45, BASE - 0.12, 1.0], { h: 0.18, ink: 'gold', font: 'serif' }), id: 'mn-tL' });
  out.push({ ...txt('small scale, σ = 0.5', [CX[1] + 0.5, BASE - 0.12, 1.0], { h: 0.18, ink: 'gold', font: 'serif' }), id: 'mn-tR' });
  out.push(...slateOn('mn-sl', [0, 1.75, -0.7], [
    'f(x) = e^(−(x−a)²/2σ²) + e^(−(x+a)²/2σ²)',
    'f is even, so f′(0) = 0',
    'f″(0) = 2·e^(−a²/2σ²)·(a² − σ²)/σ⁴',
    'one summit ⇔ a < σ ⇔ D < 2σ',
    `D = 1.5: σ = 1 → ${sgn(f2(V.BIG.curvature))} · σ = 0.5 → +${f2(V.SMALL.curvature)}`,
    `two summits at ±${f3(V.SMALL.peaks[1])}`,
  ], { h: 0.16, from: 1, froms: [1, 2, 3, 4, 5, 6], floorY: BASE - 0.01 }));
  out.push(...slateOn('mn-sp', [3.9, 0.55, -0.3], ['Phase 2: ±0.75'], { h: 0.15, from: 6, w: 1.9, floorY: BASE - 0.01 }));
  out.push({ ...strike('mn-strike', [3.9, 0.55, -0.3 + 0.07 + 0.02], 'Phase 2: ±0.75', 0.15, { from: 6 }) });
  return out;
}, (l, end) => [
  lab('stripes', 'the map under the heaps: left and right eye columns', [0, BASE + 0.05, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('D', `D now: ${f2(dLarge(l))} (2σ = ${f2(V.LIMIT_BIG)})`, [CX[0], BASE + 2.25, 0], { tone: 'gold', size: 'sm', alpha: win(l, 18.4, 19.0, 23.6, 24.2) }),
  lab('one', 'one summit: one complex cell wins, the eyes fuse', [CX[0], BASE + 2.25, 0], { tone: 'gold', size: 'xs', alpha: win(l, 24.4, 25.0, 30.8, 31.2) }),
  lab('two', 'two summits: two cells win and rival', [CX[1], BASE + 1.85, 0], { tone: 'ember', size: 'xs', alpha: end(27.4) }),
  lab('brk', 'the analogy breaks: sand cones are not Gaussians; the threshold D < 2σ is for Gaussians', [0, FLOOR_Y - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
]);

// =============================================== rivalry ====================================================================
const HX = [-1.7, 1.7]; const GXs = [-3.2, 3.2];
/** A grouping's activity smoothed over 0.3 s (the toy's 18 Hz flicker would make the fire stutter). */
const smooth = (tr, key, t) => { let a = 0; for (let k = -3; k <= 3; k += 1) a += traceAt(tr, key, Math.max(0, t + 0.05 * k)); return a / 7; };
let maxB = 0;
const peakB = () => { if (!maxB) { const tr = V.TRACE(); for (let t = 0; t < 29.5; t += 0.05) maxB = Math.max(maxB, smooth(tr, 'bV', t), smooth(tr, 'bH', t)); } return maxB; };
const ONE = rivalryGate(1, { A: 0.4, lambda: 3 });
/** One hearth alone: its gate relaxes from 1 toward z* with rate A + lambda S, then holds. */
const oneZ = (t) => ONE.z + (1 - ONE.z) * Math.exp(-t / ONE.tau);
/** Model seconds shown at scene time l: real time from 4.8 s. */
export const riverTime = (l) => Math.min(29.5, Math.max(0, l - 4.8));
const rivalry = set('rv', (l) => {
  const tr = V.TRACE(); const t = riverTime(l); const single = l >= 27.0;
  const bV = single ? 1 : smooth(tr, 'bV', t) / peakB(); const bH = single ? 0 : smooth(tr, 'bH', t) / peakB();
  const zV = single ? oneZ(l - 27.0) : traceAt(tr, 'zV', t); const zH = single ? 1 : traceAt(tr, 'zH', t);
  const burnV = single ? 0.45 + 0.5 * oneZ(l - 27.0) : 0.12 + 0.88 * bV; const burnH = single ? 0 : 0.12 + 0.88 * bH;
  const winner = bV >= bH ? 0 : 1;
  const out = [
    floor('rv-floor'),
    ...hearth('rv-hV', [HX[0], FLOOR_Y, 0], 'V', burnV),
    ...hearth('rv-hH', [HX[1], FLOOR_Y, 0], 'H', burnH),
    ...gauge('rv-gV', [GXs[0], FLOOR_Y + 0.05, 0.2], zV, { h: 1.3 }),
    ...gauge('rv-gH', [GXs[1], FLOOR_Y + 0.05, 0.2], zH, { h: 1.3 }),
    { ...txt('z (fuel)', [GXs[0], FLOOR_Y + 1.6, 0.3], { h: 0.18, ink: 'gold', font: 'serif' }), id: 'rv-zl' },
    { ...txt('z (fuel)', [GXs[1], FLOOR_Y + 1.6, 0.3], { h: 0.18, ink: 'gold', font: 'serif' }), id: 'rv-zr' },
    { ...trail('smoke', [[HX[winner], FLOOR_Y + 1.5, 0], [HX[winner] * 0.5, 0.2, -0.4], [0, 0.55, -0.8]], { g: 160, jitter: 0.12 }), id: 'rv-draught' },
  ];
  // the two slates stand on the ledges of one wooden shelf behind the hearths
  const gw = 5.4; const aH = 3 * 0.16 * 1.6 + 0.35; const tH = 2 * 0.14 * 1.6 + 0.35;
  out.push(...woodShelf('rv-shelf', { x: [-gw / 2, gw / 2], ys: [1.05 - tH / 2, 2.5 - aH / 2], z: -0.9, d: 0.14, top: 2.5 + aH / 2 - 0.08, floorY: FT, from: 2 }));
  out.push(...slateOn('rv-sl', [0, 2.5, -0.9], [
    'dz/dt = ε(1 − z) − λ·S·z',
    `z* = ε/(ε + λS): ${f3(V.GATE1.z)} (S = 1) · ${f3(V.GATE2.z)} (S = 2)`,
    `S·z* = ${f3(V.GATE1.T)} · ${f3(V.GATE2.T)} → ε/λ = ${f3(V.GATE1.saturation)}`,
  ], { h: 0.16, from: 2, froms: [2, 3, 3], w: gw - 0.1, stand: false }));
  out.push(...slateOn('rv-ty', [0, 1.05, -0.9], [`our toy: ${f2(V.RIV.meanDominance)} s per phase, ${V.RIV.phases.length} phases in 30 s`, `head start 0.01 · without it: ${V.RIV_NOBIAS.switches.length} switches`], { h: 0.14, from: 4, froms: [4, 5], to: 6, w: 4.0, stand: false }));
  return out;
}, (l, end) => [
  lab('t', `toy time ${f2(riverTime(l))} s`, [3.2, 1.6, 0], { tone: 'light', size: 'xs', alpha: win(l, 18.2, 18.8, 26.4, 26.8) }),
  lab('eps', 'ε = 0.1, λ = 1 for the worked gate', [0, 1.95, -0.6], { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('one', 'one hearth alone: the gate settles and the fire holds', [HX[0], FLOOR_Y + 2.4, 0], { tone: 'gold', size: 'xs', alpha: end(27.4) }),
  lab('brk', 'the analogy breaks: fire stands for invisible boundaries; what we see is the surface behind the winning hearth, and fuel recovers, unlike wood', [0, FLOOR_Y - 0.25, 1.4], { tone: 'dim', size: 'xs', alpha: win(l, 22.8, 23.4, 26.4, 26.8) }),
]);

// =============================================== coda =======================================================================
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...lanternOn('cd-L', [-0.8, FLOOR_Y, 0.8]), ...lanternOn('cd-R', [0.8, FLOOR_Y, 0.8]),
  block('cd-table', 0, -0.6, BASE - 0.01, 3.9, 1.0, { tint: '#3a332c' }),
  ...pilePair('cd', 0, 1.5, 1, { z: -0.6 }),
  ...hearth('cd-h0', [-3.0, FLOOR_Y, -0.4], 'V', 0.4 + 0.4 * ease((l - 7.6) / 2)),
  ...hearth('cd-h1', [3.0, FLOOR_Y, -0.4], 'H', 0.8 - 0.4 * ease((l - 7.6) / 2)),
], (l, end) => [
  lab('fg', 'Figure and Ground', [0, 2.2, -0.6], { tone: 'gold', size: 'sm', alpha: end(0.8) }),
]);

export const SETS2 = Object.freeze({ 'chalk-line': chalkLine, 'merge-or-not': mergeOrNot, rivalry, coda });
export { clamp01, cloud };
