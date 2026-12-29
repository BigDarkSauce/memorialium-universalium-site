/** Dive w04d1: every number it shows, from js/core/gw/mutual.js and js/core/gw/shares.js. Runs are made once, at first use. */
import { BASE, safeMark, exactEdge, grow, places, restOf } from '../../../../core/gw/mutual.js';
import { star, sharesOf, gapOf } from '../../../../core/gw/shares.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const { round, floor, min, max, log } = Math; const total = (a) => a.reduce((p, q) => p + q, 0);
export const two = (v) => fmt(v, 2);
export const SAFE = safeMark('free'); export const EDGE = exactEdge('free'); export const UNDER = 0.95 * EDGE; export const OVER = 1.05 * EDGE;
/** Scene 1: warm until WARM, then cold until half the clover is gone. */
export const WARM = 4; export const HALF = log(2) / BASE.u; export const HEAT = 0.7;
export const LOOP = () => once('loop', () => grow({ S: (t) => (t < WARM - 1e-9 ? HEAT : 0), x0: 3, z0: 6, T: WARM + HALF }));
/** Scene 2: one step under the exact edge and one above it. Bees are drawn on a scale of their own, one for two units. */
export const LONG = 51.6; export const BEE = 0.5;
export const PLOT = Object.freeze({ under: () => once('under', () => grow({ S: UNDER, z0: 6, T: LONG })), over: () => once('over', () => grow({ S: OVER, z0: 6, T: LONG })) });
/** Runs of the three plots, sampled: at(t) -> { x: [..], z: [..] }. */
function plots(o, T, h = 0.02) { const list = []; star({ law: 'ratio', a: 1, b: 1, v: 1, h, T, ...o, each: (t, x, z) => list.push({ x, z }) }); return { T, at: (t) => { const f = max(0, min(list.length - 1, t / h)); const i = min(list.length - 2, floor(f)); const w = f - i; const mix = (k) => list[i][k].map((v, j) => v + w * (list[i + 1][k][j] - v)); return { x: mix('x'), z: mix('z') }; } }; }
/** Scene 3: twenty heads in three plots; the keeper's hives stand 5, 3, 2. The totals start at their own rest, so only the parts move while it is warm. */
export const HIVES = Object.freeze([5, 3, 2]); const SHARE = HIVES.map((n) => n / 10); const DAY = Object.freeze({ u: 0.3, S: 1, I: 1 }); const X = DAY.S + DAY.I; const Z = (DAY.S * X) / DAY.u;
export const PRACTICE = 30; export const COLD = log(2) / DAY.u; export const FIRST = Object.freeze([4, 6, 10]);
export const PARTS = () => once('parts', () => { const r = plots({ u: DAY.u, theta: SHARE, light: () => DAY.I, signal: (t) => (t < PRACTICE - 1e-9 ? DAY.S : 0), x0: SHARE.map((p) => p * X), z0: FIRST.map((n) => (n / 20) * Z) }, PRACTICE + COLD); return { at: (t) => { const w = r.at(t); return { x: w.x, z: w.z.map((v) => (v * 20) / Z) }; } }; });
/** Scene 4: clover that never dies, one warm day, the keeper's bees standing by for ever. */
export const ZERO_HIVES = Object.freeze([6, 3, 1]); const GOAL = ZERO_HIVES.map((n) => n / 10); export const DAYS = 60;
export const ZERO = () => once('zero', () => { const r = plots({ u: 0, theta: GOAL, light: () => 1, signal: (t) => (t < 1 - 1e-9 ? 1.5 : 0), x0: [0.1, 0.1, 0.1], z0: [1, 1, 1] }, DAYS); return { at: (t) => { const w = r.at(t); return { x: w.x, z: w.z.map((v) => v * 7), parts: sharesOf(w.z), gap: gapOf(sharesOf(w.z), GOAL) }; } }; });
/** Scene 5: a hive with twenty bees. */
export const BEES = 20; export const HOT = 3 * EDGE; export const HOTTER = 10 * EDGE; export const FULL = 60;
export const ROOM = Object.freeze({ hot: () => once('hot', () => places({ S: HOT, z0: 0.5, T: FULL })), hotter: () => once('hotter', () => places({ S: HOTTER, x0: restOf(HOT).x, z0: restOf(HOT).z, T: FULL })) });
export const OUT = round(BEES * restOf(HOT).x);
/** Heads on the bed of scene 5: four for one unit of the trace while S is HOT. */
export const HEADS = 4;
export const N = Object.freeze({ safe: fmt(SAFE, 1), edge: fmt(EDGE, 1), under: fmt(UNDER, 3), over: fmt(OVER, 3), hot: fmt(HOT, 1), hotter: fmt(HOTTER, 0), gap: () => two(ZERO().at(DAYS).gap), stop: () => ZERO().at(DAYS).parts.map(two) });
