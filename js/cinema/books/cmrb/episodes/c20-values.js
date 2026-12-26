/**
 * Station c20 (book cmrb), "Adaptively timed learning": every number the main film and its hold show, computed once from
 * js/core/cmrb (timing, c20-gates). The laws are the book's (Figs 15.7, 15.9, 15.11, 15.13); every parameter is ours
 * (timing.js PARAMS: A = B = I_CS = 1, n = 8, K = 0.3, C = 0.01, D = 40, E = 30, 60 sites at rates 0.08 to 6 per second, a
 * 0.05 s US, five training trials, RK4 with dt = 0.001 s), so each computing scene carries a model badge. The dives compute
 * their own extra runs (c20-d1.js ... c20-d4.js) so that this module stays light to load.
 */
import { fmt } from '../../../../core/cmrb/round.js';
import { PARAMS, rates, site, spectrum, train, weberTable, valueAt, startWindow } from '../../../../core/cmrb/timing.js';
import { cerebellum } from '../../../../core/cmrb/c20-gates.js';

const dash = (s) => s.replace('-', '−');
export const f1 = (x) => dash(fmt(x, 1));
export const f2 = (x) => dash(fmt(x, 2));
export const f3 = (x) => dash(fmt(x, 3));
export const f4 = (x) => dash(fmt(x, 4));
export const f0 = (x) => fmt(x, 0);
export const list = (xs, f = f3) => xs.map(f).join(', ');
export { PARAMS, valueAt, site, train };

export const MODEL = 'our parameters: A = B = I = 1, n = 8, K = 0.3, C = 0.01, D = 40, E = 30, 60 rates 0.08 to 6 per s, 5 trials';

// ---- the spectrum: every sixth site, no learning (ch15.D.3) -------------------------------------------------------------
export const RATES = rates();
export const SPEC = spectrum();
/** Ten sites drawn as hourglasses, wheels or blocks: every sixth of the sixty, slow to fast. */
export const PICK = Object.freeze([0, 6, 12, 18, 24, 30, 36, 42, 48, 54]);
export const TEN = Object.freeze(PICK.map((i) => SPEC[i]));
/** Five shown in the table: slow, middle and fast. */
export const FIVE = Object.freeze([0, 12, 24, 36, 54].map((i) => SPEC[i]));

// ---- the Weber law of the trained sum (ch15.E.2) -------------------------------------------------------------------------
export const ISIS = Object.freeze([0.25, 0.4, 0.8, 1.6, 3]);
export const WEBER = weberTable(ISIS);
export const RUNS = Object.freeze(ISIS.map((isi) => train({ isis: [isi] })));
export const TWO = train({ isis: [0.4, 1.2] });
export const TWO_PEAKS = TWO.maxima;
export const RUN04 = RUNS[1];
export const R02 = valueAt(RUN04, 'R', 0.2);

// ---- START's protected window (ch15.G-H) [toy] ---------------------------------------------------------------------------
export const START_ISI = 0.8;
export const WIN = startWindow({ isi: START_ISI });
export const PROBES = Object.freeze([
  Object.freeze({ t: 0.5, what: 'early parcel: seen and eaten', parcel: true }),
  Object.freeze({ t: 0.6, what: 'no parcel yet: expected, no bark', parcel: false }),
  Object.freeze({ t: 1.6, what: 'no parcel when due: unexpected, bark', parcel: false }),
].map((p) => Object.freeze({ ...p, ...WIN.at(p.t) })));

// ---- the cerebellar gate (ch15.J) [toy] ----------------------------------------------------------------------------------
export const CB_ISI = 0.5;
export const CB = cerebellum({ isi: CB_ISI });
export const CB_ABL = cerebellum({ isi: CB_ISI, ablated: true });
/** LTD at each of the ten drawn sites after training at 0.5 s: the learned weight z_i of that site (largest = most worn). */
export const CB_RUN = train({ isis: [CB_ISI] });
export const CB_Z = Object.freeze(PICK.map((i) => CB_RUN.z[i]));
export const CB_ZMAX = Math.max(...CB_RUN.z);

/** A trained run's R at time t (s), and a sampled curve over [0, T]. */
export const R = (run, t) => valueAt(run, 'R', t);
export const curveOf = (run, key, T, n = 64) => Array.from({ length: n + 1 }, (_, k) => [(T * k) / n, valueAt(run, key, (T * k) / n)]);
