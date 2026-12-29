/**
 * From strengths and lines to answers: the field of 1964 (pure; for the dive "One garden, two listeners" of the book gw).
 * Study: docs/rebuild/grossberg-study, phase3/p1964a.md F, H, I, N; the settings are those of check/g01e.mjs.
 *   s_j' = al (1 - s_j)(what arrives + input) - be s_j ;  a line grows as gp (1 - c_ij) s_i(t - v) s_j and passes on its share c_ij / sum_k c_ik
 *
 *   field(o) -> { s, c }        Heun's method, one lag v, inputs ev: [{ t, i }]; c is a flat n x n list
 *   shareOf(c, n, i, j)         the share of line i -> j among all that leave i
 *   focus(s)                    1 for one active point, 0 when all are equal: 1 - H / log2 n
 *   availability(s, i)          s_i focus(s)
 *   needed(n, rival, mark)      the strength one point needs to have availability `mark` over n - 1 rivals
 *   lesson(n, trials, w, rest)  a list shown item by item; cue(c, n, evs) the best availabilities after a cue, lines held fixed
 *   correcting(o)               one cue, a wrong line that starts ahead, the right item shown each trial: [{ wrong, right, said }]
 *   pairsRun(o), listRun(o)     mean shares { forward, back } of neighbours after 12 rounds
 *   direct(w)                   three points of six: the line 1 -> 3 against the product of 1 -> 2 and 2 -> 3
 */
import { random } from './brake.js';

const range = (n) => Array.from({ length: n }, (_, i) => i); const sum = (a) => a.reduce((p, q) => p + q, 0); const mean = (a) => sum(a) / a.length;
export const BASE = Object.freeze({ al: 8, r: 0.05, be: 2, v: 0.5, gp: 0.001 });
const pulse = (x) => (x <= 0 || x > 7 ? 0 : 30 * x * Math.exp(-8 * x)); const SEED = 1e-4;

export function field({ n, al = 8, r = 0.05, be = 2, v = 0.5, gp = 0.001, h = 0.05, T, ev = [], c0, each }) {
  const L = Math.round(v / h); let s = new Float64Array(n); let c = c0 ? Float64Array.from(c0) : Float64Array.from({ length: n * n }, (_, k) => (k % (n + 1) ? SEED : 0)); const ring = range(L + 1).map(() => s);
  const input = (t) => { const o = new Float64Array(n); for (const e of ev) if (e.t < t && e.t > t - 8) o[e.i] += pulse(t - e.t); return o; };
  const rate = (S, C, late, In) => { const ds = new Float64Array(n); const dc = new Float64Array(n * n); const got = new Float64Array(n);
    for (let i = 0; i < n; i += 1) { let all = 0; for (let j = 0; j < n; j += 1) if (i !== j) all += C[i * n + j]; if (all <= 0) all = 1; for (let j = 0; j < n; j += 1) { if (i === j) continue; const k = i * n + j; got[j] += (r * late[i] * C[k]) / all; dc[k] = gp * (1 - C[k]) * late[i] * S[j]; } }
    for (let j = 0; j < n; j += 1) ds[j] = al * (1 - S[j]) * (got[j] + In[j]) - be * S[j]; return [ds, dc]; };
  each?.(0, s, c);
  for (let m = 0; m < Math.round(T / h); m += 1) { const t = m * h; const now = L ? ring[m % (L + 1)] : s; const [p, q] = rate(s, c, now, input(t)); const s1 = s.map((w, k) => w + h * p[k]); const c1 = c.map((w, k) => w + h * q[k]);
    const [p2, q2] = rate(s1, c1, L ? ring[(m + 1) % (L + 1)] : s1, input(t + h)); s = s.map((w, k) => w + (h * (p[k] + p2[k])) / 2); c = c.map((w, k) => w + (h * (q[k] + q2[k])) / 2); ring[m % (L + 1)] = s; each?.((m + 1) * h, s, c); }
  return { s, c };
}
export const shareOf = (c, n, i, j) => c[i * n + j] / (sum(range(n).map((k) => (k === i ? 0 : c[i * n + k]))) || 1);
export function focus(s) { const list = Array.from(s); const S = sum(list); if (S <= 0) return 0; return 1 + sum(list.map((q) => (q > 0 ? (q / S) * Math.log2(q / S) : 0))) / Math.log2(list.length); }
export const availability = (s, i) => s[i] * focus(s);
export function needed(n, rival, mark) { if (n < 2) throw new RangeError('at least one rival'); let a = rival; let b = 1e4; for (let k = 0; k < 80; k += 1) { const m = (a + b) / 2; if (availability([m, ...new Array(n - 1).fill(rival)], 0) >= mark) b = m; else a = m; } return b; }

