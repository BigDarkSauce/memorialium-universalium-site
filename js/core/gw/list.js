/**
 * A list learned by an embedding field (pure): every word leaves a fading trace, and a link grows while the trace of one word
 * meets the arrival of another. Study: docs/rebuild/grossberg-study (p1969b, p1970a, p1971c); every value is held against the
 * study's own check, docs/rebuild/grossberg-study/check/g01b.mjs, by tests/gw-list.test.mjs.
 *
 *   trace        x' = -a x + J on (0, lam), then it only fades; word j is the same trace started (j - 1) tau later
 *   overlap      F_jk = integral of [x_j(t - tau) - G]+ x_k(t) dt, G the threshold; it depends on d = k - j alone (and on when one stops)
 *   strength     y_j = (1/(n - 1) + rho F_j,j+1) / (1 + rho sum over k of F_jk): the correct link's share against all its rivals
 *
 * Valid for slow learning (first order), equal starts and a signal lag equal to the spacing of the words.
 *   S70, S69     the study's two settings: a rectangular pulse with a = tau = 3 pi/16, lam = pi/8; a ramp with a = lam = 1/2, tau = 1
 *   traceAt(o, v), overlaps({ ...o, L, G }) -> { d: value }   late values, for d from 1 - L to L - 1, d not 0
 *   links({ ...o, L, G, rest?, n?, rho? }) -> [L - 1 strengths]   rest: silence after the last word, in units of tau (default: for ever)
 *   weakest(y) -> { at, ties }   the place (from 1) of the lowest link; of equals the later one
 *   closedPlace({ ...o, L, G })   the printed formula for the weakest place (1971), G above 0
 *   practice({ L, a, b, tau, lam, J, trials, rest, h })   the whole machine, several trials: strengths after each
 */
const range = (n) => Array.from({ length: n }, (_, i) => i);
const STEPS = 40; // steps in one pulse; the pulse and the lag both sit on the grid
const TIE = 1e-7;

export const S70 = Object.freeze({ a: (3 * Math.PI) / 16, tau: (3 * Math.PI) / 16, lam: Math.PI / 8, pulse: 'flat' });
export const S69 = Object.freeze({ a: 0.5, tau: 1, lam: 0.5, pulse: 'ramp' });

const grown = { // integral of exp(a w) J(w) from 0 to v, for v inside the pulse
  flat: (a, lam, v) => Math.expm1(a * v) / a,
  ramp: (a, lam, v) => (v * Math.exp(a * v) / a - Math.expm1(a * v) / (a * a)) / lam,
};
/** The trace of a word v after its arrival. */
export function traceAt({ a, lam, pulse = 'flat' }, v) {
  if (v <= 0) return 0;
  const g = grown[pulse]; if (!g) throw new RangeError(`no pulse called ${pulse}`);
  return Math.exp(-a * v) * g(a, lam, Math.min(v, lam));
}
export const peakOf = (o) => Math.max(...range(201).map((i) => traceAt(o, (o.lam * i) / 200)));
/** How high the trace of a word still stands when the word d places later arrives: the most it can give to that rival. */
export const heightFor = (o, d) => (d <= 1 ? peakOf(o) : traceAt(o, (d - 1) * o.tau));

const kept = new Map();
/** Running integrals of [x(v) - G]+ x(v - (d - 1) tau) for one setting, sampled on the grid. */
function table(o, L, G) {
  const key = [o.a, o.tau, o.lam, o.pulse, L, G].join('|'); const hit = kept.get(key); if (hit) return hit;
  const h = o.lam / STEPS; const lag = Math.round(o.tau / h); if (Math.abs(lag * h - o.tau) > 1e-9) throw new RangeError('tau must be a whole number of fortieths of the pulse');
  const tail = Math.ceil(16 / (o.a * h)); const end = Math.min(tail, 9000) + lag * L; // the traces have faded to nothing here
  const x = range(2 * end + 1).map((i) => traceAt(o, (i * h) / 2)); const s = x.map((v) => Math.max(v - G, 0)); const run = {};
  for (let d = 1 - L; d < L; d += 1) { if (!d) continue;
    const c = 2 * (d - 1) * lag; const X = (i) => (i - c > 0 ? (x[i - c] ?? 0) : 0); const F = new Float64Array(end + 1);
    for (let m = 0; m < end; m += 1) { const i = 2 * m; F[m + 1] = F[m] + (s[i] || s[i + 1] || s[i + 2] ? (h / 6) * (s[i] * X(i) + 4 * s[i + 1] * X(i + 1) + s[i + 2] * X(i + 2)) : 0); }
    run[d] = F; }
  const t = { run, end, lag }; if (kept.size > 400) kept.clear(); kept.set(key, t); return t;
}
const need = (o) => { if (!(o.L >= 2)) throw new RangeError('a list needs at least two words'); if (!((o.G ?? 0) >= 0)) throw new RangeError('a threshold is not negative'); };
export function overlaps(o) { need(o); const t = table(o, o.L, o.G ?? 0); return Object.fromEntries(Object.entries(t.run).map(([d, F]) => [d, F[t.end]])); }
export function links(o) {
  need(o); const { L, G = 0, rest = Infinity, rho = 1 } = o; const n = o.n ?? L; const t = table(o, L, G);
  return range(L - 1).map((i) => { // word i + 1 sends its signal one lag after its arrival, i lags into the list
    const left = rest === Infinity ? t.end : Math.round((L - 1 + rest - i - 1) * t.lag); const F = (d) => t.run[d][Math.max(0, Math.min(t.end, left))];
    const all = range(L).reduce((sum, k) => (k === i ? sum : sum + F(k - i)), 0);
    return (1 / (n - 1) + rho * F(1)) / (1 + rho * all);
  });
}
export function weakest(y) { const m = Math.min(...y); const low = y.map((v, i) => (v < m + TIE ? i + 1 : 0)).filter(Boolean); return { at: low.at(-1), ties: low }; }

