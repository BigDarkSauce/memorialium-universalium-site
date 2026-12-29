/** Dive w03d1: every number it shows, from js/core/gw/fold.js. Runs are made once, at first use. */
import { herd, passages, lane } from '../../../../core/gw/fold.js';
import { pairs } from '../../../../core/gw/group.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const pick = (list, h) => (t) => { const s = Math.max(0, Math.min(list.length - 1.000001, t / h)); const i = Math.floor(s); const u = s - i; const a = list[i]; const b = list[Math.min(list.length - 1, i + 1)]; return { across: a.across + u * (b.across - a.across), up: a.up + u * (b.up - a.up) }; };
/** Three bowls: how full they start, and what the links 1-2, 1-3, 2-3 were taught. Sheep j compares the two bowls other than j. */
export const START = Object.freeze({ x0: [0.57, 0.22, 0.42], Z0: pairs(0.23, 0.91, 0.52) }); export const NAMES = Object.freeze(['23', '13', '12']);
export const SIGMA = Object.freeze({ on: 1, off: -0.6 }); export const END = 40;
const run = (s, k) => once(k, () => { const r = herd({ ...START, b: 1, s, T: END }); return { paths: r.paths, at: r.paths.map((p) => pick(p, r.h)), did: r.paths.map((p) => passages(p)) }; });
export const RUN = Object.freeze({ on: () => run(SIGMA.on, 'on'), off: () => run(SIGMA.off, 'off') });
/** With loops: what the three links into bowl 1 give it (pegs), and bowl 1's share of the water (the sheep). */
const Z0 = [[0.7, 0.2, 0.1], [0.35, 0.45, 0.2], [0.2, 0.3, 0.5]]; const LEAN = [0.08, 0.6, 0.4]; export const TAUGHT = 0.8;
const own = (k, o) => once(k, () => { const r = lane({ x0: LEAN, Z0, b: 1, u: 0.6, T: 60, ...o }); return (t) => r.out[Math.max(0, Math.min(r.out.length - 1, Math.round(t / r.h)))]; });
export const LANE = Object.freeze({ own: () => own('own', { a: 1 }), light: () => own('light', { a: 2, input: [TAUGHT, 0.12, 0.08] }) });
export const two = (v) => fmt(v, 2); export const N = Object.freeze({ meet: () => two(LANE.own()(60).share), post: two(TAUGHT) });
