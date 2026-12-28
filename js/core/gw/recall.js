/**
 * Asking a memory: the question is an input too (pure; for film w04 of the book gw). The machine of PNAS 59 (1968), p. 371:
 *   x_i' = -alpha x_i + beta sum_m x_m(t - tau) y_mi + I_i ;  y_jk = z_jk / sum_m z_jm ;  z_jk' = -u z_jk + beta x_j(t - tau) x_k
 * A question is a short light on one spot, given again every R units. Study: docs/rebuild/grossberg-study/10-WAVE1-SYNTHESIS.md; phase3/p1968c.md,
 * p1968f.md, p1970b.md, p1971b.md. The runs are those of check/g01a.mjs, g01c.mjs and g01-synthesis.mjs, written again.
 *
 *   ask(o)         N questions to a machine that knows theta -> { rows: after each question the shares every spot sends, drift, size }
 *                  outside: true puts the asker outside the picture (an outstar): the receivers send nothing back
 *                  each?(t, { x, Y, lag, sum }) is called at every step; heard?(phase) is the gain with which an output comes back as an input, late units later
 *   guarded(o)     the law of 1969 without the ratio, with one threshold G on every signal -> { others, asked, rows }: how far the copies moved
 *   performer(o)   PNAS 1971, Proposition 1: two sources, of which source 0 speaks but learns only above its own threshold -> { states, learner, performer }
 *   twoForces(o)   one question to one link: what is written (v b K) against what is washed out (u D), under the gated and the free law
 *
 * Two forces decide whether asking wears a trace or strengthens it. With S the signal above its threshold and the weak-link reading (the answer is
 * made by this link alone), K is the double integral of S(t) S(t') e^(-a (t - t')) over t' < t, and D the area under S (gated) or the whole gap (free).
 * This rule is ours. That is a run or a rule of thumb, not a theorem; the outside reader and the endless question are proved in the papers.
 */
const range = (n) => Array.from({ length: n }, (_, i) => i);
const total = (v) => v.reduce((p, q) => p + q, 0);
const over = (v, g) => Math.max(v - g, 0);
export const sharesOf = (v) => { const s = total(v); return v.map((q) => (s > 0 ? q / s : 0)); };
export const gap = (p, q) => Math.max(...p.map((v, i) => Math.abs(v - q[i])));

/** The settings of the study's check: a fast machine and a slow one. */
export const FAST = Object.freeze({ alpha: 1, beta: 0.6, u: 1, tau: 2, light: 4, len: 0.5, R: 20, trace: 5, h: 0.05, rest: 0, N: 8 });
export const SLOW = Object.freeze({ ...FAST, beta: 0.95, u: 0.2 });

/** Heun's method with one lag for all signals; before the start nothing was sent (states stand at their first value). */
export function march({ state, n, tau, h, T, rate, each }) {
  const lag = Math.round(tau / h); if (Math.abs(lag * h - tau) > 1e-9) throw new RangeError('the lag must be a whole number of steps');
  const steps = Math.round(T / h); const past = Array.from({ length: lag + 1 }, () => state.slice(0, n)); let s = state.slice(); each?.(0, s, 0);
  for (let m = 0; m < steps; m += 1) {
    const t = m * h; const now = lag ? past[m % (lag + 1)] : s; const p = rate(t, s, now); const guess = s.map((v, i) => v + h * p[i]);
    const next = lag ? (lag === 1 ? s : past[(m + 1) % (lag + 1)]) : guess; const q = rate(t + h, guess, next);
    s = s.map((v, i) => v + 0.5 * h * (p[i] + q[i])); if (lag) past[(m + lag + 1) % (lag + 1)] = s.slice(0, n); each?.(t + h, s, m + 1, next);
  }
  return s;
}

