/** Dive w02d3: every number it shows, from js/core/gw/envelope.js: four senders, three receivers, the shares of the first receiver. Runs are made once. */
import { crowd, leaders } from '../../../../core/gw/envelope.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const LINE = 0.5; const THETA = [LINE, 0.3, 0.2]; const split = (v) => [v, 0.6 * (1 - v), 0.4 * (1 - v)];
export const START = Object.freeze({ X: 0.28, y: [0.92, 0.34, 0.2, 0.08] });
const law = (o = {}) => { const y = o.y ?? START.y; return crowd({ theta: THETA, x0: split(START.X), z0: y.map((v) => split(v)), A: -1, C: 1, B: [0.12, 0.12, 0.12, 0.12], D: [-0.5, -0.35, -0.8, -0.6], E: [0.3, 0.3, 0.5, 0.4], T: 60, h: 0.02, ...o }); };
export const OUT = 0.6; const only = (list, k, v) => list.map((x, j) => (j === k ? v : x)); const E = [0.3, 0.3, 0.5, 0.4]; const D = [-0.5, -0.35, -0.8, -0.6]; const B = [0.12, 0.12, 0.12, 0.12];
export const RUN = Object.freeze({
  all: () => once('all', () => law()),
  skew: () => once('skew', () => law({ skew: [-0.7, 0, 0] })),
  dark: () => once('dark', () => law({ C: (t) => (t < OUT ? 1 : 0) })),
  stops: () => once('stops', () => law({ B: only(B, 3, 0), D: only(D, 3, 0), E: only(E, 3, 0) })),
  old: () => once('old', () => law({ B: only(B, 0, 0.3), D: only(D, 0, 0), E: only(E, 0, 0) })),
  lead: () => once('lead', () => law({ y: [0.92, 0.78, 0.2, 0.08], D: [-1.1, -0.25, -0.8, -0.6], E: [0.9, 0.2, 0.5, 0.4] })),
});
export const ends = (name) => RUN[name]().at(60); export const two = (v) => fmt(v, 2);
export const N = Object.freeze({ line: two(LINE), skew: two(ends('skew').X), dark: two(ends('dark').X), stops: two(ends('stops').y[3]), old: two(ends('old').X) });
/** When the second sender takes the lead from the first. */
export const SWAP = (() => leaders(RUN.lead())[1].from)();
