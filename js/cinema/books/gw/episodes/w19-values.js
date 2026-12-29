/** Film w19 (book gw): every number it shows, computed from js/core/gw/listorder.js. The example lists and all settings are ours. */
import * as L from '../../../../core/gw/listorder.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { L };
export const num = (v, d = 2) => { const s = fmt(v, d); return Number(s) === 0 ? '0' : s.replace(/^(-?)0\./, '$1.'); };
const ones = (n) => Array.from({ length: n }, () => 1);
const list = (u, S) => Object.freeze({ u, ...L.store(u, S) });

/** The whole kept at 1; every newcomer takes .3 of it. */
export const SHARE = list([1, 0.3, 0.3, 0.3, 0.3], ones(5));
/** Two rows to be read out. */
export const FALLING = Object.freeze([0.5, 0.3, 0.2]); export const RISING = Object.freeze([0.2, 0.3, 0.5]);
/** Were the two old gaps .49 and .21 given a factor each. */
export const APART = Object.freeze([0.3, 0.9].map((w, i) => Object.freeze({ w, from: SHARE.steps[2][i], to: w * SHARE.steps[2][i] })));

/** Equal newcomers under a ceiling: the paper's rule for the whole, our numbers. */
export const RULE = Object.freeze({ M: 8, theta: 0.8 });
export const EIGHT = list(ones(8), L.ceiling({ ...RULE, n: 8 }));
export const GAINS = Object.freeze(L.growths(EIGHT.S));
export const LOW = L.lowest(EIGHT.x).at; export const ORDER = Object.freeze(L.recall(EIGHT.x));

/** The paper's example rule for newcomers that weaken, with our settings: the row that turns twice. */
export const ODD_RULE = Object.freeze({ u1: 1, last: 0.1, phi: 0.6, M: 1.8, theta: 0.8, n: 14 });
export const ODD = list(L.entering(ODD_RULE), L.ceiling(ODD_RULE)); export const ODD_LOW = L.lowest(ODD.x).at;
/** The steps of whole / newcomer: the earlier of two neighbours is larger exactly when its step is above 1. */
const stepsOf = (o) => Object.freeze(L.growths(o.S.map((v, i) => v / o.u[i])));
export const EVEN_STEPS = stepsOf(EIGHT); export const ODD_STEPS = stepsOf(ODD);

// ---- the hold -----------------------------------------------------------------------------------------------------------------------------------
export const RINGS = 7;
export const holdRun = ({ M, theta }) => list(ones(RINGS), L.ceiling({ M, theta, n: RINGS }));
export const holdLow = (st) => L.lowest(holdRun(st).x);
