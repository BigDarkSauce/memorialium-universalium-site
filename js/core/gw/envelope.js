/**
 * Many senders, one picture: the general law of 1969 (pure; for the dive "One proof for hundreds of laws" of the book gw). Study:
 * docs/rebuild/grossberg-study, phase3/p1969f.md A, p1969g.md B, p1972a.md B and C, p1971a.md G.
 *   x_i' = A x_i + sum over k of B_k z_ki + theta_i C,     z_ki' = D_k z_ki + E_k x_i      (no coefficient carries the receiver's index i)
 *   shares: X_i' = sum F_k (y_ki - X_i) + G (theta_i - X_i),  y_ki' = H_k (X_i - y_ki);  F_k = B_k z_k/x, G = C/x, H_k = E_k x/z_k, none negative
 * So the highest of {all y_ki, X_i, theta_i} can only sink or rest and the lowest only rise or rest; in the dark the same holds without theta.
 *
 *   crowd({ theta, x0, z0: [k][i], A, C, B: [k], D: [k], E: [k], skew?, T, h }) -> { at(t, i), high(m, i), low(m, i), X, Y, N, h }
 *        A, C and every B_k, D_k, E_k are numbers or functions of (t, state); skew[i] is added to A for receiver i alone: that breaks the condition
 *   leaders(r, i) -> [{ from, k }]     who holds the highest weight for receiver i, from when on (ties within tol keep the old leader)
 */
const { round, min, max, floor } = Math; const total = (v) => v.reduce((p, q) => p + q, 0); const call = (f) => (typeof f === 'function' ? f : () => f);
export function crowd({ theta, x0, z0, A = -1, C = 1, B, D, E, skew = null, T = 40, h = 0.02 }) {
  const n = theta.length; const K = z0.length; const [a, c] = [A, C].map(call); const [b, d, e] = [B, D, E].map((l) => l.map(call));
  const rate = (t, s) => { const out = new Float64Array(s.length); const at = a(t, s); const ct = c(t, s); for (let i = 0; i < n; i += 1) out[i] = (at + (skew?.[i] ?? 0)) * s[i] + theta[i] * ct; for (let k = 0; k < K; k += 1) { const bk = b[k](t, s); const dk = d[k](t, s); const ek = e[k](t, s); for (let i = 0; i < n; i += 1) { const q = n + k * n + i; out[i] += bk * s[q]; out[q] = dk * s[q] + ek * s[i]; } } return out; };
  const N = round(T / h); const table = () => Array.from({ length: n }, () => new Float64Array(N + 1)); const X = table(); const Y = Array.from({ length: K }, table); let s = Float64Array.from([...x0, ...z0.flat()]);
  for (let m = 0; m <= N; m += 1) {
    const x = total(s.subarray(0, n)); for (let i = 0; i < n; i += 1) X[i][m] = s[i] / x;
    for (let k = 0; k < K; k += 1) { const from = n + k * n; const z = total(s.subarray(from, from + n)); for (let i = 0; i < n; i += 1) Y[k][i][m] = s[from + i] / z; }
    const p = rate(m * h, s); const g = s.map((v, q) => v + h * p[q]); const r = rate((m + 1) * h, g); s = s.map((v, q) => v + 0.5 * h * (p[q] + r[q]));
  }
  const at = (t, i = 0) => { const f = min(N, max(0, t / h)); const m = min(N - 1, floor(f)); const w = f - m; const mix = (v) => v[m] + w * (v[m + 1] - v[m]); return { X: mix(X[i]), y: Y.map((row) => mix(row[i])) }; };
  const all = (m, i) => [X[i][m], ...Y.map((row) => row[i][m])];
  return { X, Y, N, h, T, theta, at, high: (m, i = 0, lit = true) => max(...all(m, i), lit ? theta[i] : -1), low: (m, i = 0, lit = true) => min(...all(m, i), lit ? theta[i] : 2) };
}
export function leaders(r, i = 0, tol = 1e-6) {
  const out = []; for (let m = 0; m <= r.N; m += 1) { const y = r.Y.map((row) => row[i][m]); const now = out.at(-1)?.k; const best = y.reduce((p, v, k) => (v > y[p] ? k : p), 0); if (now === undefined || y[best] > y[now] + tol) out.push({ from: m * r.h, k: best }); } return out;
}
