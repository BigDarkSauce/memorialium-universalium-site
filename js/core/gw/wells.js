/**
 * The ratio law and what replaced it, at the places where one sender's links end (pure; for the dive "Three wells and no road" of the book gw).
 * Study: docs/rebuild/grossberg-study, phase3/p1968d.md C, p1969a.md E, p1969j.md B, D, E.
 *   poured(levels, s, { law, sill })   what each place gives for a signal s:  'ratio' s z / sum z,  'free' s z,  'sill' s [z - sill]+
 *   needs(law, levels, i)              the places whose level changes what place i gives (tried by a small change at each)
 *   leak({ z0, s, a, b, u, T })        the law without the ratio at a place that was never asked for: x' = -a x + s z, z' = -u z + b s x
 *   duel({ I: [I2, I3], ... })         the signed outstar of 1969 with its source silent: two cells, each exciting a brake cell that holds the OTHER down
 *                                      x_i' = -a x_i + I_i - h43 [y_j(t - t43) - G43]+,   y_i' = -b y_i + gain [x_i(t - t24) - G24]+
 *                                      -> { X, Y, on, h, T, speaks: [,], first: [,], at(t) }: on[i] the braking that reaches cell i
 * An input is a number or a function of time. For equal inputs the duel is `rivals` of ./brake.js (the test holds them together).
 */
const { max, min, round, floor } = Math; const pos = (v) => max(v, 0); const total = (v) => v.reduce((p, q) => p + q, 0);
export function poured(levels, s, { law = 'ratio', sill = 0 } = {}) {
  if (law === 'ratio') { const sum = total(levels); return levels.map((z) => (sum > 0 ? (s * z) / sum : 0)); }
  if (law === 'free') return levels.map((z) => s * z);
  if (law === 'sill') return levels.map((z) => s * pos(z - sill));
  throw new RangeError(`no such law: ${law}`);
}
export const needs = (o, levels, i, s = 1) => { const was = poured(levels, s, o)[i]; return levels.flatMap((_, k) => (Math.abs(poured(levels.map((z, j) => (j === k ? z * 1.1 + 0.01 : z)), s, o)[i] - was) > 1e-12 ? [k] : [])); };
export function leak({ z0 = 0.3, s = 0.1, a = 1, b = 1, u = 0, x0 = 0, T = 60, h = 0.01 } = {}) {
  let x = x0; let z = z0; const N = round(T / h); const Z = new Float64Array(N + 1);
  for (let m = 0; m <= N; m += 1) { Z[m] = z; const nx = x + h * (-a * x + s * z); z += h * (-u * z + b * s * x); x = nx; }
  return { Z, at: (t) => Z[min(N, max(0, round(t / h)))] };
}
export function duel({ I, gain, G24, G43, GE, h43, t24, t43, a = 1, b = 1, h = 0.002, T = 12 }) {
  const inn = I.map((v) => (typeof v === 'function' ? v : () => v)); const N = round(T / h); const L1 = round(t24 / h); const L2 = round(t43 / h); const col = () => [new Float64Array(N + 1), new Float64Array(N + 1)]; const X = col(); const Y = col(); const on = col(); const x = [0, 0]; const y = [0, 0]; const first = [Infinity, Infinity];
  for (let m = 0; m <= N; m += 1) {
    for (const i of [0, 1]) { X[i][m] = x[i]; Y[i][m] = y[i]; if (x[i] > GE && first[i] === Infinity) first[i] = m * h; }
    for (const i of [0, 1]) on[i][m] = m >= L2 ? h43 * pos(Y[1 - i][m - L2] - G43) : 0;
    for (const i of [0, 1]) { const feed = m >= L1 ? gain * pos(X[i][m - L1] - G24) : 0; x[i] += h * (-a * x[i] + inn[i](m * h) - on[i][m]); y[i] += h * (-b * y[i] + feed); }
  }
  const at = (t) => { const m = min(N, max(0, floor(t / h + 1e-9))); return { x: [X[0][m], X[1][m]], y: [Y[0][m], Y[1][m]], on: [on[0][m], on[1][m]] }; };
  return { X, Y, on, h, T, first, speaks: first.map((t) => t < Infinity), at };
}
