/**
 * An outstar avalanche learns a moving picture as a row of stills (pure; for film w07 of the book gw). The machine of J. Math. Mech. 19 (1969),
 * sections 8 to 11, and Studies Appl. Math. 49 (1970), section 9, in the setting of the study's check g01d1.mjs (written again, same numbers):
 * four border points, a movement of length 8, one runner. The runner passes source k at k * xi; while its short signal S_k lasts, still k (its own
 * grid, so stills never mix) takes the shares that stand on the border. Later the runner alone gives the stills back in the same order.
 *
 *   x' = -a x + b S y + a theta(t) light(t)     z' = -u z + v S x      y = z / sum z (law 'ratio') or y = z (law 'free')
 *
 *   spot(o)          the movement: a spot that runs to and fro over four points; speed and swing change it -> (t) => four shares
 *   train(o)         { K, xi, z: the stills after `trials` lessons, sig, o }
 *   play(m, o)       only the runner -> [[t, x: total activity of each point, lit: signal of each still, own: what each still gives]...]; gate(t): a second key on every still;
 *                    slow: the runner takes `slow` times as long from one still to the next
 *   playError(p, xi) mean over the movement of the largest error of a share, the best single delay allowed -> [error, delay]
 *   perfect(xi)      the same score for perfect stills, each held until the next ; greyError(): for four equal shares
 *   exposure(m, k)   how much of still k was taken at each moment -> [[t, weight]...]
 *
 * Nothing here is a bound: the papers print none. These are measurements of one movement (and of its variants).
 */
import { sharesOf, gap } from './recall.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const total = (v) => { let s = 0; for (const q of v) s += q; return s; };
const over = (v, g) => (v > g ? v - g : 0);
export const LENGTH = 8; export const POINTS = 4;
export const STEPS = Object.freeze([2, 1, 0.5, 0.25]);
export const SET = Object.freeze({ xi: 1, law: 'ratio', a: 6, b: 1, u: 0.02, v: 2, trials: 12, G0: 0.2, G1: 0.05, fast: 10, gain: 1.5, h: 0.01, z0: 0.05 });
const always = () => 1;

/** The shares of the four points at time t: a spot of width 0.7 whose middle swings between the first point and the last. */
export const spot = ({ speed = 1, swing = 1 } = {}) => (t) => sharesOf(range(POINTS).map((i) => 0.03 + Math.exp(-(((i - 1.5 - 1.5 * swing * Math.sin((2 * Math.PI * speed * t) / 6)) / 0.7) ** 2))));

/** What reaches one source and leaves it again: the runner's short pulse over G0, filtered by the source, over G1. It scales with xi. */
export function pulse({ xi, h, G0, G1, fast, gain, span }) {
  const m = Math.round(span / h); const s = new Float64Array(m + 1); const a = fast / xi; const c = 1 - Math.exp(-a * h); let x0 = 0; let x1 = 0; let top = 0;
  for (let k = 0; k <= m; k += 1) { s[k] = over(x1, G1); top = Math.max(top, s[k]); const on = k * h < 0.2 * xi - 1e-12 ? 1 : 0; const q = over(x0, G0); x0 += c * (on - x0); x1 += c * (q - x1); }
  if (!(top > 0)) throw new RangeError('the thresholds silence every source');
  return s.map((q) => (q * gain * Math.min(1, 1 / xi)) / top);
}

const SPAN = LENGTH + 2;
/** One pass of the runner. pattern null: nobody dances. Changes z in place, as the machine does in lessons and in recall alike. */
function pass({ K, z, sig, o, pattern, light = always, gate = always, slow = 1, span = SPAN, each }) {
  const { h, a, b, u, v, law } = o; const lag = range(K).map((k) => Math.round((k * o.xi * slow) / h)); const x = range(K).map(() => new Float64Array(POINTS)); const push = new Float64Array(POINTS);
  const m = Math.round(span / h);
  for (let q = 0; q < m; q += 1) {
    const t = q * h; const on = pattern && t < LENGTH ? light(t) : 0; const th = on ? pattern(t) : null; const g = gate(t); each?.(t, x, (k) => (q >= lag[k] ? (sig[q - lag[k]] ?? 0) * g : 0));
    for (let k = 0; k < K; k += 1) {
      const S = q >= lag[k] ? (sig[q - lag[k]] ?? 0) * g : 0; const zk = z[k]; const xk = x[k]; const s = S > 0 ? (law === 'ratio' ? (b * S) / total(zk) : b * S) : 0;
      for (let i = 0; i < POINTS; i += 1) { push[i] = s * zk[i]; zk[i] += h * (-u * zk[i] + v * S * xk[i]); }
      for (let i = 0; i < POINTS; i += 1) xk[i] += h * (-a * xk[i] + push[i] + (th ? th[i] * on * a : 0));
    }
  }
}

