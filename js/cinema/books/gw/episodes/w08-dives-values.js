/** Dives w08d1 and w08d2: every number they show and every run they draw, from js/core/gw. Runs are made once, at first use. */
import { lessons, race, fibreFor } from '../../../../core/gw/espalier.js';
import { RULE, chain, level, wait } from '../../../../core/gw/beacons.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const r2 = (v) => fmt(v, 2);
/** A film's own clock: [film second, moment of the run] pairs, straight in between. */
export const clock = (l, keys) => { let i = 0; while (i < keys.length - 2 && l >= keys[i + 1][0]) i += 1; const [[a, x], [b, y]] = [keys[i], keys[i + 1]]; return x + (y - x) * Math.max(0, Math.min(1, (l - a) / (b - a))); };

/* w08d1. Ten lessons with both inputs or with one; the race at lag 0.3 with 0.15 for a tree's answer. */
export const LESSON = Object.freeze({ both: () => once('both', () => lessons()), water: () => once('water', () => lessons({ c: 0 })), vine: () => once('vine', () => lessons({ m: 0 })) });
export const RACE = race(); export const LAG = 0.3; export const CELL = 0.15; export const THETA = 1.5; export const WAY = 1.1; export const LONG = fibreFor(LAG, THETA, WAY); export const SHORT = fibreFor(LAG, THETA, WAY / 2);
/** Mean lengths of parallel fibres in the rat, millimetres, lowest and highest third of their layer (Pichitpornchai and others 1994). */
export const RAT = Object.freeze({ low: 4.2, top: 4.7 });

/* w08d2. A hundred hills. */
export const HILLS = 100; export const SEEN = 0.3; export const TEN = Object.freeze(Array.from({ length: 11 }, (_, i) => 10 * i));
const run = (k, o) => once(k, () => chain({ m: HILLS, ...o }));
export const share = (v) => run(`s${v}`, { v }); export const full = (v) => run(`f${v}`, { v, rule: RULE.full(SEEN) });
export const steep = (v, { start = 1, wobble = 0, seed = 8 } = {}) => run(`g${v},${start},${wobble},${seed}`, { v, start, wobble, seed, rule: RULE.graded() }); export const gentle = (v) => run(`h${v}`, { v, rule: RULE.graded({ n: 1 }) });
export { level, wait };
