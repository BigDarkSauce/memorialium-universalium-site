/**
 * The proofs of the dives w07d1 and w07d2 (pure). A finite run is a test, not a proof: each says over how many settings it was run. Every check takes its
 * premise as an argument, so the tests can remove it and see the check fail.
 */
import { P } from '../../../dive-kit.js';
import { one, parts, blend, old, jar, rows, upright } from '../../../../core/gw/plumbing.js';
import { drill, scatter, duet, loop } from '../../../../core/gw/troupes.js';
import { play, playError } from '../../../../core/gw/avalanche.js';
import { gap } from '../../../../core/gw/recall.js';
import { every } from './w01-dkit.js';
import { STILLS } from './w07-dives-values.js';

const range = (n) => Array.from({ length: n }, (_, i) => i); const grid = (...lists) => lists.reduce((a, l) => a.flatMap((x) => l.map((y) => [...x, y])), [[]]); const { abs, exp, max, min } = Math;
const err = (m) => playError(play(m), m.xi)[0];

/** The closed level of a leaking trough against small steps of x' = -a x + S. */
export const leakCheck = (leaks = true) => every(grid([0.4, 1.1, 2], [0.3, 0.55, 1], [0.2, 0.7, 1.6]), ([a, len, t]) => { const h = 1e-4; let x = 0; for (let k = 0; k < Math.round(t / h); k += 1) x += h * (-(leaks ? a : 0) * x + ((k + 0.5) * h < len ? 1 : 0)); const y = one(t, { a, len }); return abs(x - y) < 2e-4 || `${x} for ${y}`; });
/** Three equal pours one step apart: when the third ends, the old part is (r + r^2) / (1 + r + r^2), r = exp(-a); behind walls the third picture is exact. */
export const wallCheck = (apart = true) => every(grid([0.3, 0.6, 1.1, 1.8, 2.5, 4], [0.2, 0.35, 0.55, 0.8]), ([a, len]) => { const L = parts(range(3).map((k) => ({ k, at: k, len })), STILLS, 2 + len, { a }); const r = exp(-a); const o = old(L, 2); const seen = blend(apart ? L.map((v) => [v[2]]) : L); return (abs(o - (r + r * r) / (1 + r + r * r)) < 1e-9 && gap(seen, STILLS[2]) < 1e-9) || `old ${o}, off by ${gap(seen, STILLS[2])}`; });
/** The jar in small steps: it keeps still until it is full, then gives everything in a shorter and stronger pour, as the closed form says. */
export const jarCheck = (bend = true) => every(grid([0.2, 0.35, 0.5], [1.4, 2, 3], [0.6, 0.8, 0.95], [1, 1.5]), ([trickle, len, part, rush]) => {
  const full = trickle * len * part; const J = jar({ trickle, len, full, rush }); const h = 2e-4; let v = 0; let on = false; let start = null; let end = null; for (let k = 0; k < (len + 6) / h && end === null; k += 1) { const t = k * h; if (t < len) v += h * trickle; if (!on && (v >= full || !bend) && v > 0) { on = true; start = t; } if (on) { v -= h * rush; if (v <= 0) end = t; } }
  return (abs(start - J.at) < 2e-3 && abs(end - start - J.len) < 6e-3 && J.len < len && J.rate > trickle) || `pours from ${start} to ${end}, not ${J.at} for ${J.len}`; });
/** Rows whose gates open together keep the proportions of every picture at every moment. */
export const rowCheck = (together = true) => every(grid([0, 1, 2], [0.1, 0.4, 0.9, 1.7], [0.6, 1.1, 2]), ([k, t, a]) => { const s = blend(rows(STILLS, together ? [0, 0, 0] : [0, 0, 0.3], k, t + (together ? 0 : 0.35), { a }).map((v) => [v])); return gap(s, STILLS[k]) < 1e-9 || `${s}`; });
/** The cup between two pipes hears both; at every depth the second comes later by the time between the two calls, if both pipes are alike. */
export const uprightCheck = (alike = true) => every(grid([0, 1, 2, 3], [0.2, 0.7, 1.3], [0.5, 1]), ([r, d, step]) => { const first = (m) => { for (let t = 0; t < 12; t += 1e-3) if (upright([0, d], r, t, { step: m && !alike ? step * 1.3 + 0.1 : step, a: 0.2, len: 0.5 })[1][m] > 0) return t; return NaN; }; const v = first(1) - first(0); return abs(v - d) < 3e-3 || `${v} for ${d}`; });
export const D1 = Object.freeze({
  'w07d1.one': P('in 27 cases the closed level meets small steps', () => leakCheck()),
  'w07d1.walls': P('in 24 cases old water is as computed, and walls keep the third picture exact', () => wallCheck()),
  'w07d1.jar': P('in 54 cases a jar in small steps pours when and as long as computed', () => jarCheck()),
  'w07d1.rows': P('in 36 cases rows started together keep the picture', () => rowCheck()),
  'w07d1.upright': P('in 24 cases the middle cup hears both pipes, apart by the time between the calls', () => uprightCheck()),
});

