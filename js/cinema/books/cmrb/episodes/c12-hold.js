/**
 * Film c12 (book cmrb): the station's hold, at the end of the regimes scene (plan section 4, c12 "Hold"). Two dunes: the
 * learner sets the flash separation L, the kernel width K and the model time t of the toy weights (x0 = e^(−t/τ),
 * xL = 1 − e^(−t/τ), τ = 100 ms). Below L = 2K one summit slides continuously from flash to flash; past it a saddle opens
 * and the summit leaps (K = 1, L = 2.5: from 0.15 to 2.35 at equal heights); the midpoint is reached at τ ln 2 whatever L
 * and K. Every number is computed by js/core/cmrb/gwave.js.
 */
import * as V from './c12-values.js';
import { FY, ridge, gw, needle } from './c12-kit.js';
import { kernel } from '../../../../core/cmrb/gwave.js';

const { f2, ms } = V;
const W = V.W;
const X0 = -1.4; const S = 1.25; const SCALE = 1.1; const Y0 = FY + 0.05;

/** Everything the hold shows for a state { L, K, t } (t in ms). */
export function holdState(s) {
  const tm = Math.max(1e-4, s.t / 1000); const { x0, xL } = W.toyWeights(tm, V.TAU);
  const p = W.peak(s.L, s.K, xL / x0); const regime = W.regime(s.L, s.K);
  return { x0, xL, p, regime, leap: W.leap(s.L, s.K), speed: W.toyMidSpeed(s.L, s.K, V.TAU) };
}

export const DUNE_HOLD = Object.freeze({
  id: 'two-dunes',
  title: 'Your turn: two dunes',
  goal: 'Scrub the time with the dunes close, then push them past twice their width and watch the summit leap.',
  start: Object.freeze({ L: 1.5, K: 1, t: 40 }),
  camera: Object.freeze({ pos: [0.6, 1.4, 9.4], look: [0.6, -0.6, 0], phone: Object.freeze({ look: [0.5, -0.6, 0.2], span: 6.2 }) }),
  dials: Object.freeze([
    Object.freeze({ id: 'L', label: 'flash separation L', min: 0.5, max: 3, step: 0.1 }),
    Object.freeze({ id: 'K', label: 'kernel width K', min: 0.5, max: 1.5, step: 0.1 }),
    Object.freeze({ id: 't', label: 'model time t', min: 0, max: 200, step: 5, unit: 'ms' }),
  ]),
  judge: (s) => {
    const h = holdState(s);
    if (h.regime !== 'leaps') return { won: false, say: `L = ${f2(s.L)} ≤ 2K = ${f2(2 * s.K)}: one summit glides. Push L past 2K.` };
    return { won: true, say: `L = ${f2(s.L)} > 2K = ${f2(2 * s.K)}: a saddle; the summit leaps from ${f2(h.leap.from)} to ${f2(h.leap.to)}.` };
  },
  readout: (s) => {
    const h = holdState(s);
    const tail = h.regime === 'travels' ? `midpoint speed ${f2(h.speed)} K/s` : h.regime === 'leaps' ? `leap ${f2(h.leap.from)} → ${f2(h.leap.to)}` : 'critical: infinite midpoint speed';
    return `t = ${s.t} ms: summit at w = ${f2(h.p.w)} · midpoint at ${ms(V.T_HALF)} ms · ${tail}`;
  },
  layout: (s, prev, mix) => {
    const L = prev.L + (s.L - prev.L) * mix; const K = prev.K + (s.K - prev.K) * mix; const t = prev.t + (s.t - prev.t) * mix;
    const tm = Math.max(1e-4, t / 1000); const { x0, xL } = W.toyWeights(tm, V.TAU); const p = W.peak(L, K, xL / x0);
    const w0 = -2.2; const w1 = Math.max(L, 2) + 2.2;
    const out = [
      ridge('hd-ridge', gw(x0, xL, L, K), { w0, w1, x0: X0, s: S, y0: Y0, scale: SCALE, z: 0.2, thick: 0.035 }),
      ridge('hd-c0', (w) => x0 * kernel(w, K), { w0, w1, x0: X0, s: S, y0: Y0, scale: SCALE, z: 0.1, mat: 'chalk', thick: 0.014 }),
      ridge('hd-cL', (w) => xL * kernel(w - L, K), { w0, w1, x0: X0, s: S, y0: Y0, scale: SCALE, z: 0.1, mat: 'chalk', thick: 0.014 }),
      ...needle('hd-n', X0 + p.w * S, { x0: X0 + w0 * S, x1: X0 + w1 * S, z: 0.6 }),
      { id: 'hd-top', kind: 'spheres', material: 'gold', channel: 3, radius: 0.07, points: [[X0 + p.w * S, Y0 + W.Gw(p.w, x0, xL, L, K) * SCALE + 0.06, 0.2]] },
      { id: 'hd-mid', kind: 'bar', material: 'chalk', channel: 2, a: [X0 + (L / 2) * S, Y0, 0.3], b: [X0 + (L / 2) * S, Y0 + 1.4, 0.3], thick: 0.01 },
      { id: 'hd-flash', kind: 'spheres', material: 'gold', channel: 2, tint: '#ff8a3a', radius: 0.1, points: [[X0, Y0 + 0.02, 0.5], [X0 + L * S, Y0 + 0.02, 0.5]] },
    ];
    if (p.saddle !== null) out.push({ id: 'hd-notch', kind: 'slab', material: 'stone', channel: 1, pos: [X0 + p.saddle * S, Y0 + W.Gw(p.saddle, x0, xL, L, K) * SCALE - 0.05, 0.2], rot: [0, 0, Math.PI / 4], size: [0.12, 0.12, 0.12] });
    return out;
  },
  labels: (s) => {
    const h = holdState(s);
    return [
      { id: 'hl', text: `L = ${f2(s.L)}, K = ${f2(s.K)}, 2K = ${f2(2 * s.K)}: ${h.regime === 'travels' ? 'one summit glides' : h.regime === 'leaps' ? 'a saddle: the summit must leap' : 'flat top: the critical case'}`, at: [0.6, 1.25, 0.3], tone: 'gold', size: 'sm' },
      { id: 'hw', text: `x0 = ${f2(h.x0)}, xL = ${f2(h.xL)} · summit w = ${f2(h.p.w)}`, at: [0.6, 0.85, 0.3], tone: 'light', size: 'xs' },
    ];
  },
});
