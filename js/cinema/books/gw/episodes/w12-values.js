/** Film w12 (book gw): every number it shows and every run it draws, computed by js/core/gw/quench.js. The woods and the settings are ours. */
import { fmt } from '../../../../core/cmrb/round.js';
import * as Q from '../../../../core/gw/quench.js';

export { Q };
/** A number as the film writes it: .15, not 0.15. */
export const num = (v, d = 2) => { const s = fmt(v, d); return Number(s) === 0 ? '0' : s.replace(/^0\./, '.'); };
export const SAPLING = 0.15;
const R = (start, T = 20, o) => Q.run(start, T, o);
/** The woods: the sapling is first in each; then its neighbours. */
export const LOW = R([SAPLING, 0.16, 0.17]);
export const TALL = R([SAPLING, 0.35, 0.44]);
export const TALLER = R([0.21, 0.35, 0.44]);
export const SMALLTREES = Object.freeze([0.03, 0.02, 0.015, 0.025, 0.01]);
export const NOISY = Object.freeze([0.2, 0.16, ...SMALLTREES]);
export const STRAIGHT = R(NOISY, 20, { straight: true });
export const BENT = R(NOISY, 20);
export const PATTERN = Object.freeze([0.125, 0.213, 0.662]);
export const RICH = R(PATTERN.map((v) => v * 0.95), 30);
export const POOR = R(PATTERN.map((v) => v * 0.285), 30);
export const MARK = Q.mark();
export const FULL = Q.full();
export const BED = Object.freeze({ Xs: Object.freeze(Array.from({ length: 11 }, (_, i) => 0.15 + 0.0145 * i)), Ts: Object.freeze([0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) });
export const SPROUTS = Q.bed(BED.Xs, BED.Ts);
export const UNDER = (() => { const u = Q.underTheLine(); return Object.freeze({ all: u.length, lived: u.filter(Boolean).length }); })();
/** The hold: `count` more neighbours of height `height` beside the low wood. */
export const holdStart = ({ height, count }) => [...LOW.start, ...Array.from({ length: Math.round(count) }, () => Math.round(height * 100) / 100)];
const RUNS = new Map();
export const holdRun = (st) => { const s = holdStart(st); const k = s.join(); if (!RUNS.has(k)) RUNS.set(k, { run: R(s, 40), fate: Q.fate(s), share: Q.shares(s)[0] }); return RUNS.get(k); };