/** 24 series of late starts, each spread over three steps: every one ends with a larger error than starts on time. */
export const scatterCheck = (spread = 3) => { const base = err(drill({})); return every(range(24).map((i) => 100 + i), (seed) => { const e = err(drill({ starts: scatter(12, spread, seed) })); return e > base + 1e-3 || `${e} against ${base}`; }); };
/** A second start in every lesson: a larger error for 24 delays from 0.8 to 5.4 steps. */
export const againCheck = (second = true) => { const base = err(drill({})); return every(range(24).map((i) => 0.8 + 0.2 * i), (d) => { const e = err(drill({ second: second ? d : 0 })); return e > base + 1e-3 || `${e} against ${base}`; }); };
/** Two opposite pictures: together the two shares come nearer in every show, by turns each keeps its own within 0.01. */
export const duetCheck = (together = true) => every(grid([0.6, 0.7, 0.8, 0.9], [0.05, 0.1, 0.2], [4, 8]), ([first, u, times]) => { const D = duet({ together, first, u, times }).map(([p, q]) => p - q); const T = duet({ together: false, first, u, times }).at(-1); return (D.every((v, i) => !i || v < D[i - 1] - 1e-4) && abs(T[0] - first) < 0.01 && abs(T[1] - 1 + first) < 0.01) || `${D.map((v) => v.toFixed(3))}`; });
/** Growth and decay both nought: another movement changes nothing; with them the same lessons move the shares by more than 0.05. */
export const reflexCheck = (frozen = true) => every(grid([0.05, 0.4], [1, 2], [1, 4, 12], [0.5, 1]), ([low, xi, trials, b]) => { const n = 8 / xi; const first = range(n).map((k) => range(4).map((i) => (i === k % 4 ? 1 : low))); const pattern = (t) => { const v = first[n - 1 - max(0, min(n - 1, Math.floor(t / xi)))]; const s = v.reduce((x, y) => x + y, 0); return v.map((q) => q / s); }; const o = { xi, trials, b, first, pattern }; const far = (m) => max(...m.days.at(-1).map((d, k) => gap(d, m.days[0][k]))); const still = far(drill({ ...o, frozen })); return (still < 1e-12 && far(drill({ ...o, frozen: false })) > 0.05) || `moved ${still}`; });
/** With a brake every round keeps a pause after forty rounds; the same loops without it lose the pause. */
export const loopCheck = (brake = true) => every(grid([6, 8, 10, 12], [2, 4], [0.7, 0.8, 0.9]), ([gain, cap, hush]) => { const w = loop({ gain, cap, hush: brake ? hush : 0 }).at(-1).wide; const free = loop({ gain, cap }).at(-1).wide; return (w > 0.05 && w < 0.6 && free === 1) || `up for ${w}, without the brake ${free}`; });
export const D2 = Object.freeze({
  'w07d2.scatter': P('in 24 series of late starts the error is larger than on time', () => scatterCheck()),
  'w07d2.again': P('for 24 delays of a second start the error is larger than with one', () => againCheck()),
  'w07d2.two': P('in 24 cases two troupes at once grow alike, and by turns do not', () => duetCheck()),
  'w07d2.reflex': P('in 24 cases fixed links stay, and the same lessons move free ones', () => reflexCheck()),
  'w07d2.loop': P('in 24 loops a brake keeps the pause that is lost without it', () => loopCheck()),
});
