/**
 * Six plans for an avalanche, as plumbing (pure; for the dive "Six fountains from one pipe" of the book gw). Study: docs/rebuild/grossberg-study/phase3/p1970b.md E
 * (Studies Appl. Math. 49, 1970, section 9). A place of the grid is a basin that is poured into and leaks: x' = -a x + y S. Pours are flat pulses, so every level is
 * a closed form.
 *
 *   one(t, { len, a })                     the level t after a pour of rate 1 began, that lasts len
 *   parts(pours, frames, l, o)             pours: [{ k, at, len, strong? }...], frames[k][i]: the share of place i in still k -> levels[i][k]: what still k has left standing in place i
 *   blend(levels)                          the shares of the places, all water together ; old(levels, k): the part of all water that did not come from still k
 *   jar({ trickle, len, full, rush })      a jar with a bent pipe: silent until it is full, then empty in one rush -> { at, len, rate } or null (never full)
 *   rows(frames, starts, k, t, o)          plan E: row i is served by its own channel, begun at starts[i] ; the levels in column k, a time t after the column's due moment
 *   upright(starts, r, t, o)               plan F: two standing pipes, places left, between and right at depth r -> [[from pipe 1, from pipe 2] for each place]
 *   PLANS                                  one line of wiring for each of the six
 */
import { sharesOf } from './recall.js';

const { exp, max, min } = Math; const range = (n) => Array.from({ length: n }, (_, i) => i);
export const LAW = Object.freeze({ a: 1.1, len: 0.55 });
export function one(t, { a = LAW.a, len = LAW.len } = {}) { if (t <= 0) return 0; const on = min(t, len); return ((1 - exp(-a * on)) / a) * exp(-a * max(0, t - len)); }
export const parts = (pours, frames, l, o = {}) => frames[0].map((_, i) => frames.map((f, k) => pours.reduce((s, p) => s + (p.k === k ? f[i] * (p.strong ?? 1) * one(l - p.at, { a: o.a, len: p.len }) : 0), 0)));
const sum = (v) => v.reduce((s, q) => s + q, 0);
export const blend = (levels) => sharesOf(levels.map(sum));
export const old = (levels, k) => { const all = sum(levels.map(sum)); return all > 0 ? 1 - sum(levels.map((v) => v[k])) / all : 0; };

export function jar({ trickle, len, full, rush }) {
  if (!(rush > trickle)) throw new RangeError('the bent pipe must carry more than the trickle'); if (!(trickle * len >= full)) return null;
  const at = full / trickle; const both = full / (rush - trickle); const left = len - at; const dur = left >= both ? both : (full + trickle * left) / rush; return { at, len: dur, rate: rush };
}

export const rows = (frames, starts, k, t, o = {}) => frames[k].map((y, i) => y * one(t - starts[i], o));
export const upright = (starts, r, t, { step = 1, ...o } = {}) => { const from = starts.map((s) => (s === null ? 0 : one(t - s - r * step, o))); return [[from[0], 0], [from[0], from[1]], [0, from[1]]]; };

export const PLANS = Object.freeze({
  A: Object.freeze({ relay: false, copies: false }), B: Object.freeze({ relay: false, copies: true }), C: Object.freeze({ relay: true, copies: false }), D: Object.freeze({ relay: true, copies: true }),
  E: Object.freeze({ rows: 'one channel to each row' }), F: Object.freeze({ upright: 'standing pipes with spouts to both sides' }),
});
export const stations = (n = 3) => range(n);
