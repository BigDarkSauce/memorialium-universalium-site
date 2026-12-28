/**
 * Film w06 (book gw): every number it shows, computed by js/core/gw/list.js with the two settings of the study's check g01b
 * (S70: a rectangular pulse; S69: a ramp, for the short lists).
 */
import { fmt } from '../../../../core/cmrb/round.js';
import * as K from '../../../../core/gw/list.js';

export const num = (v, d = 2) => fmt(v, d);
export const TEN = 10; const GRID = 0.0025;
/** The water level on the grid the film computes at. */
export const level = (G) => Math.round(G / GRID) * GRID;
export const ten = (G) => K.links({ ...K.S70, L: TEN, G: level(G) });
export const PEAK = K.peakOf(K.S70);
export const SHORT = Object.freeze({ three: Object.freeze(K.links({ ...K.S69, L: 3 })), five: Object.freeze(K.links({ ...K.S69, L: 5 })) });

/** The whole machine after 40 rounds, eight words, for seven pauses between rounds (js/core/gw/list.js practice; the film's test runs it again). */
export const PAUSES = Object.freeze([
  [12, [0.4394, 0.3947, 0.3798, 0.3774, 0.3860, 0.4120, 0.4876]], [6, [0.4255, 0.3871, 0.3737, 0.3710, 0.3784, 0.4019, 0.4715]], [4, [0.4046, 0.3748, 0.3639, 0.3613, 0.3668, 0.3861, 0.4450]],
  [3, [0.3878, 0.3641, 0.3557, 0.3534, 0.3575, 0.3730, 0.4213]], [2, [0.3662, 0.3504, 0.3453, 0.3438, 0.3463, 0.3563, 0.3872]], [1.5, [0.3522, 0.3424, 0.3394, 0.3385, 0.3400, 0.3459, 0.3637]], [1, [0.3333, 0.3328, 0.3326, 0.3325, 0.3326, 0.3329, 0.3328]],
].map(([rest, y]) => Object.freeze({ rest, y: Object.freeze(y) })));
/** The bridge between two computed pauses: u from 0 (the longest) to 1 (none to speak of). */
export function pausedAt(u) { const p = Math.max(0, Math.min(1, u)) * (PAUSES.length - 1); const i = Math.min(PAUSES.length - 2, Math.floor(p)); const f = p - i; return PAUSES[i].y.map((v, k) => v + f * (PAUSES[i + 1].y[k] - v)); }

/** First span against last: above 1 the first is the stronger. */
export const firstToLast = (G) => { const y = ten(G); return y[0] / y.at(-1); };
/** The level at which first and last are equal, by halving. */
export const EQUAL = (() => { const q = (G) => { const y = K.links({ ...K.S70, L: TEN, G }); return y[0] / y.at(-1); }; let lo = 0.01; let hi = 0.06; for (let i = 0; i < 16; i += 1) { const m = (lo + hi) / 2; if (q(m) < 1) lo = m; else hi = m; } return (lo + hi) / 2; })();
export const BEST = 0.12; export const NOTHING = 0.36;

export const holdLinks = ({ words, pause, water }) => K.links({ ...K.S70, L: words, G: water, rest: pause });
