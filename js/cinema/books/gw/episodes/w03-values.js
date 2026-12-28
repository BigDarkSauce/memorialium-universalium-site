/**
 * Film w03 (book gw): every number it shows and every run it draws, computed by js/core/gw/group.js (settings from the study's
 * check g01c where named; the lesson, the rates of the two runs and the visitor's picture are ours).
 */
import { fmt } from '../../../../core/cmrb/round.js';
import * as G from '../../../../core/gw/group.js';

export const H = 0.05;
/** A run kept as a list, one entry every H units; at(t) reads it. */
function kept(T, go) { const list = []; let n = 0; go((t, X, Y) => { if (t >= n * H - 1e-9) { list.push({ X: [...X], Y: Y.map((r) => [...r]) }); n += 1; } }); return (t) => list[Math.max(0, Math.min(list.length - 1, Math.round(Math.min(t, T) / H)))]; }

/** The lesson: how full the bowls are and how the six channels are dug. No two shares are alike. */
export const LESSON = Object.freeze({ x0: Object.freeze([0.6, 0.3, 0.1]), Z0: G.pairs(0.6, 0.35, 0.1) });
export const OTHER = Object.freeze({ x0: Object.freeze([0.15, 0.25, 0.6]), Z0: G.pairs(0.12, 0.5, 0.3) });
/** Drift: leak and gain are equal, so the water neither grows nor shrinks, and only the wind is left in sigma. */
export const DRIFT = Object.freeze({ a: 1, b: 1, u: 0.5 }); export const LONG = 24;
/** Freeze: the leak is three times the gain. */
export const FREEZE = Object.freeze({ a: 3, b: 1, u: 1 });
export const SIG = Object.freeze({ drift: G.sigma(DRIFT), freeze: G.sigma(FREEZE) });
export const num = (v, d = 2) => fmt(v, d).replace('-', '−');

const run3 = (start, m, T) => kept(T, (each) => G.three({ ...start, b: m.b, s: G.sigma(m), T, h: 0.01, each }));
export const drift = run3(LESSON, DRIFT, LONG); export const drift2 = run3(OTHER, DRIFT, LONG); export const freeze = run3(LESSON, FREEZE, 8);
/** All the water at time t, the start being one. */
export const waterAt = (m, t) => Math.exp((m.b - m.a) * t);

/** What the frozen group moved, sender by sender, and what the theorem promises. */
const Y0 = G.rows(LESSON.Z0); const END = freeze(8).Y; const row = (j) => Math.max(...END[j].map((v, k) => Math.abs(v - Y0[j][k])));
export const BOUND = Object.freeze({ K: num((FREEZE.b * 1) / (4 * (0.35 + 0.1))), most: num(G.printedBound({ ...LESSON, b: FREEZE.b, s: SIG.freeze })[2]), moved: num(row(2)) });

/** Two bowls that also feed themselves, from two starts: each pair ends at one split of its own. */
export const PAIRS = Object.freeze([{ x0: [0.7, 0.3], Z0: [[0.6, 0.2], [0.2, 0.3]] }, { x0: [0.2, 0.8], Z0: [[0.1, 0.15], [0.15, 0.7]] }]);
export const PAIR_T = 24;
export const pairRun = PAIRS.map((p) => kept(PAIR_T, (each) => G.field({ ...p, ...DRIFT, loops: true, T: PAIR_T, each: (t, x, Z) => each(t, G.partsOf(x), G.rows(Z, true)) })));
export const PAIR_END = Object.freeze(pairRun.map((r) => num(r(PAIR_T).X[0])));

/** The visitor: a steady picture poured into an even group whose bowls also feed themselves. */
export const PICTURE = Object.freeze([0.5, 0.3, 0.2]); export const POUR_T = 24;
export const VISIT = Object.freeze({ a: 2, b: 1, u: 0.5 });
export const pour = kept(POUR_T, (each) => G.field({ x0: [1 / 3, 1 / 3, 1 / 3], Z0: [[0.3, 0.3, 0.3], [0.3, 0.3, 0.3], [0.3, 0.3, 0.3]], ...VISIT, input: PICTURE, loops: true, T: POUR_T, each: (t, x, Z) => each(t, x, G.rows(Z, true)) }));

/** A longer way round, leak 2 and gain 1 (check g01c): sigma without a lag and with ten units of lag, fading 0.5. */
export const LAG = Object.freeze({ none: G.sigmaLag({ a: 2, b: 1, u: 0.5, lag: 0 }), ten: G.sigmaLag({ a: 2, b: 1, u: 0.5, lag: 10 }) });

const seen = new Map();
/** The end of the group for one setting of the hold. */
export function holdEnd({ leak, gain, wind }) { const k = `${leak}|${gain}|${wind}`; if (!seen.has(k)) seen.set(k, G.endOf({ ...LESSON, a: leak, b: gain, u: wind })); return seen.get(k); }
