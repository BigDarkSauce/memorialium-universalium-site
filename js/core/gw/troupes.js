/**
 * Several avalanches on one grid, starts that scatter or come twice, and a line that calls its own start (pure; for the dive "One stage, many troupes" of
 * the book gw). Study: docs/rebuild/grossberg-study/phase3/p1969h.md E and F (J. Math. Mech. 19, 1969, sections 11 to 16); the runs repeat those of
 * check/g01d1.mjs, on the machine of ./avalanche.js.
 *
 *   drill(o)          lessons that need not start alike -> { K, xi, z, sig, o, pattern, days: the stills after every lesson } (play() and playError() of ./avalanche.js take it)
 *                       starts[n]: how long after the runner the movement begins in lesson n ; second: a second runner so much later in every lesson (0: none)
 *                       frozen: the traces neither grow nor fade (equation 91)
 *   scatter(n, w, seed)  n starts spread evenly at random over w
 *   key(o)            the cell that starts the runner: does a cue, an arousal, or both wake it, and when (equations 85 to 87) -> the moment before (-) or after the pattern, or null
 *   duet(o)           two sources with opposite pictures on one grid, asked again and again, at once or by turns -> [[share of the first, share of the second] after every asking]
 *   loop(o)           the end of the line calls the start -> [{ peak, wide: part of the round above the threshold, slots }...], one for each round
 *                       cap: a ceiling on the call (0: none) ; hush: a brake that cuts every call this long after its beginning (0: none)
 */
import { pulse, spot, LENGTH, POINTS, SET } from './avalanche.js';
import { sharesOf } from './recall.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const total = (v) => { let s = 0; for (const q of v) s += q; return s; };
const SPAN = LENGTH + 2;
export function random(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const scatter = (n, w, seed = 22) => { const r = random(seed); return range(n).map(() => w * r()); };

export function drill(options = {}) {
  const o = { ...SET, starts: null, second: 0, frozen: false, first: null, ...options }; if (!(o.xi > 0 && o.xi <= LENGTH)) throw new RangeError(`spacing ${o.xi} does not fit a movement of ${LENGTH}`);
  const { h, a, b, u, v } = o; const K = Math.ceil(LENGTH / o.xi - 1e-9); const sig = pulse({ ...o, span: 2 * SPAN }); const pattern = o.pattern ?? spot(); const m = Math.round(SPAN / h); const late = Math.round(o.second / h);
  const z = range(K).map((k) => Float64Array.from(o.first?.[k] ?? new Array(POINTS).fill(o.z0))); const kept = () => z.map((q) => sharesOf([...q])); const days = [kept()]; const at = (q, k) => { const j = q - Math.round((k * o.xi) / h); return (j >= 0 ? (sig[j] ?? 0) : 0) + (late && j >= late ? (sig[j - late] ?? 0) : 0); };
  for (let n = 0; n < o.trials; n += 1) {
    const x = range(K).map(() => new Float64Array(POINTS)); const start = o.starts?.[n] ?? 0;
    for (let q = 0; q < m; q += 1) {
      const t = q * h - start; const th = t >= 0 && t < LENGTH ? pattern(t) : null;
      for (let k = 0; k < K; k += 1) {
        const S = at(q, k); const s = S > 0 ? (b * S) / total(z[k]) : 0;
        for (let i = 0; i < POINTS; i += 1) { const push = s * z[k][i]; if (!o.frozen) z[k][i] += h * (-u * z[k][i] + v * S * x[k][i]); x[k][i] += h * (-a * x[k][i] + push + (th ? th[i] * a : 0)); }
      }
    }
    days.push(kept());
  }
  return Object.freeze({ K, xi: o.xi, z: Object.freeze(z.map((q) => Object.freeze([...q]))), sig, o, pattern, days: Object.freeze(days) });
}

/** cue, arousal: are they given; start: when the pattern comes; from: when the cue comes; eta: how much earlier than the pattern its arousal arrives. */
export function key({ cue = true, arousal = true, start = 5, from = 0, eta = 0.3, omega = 0.6, all = 4, strong = 0.9, G = 1, fade = 1, h = 0.005 } = {}) {
  let x = 0; for (let k = 0; k < 12 / h; k += 1) { const t = k * h; x += h * (-fade * x + (cue && t >= from ? strong : 0) + (arousal && t >= start - eta && t < start - eta + 0.4 ? omega * all : 0)); if (x > G) return t - start; } return null;
}

export function duet({ together = true, times = 10, first = 0.9, period = 4, len = 0.5, a = 6, u = 0.1, h = 0.01 } = {}) {
  const on = (t, off) => t - off >= 0 && (t - off) % period < len - 1e-9 ? 1 : 0; let A = [first, 1 - first]; let B = [1 - first, first]; let x = [0, 0]; const out = [[A[0], B[0]]]; const each = Math.round(period / h);
  for (let k = 0; k < times * each; k += 1) {
    const t = k * h; const s = on(t, 0); const r = on(t, together ? 0 : period / 2); const p = sharesOf(A); const q = sharesOf(B); const nx = x.map((w, i) => w + h * (-a * w + s * p[i] + r * q[i]));
    A = A.map((w, i) => w + h * (-u * w + s * x[i])); B = B.map((w, i) => w + h * (-u * w + r * x[i])); x = nx; if ((k + 1) % each === 0) out.push([sharesOf(A)[0], sharesOf(B)[0]]);
  }
  return out;
}

export function loop({ gain = 8, cap = 4, fade = 2, lag = 5, G = 0.2, rounds = 40, kick = 4, len = 0.5, hush = 0, slots = 24, h = 0.01 } = {}) {
  const L = Math.round(lag / h); const m = L * rounds; const x = new Float64Array(m + 1); let since = Infinity;
  for (let k = 0; k < m; k += 1) {
    const back = k >= L ? x[k - L] - G : -1; since = back > 0 ? (since === Infinity ? 0 : since + h) : Infinity; const s = back > 0 && !(hush && since >= hush) ? gain * back : 0;
    x[k + 1] = x[k] + h * (-fade * x[k] + (k * h < len ? kick : 0) + (cap ? Math.min(cap, s) : s));
  }
  return range(rounds).map((r) => { const w = x.subarray(r * L, (r + 1) * L); let n = 0; for (const q of w) if (q > G) n += 1; return { peak: Math.max(...w), wide: n / L, slots: range(slots).map((i) => w[Math.floor(((i + 0.5) * L) / slots)] > G) }; });
}
