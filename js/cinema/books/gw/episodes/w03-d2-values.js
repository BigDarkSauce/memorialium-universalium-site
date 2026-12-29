/** Dive w03d2: every number it shows, from js/core/gw/pipes.js. Runs are made once, at first use. */
import { tank, newPart, turnLag, straightLimit, lagEdge, swing } from '../../../../core/gw/pipes.js';
import { sigmaLag, pairs } from '../../../../core/gw/group.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const two = (v) => fmt(v, 2);
/** Of all that runs out (2 x) half comes back; the short pipe takes half a unit of time, the long one three. */
export const LEAK = Object.freeze({ a: 2, b: 1 }); export const LAG = Object.freeze({ short: 0.5, long: 3 }); export const FADE = 1; export const STOP = 4; export const FAR = 16;
export const TANK = Object.freeze(Object.fromEntries(Object.entries(LAG).map(([k, lag]) => [k, () => once(`t${k}`, () => tank({ ...LEAK, lag, T: STOP + 1 }))])));
export const LINK = Object.freeze(Object.fromEntries(Object.entries(LAG).map(([k, lag]) => [k, () => once(`l${k}`, () => newPart({ ...LEAK, u: FADE, lag, T: FAR + 1 }))])));
export const sigma = (k) => sigmaLag({ ...LEAK, u: FADE, lag: LAG[k] });
/** With own loops: what each of three senders gives in the end by the law (the common shares), by the straight-line system, and where the links began. */
export const Q = Object.freeze([0.5, 0.3, 0.2]); export const BEFORE = Object.freeze([[0.7, 0.2, 0.1], [0.35, 0.45, 0.2], [0.2, 0.3, 0.5]]); export const RINGS = Object.freeze([0, 1, 2].map((j) => straightLimit(Q, j)));
/** Without own loops, with a long pipe: the shares of three tanks. */
const START = { x0: [0.4, 0.33, 0.27], Z0: pairs(1.2, 1, 0.8) }; export const FAST = 3;
export const SWING = Object.freeze({ calm: () => once('s3', () => swing({ ...LEAK, u: FAST, lag: 3, ...START, T: 30 })), wild: () => once('s6', () => swing({ ...LEAK, u: FAST, lag: 6, ...START, T: 90 })) });
export const EDGE = lagEdge({ ...LEAK, u: FAST, n: 3 });
export const N = Object.freeze({ short: () => two(TANK.short().at(STOP)), long: () => two(TANK.long().at(STOP)), stays: () => two(LINK.short().at(FAR)), goes: () => two(LINK.long().at(FAR)), turn: two(turnLag({ ...LEAK, u: FADE })), edge: two(EDGE), sShort: two(sigma('short')), sLong: two(sigma('long')) });
