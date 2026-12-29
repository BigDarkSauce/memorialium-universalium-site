/**
 * The machine of 1969 rehearsing a list (pure), where ./list.js `practice` cannot go: another beat than the lag, links known beforehand, a decay of the
 * traces, a slower growth. Study: docs/rebuild/grossberg-study, phase3/p1969a.md G.1 and p1969b.md G.1, G.4.
 *   x_i' = -a x_i + b sum_j x_j(t - tau) y_ji + input,   z_jk' = -u z_jk + grow b x_j(t - tau) x_k,   y_jk = z_jk / sum over k of z_jk      (Heun's rule)
 *   rehearse(o) -> [the right links after each trial]; known: [j ...] links from word j to word j + 1 that begin at strength zk
 *   passes(runs, level) -> the first trial, from 1, at which each link stands at the level or above, or null
 *   gain(pace) -> how much the right links of a five-letter list gain over an equal start in one showing (the study's settings)
 */
const range = (n) => Array.from({ length: n }, (_, i) => i); const total = (r) => r.reduce((p, v) => p + v, 0);
export function rehearse({ L, a = 1, b = 0.3, u = 0, grow = 1, tau = 1, pace = 1, lam = 0.5, power = 1, size = 1, trials = 1, rest = 12, h = 0.05, z0 = 0.02, known = [], zk = 0.5 }) {
  const lag = Math.round(tau / h); const gap = Math.round(pace / h); if (Math.abs(lag * h - tau) + Math.abs(gap * h - pace) > 1e-9) throw new RangeError('lag and pace must be whole numbers of steps');
  const per = (L - 1) * gap + Math.round(rest / h); const W = range(L); const past = range(lag + 1).map(() => new Float64Array(L)); const out = [];
  let x = new Float64Array(L); let z = W.map((j) => W.map((k) => (j === k ? 0 : known.includes(j + 1) && k === j + 1 ? zk : z0)));
  const input = (m, i) => { const q = (m % per - i * gap) * h; return m < trials * per && q > 0 && q < lam ? size * Math.sin((Math.PI * q) / lam) ** power : 0; };
  const rate = (m, X, Z, Q) => { const y = Z.map((r) => { const s = total(r); return r.map((v) => v / s); }); return [W.map((i) => -a * X[i] + b * W.reduce((s, k) => s + Q[k] * y[k][i], 0) + input(m, i)), W.map((j) => W.map((k) => (j === k ? 0 : -u * Z[j][k] + grow * b * Q[j] * X[k])))]; };
  for (let m = 0; m < trials * per; m += 1) {
    const d = rate(m, x, z, past[m % (lag + 1)]); const px = x.map((v, i) => v + h * d[0][i]); const pz = z.map((r, j) => r.map((v, k) => v + h * d[1][j][k])); const e = rate(m + 1, px, pz, past[(m + 1) % (lag + 1)]);
    x = x.map((v, i) => v + (h * (d[0][i] + e[0][i])) / 2); z = z.map((r, j) => r.map((v, k) => v + (h * (d[1][j][k] + e[1][j][k])) / 2)); past[m % (lag + 1)] = x;
    if ((m + 1) % per === 0) out.push(W.slice(0, -1).map((j) => z[j][j + 1] / total(z[j])));
  }
  return out;
}
export const passes = (runs, level) => runs[0].map((_, i) => { const k = runs.findIndex((y) => y[i] >= level); return k < 0 ? null : k + 1; });
export const gain = (pace, o = {}) => { const L = o.L ?? 5; const y = rehearse({ L, a: 2, b: 1, u: 0.1, grow: 1 / (L - 1), pace, lam: 0.6, power: 2, size: 3, trials: 1, rest: pace + 12, z0: 0.05, ...o })[0]; return total(y) / y.length - 1 / (L - 1); };