export function ask(o) {
  const { theta, spot = 0, outside = false, alpha, beta, u, tau, light, len, R, trace, h, rest, N, heard, late = 0, each } = { ...FAST, ...o };
  const k = theta.length; if (k < 2 || !(spot >= 0 && spot < k)) throw new RangeError('two spots or more, and a question to one of them');
  // outside: cell 0 is the asker, cells 1..k are the picture; else every spot is asker and picture at once
  const n = outside ? k + 1 : k; const goal = outside ? [0, ...theta] : theta; const from = outside ? [0] : range(n); const lit = outside ? 0 : spot; const every = Math.round(R / h);
  const rowOf = (s, j) => s.slice(n + j * n, n + j * n + n); const wait = Math.round(late / h); const seenX = [];
  const rate = (t, s, lagged) => {
    const d = new Array(n + n * n).fill(0); const phase = (t + 1e-9) % R; const back = heard ? heard(phase) : 0;
    for (let i = 0; i < n; i += 1) d[i] = -alpha * s[i] + (back ? back * (wait ? seenX[Math.round(t / h) - wait]?.[i] ?? 0 : s[i]) : 0) + (i === lit && phase < len ? light : 0);
    for (const j of from) { let sum = 0; for (let i = 0; i < n; i += 1) sum += s[n + j * n + i]; if (!(sum > 0)) continue;
      for (let i = 0; i < n; i += 1) { if (goal[i] <= 0) continue; const c = n + j * n + i; d[i] += (beta * lagged[j] * s[c]) / sum; d[c] = -u * s[c] + beta * lagged[j] * s[i]; } }
    return d;
  };
  const rows = []; const drift = []; const size = []; const start = [...range(n).map(() => rest), ...range(n).flatMap((j) => (from.includes(j) ? goal.map((v) => v * trace) : range(n).map(() => 0)))];
  const seen = (s) => from.map((j) => sharesOf(outside ? rowOf(s, j).slice(1) : rowOf(s, j)));
  march({ state: start, n, tau, h, T: N * R, rate, each: (t, s, m, lagged) => {
    if (wait) seenX[m] = s.slice(0, n);
    if (m && m % every === 0) { const Y = seen(s); rows.push(Y); drift.push(Math.max(...Y.map((r) => gap(r, theta)))); size.push(Math.max(...from.map((j) => total(rowOf(s, j))))); }
    each?.(t, { x: outside ? s.slice(1, n) : s.slice(0, n), asker: s[lit], Y: seen(s), lag: lagged ? lagged[lit] : rest, sum: total(rowOf(s, lit)) });
  } });
  return { rows, drift, size };
}

/** Three or more spots that know theta, under z' = v S_j(t - tau) x_k - u z (free) or S_j (v x_k - u z) (gated), S = [x - G]+, no ratio in the signal. */
export function guarded({ theta = [0.5, 0.3, 0.2], spot = 0, G = 0.8, gated = false, alpha = 1, beta = 0.3, v = 0.3, u = gated ? 0.3 : 0.1, tau = 0.5, start = 0.5, light = 3, len = 1, R = 20, N = 10, h = 0.01, each } = {}) {
  const n = theta.length; const rowOf = (s, j) => s.slice(n + j * n, n + j * n + n);
  const rate = (t, s, lagged) => { const d = new Array(n + n * n); for (let i = 0; i < n; i += 1) d[i] = -alpha * s[i] + (i === spot && t % R < len ? light : 0);
    for (let j = 0; j < n; j += 1) { const S = over(lagged[j], G); for (let i = 0; i < n; i += 1) { const c = n + j * n + i; d[i] += beta * S * s[c]; d[c] = (gated ? -u * S : -u) * s[c] + v * S * s[i]; } }
    return d; };
  const s = march({ state: [...range(n).map(() => 0), ...range(n).flatMap(() => theta.map((q) => q * start))], n, tau, h, T: N * R, rate, each });
  const rows = range(n).map((j) => sharesOf(rowOf(s, j)));
  return { rows, asked: gap(rows[spot], theta), others: Math.max(...rows.filter((_, j) => j !== spot).map((r) => gap(r, theta))) };
}

/** Two sources on one picture. Source 0 holds an old picture and learns only above G0; both always speak above 0.1. The settings of check g01a. */
export function performer({ theta = [0.4, 0.3, 0.2, 0.1], old = [0.1, 0.1, 0.1, 0.7], G0 = 0.8, h = 0.02, T = 400 } = {}) {
  const n = theta.length; const speak = [0.5, 1]; const G = [G0, 0.1]; const light = (t) => theta.map((q) => q * (1 + Math.cos(1.3 * t)));
  const rate = (t, s) => { const I = light(t); const d = new Array(3 * n); for (let i = 0; i < n; i += 1) d[i] = -1.5 * s[i] + I[i];
    for (let j = 0; j < 2; j += 1) for (let i = 0; i < n; i += 1) { const c = n + j * n + i; const a = over(speak[j], G[j]); d[i] += 0.6 * over(speak[j], 0.1) * s[c]; d[c] = -0.6 * a * s[c] + 0.5 * a * s[i]; } return d; };
  const s = march({ state: [...range(n).map(() => 0.2), ...old, ...range(n).map(() => 1 / n)], n, tau: 0, h, T, rate });
  const [states, own, learner] = [0, 1, 2].map((q) => sharesOf(s.slice(q * n, q * n + n)));
  return { states, performer: own, learner, off: { states: gap(states, theta), performer: gap(own, theta), learner: gap(learner, theta) } };
}

/** The signal of one question at one link: a pulse of height J and length len into a sender that decays at rate a, above the threshold G. */
export function twoForces({ a, b, u, v, G, J, len, gap: rest }, h = 0.0025) {
  let x = 0; let y = 0; let K = 0; let D = 0;
  for (let m = 0; m < Math.round(rest / h); m += 1) { const t = m * h; const S = over(x, G); y += h * (S - a * y); K += h * S * y; D += h * S; x += h * (-a * x + (t < len ? J : 0)); }
  const written = v * b * K; return { K, D, written, gated: { washed: u * D, ratio: written / (u * D) }, free: { washed: u * rest, ratio: written / (u * rest) } };
}