const simpson = (g, a, b, M = 400) => { if (b <= a) return 0; const h = (b - a) / M; let s = 0; for (let i = 0; i < M; i += 1) s += g(a + i * h) + 4 * g(a + (i + 0.5) * h) + g(a + (i + 1) * h); return (s * h) / 6; };
export function closedPlace(o) {
  const { a, lam, tau, L, G } = o; if (!(G > 0)) return (L - 1) / 2;
  const A = grown[o.pulse ?? 'flat'](a, lam, lam); const x = (v) => traceAt(o, v); const T2 = Math.log(A / G) / a; let lo = 0; let hi = lam;
  for (let i = 0; i < 70; i += 1) { const m = (lo + hi) / 2; if (x(m) > G) hi = m; else lo = m; }
  const T1 = hi; const E2 = (p, q) => (Math.exp(-a * p) - Math.exp(-a * q)) / a; const back = simpson((v) => Math.exp(-a * v) * x(v), T1, lam) + G * E2(T2, T1) + (A / 2) * E2(2 * lam, 2 * T2);
  const tail = simpson((v) => Math.exp(-a * v) * x(v), 0, lam) + (A / (2 * a)) * Math.exp(-2 * a * lam); const up = Math.exp(a * tau * L);
  const C = (tau / E2(-tau, 0)) * (A * back - ((G * G) / (2 * a)) * up); const D = ((A * tau) / up / E2(0, tau)) * tail; const E = G * (simpson(x, 0, lam) + (A / a) * Math.exp(-a * lam));
  return Math.log((E + Math.sqrt(E * E + 4 * C * D)) / (2 * D)) / (a * tau);
}

/** The whole machine of 1969: signals gated by the shares, traces that never stop between trials; Heun's rule. All words, one lag. */
export function practice({ L, a = 1, b = 0.3, tau = 1, lam = 0.5, trials = 40, rest, h = 0.05, z0 = 0.02 }) {
  const lag = Math.round(tau / h); const per = (L - 1) * lag + Math.round(rest / h); const W = range(L); const out = [];
  let x = new Float64Array(L); let z = W.map((j) => W.map((k) => (j === k ? 0 : z0))); const past = range(lag + 1).map(() => new Float64Array(L));
  const input = (m, i, side) => { if (m >= trials * per) return 0; const q = (m % per) * h + side * h - i * tau; return q > 0 && q < lam ? Math.sin((Math.PI * q) / lam) : 0; };
  const rate = (m, side, X, Z, Q) => { const y = Z.map((r) => { const s = r.reduce((p, v) => p + v, 0); return r.map((v) => v / s); });
    return [W.map((i) => -a * X[i] + b * W.reduce((s, k) => s + Q[k] * y[k][i], 0) + input(m, i, side)), W.map((j) => W.map((k) => (j === k ? 0 : b * Q[j] * X[k])))]; };
  for (let m = 0; m < trials * per; m += 1) {
    const d = rate(m, 0, x, z, past[m % (lag + 1)]); const px = x.map((v, i) => v + h * d[0][i]); const pz = z.map((r, j) => r.map((v, k) => v + h * d[1][j][k]));
    const e = rate(m, 1, px, pz, past[(m + 1) % (lag + 1)]);
    x = x.map((v, i) => v + (h * (d[0][i] + e[0][i])) / 2); z = z.map((r, j) => r.map((v, k) => v + (h * (d[1][j][k] + e[1][j][k])) / 2)); past[m % (lag + 1)] = x;
    if ((m + 1) % per === 0) out.push(W.slice(0, -1).map((j) => z[j][j + 1] / z[j].reduce((p, v) => p + v, 0)));
  }
  return out;
}
