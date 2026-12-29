/** Film w13 (book gw): every number it shows, computed from js/core/gw/weights.js. The weights, the decay and the starts are ours. */
import * as W from '../../../../core/gw/weights.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { W };
export const num = (v, d = 2) => { const s = fmt(v, d); return Number(s) === 0 ? '0' : s.replace(/^(-?)0\./, '$1.'); };
export const A = 0.1; export const B = Object.freeze([1, 1.2]); const { straight, square } = W.SIGNALS;
export const LAW = Object.freeze({ straight: Object.freeze({ A, B, f: straight }), square: Object.freeze({ A, B, f: square }) });
export const FIRST = 0.3; export const STARTS = Object.freeze([0.2, 0.24, 0.249, 0.251, 0.26, 0.3]);
/** The products weight x start of the two. */
export const products = (s2, b = B) => [b[0] * FIRST, b[1] * s2];
export const EDGE = (B[0] * FIRST) / B[1];

/** The races shown, each until the loser is too small to see. */
export const RUN = Object.freeze({
  straight: W.trace([FIRST, 0.2], 30, LAW.straight), rise: W.trace([FIRST, 0.24], 17, LAW.square),
  below: W.trace([FIRST, 0.249], 22, LAW.square), above: W.trace([FIRST, 0.251], 20, LAW.square),
});
export const PASSED = W.changes([FIRST, 0.2], 30, LAW.straight)[0].t;

/** Forty random pairs under the squared signal; pairs whose products are within 2 % of each other are left out (they need very long). */
export const PAIRS = Object.freeze((() => {
  let a = 1975; const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; const out = [];
  while (out.length < 40) { const b = [0.8 + 0.8 * r(), 0.8 + 0.8 * r()]; const x = [0.15 + 0.3 * r(), 0.15 + 0.3 * r()]; const q = (b[1] * x[1]) / (b[0] * x[0]); if (Math.abs(q - 1) < 0.02) continue; const left = W.left(W.race(x, 150, { A: 0.05, B: b, f: square, h: 0.05 })); out.push(Object.freeze({ b, x, q, left })); }
  return out;
})());
export const PAIRS_RIGHT = PAIRS.filter((p) => p.left.length === 1 && p.left[0] === (p.q > 1 ? 2 : 1)).length;

/** Three with a straight signal: the lead in size goes to a heavier one twice. */
export const B3 = Object.freeze([1, 1.2, 1.4]); export const START3 = Object.freeze([0.3, 0.12, 0.002]); export const LAW3 = Object.freeze({ A, B: B3, f: straight });
export const THREE = W.trace(START3, 50, LAW3); export const SWAPS = Object.freeze(W.changes(START3, 50, LAW3));

/** Two at rest side by side, and one breath either way. */
export const REST = W.sideBySide({ A, B })[0]; export const BREATH = 0.001;
export const TIPPED = Object.freeze({ up: W.trace([REST.x[0] + BREATH, REST.x[1]], 24, LAW.square), down: W.trace([REST.x[0] - BREATH, REST.x[1]], 24, LAW.square) });

/** One place no better than another, then the ice pushed up: the second start at .26. */
export const LIFT = Object.freeze({ s2: 0.26, before: [1, 1], after: B, run: W.trace([FIRST, 0.26], 16, LAW.square) });
/** Many in places alike, by the same rule: the largest is left. */
export const MANY = W.trace([0.3, 0.2, 0.17, 0.23], 20, { A, B: [1, 1, 1, 1], f: square });

// ---- the hold -----------------------------------------------------------------------------------------------------------------------------------
const cache = new Map(); export const HOLD_T = Object.freeze({ straight: 36, square: 28 });
/** The race of a setting; at the exact tie both stay (r is 1 and stays 1; a computer's rounding would tip it only later). */
export function holdRun({ s2, signal }) { const key = `${s2} ${signal}`; if (!cache.has(key)) { const run = W.trace([FIRST, s2], HOLD_T[signal], LAW[signal]); cache.set(key, Object.freeze({ run, left: W.left(run.end) })); } return cache.get(key); }
