/** Film w08 (book gw): every number it shows, computed by js/core/gw/fibres.js or worked out from the published measurements named here. */
import { fmt } from '../../../../core/cmrb/round.js';
import * as F from '../../../../core/gw/fibres.js';

export const num = (v, d = 2) => fmt(v, d);
/** A number as it is said: no idle noughts (0.5, 2, 1.33). */
export const said = (v, d = 2) => String(Number(fmt(v, d)));
export const L = F.LENGTHS;
export const V1 = 2; export const K1 = 0.5; // one speed for all; speed in proportion to length
export const RAGGED = Object.freeze(F.arrivals(L, F.oneSpeed(V1)));
export const SPLASH = Object.freeze(F.arrivals(L, F.byLength(K1)));
export const TOGETHER = 1 / K1;

export const PICTURE = Object.freeze([0.5, 0.3, 0.2]); export const WIDTHS = Object.freeze([1, 2, 3]);
export const TWO = Object.freeze({ widths: Object.freeze([2, 1]), theta: Object.freeze([0.5, 0.5]) });
export const THREE = Object.freeze({ widths: WIDTHS, theta: PICTURE });
const end = (o, rule) => { const e = F.settled({ ...o, learn: F.LEARN[rule] }); return Object.freeze({ z: Object.freeze(e.z), shares: Object.freeze(e.shares) }); };
export const TWICE = end(TWO, 'multiplied'); export const FAIR = end(TWO, 'divided');
export const WRONG = end(THREE, 'multiplied'); export const RIGHT = end(THREE, 'divided');
/** Two sources and three receivers run for 400 units (computed once, when it is asked for). */
let crowd = null;
export const crowdRun = () => { crowd ??= Object.freeze({ divided: F.network({ ...F.CROWD, learn: F.LEARN.divided }), multiplied: F.network({ ...F.CROWD, learn: F.LEARN.multiplied }) }); return crowd; };
export const CROWD_SAID = Object.freeze(['0.531', '0.263', '0.206']); // held against crowdRun by the film's test

/** Many moments: fibres of length 1 to 10 at speed theta L, a listener at distance 2. */
export const MANY = Object.freeze({ theta: 0.5, M: 10, d: 2 });
export const lags = () => Array.from({ length: MANY.M }, (_, i) => F.lagAt(i + 1, MANY.d, MANY.theta));

/** Rats, 1993 (Sugihara, Lang, Llinas): two bundles of climbing fibres, their lengths and the speeds the authors worked out. */
export const RAT = Object.freeze([Object.freeze({ mm: 8.3, speed: 2.37 }), Object.freeze({ mm: 15.8, speed: 4.22 })]);
export const RAT_MS = Object.freeze(RAT.map((r) => r.mm / r.speed));
/** Cats, 1995 (Aggelopoulos, Duke, Edgley): one speed, about 6.6 metres a second, fits. The rat's two lengths at that one speed. */
export const CAT = 6.6; export const CAT_MS = Object.freeze(RAT.map((r) => r.mm / CAT));