export function train(options = {}) {
  const o = { ...SET, ...options }; if (!(o.xi > 0 && o.xi <= LENGTH)) throw new RangeError(`spacing ${o.xi} does not fit a movement of ${LENGTH}`);
  const K = Math.ceil(LENGTH / o.xi - 1e-9); const sig = pulse({ ...o, span: 2 * SPAN }); const z = range(K).map(() => new Float64Array(POINTS).fill(o.z0)); const pattern = o.pattern ?? spot();
  for (let n = 0; n < o.trials; n += 1) pass({ K, z, sig, o, pattern, light: o.light });
  return Object.freeze({ K, xi: o.xi, z: Object.freeze(z.map((v) => Object.freeze([...v]))), sig, o, pattern });
}

export function play(m, { gate, slow = 1, span = Math.max(SPAN, LENGTH * slow + 2) } = {}) {
  const out = []; pass({ K: m.K, z: m.z.map((v) => Float64Array.from(v)), sig: m.sig, o: m.o, pattern: null, gate, slow, span, each: (t, x, lit) => out.push([t, range(POINTS).map((i) => x.reduce((s, g) => s + g[i], 0)), range(m.K).map(lit), x.map(total)]) });
  return out;
}

export function playError(played, xi, pattern = spot(), most = xi + 0.6) {
  let best = [Infinity, 0]; for (let d = 0; d <= most; d += 0.05) { let e = 0; let c = 0; for (let q = 0; q < played.length; q += 5) { const t = played[q][0] - d; if (t < 0.2 || t > LENGTH - 0.2) continue; e += gap(sharesOf(played[q][1]), pattern(t)); c += 1; } if (e / c < best[0]) best = [e / c, d]; }
  return best;
}
/** The still a perfect machine would show at time t: the movement at the start of the step. */
export const frameAt = (t, xi) => Math.max(0, Math.min(Math.floor(t / xi + 1e-9) * xi, LENGTH - xi));
export function perfect(xi, pattern = spot()) {
  let best = [Infinity, 0]; for (let d = 0; d <= xi + 0.6; d += 0.05) { let e = 0; let c = 0; for (let t = 0.2; t < LENGTH - 0.2; t += 0.05) { e += gap(pattern(frameAt(t + d, xi)), pattern(t)); c += 1; } if (e / c < best[0]) best = [e / c, d]; }
  return best;
}
export function greyError(pattern = spot()) { let e = 0; let c = 0; for (let t = 0.2; t < LENGTH - 0.2; t += 0.05) { e += gap([0.25, 0.25, 0.25, 0.25], pattern(t)); c += 1; } return e / c; }

/** The mean loudness of a playback between two moments. */
export function loudness(played, lo, hi) { let e = 0; let c = 0; for (const [t, x] of played) if (t > lo && t < hi) { e += total(x); c += 1; } return e / c; }

/** The share of still k that each moment of the movement wrote, leaving out what fades: the signal then, times how long an instant's light stays on the grid. */
export function exposure(m, k = 0) {
  const { h, a } = m.o; const start = Math.round((k * m.xi) / h); const n = Math.round(LENGTH / h); const w = [];
  let stay = 0; for (let q = n - 1; q >= 0; q -= 1) { const S = q >= start ? m.sig[q - start] : 0; stay = stay * (1 - h * a) + S; w.push([q * h, stay]); }
  w.reverse(); const s = w.reduce((p, q) => p + q[1], 0); return w.map(([t, q]) => [t, q / s]);
}
