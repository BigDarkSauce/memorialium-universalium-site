/** Dive w03d4: every number it shows, from js/core/gw/hearth.js. Runs are made once, at first use. */
import { rests, burn, traceAt, total, PATTERNS } from '../../../../core/gw/hearth.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const four = (v) => fmt(v, 4); export const two = (v) => fmt(v, 2);
export const [LOW, HIGH] = rests(); export const STEP = 0.03;
export const RUN = Object.freeze({ cold: () => once('cold', () => burn({ from: 0, T: 40 })), upper: () => once('upper', () => burn({ from: 1, T: 40 })), under: () => once('under', () => burn({ from: 1 - STEP, T: 60 })), over: () => once('over', () => burn({ from: 1 + STEP, T: 40 })) });
/** How long the hotter fire takes to pass 1. */
export const AWAY = () => once('away', () => { const r = RUN.over(); let t = 0; while (r.at(t).x <= 1 && t < 40) t += 0.05; return t; });
/** The draught a fire draws: its trace, as a share of the trace that goes with the upper rest. */
export const draught = (z) => z / traceAt(HIGH); export const EQUATIONS = 8; export const LOST = 3; export const TOTALS = PATTERNS.map((p) => total(p));
export const N = Object.freeze({ low: four(LOW), high: four(HIGH), best: two(TOTALS[0]), even: two(TOTALS.at(-1)) });
