/** Dives w06d1 to w06d3: every number they show, from js/core/gw. Runs are made once, at first use. */
import { S69, S70, links, overlaps, peakOf } from '../../../../core/gw/list.js';
import { rivals, futureField, heardAt, ends, crossing, best } from '../../../../core/gw/overlap.js';
import { rehearse, passes, gain } from '../../../../core/gw/rehearse.js';
import { fmt } from '../../../../core/cmrb/round.js';

const cache = new Map(); const once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); }; const range = (n) => Array.from({ length: n }, (_, i) => i);
export const r2 = (v) => fmt(v, 2); export const r3 = (v) => fmt(v, 3); export const r4 = (v) => fmt(v, 4);

/* w06d1. Matches: burning time over pace. Then the study's setting of 1969 (a ramp, fading 1/2, lag 1), no threshold, a long rest. */
export const SPAN = 2.55; export const PACE = Object.freeze({ quick: 0.75, slow: 1.875 });
export const MEET = () => once('meet', () => { const F = overlaps({ ...S69, L: 8 }); return range(8).map((i) => (i === 3 ? null : { word: i + 1, d: i - 3, v: F[i - 3] })); });
export const WORDS = 7; const SEVEN = { ...S69, L: WORDS };
export const PILES = () => once('piles', () => range(WORDS - 1).map((i) => rivals(SEVEN, i + 1))); export const STRENGTH = () => once('strength', () => links(SEVEN));
export const sorted = (i) => { const p = PILES()[i]; return [...p.past.map((b) => ({ ...b, past: true })), ...p.future.map((b) => ({ ...b, past: false }))].sort((a, b) => (Math.abs(b.v - a.v) < 1e-9 ? a.d - b.d : b.v - a.v)); };
/** The slip: a half-sine pulse, fading 1, six words, the first link. */
export const SLIP = Object.freeze({ a: 1, lam: 0.5, tau: 1, L: 6 }); export const FIELD = (m) => once(`field${m}`, () => futureField(SLIP, 1, m)); export const GIVES = (m) => once(`gives${m}`, () => [3, 4, 5, 6].filter((k) => k <= m).map((k) => ({ k, v: heardAt(SLIP, 1, k, m) })));

/* w06d2. The setting of 1971 (a flat pulse of height 1), six words. */
export const SIX = Object.freeze({ ...S70, L: 6 }); export const PEAK = peakOf(S70); export const CROSS = () => once('cross', () => crossing(SIX)); export const BEST = () => once('best', () => best(SIX).G); export const HIGH = 0.25;
export const STATIONS = () => once('stations', () => [0, CROSS(), BEST(), HIGH].map((G) => ({ G, ...ends({ ...SIX, G }) })));
/** 41 thresholds from 0 up to 0.34: for the curve and the jars that follow it. */
/** By what factor each layer of the last link is thinner than its partner, without a threshold: one lag of fading. */
export const THIN = Math.exp(-S70.a * S70.tau);
export const TOP_G = 0.34; export const SWEEP = () => once('sweep', () => range(41).map((i) => ({ G: (TOP_G * i) / 40, ...ends({ ...SIX, G: (TOP_G * i) / 40 }) })));
export const swept = (u) => { const s = SWEEP(); const t = Math.max(0, Math.min(1, u)) * 40; const i = Math.min(39, Math.floor(t)); const f = t - i; const mix = (a, b) => a + (b - a) * f; return { G: TOP_G * u, ratio: mix(s[i].ratio, s[i + 1].ratio), first: s[i].first.map((v, k) => mix(v, s[i + 1].first[k])), last: s[i].last.map((v, k) => mix(v, s[i + 1].last[k])) }; };

/* w06d3. Seven paces for five letters; ten words rehearsed with a long rest, new, and with two links known beforehand. */
export const PACES = Object.freeze([0, 0.25, 0.5, 1, 2, 4, 8]); export const GAIN = (w) => once(`gain${w}`, () => gain(w));
export const LEVEL = 0.3; export const KNOWN = Object.freeze([5, 6]); const TEN = { L: 10, trials: 13 };
export const NEW = () => once('new', () => passes(rehearse(TEN), LEVEL)); export const RUN = () => once('run', () => passes(rehearse({ ...TEN, known: KNOWN }), LEVEL));
/** Links seven and eight, right behind the known run, after five trials, with slow and with fast fading. */
export const BEHIND = (a) => once(`behind${a}`, () => rehearse({ L: 10, trials: 5, a, known: KNOWN })[4].slice(6, 8));