export function lesson(n, trials, w, rest, o = BASE) {
  const ev = []; const ends = []; let t = 0.01; for (let q = 0; q < trials; q += 1) { for (let i = 0; i < n; i += 1) ev.push({ t: t + i * w, i }); t += (n - 1) * w + rest; ends.push(t - 0.02); }
  const lines = []; const { c } = field({ n, ...o, ev, T: t, each: (now, s, C) => { if (lines.length < trials && now >= ends[lines.length] - 1e-9) lines.push(Array.from(C)); } }); return { c, lines };
}
export function cue(c, n, evs, o = {}) { const best = new Array(n).fill(0); const from = o.from ?? 0; field({ n, ...BASE, ...o, gp: 0, c0: c, ev: evs, T: 5, each: (t, s) => { if (t < from) return; const f = focus(s); s.forEach((q, i) => { best[i] = Math.max(best[i], q * f); }); } }); return best; }

/** Points 0 the cue, 1 the right item, 2 the wrong one. The wrong one is said whenever its share is the larger, unless `talk` is false. */
export function correcting({ h1 = 0.7, w = 1.6, v = 0.3, r = 0.05, talk = true, trials = 80, start = 1.3 } = {}) {
  const n = 6; let c = Array.from({ length: n * n }, (_, k) => (k % (n + 1) ? SEED : 0)); c[2] = start * SEED; const out = [];
  for (let q = 0; q < trials; q += 1) { const wrong = shareOf(c, n, 0, 2); const right = shareOf(c, n, 0, 1); const said = talk && wrong > right; out.push({ wrong, right, said }); const ev = [{ t: 0.01, i: 0 }, { t: 0.01 + w, i: 1 }]; if (said) ev.push({ t: 0.01 + h1, i: 2 }); c = field({ n, ...BASE, al: 4, r, v, c0: c, ev, T: 8 }).c; }
  return out;
}
/** An order by random keys: the same in every engine, which a random comparison in sort is not. */
const shuffled = (n, rnd) => range(n).map((i) => [rnd(), i]).sort((a, b) => a[0] - b[0]).map((w) => w[1]);
const SLOW = { ...BASE, gp: 0.005 };
/** Four pairs, their order changed each round; seq: which member is active at each step (guess right: first, second, first, second). */
export function pairsRun({ v = 0.5, w = 1, seq = [0, 1, 0, 1], seed = 78 } = {}) {
  const n = 8; const rnd = random(seed); let t = 0.01; const ev = []; for (let q = 0; q < 12; q += 1) for (const k of shuffled(4, rnd)) for (const x of seq) { ev.push({ t, i: 2 * k + x }); t += w; }
  const { c } = field({ n, ...SLOW, v, ev, T: t }); return { forward: mean(range(4).map((k) => shareOf(c, n, 2 * k, 2 * k + 1))), back: mean(range(4).map((k) => shareOf(c, n, 2 * k + 1, 2 * k))) };
}
export function listRun({ v = 0.5, w = 1 } = {}) { const { c } = lesson(8, 12, w, 4 * w, { ...SLOW, v }); return { forward: mean(range(5).map((k) => shareOf(c, 8, k + 1, k + 2))), back: mean(range(5).map((k) => shareOf(c, 8, k + 1, k))) }; }
/** Four points, a line of 0.3 each way between 0 and 1; `third`: another of 0.3 from 0 to 2. What each cue makes available of the other. */
export function bothWays(third) { const c = range(16).map((k) => (k % 5 ? 0.02 : 0)); c[1] = 0.3; c[4] = 0.3; if (third) c[2] = 0.3; const o = { r: 0.6, from: 0.6 }; return { onward: cue(c, 4, [{ t: 0, i: 0 }], o)[1], back: cue(c, 4, [{ t: 0, i: 1 }], o)[0] }; }
export function direct(w, o = BASE) { const { c } = field({ n: 6, ...o, ev: range(10).flatMap((q) => [0, 1, 2].map((i) => ({ t: 0.01 + 12 * q + i * w, i }))), T: 120 }); const a = shareOf(c, 6, 0, 1); const b = shareOf(c, 6, 1, 2); return { straight: shareOf(c, 6, 0, 2), first: a, second: b, product: a * b }; }
