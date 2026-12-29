/** Dives w09d1 and w09d2: every number they show and every run they draw, from js/core/gw. Runs are made once, at first use. */
import { run, onset, sideAt } from '../../../../core/gw/brake.js';
import { lastOver, limitTime, netIn, channelParts, roof, gate, arrive, even } from '../../../../core/gw/twotanks.js';
import { GATE, rimsOf, spill, worst, boards, slots, band, streams, accepts, blend } from '../../../../core/gw/weirs.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const r2 = (v) => fmt(v, 2);
/** A film's own clock: [film second, moment of the run] pairs, straight in between. */
export const clock = (l, keys) => { let i = 0; while (i < keys.length - 2 && l >= keys[i + 1][0]) i += 1; const [[a, x], [b, y]] = [keys[i], keys[i + 1]]; return x + (y - x) * Math.max(0, Math.min(1, (l - a) / (b - a))); };

/* w09d1. The circuit of the film above, and a second one in which the spell gets shorter. */
export const P = Object.freeze({ a: 1, g: 1.25, b: 1, d: 1.5, G: 0.4, Om: 0.3, s: 0.8 }); export const Q = Object.freeze({ a: 0.8, g: 1.1, b: 3, d: 1.25, G: 0.4, Om: 0.3, s: 0.9 });
export const STEADY = 1.5; export const POURS = Object.freeze([0.7, 1, 1.5]); export const POURS2 = Object.freeze([0.5, 1, 1.8]);
export const level = (p, I, t) => (t > 0 ? sideAt(p, I, t) : 0); export const brakeLevel = (p, I, t) => (t > p.s ? ((p.d * I) / p.g) * (1 - Math.exp(-p.g * (t - p.s))) : 0);
export const spell = (p, I) => once(`s${p.a},${I}`, () => ({ S: onset(p, I), T: lastOver(p, I) })); export const LIMIT = Object.freeze({ S: P.s, T: limitTime(P) });
/** A pour that grows, but more and more slowly. */
export const GROWS = (t) => (t > 0 ? 0.6 + 0.9 * (1 - Math.exp(-t)) : 0); const H = 0.01; const FAR = 14;
export const grown = () => once('grown', () => { const q = run({ ...P, I: GROWS, T: FAR, h: H }); return { ...q, J: netIn(P, GROWS, q) }; });
export const read = (a, t) => a[Math.max(0, Math.min(a.length - 1, Math.round(t / H)))];
/* The flap: half of the brook's level counts, its board stands at 0.25, the flap wakes at 1. In the second trough all of it counts. */
export const FLAP = Object.freeze({ share: 0.5, theta: 0.3, eps: 0.05, eta: 1, kappa: 1, G: 1 }); export const FLAT = Object.freeze({ ...FLAP, share: 1 }); export const TOPS = Object.freeze([0.9, 1.4, 2]);
export { channelParts, roof };
/* Two jars that race for their marks. */
export const RACE = Object.freeze({ la: 1, nu: 1, tau: 0.4, eta: 1, kappa: 1.5, Om: 0.4, G: 0.6 }); export const EVEN = even(RACE); export const RUNS = Object.freeze([0.8, 1.6, EVEN, 2.2]); export { gate, arrive };

/* w09d2. */
export { GATE, boards, slots, band, streams, accepts }; export const EPS = 0.05; export const RIMS = Object.freeze(rimsOf(GATE.theta, EPS)); export const RIVAL = Object.freeze(worst(GATE.theta)); export const lost = (shares) => spill(shares, RIMS);
export const BRIGHT = 1.25; export const TOPSUM = [0, 1, 2].reduce((s, i) => s + band(i, BRIGHT)[1], 0);
export const PICTURES = Object.freeze([Object.freeze([0.6, 0.3, 0.1]), Object.freeze([0.1, 0.3, 0.6])]); export const PULLS = Object.freeze([0.6, 0.3]); export const LIGHT = 1.5; export const BLEND = blend(PICTURES, PULLS, LIGHT);
/** A picture in which the first share is s and the rest is split as learned, three to two. */
export const withFirst = (s) => [s, (1 - s) * 0.6, (1 - s) * 0.4];
