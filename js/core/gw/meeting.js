/**
 * Two shares that pull at each other (pure; for the dive "Toward each other" of the book gw). Study: docs/rebuild/grossberg-study, phase3/p1968e.md C and D,
 * p1968a.md D, p1967a.md D. One sender, many receivers under the ratio law, no lag; "ours" is one receiver, "rest" all the others together:
 *   s' = -alpha s + cue(t)                                  the sender
 *   x_i' = -alpha x_i + beta s y_i + theta_i light(t)       y_i = z_i / (z_ours + z_rest)
 *   z_i' = -u z_i + beta s x_i
 * The shares X = x_ours / x and y of ours then obey, by the quotient rule,
 *   X' = A (y - X) + B (theta - X),   y' = C (X - y),   A = beta s / x,  B = light / x,  C = beta s x / z   (x, z the totals)
 * because the decay is the same for all. `extra` gives ours a decay of its own on top: that breaks the premise, and adds -extra X (1 - X) to X'.
 *
 *   walk(o) -> { X, y, rates(m), at(t), h, T }     Heun steps; at(t) -> { X, y, A, B, C }
 *   turns(r) -> how often the memory share y turns round;  crossings(r, theta) -> sign changes of y - X and of X - theta together
 *   lightTotal(r) -> the integral of B
 */
const { round, floor, min, sign, abs } = Math;
const never = () => 0;
export function walk({ alpha = 1, beta = 1, u = 0.3, theta = 0.5, X0 = 0.2, y0 = 0.8, x0 = 1, z0 = 1, s0 = 1, cue = never, light = never, extra = 0, T = 20, h = 0.01 } = {}) {
  const N = round(T / h); const col = () => new Float64Array(N + 1); const S = col(); const P = col(); const Q = col(); const X = col(); const Y = col(); const L = col();
  const rate = (t, [s, a, b, p, q]) => { const y = p / (p + q); const i = light(t); return [-alpha * s + cue(t), -(alpha + extra) * a + beta * s * y + theta * i, -alpha * b + beta * s * (1 - y) + (1 - theta) * i, -u * p + beta * s * a, -u * q + beta * s * b]; };
  let v = [s0, X0 * x0, (1 - X0) * x0, y0 * z0, (1 - y0) * z0];
  for (let m = 0; m <= N; m += 1) {
    const t = m * h; S[m] = v[0]; P[m] = v[1] + v[2]; Q[m] = v[3] + v[4]; X[m] = v[1] / P[m]; Y[m] = v[3] / Q[m]; L[m] = light(t);
    const k = rate(t, v); const g = v.map((w, i) => w + h * k[i]); const n = rate(t + h, g); v = v.map((w, i) => w + 0.5 * h * (k[i] + n[i]));
  }
  const rates = (m) => ({ A: (beta * S[m]) / P[m], B: L[m] / P[m], C: (beta * S[m] * P[m]) / Q[m] });
  const at = (t) => { const f = min(N, Math.max(0, t / h)); const m = min(N - 1, floor(f)); const w = f - m; const mix = (c) => c[m] + w * (c[m + 1] - c[m]); return { X: mix(X), y: mix(Y), ...rates(m) }; };
  return { X, y: Y, rates, at, h, T };
}
const changes = (list, tol) => { let last = 0; let n = 0; for (const v of list) { if (abs(v) < tol) continue; const s = sign(v); if (last && s !== last) n += 1; last = s; } return n; };
/** y follows X, so it turns round when X - y changes sign. Differences under tol have no sign. */
export const turns = (r, tol = 1e-7) => changes(Array.from(r.X, (v, m) => v - r.y[m]), tol);
export const crossings = (r, theta, tol = 1e-7) => turns(r, tol) + changes(Array.from(r.X, (v) => v - theta), tol);
export const lightTotal = (r) => r.X.reduce((sum, _, m) => sum + r.rates(m).B * r.h, 0);
