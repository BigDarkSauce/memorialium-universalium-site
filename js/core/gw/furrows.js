/**
 * Keeping a learned order (pure; for the dive "A plough and its banks" of the book gw). Study: docs/rebuild/grossberg-study/phase3/p1964b.md O, P, R and
 * p1964a.md G; the ring and its numbers are those of check/g01f.mjs. The law of a line from i to j, 1964:
 *   c' = gain (1 - c) s_i(t - lag) s_j(t) - loss c (1 - s_i(t - lag)) (1 - s_j(t))
 *
 *   HALF pulse(u)                        one pulse of 0.8 lag, height 0.7
 *   ring({ start, lags })                six points in a circle, the line to the next strong; start(i): when point i sends (in lags), every six lags;
 *                                        or 'all': every point at every lag. -> { h, at(t) -> the five lines that leave point 1, nearest first, as heights 0..1 }
 *   rightShare(lines)                    the first line's share of all five
 *   silence(c, k)                        lines that nobody uses, after their common factor has fallen to k
 *   mirrorRun({ gain, loss, T })         one line and its two ends under changing inputs, and the same run with every sign exchanged
 *   counterpart(y)                       1 - y for each number: strength into its opposite, furrow into bank
 */
const range = (n) => Array.from({ length: n }, (_, i) => i); const N = 6;
export const LAW = Object.freeze({ gain: 0.5, loss: 0.02, strong: 0.9, weak: 0.02 });
export const pulse = (u) => (u > 0 && u < 0.8 ? 0.7 * Math.sin((Math.PI * u) / 0.8) : 0);
const wrap = (v, m) => ((v % m) + m) % m;
const heun = (y, rate, t, h) => { const p = rate(t, y); const q = rate(t + h, y.map((v, i) => v + h * p[i])); return y.map((v, i) => v + (h / 2) * (p[i] + q[i])); };
export function ring({ start, lags = 18, h = 0.02 }) {
  const s = start === 'all' ? (_, t) => pulse(wrap(t, 1)) : (i, t) => pulse(wrap(t - start(i), N)); let c = range(N - 1).map((k) => (k ? LAW.weak : LAW.strong)); const seen = [c];
  const rate = (t, y) => { const a = s(0, t - 1); return y.map((v, k) => { const b = s(k + 1, t); return LAW.gain * (1 - v) * a * b - LAW.loss * v * (1 - a) * (1 - b); }); };
  for (let m = 0; m < Math.round(lags / h); m += 1) { c = heun(c, rate, m * h, h); seen.push(c); }
  return { h, send: s, at: (t) => seen[Math.max(0, Math.min(seen.length - 1, Math.round(t / h)))] };
}
export const rightShare = (c) => c[0] / c.reduce((p, q) => p + q, 0);
export const silence = (c, k) => c.map((v) => v * k);
export const counterpart = (y) => y.map((v) => 1 - v);
/** state: s1, s2, c. Strengths with a rest between two ends (1964, p. 212, equal rates, ends 0 and 1), and the line between them. */
export function mirrorRun({ gain = 1, loss = 1, T = 8, h = 0.01, y0 = [0.2, 0.3, 0.25] } = {}) {
  const plus = [(t) => 4 * Math.max(0, Math.sin(t)) ** 2, (t) => 4 * Math.max(0, Math.sin(t - 0.5)) ** 2]; const minus = [(t) => 1.2 * Math.cos(0.8 * t) ** 2, (t) => 0.6 * Math.cos(0.6 * t) ** 2];
  const go = (P, Q, start) => { const rate = (t, [a, b, c]) => [(1 - a) * (1 + P[0](t)) - a * (1 + Q[0](t)), (1 - b) * (1 + P[1](t)) - b * (1 + Q[1](t)), gain * (1 - c) * a * b - loss * c * (1 - a) * (1 - b)]; let y = start; const out = [y]; for (let m = 0; m < Math.round(T / h); m += 1) { y = heun(y, rate, m * h, h); out.push(y); } return out; };
  const run = go(plus, minus, y0); const other = go(minus, plus, counterpart(y0)); const pick = (l) => (t) => l[Math.max(0, Math.min(l.length - 1, Math.round(t / h)))];
  return { h, run, other, at: pick(run), mirrorAt: pick(other), gap: Math.max(...run.map((y, m) => Math.max(...counterpart(y).map((v, i) => Math.abs(v - other[m][i]))))) };
}
