/** Dive w03d3: every number it shows, from js/core/gw/furrows.js. Runs are made once, at first use. */
import { ring, rightShare, silence, counterpart, mirrorRun, LAW } from '../../../../core/gw/furrows.js';
import { partsOf } from '../../../../core/gw/group.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const two = (v) => fmt(v, 2);
/** Three lines from one point, and what silence leaves of them. */
export const THREE = Object.freeze([0.74, 0.21, 0.05]); export const WORN = 1 / 3; export const worn = (w) => silence(THREE, 1 + (WORN - 1) * w); export const shares = (c) => partsOf(c);
export const STEPS = 18; export const RING = Object.freeze({ all: () => once('all', () => ring({ start: 'all', lags: STEPS })), wave: () => once('wave', () => ring({ start: (i) => i, lags: STEPS })) });
export const FIRST = LAW.strong; export const share = (k, t) => rightShare(RING[k]().at(t));
/** How far each plough has gone by step t, 0..1 of the busiest one's whole way: the running sum of (signal arriving) x (target active). */
const work = (k) => once(`w${k}`, () => { const { send } = RING[k](); const h = 0.05; const sum = [[0, 0, 0, 0, 0]]; for (let m = 0; m < STEPS / h; m += 1) { const t = m * h; const a = send(0, t - 1); sum.push(sum[m].map((v, i) => v + h * a * send(i + 1, t))); } const top = Math.max(...sum.at(-1)); return (t) => sum[Math.min(sum.length - 1, Math.round(t / h))].map((v) => v / top); });
export const ploughed = (k, t) => work(k)(t); export const active = (k, t) => [0, 1, 2, 3, 4, 5].map((i) => RING[k]().send(i, t) > 0.2);
export const MIRROR = Object.freeze({ even: () => once('m1', () => mirrorRun()), uneven: () => once('m2', () => mirrorRun({ loss: 2 })) }); export const opposite = (c) => counterpart([c])[0];
export const GAP = () => once('gap', () => { const { h, run, other } = MIRROR.uneven(); let [best, at] = [0, 0]; run.forEach((y, m) => { const g = Math.abs(1 - y[2] - other[m][2]); if (g > best) [best, at] = [g, m * h]; }); return { gap: best, at }; });
export const N = Object.freeze({ first: () => two(share('wave', 0)), all: () => two(share('all', STEPS)), wave: () => two(share('wave', STEPS)), depth: two(FIRST), left: () => two(RING.wave().at(STEPS)[0]), miss: () => two(GAP().gap) });
