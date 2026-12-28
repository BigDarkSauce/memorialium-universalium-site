/**
 * Station rf26 (book cmrbf): the numbers its two dives show, computed from the read-only cmrb cores timing.js and grid.js and the
 * station's js/core/cmrbf/rf26-film.js, rounded half up. Kept apart from ./rf26-values.js because training the timing spectrum
 * takes a few hundred milliseconds, which only the clocks-of-sand dive should pay. The spectral-timing parameters are ours (c20's:
 * 60 sites, rates 0.08 to 6 per second, five training trials); the grid-module ratio 1.42 is Stensola et al. 2012's, measured in
 * rats (15 animals), and the 20 cm stripe spacing and the gears' teeth are our examples.
 */
import * as T from '../../../../core/cmrb/timing.js';
import * as G from '../../../../core/cmrb/grid.js';
import * as F from '../../../../core/cmrbf/rf26-film.js';
import { fmt } from './rf26-values.js';

export { T, G, F, fmt };
const f2 = (x) => fmt(x, 2); const f3 = (x) => fmt(x, 3);

// ---- spectral timing (c20's parameters, ours) ---------------------------------------------------------------------------------------
export const ISIS = Object.freeze([1, 2, 3]);
export const WEBER = T.weberTable(ISIS);
export const WT = Object.freeze(WEBER.map((w) => Object.freeze({ isi: w.isi, peak: f3(w.peak), fwhm: f3(w.fwhm), ratio: f2(w.ratio), pct: fmt((100 * w.peak) / w.isi, 0) }))); // 0.942/0.526/0.56/94 · 1.880/0.975/0.52/94 · 2.769/1.277/0.46/92
export const SPEC = T.spectrum();
/** The sites the hourglasses stand for: eight of the sixty, from the fastest to the slowest. */
export const GLASS = Object.freeze([59, 51, 42, 34, 25, 17, 8, 0]);
export const PEAKS = Object.freeze(GLASS.map((i) => SPEC[i].peak));
const TRAIN = T.train({ isis: [1] }); const ZMAX = Math.max(...TRAIN.z);
/** How much each glass's site learned at an ISI of 1 s (z over the largest z of all sixty sites). */
export const WAX = Object.freeze(GLASS.map((i) => TRAIN.z[i] / ZMAX));
export const R1 = Object.freeze({ peak: TRAIN.peak, amp: TRAIN.amp, dt: TRAIN.dt });
/** The learned response R(t) after training at each ISI, sampled every 0.05 s to 4 s and scaled to its own peak. */
export const CURVES = Object.freeze(ISIS.map((isi) => { const tr = T.train({ isis: [isi] }); return Object.freeze(Array.from({ length: 81 }, (_, k) => T.valueAt(tr, 'R', 0.05 * k) / tr.amp)); }));
export const WIN = T.startWindow({ isi: 1 });
export const WINV = Object.freeze({ start: f3(WIN.start), end: f3(WIN.end) }); // 0.434, 1.719

// ---- space (grid.js; stripes 20 cm apart, our example) -------------------------------------------------------------------------------
export const S20 = 20;
export const HEX = f2(G.hexSpacing(S20)); // 23.09
export const DISTS = Object.freeze(F.nearestDistances(F.stripeCrossings(S20, [0, 60, 120], 120), 3).map((d) => f2(d))); // 23.09, 40.00, 46.19
export const SQUARE_D = Object.freeze(F.nearestDistances(F.stripeCrossings(S20, [0, 90], 120), 2).map((d) => f2(d))); // 20.00, 28.28
export const EN = G.coactivationEnergy(S20, 100); export const ENC = G.coactivationEnergy(S20, 100, { closed: true }); // 25/23 50/69 · 36/27 72/81
export const LCM = Object.freeze({ small: G.lcm(40, 50, 60), product: 40 * 50 * 60, gcds: [G.gcd(40, 50), G.gcd(50, 60), G.gcd(40, 60)], big: G.lcm(41, 53, 59), km: fmt(G.lcm(41, 53, 59) / 100000, 2), coprime: G.placePeriod([41, 53, 59]).coprime });
export const RATIO = 1.42; // Stensola et al. 2012 (rats): successive modules within an animal
export const MODULES = Object.freeze([0, 1, 2, 3].map((k) => fmt(40 * RATIO ** k, 1))); // 40.0, 56.8, 80.7, 114.5
export const SQRT2 = f3(Math.SQRT2); // 1.414
