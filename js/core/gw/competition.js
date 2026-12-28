/**
 * Cells that compete for one field (Grossberg 1973; study docs/rebuild/grossberg-study/20-WAVE2-SYNTHESIS.md, equation (1)).
 *   dx_i/dt = -A x_i + (B - x_i) f(x_i) - x_i * (sum of f(x_k) over the other cells)
 * With a signal that grows faster than its cell (f = w^2) the leader's share grows until it stands alone. Pure.
 */
export const square = (w) => w * w;

/** The speeds of change of all cells at activities x. */
export function speeds(x, { A = 0.1, B = 1, f = square } = {}) {
  const s = x.map(f); const all = s.reduce((a, b) => a + b, 0);
  return x.map((v, i) => -A * v + (B - v) * s[i] - v * (all - s[i]));
}

/** The activities after a time T, by the classical fourth-order rule with steps of at most h. */
export function contest(start, T, { h = 0.02, ...law } = {}) {
  const n = Math.max(1, Math.ceil(T / h)); const d = T / n; const step = (x, k, c) => x.map((v, i) => v + c * k[i]);
  let x = [...start];
  for (let j = 0; j < n; j += 1) {
    const a = speeds(x, law); const b = speeds(step(x, a, d / 2), law); const c = speeds(step(x, b, d / 2), law); const e = speeds(step(x, c, d), law);
    x = x.map((v, i) => v + (d / 6) * (a[i] + 2 * b[i] + 2 * c[i] + e[i]));
  }
  return x;
}
