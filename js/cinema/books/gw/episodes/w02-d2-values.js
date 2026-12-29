/** Dive w02d2: every number it shows, from js/core/gw/wells.js (and the circuit NET of js/core/gw/brake.js). Runs are made once, at first use. */
import { poured, leak, duel } from '../../../../core/gw/wells.js';
import { NET } from '../../../../core/gw/brake.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
/** Water in courses of stone; one course stands for a tenth of a unit of strength in the first three scenes. */
export const FIRST = Object.freeze([5, 3, 2]); export const DEEP = Object.freeze([5, 3, 12]);
export const share = (z) => poured(z, 1); export const free = (z, s = WHISPER) => poured(z, s, { law: 'free' });
export const WHISPER = 0.1; export const two = (v) => fmt(v, 2); export const one = (v) => fmt(v, 1);
/** The second place was never asked for: it starts with three courses (0.3) and is fed by its own pour. */
export const FED = Object.freeze({ units: 60, s: 0.1 }); export const fed = (t) => 10 * once('leak', () => leak({ z0: FIRST[1] / 10, s: FED.s, T: FED.units })).at(t); export const GROWN = one(fed(FED.units));
/** Behind a sill: levels in courses, what spills is s (level - SILL). */
export const SILL = 5; export const S = 0.5; export const LOUD = 4; export const spill = (z, s = S) => poured(z, s, { law: 'sill', sill: SILL });
export const LEVEL = Object.freeze({ low: [4, 2], lone: [9, 4], late: [9, 7], same: [9, 9] }); export const MARK_AT = NET.GE;
export const B_FROM = 1.6;
export const RUN = Object.freeze({
  lone: () => once('lone', () => duel({ ...NET, I: [spill(LEVEL.lone)[0], (t) => (t < B_FROM ? 0 : spill(LEVEL.late)[1])], T: 8 })),
  same: () => once('same', () => duel({ ...NET, I: spill(LEVEL.same), T: 8 })),
  loud: () => once('loud', () => duel({ ...NET, I: spill(LEVEL.same, S * LOUD), T: 2 })),
});
export const PEAK = (() => { let v = null; return () => { v ??= (() => { const r = RUN.loud(); let m = 0; r.X[0].forEach((x, i) => { if (x > r.X[0][m]) m = i; }); return m * r.h; })(); return v; }; })();
export const SUM = one(spill(LEVEL.late).reduce((p, q) => p + q, 0));
